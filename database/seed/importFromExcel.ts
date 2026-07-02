import fs from 'node:fs';
import path from 'node:path';
import * as XLSX from 'xlsx';
import { PrismaClient } from '@prisma/client';

const prisma = new PrismaClient();

function normalizeSpaces(input: string): string {
  return input.replace(/\s+/g, ' ').trim();
}

function normalizeText(value: unknown): string {
  if (value === null || value === undefined) return '';
  const s = String(value);
  return normalizeSpaces(s);
}

function normalizeSubcategoryName(subcategoryNameRaw: string): string {
  const trimmed = normalizeText(subcategoryNameRaw);
  if (!trimmed) return 'Основные';

  const lower = trimmed.toLowerCase();
  if (lower === 'запчасти') return 'Запчасти';
  if (lower === 'аксессуары') return 'Аксессуары';
  if (lower === 'допы') return 'Допы';

  return trimmed;
}

function parsePriceToNumber(priceRaw: unknown): number {
  if (priceRaw === null || priceRaw === undefined || priceRaw === '') {
    throw new Error('Price is empty');
  }

  if (typeof priceRaw === 'number') {
    if (!Number.isFinite(priceRaw)) throw new Error('Invalid price number');
    return priceRaw;
  }

  // Excel often stores numbers as strings with spaces or commas.
  const s = normalizeText(priceRaw)
    .replace(/₽/g, '')
    .replace(/\s+/g, '')
    .replace(/,/g, '.');

  // Keep digits, dot, minus.
  const cleaned = s.replace(/[^\d.-]/g, '');
  const n = Number(cleaned);
  if (!Number.isFinite(n)) throw new Error(`Invalid price: "${priceRaw}"`);
  return n;
}

function placeholderImages(seedText: string, w: number, h: number): string[] {
  // Using placehold.co to avoid picsum 403 issues during local dev.
  const safe = normalizeText(seedText).slice(0, 60);
  const text = encodeURIComponent(safe);
  const url = (n: number) =>
    `https://placehold.co/${w}x${h}/0b1220/FFFFFF?text=${text}&font=roboto&font_size=36&bold=true&quality=100&n=${n}`;
  return [url(1), url(2), url(3)];
}

function findColumnIndex(headerRow: unknown[], candidates: string[]): number {
  const normalizedCandidates = new Set(candidates.map((c) => c.toLowerCase()));
  for (let i = 0; i < headerRow.length; i++) {
    const cell = normalizeText(headerRow[i]);
    if (!cell) continue;
    if (normalizedCandidates.has(cell.toLowerCase())) return i;
  }
  return -1;
}

