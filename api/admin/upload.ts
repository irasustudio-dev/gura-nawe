import { randomUUID } from 'node:crypto';
import { put } from '@vercel/blob';
import { z } from 'zod';
import type { VercelRequest, VercelResponse } from '@vercel/node';
import {
  isAdminAuthenticated,
} from '../../server-lib/adminAuth.js';
import { getBlobConfigurationError } from '../../server-lib/catalog.js';
import { isLocalFileStorageEnabled, writeLocalImage } from '../../server-lib/localCatalog.js';

export const config = {
  api: {
    bodyParser: { sizeLimit: '4mb' },
  },
};

const uploadSchema = z.object({
  contentType: z.enum(['image/jpeg', 'image/png', 'image/webp']),
  data: z.string().max(3_000_000),
});

const fileExtensions: Record<z.infer<typeof uploadSchema>['contentType'], string> = {
  'image/jpeg': 'jpg',
  'image/png': 'png',
  'image/webp': 'webp',
};

export default async function handler(request: VercelRequest, response: VercelResponse) {
  response.setHeader('Cache-Control', 'no-store');

  if (request.method !== 'POST') {
    response.setHeader('Allow', 'POST');
    return response.status(405).json({ error: 'Method not allowed.' });
  }

  if (!isAdminAuthenticated(request)) {
    return response.status(401).json({ error: 'Admin authentication is required.' });
  }

  if (!isLocalFileStorageEnabled()) {
    const configurationError = getBlobConfigurationError();
    if (configurationError) {
      return response.status(503).json({ error: configurationError });
    }
  }

  const parsed = uploadSchema.safeParse(request.body);
  if (!parsed.success) {
    return response.status(400).json({ error: 'Choose a JPEG, PNG, or WebP image up to 2 MB.' });
  }

  const image = Buffer.from(parsed.data.data, 'base64');
  if (image.length === 0 || image.length > 2 * 1024 * 1024) {
    return response.status(400).json({ error: 'Images must be 2 MB or smaller.' });
  }

  if (isLocalFileStorageEnabled()) {
    try {
      const url = await writeLocalImage(parsed.data.contentType, image);
      return response.status(201).json({ url });
    } catch (error) {
      console.error('Unable to save local marketplace image:', error);
      return response.status(500).json({ error: 'Could not save the image to public/uploads.' });
    }
  }

  try {
    const extension = fileExtensions[parsed.data.contentType];
    const blob = await put(`marketplace/images/${randomUUID()}.${extension}`, image, {
      access: 'private',
      contentType: parsed.data.contentType,
      token: process.env.BLOB_READ_WRITE_TOKEN,
    });

    const url = `/api/image?key=${encodeURIComponent(blob.pathname)}`;
    return response.status(201).json({ url });
  } catch (error) {
    console.error('Unable to upload marketplace image:', error);
    return response.status(500).json({
      error: 'Vercel Blob rejected the image upload. Check that the token is valid and has read/write access.',
    });
  }
}
