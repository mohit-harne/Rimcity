import type { APIRoute } from 'astro';
import { isAdminAuthenticated } from '../../../lib/auth';
import { uploadPropertyImage } from '../../../lib/store';

export const prerender = false;

export const POST: APIRoute = async (context) => {
  if (!isAdminAuthenticated(context)) {
    return new Response(JSON.stringify({ error: 'Unauthorized' }), {
      status: 401,
      headers: { 'Content-Type': 'application/json' },
    });
  }

  try {
    const formData = await context.request.formData();
    const file = formData.get('file');
    if (!(file instanceof File)) {
      return new Response(JSON.stringify({ error: 'Image file is required.' }), {
        status: 400,
        headers: { 'Content-Type': 'application/json' },
      });
    }

    const url = await uploadPropertyImage(file);
    return new Response(JSON.stringify({ url }), {
      status: 200,
      headers: { 'Content-Type': 'application/json' },
    });
  } catch (err) {
    const message = err instanceof Error ? err.message : 'Upload failed';
    return new Response(JSON.stringify({ error: message }), {
      status: 400,
      headers: { 'Content-Type': 'application/json' },
    });
  }
};
