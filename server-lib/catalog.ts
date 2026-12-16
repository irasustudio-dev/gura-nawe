import { list, put } from '@vercel/blob';
import initialCatalog from '../src/data/marketplace.json';
import type { Product } from '../src/types.js';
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
    const result = await list({ prefix: CATALOG_PATH, limit: 10, token });
    const catalogBlob = result.blobs.find((blob) => blob.pathname === CATALOG_PATH);
    if (!catalogBlob) {
      return initialCatalog;
    }

    const response = await fetch(`${catalogBlob.url}?v=${Date.now()}`, { cache: 'no-store' });
    if (!response.ok) {
      throw new Error(`Catalog download returned HTTP ${response.status}.`);
    }

    const products = parseProducts(await response.json());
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
      access: 'public',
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
