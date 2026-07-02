/** Display formatting for RUB amounts (integer rubles). */
export function formatRubPrice(priceRub: number): string {
  if (!Number.isFinite(priceRub) || priceRub < 0) return '—';

  const formatted = new Intl.NumberFormat('ru-RU', {
    maximumFractionDigits: 0,
    minimumFractionDigits: 0
  }).format(Math.round(priceRub));

  return `${formatted.replace(/\u00A0/g, ' ')} ₽`;
}
