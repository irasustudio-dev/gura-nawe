import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import type { Category, Product, Service } from '../src/types.js';
import { parseProducts } from './catalogValidation.js';

interface Store {
  name: string;
  tagline: string;
  phone: string;
  whatsapp: string;
  email: string;
  address: string;
  socialLinks: {
    instagram: string;
    facebook: string;
    tiktok: string;
  };
}

interface Catalog {
  store: Store;
  categories: Category[];
  products: Product[];
  services: Service[];
}

function readInitialCatalog(): Catalog {
  const parsed: unknown = JSON.parse(
    readFileSync(resolve(process.cwd(), 'src', 'data', 'marketplace.json'), 'utf8')
  );
  if (
    typeof parsed !== 'object' ||
    parsed === null ||
    !('store' in parsed) ||
    !('categories' in parsed) ||
    !('products' in parsed) ||
    !('services' in parsed) ||
    typeof parsed.store !== 'object' ||
    parsed.store === null ||
    !Array.isArray(parsed.categories) ||
    !Array.isArray(parsed.services)
  ) {
    throw new Error('The checked-in marketplace catalog has an invalid format.');
  }

  return {
    store: parsed.store as Store,
    categories: parsed.categories as Category[],
    products: parseProducts(parsed.products),
    services: parsed.services as Service[],
  };
}

export const initialCatalog = readInitialCatalog();
