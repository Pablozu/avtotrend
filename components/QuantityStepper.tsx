'use client';

import { hapticImpact } from '@/lib/telegram';

export function QuantityStepper({
  qty,
  onMinus,
  onPlus
}: {
  qty: number;
  onMinus: () => void;
  onPlus: () => void;
}) {
  return (
    <div className="flex h-12 items-center justify-between rounded-2xl bg-white/[0.06] px-1">
      <button
        type="button"
        className="flex h-10 w-12 items-center justify-center rounded-xl text-xl text-white/80 transition active:bg-white/[0.08]"
        onClick={() => {
          hapticImpact('light');
          onMinus();
        }}
        aria-label="Уменьшить"
      >
        −
      </button>
      <span className="min-w-8 text-center text-[0.9375rem] font-medium tabular-nums text-white">
        {qty}
      </span>
      <button
        type="button"
        className="flex h-10 w-12 items-center justify-center rounded-xl text-xl text-white/80 transition active:bg-white/[0.08]"
        onClick={() => {
          hapticImpact('light');
          onPlus();
        }}
        aria-label="Увеличить"
      >
        +
      </button>
    </div>
  );
}
