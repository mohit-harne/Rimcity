import crypto from 'node:crypto';
import type { APIContext } from 'astro';

const COOKIE_NAME = 'rimcity_admin_session';
const DEFAULT_DEV_PASSWORD = 'Rimcity@2026';

export function getAdminPassword(): { password: string; isDefault: boolean } {
  const envPass = process.env.ADMIN_PASSWORD?.trim();
  if (envPass) {
    return { password: envPass, isDefault: false };
  }
  return { password: DEFAULT_DEV_PASSWORD, isDefault: true };
}

function getSigningSecret(): string {
  return (
    process.env.ADMIN_SESSION_SECRET?.trim() ||
    process.env.ADMIN_PASSWORD?.trim() ||
    'rimcity-construction-amravati-secret-key-2026'
  );
}

function signPayload(payloadB64: string): string {
  return crypto
    .createHmac('sha256', getSigningSecret())
    .update(payloadB64)
    .digest('base64url');
}

export function createSessionToken(): string {
  const payload = {
    role: 'admin',
    iat: Date.now(),
    exp: Date.now() + 1000 * 60 * 60 * 24 * 7, // 7 days
  };
  const payloadB64 = Buffer.from(JSON.stringify(payload)).toString('base64url');
  const sig = signPayload(payloadB64);
  return `${payloadB64}.${sig}`;
}

export function verifySessionToken(token: string | undefined): boolean {
  if (!token) return false;
  const parts = token.split('.');
  if (parts.length !== 2) return false;
  const [payloadB64, providedSig] = parts;
  if (!payloadB64 || !providedSig) return false;

  const expectedSig = signPayload(payloadB64);
  const a = Buffer.from(providedSig);
  const b = Buffer.from(expectedSig);
  if (a.length !== b.length || !crypto.timingSafeEqual(a, b)) {
    return false;
  }

  try {
    const parsed = JSON.parse(Buffer.from(payloadB64, 'base64url').toString('utf8'));
    if (parsed.role !== 'admin') return false;
    if (typeof parsed.exp !== 'number' || parsed.exp < Date.now()) return false;
    return true;
  } catch {
    return false;
  }
}

export function verifyPassword(input: string): boolean {
  const { password } = getAdminPassword();
  const a = Buffer.from(input);
  const b = Buffer.from(password);
  if (a.length !== b.length) return false;
  return crypto.timingSafeEqual(a, b);
}

export function isAdminAuthenticated(context: Pick<APIContext, 'cookies'>): boolean {
  const token = context.cookies.get(COOKIE_NAME)?.value;
  return verifySessionToken(token);
}

export function setAdminSessionCookie(context: Pick<APIContext, 'cookies' | 'url'>): void {
  const token = createSessionToken();
  const isHttps = context.url.protocol === 'https:' || process.env.VERCEL === '1';
  context.cookies.set(COOKIE_NAME, token, {
    httpOnly: true,
    sameSite: 'lax',
    secure: isHttps,
    path: '/',
    maxAge: 60 * 60 * 24 * 7,
  });
}

export function clearAdminSessionCookie(context: Pick<APIContext, 'cookies'>): void {
  context.cookies.delete(COOKIE_NAME, { path: '/' });
}
