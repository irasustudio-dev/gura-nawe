import { randomUUID } from 'node:crypto';
import { mkdir, readFile, rename, unlink, writeFile } from 'node:fs/promises';
import { resolve } from 'node:path';
import initialCatalog from '../../src/data/marketplace.json';
import type { Product } from '../../src/types';
import { parseProducts } from './catalogValidation';

const CATALOG_FILE = resolve(process.cwd(), 'src', 'data', 'marketplace.json');
const UPLOAD_DIRECTORY = resolve(process.cwd(), 'public', 'uploads');

const imageExtensions = {
  'image/jpeg': 'jpg',
  'image/png': 'png',
  'image/webp': 'webp',
} as const;

export function isLocalFileStorageEnabled() {
  return process.env.GURA_NAWE_LOCAL_API === 'true';
}

export async function readLocalCatalog() {
  const parsed: unknown = JSON.parse(await readFile(CATALOG_FILE, 'utf8'));
  if (typeof parsed !== 'object' || parsed === null || !('products' in parsed)) {
    throw new Error('The local catalog file has an invalid format.');
  }

  return {
    ...initialCatalog,
    ...parsed,
    products: parseProducts(parsed.products),
  };
}

export async function writeLocalProducts(products: Product[]) {
  const catalog = { ...initialCatalog, products };
  const temporaryFile = `${CATALOG_FILE}.${randomUUID()}.tmp`;
  await writeFile(temporaryFile, `${JSON.stringify(catalog, null, 2)}\n`, 'utf8');

  try {
    await rename(temporaryFile, CATALOG_FILE);
  } finally {
    await unlink(temporaryFile).catch(() => undefined);
  }

  return catalog;
}

export async function writeLocalImage(
  contentType: keyof typeof imageExtensions,
  image: Buffer
) {
  await mkdir(UPLOAD_DIRECTORY, { recursive: true });

  const filename = `${randomUUID()}.${imageExtensions[contentType]}`;
  await writeFile(resolve(UPLOAD_DIRECTORY, filename), image, { flag: 'wx' });
  return `/uploads/${filename}`;
}
