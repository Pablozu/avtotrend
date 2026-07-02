import type { BrandId } from '../types';
import type { CatalogCategory } from '@/types/catalog';

export function buildCategoryTree(
  counts: Record<string, number>,
  brand: BrandId
): CatalogCategory[] {
  const paths = Object.keys(counts).sort(
    (a, b) => a.split('|').length - b.split('|').length
  );

  const byPath = new Map<string, CatalogCategory>();
  const roots: CatalogCategory[] = [];
  let nextId = 1;

  for (const path of paths) {
    const segments = path.split('|');
    const name = segments[segments.length - 1] ?? path;
    const parentPath = segments.length > 1 ? segments.slice(0, -1).join('|') : null;

    const node: CatalogCategory = {
      id: nextId++,
      name,
      path,
      brand,
      productCount: counts[path] ?? 0,
      children: []
    };
    byPath.set(path, node);

    if (parentPath) {
      const parent = byPath.get(parentPath);
      if (parent) parent.children.push(node);
      else roots.push(node);
    } else {
      roots.push(node);
    }
  }

  return roots;
}

export function flattenCategories(nodes: CatalogCategory[]): CatalogCategory[] {
  const out: CatalogCategory[] = [];
  const walk = (list: CatalogCategory[]) => {
    for (const node of list) {
      out.push(node);
      if (node.children.length) walk(node.children);
    }
  };
  walk(nodes);
  return out;
}

export function findCategoryById(
  nodes: CatalogCategory[],
  id: number
): CatalogCategory | undefined {
  for (const node of nodes) {
    if (node.id === id) return node;
    const nested = findCategoryById(node.children, id);
    if (nested) return nested;
  }
  return undefined;
}

export function toLegacyCategories(tree: CatalogCategory[]) {
  return tree.map((c) => ({
    id: c.id,
    name: c.name,
    subcategories: c.children.map((s) => ({ id: s.id, name: s.name }))
  }));
}
