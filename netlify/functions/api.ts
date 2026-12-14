import jwt from 'jsonwebtoken';
import { OAuth2Client } from 'google-auth-library';
import { products, categories, getProduct } from '../../src/lib/products';

const CLIENT_ID = process.env.GOOGLE_CLIENT_ID || process.env.VITE_GOOGLE_CLIENT_ID;
const CLIENT_SECRET = process.env.GOOGLE_CLIENT_SECRET;
const REDIRECT_URI = process.env.GOOGLE_REDIRECT_URI || '';
const FRONTEND_URL = process.env.FRONTEND_URL || '';
const JWT_SECRET = process.env.JWT_SECRET || 'lecman-dev-secret-change-me';

const CORS = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Methods': 'GET,OPTIONS',
  'Access-Control-Allow-Headers': 'Content-Type',
};

const json = (statusCode: number, body: unknown) => ({
  statusCode,
  headers: { 'Content-Type': 'application/json', ...CORS },
  body: JSON.stringify(body),
});

const redirect = (location: string) => ({
  statusCode: 302,
  headers: { Location: location, ...CORS },
  body: '',
});

const subPath = (event: { path?: string }): string => {
  let p = event.path || '/';
  p = p.replace(/^\/\.netlify\/functions\/api/, '');
  p = p.replace(/^\/api/, '');
  if (!p.startsWith('/')) p = '/' + p;
  return p.replace(/\/+$/, '') || '/';
};

export const handler = async (event: {
  httpMethod?: string;
  path?: string;
  queryStringParameters?: Record<string, string> | null;
}) => {
  const method = event.httpMethod || 'GET';
  const path = subPath(event);
  const q = event.queryStringParameters || {};

  if (method === 'OPTIONS') return { statusCode: 204, headers: CORS, body: '' };

  try {
    // ---- Google OAuth: start ----
    if (path === '/auth/google' && method === 'GET') {
      if (!CLIENT_ID || !CLIENT_SECRET || !REDIRECT_URI) {
        return redirect(
          `${FRONTEND_URL || ''}/profile?error=${encodeURIComponent(
            'Google sign-in is not configured on this deployment',
          )}`,
        );
      }
      const client = new OAuth2Client(CLIENT_ID, CLIENT_SECRET, REDIRECT_URI);
      const url = client.generateAuthUrl({
        access_type: 'offline',
        scope: ['profile', 'email', 'openid'],
        prompt: 'consent',
      });
      return redirect(url);
    }

    // ---- Google OAuth: callback ----
    if (path === '/auth/google/callback' && method === 'GET') {
      const { code, error } = q;
      if (error) {
        return redirect(
          `${FRONTEND_URL || ''}/profile?error=${encodeURIComponent('Google sign-in was cancelled')}`,
        );
      }
      if (!code) {
        return redirect(
          `${FRONTEND_URL || ''}/profile?error=${encodeURIComponent('No authorization code received')}`,
        );
      }
      const client = new OAuth2Client(CLIENT_ID, CLIENT_SECRET, REDIRECT_URI);
      const { tokens } = await client.getToken(code);
      if (!tokens.id_token) throw new Error('No id_token returned by Google');

      // Manual JWT decode (per GOOGLE_OAUTH_FIX_GUIDE.md) — avoids the
      // verifyIdToken() certificate fetch that fails on some networks.
      const payload = JSON.parse(
        Buffer.from(tokens.id_token.split('.')[1], 'base64').toString(),
      ) as { email?: string; name?: string; picture?: string; sub?: string };

      const name = payload.name || payload.email?.split('@')[0] || 'Google User';
      const nameParts = name.split(' ');
      const user = {
        id: payload.sub || `google-${Date.now()}`,
        name,
        firstName: nameParts[0],
        lastName: nameParts.slice(1).join(' ') || 'User',
        email: payload.email || '',
        avatar: payload.picture || '',
        membership: 'Atelier Member',
        since: String(new Date().getFullYear()),
      };
      const token = jwt.sign(
        { userId: user.id, email: user.email },
        JWT_SECRET,
        { expiresIn: '30d' },
      );
      const userParam = encodeURIComponent(JSON.stringify(user));
      return redirect(
        `${FRONTEND_URL || ''}/auth/callback?token=${token}&user=${userParam}`,
      );
    }

    // ---- Products list ----
    if (path === '/products' && method === 'GET') {
      let list = products;
      if (q.category) list = list.filter((p) => p.category === q.category);
      if (q.brand)
        list = list.filter((p) => p.brand.toLowerCase() === q.brand!.toLowerCase());
      if (q.search) {
        const s = q.search.toLowerCase();
        list = list.filter((p) =>
          `${p.name} ${p.brand} ${p.description}`.toLowerCase().includes(s),
        );
      }
      const total = list.length;
      const limit = q.limit ? parseInt(q.limit, 10) : total;
      const page = q.page ? parseInt(q.page, 10) : 1;
      const start = (page - 1) * limit;
      const paged = limit >= total ? list : list.slice(start, start + limit);
      return json(200, {
        products: paged,
        total,
        pagination: {
          currentPage: page,
          totalPages: Math.max(1, Math.ceil(total / (limit || 1))),
          totalProducts: total,
        },
      });
    }

    // ---- Single product ----
    const single = path.match(/^\/products\/(.+)$/);
    if (single && method === 'GET') {
      const product = getProduct(decodeURIComponent(single[1]));
      if (!product) return json(404, { error: 'Product not found' });
      return json(200, product);
    }

    // ---- Categories ----
    if (path === '/categories' && method === 'GET') {
      const cats = categories.map((c) => ({
        id: c.slug,
        slug: c.slug,
        name: c.name,
        tagline: c.tagline,
        description: c.description,
        productCount: products.filter((p) => p.category === c.slug).length,
      }));
      return json(200, { categories: cats });
    }

    if (path === '/' || path === '') {
      return json(200, {
        message: 'The Lecman Store API',
        status: 'running',
        endpoints: ['/api/products', '/api/products/:id', '/api/categories', '/api/auth/google'],
      });
    }

    return json(404, { error: 'Not found', path });
  } catch (err) {
    return json(500, {
      error: 'Server error',
      details: err instanceof Error ? err.message : String(err),
    });
  }
};
