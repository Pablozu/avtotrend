'use client';

import { useMemo, useState } from 'react';
import { PriceDisplay } from '@/components/catalog/PriceDisplay';
import { createOrder } from '@/lib/api/orders';
import { cartTotalRub, useCartStore } from '@/lib/cartStore';
import { getTelegramUser, hapticImpact, hapticSuccess } from '@/lib/telegram';

export default function CheckoutPage() {
  const itemsMap = useCartStore((s) => s.items);
  const clear = useCartStore((s) => s.clear);
  const totalRub = useCartStore((s) => cartTotalRub(s.items));
  const items = useMemo(() => Object.values(itemsMap), [itemsMap]);

  const [name, setName] = useState('');
  const [phone, setPhone] = useState('');
  const [comment, setComment] = useState('');
  const [status, setStatus] = useState<'idle' | 'submitting' | 'success' | 'error'>('idle');

  async function onSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!items.length) return;
    setStatus('submitting');
    hapticImpact('medium');

    try {
      const tgUser = getTelegramUser();
      await createOrder({
        telegram: tgUser
          ? { userId: tgUser.id, username: tgUser.username, firstName: tgUser.first_name }
          : undefined,
        name,
        phone,
        comment: comment.trim() ? comment : undefined,
        items: items.map((i) => ({
          productId: i.productId,
          name: i.name,
          price: i.priceRub ?? 0,
          qty: i.qty
        }))
      });
      clear();
      setStatus('success');
      hapticSuccess();
    } catch {
      setStatus('error');
    }
  }

  return (
    <main>
      <h1 className="page-title">Оформление</h1>

      <div className="mt-6 flex items-baseline justify-between">
        <span className="caption">Итого</span>
        <PriceDisplay priceRub={totalRub} size="lg" />
      </div>

      <form onSubmit={onSubmit} className="mt-10 space-y-6">
        <Field label="Имя">
          <input
            value={name}
            onChange={(e) => setName(e.target.value)}
            className="input-field"
            placeholder="Иван"
            required
          />
        </Field>
        <Field label="Телефон">
          <input
            value={phone}
            onChange={(e) => setPhone(e.target.value)}
            className="input-field"
            placeholder="+7 900 000-00-00"
            required
          />
        </Field>
        <Field label="Комментарий">
          <textarea
            value={comment}
            onChange={(e) => setComment(e.target.value)}
            className="textarea-field"
            placeholder="Необязательно"
          />
        </Field>

        <button type="submit" disabled={!items.length || status === 'submitting'} className="btn-primary-block">
          {status === 'submitting' ? 'Отправка…' : 'Отправить заказ'}
        </button>

        {status === 'success' ? (
          <p className="text-center text-[0.9375rem] text-emerald-400/90">Заказ отправлен</p>
        ) : null}
        {status === 'error' ? (
          <p className="text-center text-[0.9375rem] text-red-400/90">Ошибка. Попробуйте снова</p>
        ) : null}
      </form>
    </main>
  );
}

function Field({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <label className="block">
      <span className="caption mb-2 block">{label}</span>
      {children}
    </label>
  );
}
