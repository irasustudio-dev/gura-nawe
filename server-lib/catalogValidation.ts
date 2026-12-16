import { z } from 'zod';
import type { Product } from '../src/types.js';

const productSchema = z.object({
  id: z.string().min(1).max(100),
  name: z.string().trim().min(1).max(200),
  platform: z.string().trim().min(1).max(80),
  category: z.string().trim().min(1).max(80),
  stats: z.string().max(200),
  priceRWF: z.number().finite().positive(),
  description: z.string().max(2000),
  features: z.array(z.string().max(500)).max(30),
  thumbnail: z.string().max(2048),
  isFeatured: z.boolean(),
  isNew: z.boolean(),
  rating: z.number().finite().min(0).max(5),
});

const productsSchema = z.array(productSchema).max(1000);

export function parseProducts(value: unknown): Product[] {
  const parsed = productsSchema.safeParse(value);
  if (!parsed.success) {
    throw new Error('Product data is invalid.');
  }
  return parsed.data as Product[];
}
