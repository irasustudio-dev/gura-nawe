import type { VercelRequest, VercelResponse } from '@vercel/node';
import {
  getAdminConfigurationError,
  setAdminSessionCookie,
  verifyAdminPassword,
} from '../../server-lib/adminAuth.js';

export default function handler(request: VercelRequest, response: VercelResponse) {
  response.setHeader('Cache-Control', 'no-store');

  if (request.method !== 'POST') {
    response.setHeader('Allow', 'POST');
    return response.status(405).json({ error: 'Method not allowed.' });
  }

  const configurationError = getAdminConfigurationError();
  if (configurationError) {
    return response.status(503).json({ error: configurationError });
  }

  if (!verifyAdminPassword(request.body?.password)) {
    return response.status(401).json({ error: 'Incorrect password.' });
  }

  setAdminSessionCookie(response);
  return response.status(200).json({ authenticated: true });
}
