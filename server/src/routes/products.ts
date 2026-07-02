import { Router } from 'express';
import { z } from 'zod';
import { prisma } from '../lib/prisma.js';

export const productsRouter = Router();

const listQuerySchema = z.object({
  page: z.coerce.number().int().min(1).default(1),
  limit: z.coerce.number().int().min(1).max(50).default(20),
  category: z.coerce.number().int().optional(),
  subcategory: z.coerce.number().int().optional(),
  q: z.string().trim().min(1).max(100).optional()
});

productsRouter.get('/', async (req, res) => {
  const parsed = listQuerySchema.safeParse(req.query);
  if (!parsed.success) return res.status(400).json({ error: 'Invalid query' });

  const { page, limit, category, subcategory, q } = parsed.data;
  const skip = (page - 1) * limit;

  const where = {
    ...(subcategory ? { subcategoryId: subcategory } : {}),
    ...(category
      ? { subcategory: { categoryId: category } }
      : {}),
    ...(q
      ? { name: { contains: q, mode: 'insensitive' as const } }
      : {})
  };

  const [items, total] = await Promise.all([
    prisma.product.findMany({
      where,
      orderBy: { createdAt: 'desc' },
      skip,
      take: limit,
      select: { id: true, name: true, price: true, images: true }
    }),
    prisma.product.count({ where })
  ]);

  res.json({
    page,
    limit,
    total,
    items: items.map((p) => ({
      id: p.id,
      name: p.name,
      price: p.price,
      thumbnail: p.images[0] ?? null
    }))
  });
});

productsRouter.get('/:id', async (req, res) => {
  const id = Number(req.params.id);
  if (!Number.isInteger(id)) return res.status(400).json({ error: 'Invalid id' });

  const product = await prisma.product.findUnique({
    where: { id },
    select: {
      id: true,
      name: true,
      description: true,
      price: true,
      images: true,
      subcategory: {
        select: { id: true, name: true, category: { select: { id: true, name: true } } }
      }
    }
  });

  if (!product) return res.status(404).json({ error: 'Not found' });
  res.json(product);
});