async function main() {
  const rootDir = process.cwd();
  const seedDir = path.resolve(rootDir, 'database/seed');

  const candidates = [
    path.resolve(seedDir, 'catalog.xlsx'),
    path.resolve(seedDir, 'Каталог.xlsx'),
    path.resolve(seedDir, 'каталог.xlsx')
  ];

  let excelPath = candidates.find((p) => fs.existsSync(p));
  if (!excelPath) {
    // Fallback: if there is exactly one .xlsx file in seed dir, use it.
    const entries = fs.readdirSync(seedDir);
    const xlsxFiles = entries.filter((n) => n.toLowerCase().endsWith('.xlsx'));
    if (xlsxFiles.length === 1) {
      excelPath = path.resolve(seedDir, xlsxFiles[0]);
    } else {
      throw new Error(
        [
          `Excel file not found in: ${seedDir}`,
          `Tried: ${candidates.join('; ')}`,
          xlsxFiles.length
            ? `Found .xlsx files: ${xlsxFiles.join(', ')}`
            : 'No .xlsx files found in seed directory.',
          `Place your file as database/seed/catalog.xlsx (or каталог.xlsx).`
        ].join('\n'),
      );
    }
  }

  // Parse workbook into "array of arrays" so we can reliably skip header row.
  const workbook = XLSX.readFile(excelPath);
  const sheetName = workbook.SheetNames[0];
  const sheet = workbook.Sheets[sheetName];
  const rows: unknown[][] = XLSX.utils.sheet_to_json(sheet, { header: 1, defval: '' });

  if (!rows.length) {
    throw new Error('Excel sheet is empty');
  }

  const headerRow = rows[0] ?? [];

  const idxCategory = findColumnIndex(headerRow, ['Category', 'Категория']);
  const idxSubcategory = findColumnIndex(headerRow, ['Subcategory', 'Подкатегория']);
  const idxName = findColumnIndex(headerRow, ['Name', 'Название']);
  const idxDescription = findColumnIndex(headerRow, ['Description', 'Описание']);
  const idxPrice = findColumnIndex(headerRow, ['Price', 'Цена', 'Стоимость']);

  // Fallback to fixed column order (Category | Subcategory | Name | Description | Price)
  const colCategory = idxCategory !== -1 ? idxCategory : 0;
  const colSubcategory = idxSubcategory !== -1 ? idxSubcategory : 1;
  const colName = idxName !== -1 ? idxName : 2;
  const colDescription = idxDescription !== -1 ? idxDescription : 3;
  const colPrice = idxPrice !== -1 ? idxPrice : 4;

  // Extra before inserting:
  // - delete all products
  // - delete all subcategories
  // - keep categories
  await prisma.product.deleteMany();
  await prisma.subcategory.deleteMany();

  // Preload categories so we can findOrCreate quickly.
  const categories = await prisma.category.findMany({ select: { id: true, name: true } });
  const categoryIdByNormalizedName = new Map<string, number>();
  for (const c of categories) {
    categoryIdByNormalizedName.set(normalizeText(c.name).toLowerCase(), c.id);
  }

  // Prevent duplicates within this run.
  const subcategoryIdByKey = new Map<string, number>();
  const productCreatedKeys = new Set<string>();

  // Process data rows (skip header).
  for (let rowIndex = 1; rowIndex < rows.length; rowIndex++) {
    const row = rows[rowIndex] ?? [];

    const categoryName = normalizeText(row[colCategory]);
    const subcategoryNameRaw = normalizeText(row[colSubcategory]);
    const name = normalizeText(row[colName]);
    const description = normalizeText(row[colDescription]);
    const priceNum = (() => {
      const raw = row[colPrice];
      if (raw === '' || raw === null || raw === undefined) return NaN;
      return parsePriceToNumber(raw);
    })();

    // 4. Skip rows without product name
    if (!name) continue;

    if (!categoryName) {
      // If category is empty, we can't create relationships reliably.
      // Skip the row to avoid inserting broken data.
      continue;
    }

    // 1 + 2. Apply subcategory rules.
    const subcategoryName = normalizeSubcategoryName(subcategoryNameRaw);

    // findOrCreate category
    const categoryKey = categoryName.toLowerCase();
    let categoryId = categoryIdByNormalizedName.get(categoryKey);
    if (!categoryId) {
      // Categories table has no unique constraint; we do a "find-or-create" to avoid duplicates.
      const existing = await prisma.category.findFirst({
        where: { name: categoryName },
        select: { id: true }
      });
      if (existing) {
        categoryId = existing.id;
      } else {
        const created = await prisma.category.create({ data: { name: categoryName } });
        categoryId = created.id;
      }
      categoryIdByNormalizedName.set(categoryKey, categoryId);
    }

    // findOrCreate subcategory (by name + category_id)
    const subKey = `${categoryId}:${subcategoryName.toLowerCase()}`;
    let subcategoryId = subcategoryIdByKey.get(subKey);
    if (!subcategoryId) {
      const created = await prisma.subcategory.create({
        data: { name: subcategoryName, categoryId }
      });
      subcategoryId = created.id;
      subcategoryIdByKey.set(subKey, subcategoryId);
    }

    // 3. Trim all strings already covered by normalizeText.
    // 5. Price must be converted to number
    if (!Number.isFinite(priceNum)) {
      // Skip invalid prices rather than failing the whole import.
      continue;
    }

    // Avoid duplicates: within this import, treat products with the same (subcategory + name) as duplicates.
    const productKey = `${subcategoryId}:${name.toLowerCase()}`;
    if (productCreatedKeys.has(productKey)) continue;
    productCreatedKeys.add(productKey);

    // images: generate placeholder
    const images = placeholderImages(`${subcategoryName}-${name}`, 1200, 900);

    await prisma.product.create({
      data: {
        subcategoryId,
        name,
        description,
        price: priceNum,
        images
      }
    });
  }
}

main()
  .then(async () => {
    await prisma.$disconnect();
  })
  .catch(async (e) => {
    console.error(e);
    await prisma.$disconnect();
    process.exit(1);
  });

