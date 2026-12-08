import type { APIRoute } from 'astro';
import { getStorageStatus, listProperties } from '../../lib/store';

export const prerender = false;

export const GET: APIRoute = async () => {
  const storage = getStorageStatus();
  const properties = await listProperties();
  return new Response(
    JSON.stringify({
      ok: true,
      brand: 'RIMCITY Construction & Developers',
      storage,
      counts: {
        total: properties.length,
        available: properties.filter((p) => p.status === 'available').length,
        soldOut: properties.filter((p) => p.status === 'sold_out').length,
      },
    }),
    { status: 200, headers: { 'Content-Type': 'application/json' } }
  );
};
