import type { APIRoute } from 'astro';
import { isAdminAuthenticated } from '../../../../lib/auth';
import { createProperty } from '../../../../lib/store';
import type { PropertyCategory, PropertyStatus } from '../../../../lib/types';

export const prerender = false;

const VALID_CATEGORIES: PropertyCategory[] = [
  'Villa & Bungalow',
  'Residential',
  'Commercial',
  'Plots & Enclave',
  'Penthouse',
];

export const POST: APIRoute = async (context) => {
  if (!isAdminAuthenticated(context)) {
    return new Response(JSON.stringify({ error: 'Unauthorized' }), {
      status: 401,
      headers: { 'Content-Type': 'application/json' },
    });
  }

  try {
    const body = await context.request.json();
    const title = String(body?.title ?? '').trim();
    const location = String(body?.location ?? '').trim();
    const price = String(body?.price ?? '').trim();
    const area = String(body?.area ?? '').trim();

    if (!title || !location || !price || !area) {
      return new Response(
        JSON.stringify({ error: 'Title, location, price, and area are required.' }),
        { status: 400, headers: { 'Content-Type': 'application/json' } }
      );
    }

    const category: PropertyCategory = VALID_CATEGORIES.includes(body?.category)
      ? body.category
      : 'Residential';
    const status: PropertyStatus = body?.status === 'sold_out' ? 'sold_out' : 'available';

    const images = Array.isArray(body?.images)
      ? body.images.map((s: unknown) => String(s).trim()).filter(Boolean)
      : [];

    if (images.length === 0) {
      return new Response(
        JSON.stringify({ error: 'Please upload or provide at least one property image.' }),
        { status: 400, headers: { 'Content-Type': 'application/json' } }
      );
    }

    const highlights = Array.isArray(body?.highlights)
      ? body.highlights.map((h: unknown) => String(h).trim()).filter(Boolean)
      : [];

    const property = await createProperty({
      title,
      subtitle: String(body?.subtitle ?? '').trim() || `${category} by RIMCITY`,
      category,
      status,
      price,
      location,
      area,
      specs: {
        beds: String(body?.specs?.beds ?? '').trim() || undefined,
        floors: String(body?.specs?.floors ?? '').trim() || undefined,
        facing: String(body?.specs?.facing ?? '').trim() || undefined,
        sanction: String(body?.specs?.sanction ?? '').trim() || undefined,
      },
      description:
        String(body?.description ?? '').trim() ||
        'Crafted with structural precision, municipal sanction clarity, and architectural finesse by RIMCITY Construction & Developers.',
      highlights,
      images,
      featured: Boolean(body?.featured),
    });

    return new Response(JSON.stringify({ property }), {
      status: 201,
      headers: { 'Content-Type': 'application/json' },
    });
  } catch (err) {
    const message = err instanceof Error ? err.message : 'Failed to create property.';
    const statusCode = message.includes('Persistent cloud storage') ? 503 : 400;
    return new Response(JSON.stringify({ error: message }), {
      status: statusCode,
      headers: { 'Content-Type': 'application/json' },
    });
  }
};
