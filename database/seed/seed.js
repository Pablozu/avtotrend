import { PrismaClient } from '@prisma/client';

const prisma = new PrismaClient();

function img(seed, w, h) {
  return `https://picsum.photos/seed/${encodeURIComponent(seed)}/${w}/${h}.jpg`;
}

const CATEGORIES = [
  { name: 'Квадроциклы', subs: ['Спортивные', 'Утилитарные', 'Детские'] },
  { name: 'Багги', subs: ['Спортивные', 'Туристические'] },
  { name: 'Гидроциклы', subs: ['Прогулочные', 'Высокопроизводительные'] },
  { name: 'Снегоходы', subs: ['Трассовые', 'Горные'] }
];

function randInt(min, max) {
  return Math.floor(Math.random() * (max - min + 1)) + min;
}

async function main() {
  await prisma.order.deleteMany();
  await prisma.product.deleteMany();
  await prisma.subcategory.deleteMany();
  await prisma.category.deleteMany();

  const createdCategories = [];
  for (const c of CATEGORIES) {
    const cat = await prisma.category.create({ data: { name: c.name } });
    const subs = [];
    for (const s of c.subs) {
      subs.push(
        await prisma.subcategory.create({
          data: { name: s, categoryId: cat.id }
        })
      );
    }
    createdCategories.push({ cat, subs });
  }

  const subcategories = createdCategories.flatMap((x) => x.subs);
  const totalProducts = 520;
  const batch = [];

  for (let i = 1; i <= totalProducts; i++) {
    const sub = subcategories[i % subcategories.length];
    const base = `p${i}-${sub.id}`;
    const images = [
      img(`${base}-1`, 1200, 900),
      img(`${base}-2`, 1200, 900),
      img(`${base}-3`, 1200, 900)
    ];
    batch.push({
      subcategoryId: sub.id,
      name: `Product ${i}`,
      description:
        'High-quality vehicle parts and accessories. Built for performance in Telegram Mini Apps with fast loading images.',
      price: randInt(50, 500) * 10,
      images
    });
  }

  const chunkSize = 200;
  for (let i = 0; i < batch.length; i += chunkSize) {
    await prisma.product.createMany({ data: batch.slice(i, i + chunkSize) });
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

