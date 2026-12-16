import { createHmac, randomBytes, timingSafeEqual } from 'node:crypto';
import type { VercelRequest, VercelResponse } from '@vercel/node';

const COOKIE_NAME = 'gura-nawe-admin-session';
const SESSION_DURATION_MS = 8 * 60 * 60 * 1000;

export function getAdminConfigurationError() {
  const missing = ['ADMIN_PASSWORD', 'ADMIN_SESSION_SECRET']
    .filter((name) => !process.env[name]);

  return missing.length > 0
    ? `Admin setup is incomplete. Configure ${missing.join(', ')} in the server environment.`
    : null;
}

function sign(value: string) {
  const secret = process.env.ADMIN_SESSION_SECRET;
  if (!secret) throw new Error('ADMIN_SESSION_SECRET is not configured.');
  return createHmac('sha256', secret).update(value).digest('hex');
}

function constantTimeEqual(left: string, right: string) {
  const leftBuffer = Buffer.from(left);
  const rightBuffer = Buffer.from(right);
  return leftBuffer.length === rightBuffer.length && timingSafeEqual(leftBuffer, rightBuffer);
}

export function verifyAdminPassword(candidate: unknown) {
  const expected = process.env.ADMIN_PASSWORD;
  if (typeof candidate !== 'string' || !expected) return false;
  return constantTimeEqual(candidate, expected);
}

export function setAdminSessionCookie(response: VercelResponse) {
  const issuedAt = Date.now().toString();
  const payload = `${issuedAt}.${randomBytes(32).toString('hex')}`;
  const cookie = `${COOKIE_NAME}=${payload}.${sign(payload)}; Path=/api; HttpOnly; SameSite=Strict; Max-Age=${SESSION_DURATION_MS / 1000}${process.env.NODE_ENV === 'production' ? '; Secure' : ''}`;
  response.setHeader('Set-Cookie', cookie);
}

export function clearAdminSessionCookie(response: VercelResponse) {
  const secure = process.env.NODE_ENV === 'production' ? '; Secure' : '';
  response.setHeader('Set-Cookie', `${COOKIE_NAME}=; Path=/api; HttpOnly; SameSite=Strict; Max-Age=0${secure}`);
}

export function isAdminAuthenticated(request: VercelRequest) {
  const cookies = request.headers.cookie;
  if (!cookies || !process.env.ADMIN_SESSION_SECRET) return false;

  const cookieHeader = Array.isArray(cookies) ? cookies.join(';') : cookies;
  const sessionCookie = cookieHeader
    .split(';')
    .map((cookie) => cookie.trim())
    .find((cookie) => cookie.startsWith(`${COOKIE_NAME}=`));

  if (!sessionCookie) return false;

  const value = sessionCookie.slice(COOKIE_NAME.length + 1);
  const separator = value.lastIndexOf('.');
  if (separator < 0) return false;

  const payload = value.slice(0, separator);
  const signature = value.slice(separator + 1);
  const issuedAt = Number(payload.slice(0, payload.indexOf('.')));
  const age = Date.now() - issuedAt;

  if (!Number.isFinite(issuedAt) || age < 0 || age > SESSION_DURATION_MS) return false;

  return constantTimeEqual(signature, sign(payload));
}
