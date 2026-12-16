import type { VercelRequest, VercelResponse } from '@vercel/node';
import { readCatalog } from '../server-lib/catalog.js';

export default async function handler(request: VercelRequest, response: VercelResponse) {
  response.setHeader('Cache-Control', 'no-store');

  if (request.method !== 'GET') {
    response.setHeader('Allow', 'GET');
    return response.status(405).json({ error: 'Method not allowed.' });
  }

  try {
    return response.status(200).json(await readCatalog());
  } catch (error) {
    console.error('Unable to load public listings:', error);
    return response.status(500).json({ error: 'Unable to load listings right now.' });
  }
}
