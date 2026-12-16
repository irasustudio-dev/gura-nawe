import { get, put } from '@vercel/blob';
import type { Product } from '../src/types.js';
import { initialCatalog } from './initialCatalog.js';
import {
  isLocalFileStorageEnabled,
  readLocalCatalog,
  writeLocalProducts,
} from './localCatalog.js';
import { parseProducts } from './catalogValidation.js';

const CATALOG_PATH = 'marketplace/products.json';

export { parseProducts };

function getBlobToken() {
  return process.env.BLOB_READ_WRITE_TOKEN;
}

export function getBlobConfigurationError() {
  return getBlobToken()
    ? null
    : 'BLOB_READ_WRITE_TOKEN is missing from the server environment.';
}

export async function readCatalog() {
  if (isLocalFileStorageEnabled()) {
    return readLocalCatalog();
  }

  const token = getBlobToken();
  if (!token) {
    return initialCatalog;
  }

  try {
    const blob = await get(CATALOG_PATH, {
      access: 'private',
      token,
      useCache: false,
    });
    if (!blob) {
      return initialCatalog;
    }

    if (blob.statusCode !== 200) {
      return initialCatalog;
    }

    const products = parseProducts(JSON.parse(await new Response(blob.stream).text()));
    return { ...initialCatalog, products };
  } catch (error) {
    console.error('Vercel Blob catalog read failed; serving the checked-in marketplace data:', error);
    return initialCatalog;
  }
}

export async function writeProducts(value: unknown) {
  const products = parseProducts(value);

  if (isLocalFileStorageEnabled()) {
    return writeLocalProducts(products);
  }

  const token = getBlobToken();
  if (!token) {
    throw new Error('BLOB_READ_WRITE_TOKEN is missing. Configure it to save on the production server.');
  }

  try {
    await put(CATALOG_PATH, JSON.stringify(products), {
      access: 'private',
      addRandomSuffix: false,
      allowOverwrite: true,
      cacheControlMaxAge: 60,
      contentType: 'application/json',
      token,
    });
  } catch (error) {
    console.error('Vercel Blob catalog write failed:', error);
    throw new Error('Vercel Blob rejected the catalog update. Check that the token is valid and has read/write access.');
  }

  return { ...initialCatalog, products };
}
