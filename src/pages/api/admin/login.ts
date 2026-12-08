import type { APIRoute } from 'astro';
import { setAdminSessionCookie, verifyPassword } from '../../../lib/auth';

export const prerender = false;

export const POST: APIRoute = async (context) => {
  try {
    const body = await context.request.json();
    const password = typeof body?.password === 'string' ? body.password : '';
    if (!password || !verifyPassword(password)) {
      return new Response(
        JSON.stringify({ error: 'Invalid admin password.' }),
        { status: 401, headers: { 'Content-Type': 'application/json' } }
      );
    }

    setAdminSessionCookie(context);
    return new Response(JSON.stringify({ ok: true }), {
      status: 200,
      headers: { 'Content-Type': 'application/json' },
    });
  } catch {
    return new Response(JSON.stringify({ error: 'Invalid request body.' }), {
      status: 400,
      headers: { 'Content-Type': 'application/json' },
    });
  }
};
