import type { APIRoute } from 'astro';
import { isAdminAuthenticated } from '../../../lib/auth';
import { getStorageStatus } from '../../../lib/store';

export const prerender = false;

export const GET: APIRoute = async (context) => {
  const authenticated = isAdminAuthenticated(context);
  const storage = getStorageStatus();
  const detectedEnvKeys = authenticated
    ? Object.keys(process.env)
        .filter((k) => /BLOB|STORAGE|REDIS|KV|TOKEN/i.test(k))
        .sort()
    : [];

  return new Response(
    JSON.stringify({
      authenticated,
      storage,
      detectedEnvKeys,
    }),
    {
      status: 200,
      headers: { 'Content-Type': 'application/json', 'Cache-Control': 'no-store' },
    }
  );
};
