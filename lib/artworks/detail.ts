import { z } from 'zod';
import { apiBaseUrl } from '../apiBaseUrl';

const image = z.object({ id: z.string(), url: z.string(), altText: z.string().nullable() });
export const artworkDetailSchema = z.object({
  id: z.string(), title: z.string(), artist: z.array(z.object({ name: z.string() })),
  price: z.number().nullable(), currency: z.string().nullable(), yearMade: z.number().nullable(),
  width: z.number().nullable(), height: z.number().nullable(), depth: z.number().nullable(),
  artworkType: z.array(z.object({ name: z.string() })), material: z.array(z.object({ name: z.string() })),
  details: z.object({ description: z.string() }).nullable(), primaryImage: image.nullable(), images: z.array(image),
});
export type ArtworkDetailData = z.infer<typeof artworkDetailSchema>;
export function imageUrl(path: string): string | null {
  try { return new URL(path, new URL(apiBaseUrl() ?? window.location.origin).origin).toString(); } catch { return null; }
}
export function priceLabel(price: number | null, currency: string | null): string {
  if (price === null) return 'Price on Request';
  try {
    return new Intl.NumberFormat('en-US', currency
      ? { style: 'currency', currency, maximumFractionDigits: 0 }
      : { maximumFractionDigits: 0 }).format(price);
  } catch { return `${price} ${currency ?? ''}`.trim(); }
}
