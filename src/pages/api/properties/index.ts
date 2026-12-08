import type { APIRoute } from 'astro';
import { listProperties } from '../../../lib/store';

export const prerender = false;

export const GET: APIRoute = async ({ url }) => {
  const statusFilter = url.searchParams.get('status');
  const categoryFilter = url.searchParams.get('category');

  const all = await listProperties();
  let filtered = all;

  if (statusFilter === 'available' || statusFilter === 'sold_out') {
    filtered = filtered.filter((item) => item.status === statusFilter);
  }
  if (categoryFilter && categoryFilter !== 'All') {
    filtered = filtered.filter((item) => item.category === categoryFilter);
  }

  return new Response(
    JSON.stringify({
      properties: filtered,
      counts: {
        total: all.length,
        available: all.filter((p) => p.status === 'available').length,
        soldOut: all.filter((p) => p.status === 'sold_out').length,
      },
    }),
    {
      status: 200,
      headers: {
        'Content-Type': 'application/json',
        'Cache-Control': 'no-store',
      },
    }
  );
};
