import { Router } from 'express';
import { z } from 'zod';
import { prisma } from '../lib/prisma.js';
import { sendOrderNotification } from '../lib/telegramBot.js';

export const ordersRouter = Router();

const itemSchema = z.object({
  productId: z.number().int(),
  name: z.string().min(1).max(200),
  price: z.number().int().nonnegative(),
  qty: z.number().int().min(1).max(999)
});

const orderSchema = z.object({
  telegram: z
    .object({
      userId: z.union([z.number().int(), z.string().regex(/^\d+$/)]).optional(),
      username: z.string().optional(),
      firstName: z.string().optional()
    })
    .optional(),
  name: z.string().trim().min(2).max(80),
  phone: z.string().trim().min(6).max(30),
  comment: z.string().trim().max(400).optional(),
  items: z.array(itemSchema).min(1).max(200)
});

ordersRouter.post('/', async (req, res) => {
  const parsed = orderSchema.safeParse(req.body);
  if (!parsed.success) return res.status(400).json({ error: 'Invalid payload' });

  const data = parsed.data;
  const telegramUserIdRaw = data.telegram?.userId;
  const telegramUserId =
    telegramUserIdRaw === undefined
      ? null
      : BigInt(typeof telegramUserIdRaw === 'string' ? telegramUserIdRaw : telegramUserIdRaw);

  const created = await prisma.order.create({
    data: {
      telegramUserId,
      name: data.name,
      phone: data.phone,
      comment: data.comment,
      items: data.items
    },
    select: { id: true, createdAt: true }
  });

  const username = data.telegram?.username ? `@${data.telegram.username}` : '(no username)';
  const firstName = data.telegram?.firstName ?? '';
  const itemsText = data.items
    .map((i) => `${i.name} x${i.qty} — ${i.price}`)
    .join('\n');

  const text = [
    `New order #${created.id}`,
    '',
    `User: ${username}${firstName ? ` (${firstName})` : ''}`,
    `Name: ${data.name}`,
    `Phone: ${data.phone}`,
    '',
    'Items:',
    itemsText,
    '',
    `Comment: ${data.comment?.trim() ? data.comment : '-'}`
  ].join('\n');

  try {
    await sendOrderNotification(text);
  } catch (e) {
    // Notification failure should not block checkout in production.
    console.warn(e);
  }

  res.status(201).json({ id: created.id });
});

