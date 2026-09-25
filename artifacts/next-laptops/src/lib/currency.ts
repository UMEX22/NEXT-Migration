export const currencyLabel = 'ج.م';

export function formatPrice(amount: number) {
  return `${amount.toLocaleString('en-EG')} ${currencyLabel}`;
}