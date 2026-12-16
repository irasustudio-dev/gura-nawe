import { get } from '@vercel/blob';
import type { VercelRequest, VercelResponse } from '@vercel/node';
import { Readable } from 'node:stream';
import { pipeline } from 'node:stream/promises';

const IMAGE_PATH_PATTERN = /^marketplace\/images\/[0-9a-f-]{36}\.(?:jpg|png|webp)$/;
const IMAGE_CONTENT_TYPES = new Set(['image/jpeg', 'image/png', 'image/webp']);

export default async function handler(request: VercelRequest, response: VercelResponse) {
  response.setHeader('Cache-Control', 'no-store');

  if (request.method !== 'GET') {
    response.setHeader('Allow', 'GET');
    return response.status(405).json({ error: 'Method not allowed.' });
  }

  const pathname = request.query.key;
  if (typeof pathname !== 'string' || !IMAGE_PATH_PATTERN.test(pathname)) {
    return response.status(400).json({ error: 'Invalid image key.' });
  }

  const token = process.env.BLOB_READ_WRITE_TOKEN;
  if (!token) {
    return response.status(503).json({ error: 'BLOB_READ_WRITE_TOKEN is missing from the server environment.' });
  }

  try {
    const blob = await get(pathname, { access: 'private', token });
    if (!blob) {
      return response.status(404).end();
    }
    if (blob.statusCode === 304) {
      return response.status(304).end();
    }
    if (!IMAGE_CONTENT_TYPES.has(blob.blob.contentType)) {
      return response.status(415).end();
    }

    response.status(200);
    response.setHeader('Content-Type', blob.blob.contentType);
    response.setHeader('Content-Length', blob.blob.size);
    response.setHeader('Content-Disposition', 'inline');
    response.setHeader('Cache-Control', 'public, max-age=3600, stale-while-revalidate=86400');
    response.setHeader('ETag', blob.blob.etag);
    const reader = blob.stream.getReader();
    const imageStream = Readable.from((async function* () {
      let completed = false;
      try {
        while (true) {
          const result = await reader.read();
          if (result.done) {
            completed = true;
            return;
          }
          yield result.value;
        }
      } finally {
        if (!completed) {
          await reader.cancel();
        }
        reader.releaseLock();
      }
    })());
    await pipeline(imageStream, response);
  } catch (error) {
    console.error('Unable to stream private marketplace image:', error);
    if (!response.headersSent) {
      return response.status(502).json({ error: 'Unable to load the marketplace image.' });
    }
  }
}
