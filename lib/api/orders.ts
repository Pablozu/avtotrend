import type { CreateOrderPayload } from '@/types/api';
import { ORDERS_API_BASE } from './config';

async function ordersFetch<T>(path: string, init?: RequestInit): Promise<T> {
  const res = await fetch(`${ORDERS_API_BASE}${path}`, {
    ...init,
    headers: { 'content-type': 'application/json', ...(init?.headers ?? {}) },
    cache: 'no-store'
  });
  if (!res.ok) throw new Error(`Orders API error ${res.status}`);
  return (await res.json()) as T;
}

export async function createOrder(payload: CreateOrderPayload) {
  return ordersFetch<{ id: number }>('/api/orders', {
    method: 'POST',
    body: JSON.stringify(payload)
  });
}
