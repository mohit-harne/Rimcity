import type { APIRoute } from 'astro';
import { isAdminAuthenticated } from '../../../lib/auth';
import { getStorageStatus } from '../../../lib/store';

export const prerender = false;

export const GET: APIRoute = async (context) => {
  const authenticated = isAdminAuthenticated(context);
  const storage = getStorageStatus();
  return new Response(
    JSON.stringify({
      authenticated,
      storage,
    }),
    {
      status: 200,
      headers: { 'Content-Type': 'application/json', 'Cache-Control': 'no-store' },
    }
  );
};
