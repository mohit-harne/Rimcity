import type { APIRoute } from 'astro';
import { get } from '@vercel/blob';
import { getBlobAuth } from '../../../lib/store';

export const prerender = false;

export const GET: APIRoute = async ({ params }) => {
  const rawPath = params.path || '';
  const cleanPath = rawPath.replace(/^\/+/, '');
  if (!cleanPath.startsWith('properties/')) {
    return new Response('Not found', { status: 404 });
  }

  const { configured, token } = getBlobAuth();
  if (!configured) {
    return new Response('Storage unconfigured', { status: 503 });
  }

  try {
    const result = await get(cleanPath, {
      access: 'private',
      ...(token ? { token } : {}),
    });
    if (!result || !result.stream) {
      return new Response('Not found', { status: 404 });
    }
    return new Response(result.stream, {
      status: 200,
      headers: {
        'Content-Type': result.blob.contentType || 'image/jpeg',
        'Cache-Control': 'public, max-age=31536000, immutable',
      },
    });
  } catch {
    return new Response('Not found', { status: 404 });
  }
};
