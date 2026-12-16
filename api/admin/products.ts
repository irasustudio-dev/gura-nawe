import type { VercelRequest, VercelResponse } from '@vercel/node';
import {
  getAdminConfigurationError,
  isAdminAuthenticated,
} from '../../server-lib/adminAuth.js';
import {
  getBlobConfigurationError,
  parseProducts,
  readCatalog,
  writeProducts,
} from '../../server-lib/catalog.js';
import { isLocalFileStorageEnabled } from '../../server-lib/localCatalog.js';

export default async function handler(request: VercelRequest, response: VercelResponse) {
  response.setHeader('Cache-Control', 'no-store');

  if (!isAdminAuthenticated(request)) {
    return response.status(401).json({ error: 'Admin authentication is required.' });
  }

  if (request.method === 'PUT' && !isLocalFileStorageEnabled()) {
    const configurationError = getBlobConfigurationError();
    if (configurationError) {
      return response.status(503).json({ error: configurationError });
    }
  }

  try {
    if (request.method === 'GET') {
      return response.status(200).json(await readCatalog());
    }

    if (request.method === 'PUT') {
      let products;
      try {
        products = parseProducts(request.body?.products);
      } catch {
        return response.status(400).json({ error: 'Product data is invalid.' });
      }

      const catalog = await writeProducts(products);
      return response.status(200).json(catalog);
    }

    response.setHeader('Allow', 'GET, PUT');
    return response.status(405).json({ error: 'Method not allowed.' });
  } catch (error) {
    console.error('Unable to manage marketplace products:', error);
    const message = error instanceof Error ? error.message : 'Unexpected catalog storage error.';
    return response.status(500).json({ error: message });
  }
}
