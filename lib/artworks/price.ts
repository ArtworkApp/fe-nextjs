export function formatArtworkPrice(price: number | null | undefined): string {
  if (price == null) return 'Price on Request';

  return new Intl.NumberFormat('en-US', {
    style: 'currency',
    currency: 'USD',
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  }).format(price);
}
