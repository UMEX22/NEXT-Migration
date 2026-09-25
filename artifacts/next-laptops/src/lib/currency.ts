export const currencyLabel = '';

export function formatPrice(amount: number) {
  return `${amount.toLocaleString('en-EG')}${currencyLabel}`;
}