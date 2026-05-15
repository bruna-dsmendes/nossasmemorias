export default async function (req) {
    if (req.method !== 'POST') {
        return new Response('Method Not Allowed', { status: 405 });
    }

    let body;
    try {
        body = await req.json();
    } catch {
        return Response.json({ ok: false, error: 'Invalid JSON' }, { status: 400 });
    }

    const { password } = body;
    const adminPassword = process.env.SENHA_ADMIN;

    if (!adminPassword) {
        return Response.json({ ok: false, error: 'Not configured' }, { status: 503 });
    }

    if (typeof password !== 'string' || password.length === 0) {
        return Response.json({ ok: false }, { status: 400 });
    }

    if (password === adminPassword) {
        return Response.json({ ok: true });
    }

    return Response.json({ ok: false }, { status: 401 });
}

export const config = { path: '/api/verify-admin' };
