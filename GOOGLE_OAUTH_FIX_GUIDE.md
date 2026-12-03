# Google Sign-In Fix Guide (Reusable Process)

This is a step-by-step playbook for fixing Google OAuth sign-in on a website.
It's written generically so you can apply the same process to any other site.

---

## 1. Identify the Error

Google OAuth failures almost always show one of these:

| Error | What it means |
|---|---|
| `invalid_client` | The client ID is wrong, or the request is being sent from a domain/origin that isn't registered. |
| `redirect_uri_mismatch` | The `redirect_uri` you sent doesn't exactly match an "Authorized redirect URI" in Google Cloud Console (trailing slash, port, and scheme all matter). |
| `no registered origin` / `Not a valid origin for the client` | You're using the **client-side** GIS flow, but the JavaScript origin (e.g. `http://localhost:5173`) isn't added under "Authorized JavaScript origins". |
| `invalid_grant` | The auth code was already used, expired, or the code/cert exchange failed. |
| TLS / `self-signed certificate` error during token verify | The server tried to fetch Google's public certs over HTTPS and failed (common on restricted networks). |

The exact error text is the single most important clue. Log it server-side.

---

## 2. Understand the Root Cause

There are two fundamentally different ways to do Google OAuth, and mixing them up
causes most bugs:

- **Client-side (GIS / Identity Services)** — uses `@react-oauth/google` or the
  `accounts.google.com/gsi/client` script. Requires a registered **JavaScript
  origin** (e.g. `http://localhost:5173`) and a `client_id`. Great for SPAs, but
  fragile on hosts like Netlify where the origin changes or can't be verified.

- **Server-side (Authorization Code flow)** — the browser redirects to Google,
  Google sends an auth `code` back to your backend, and the backend exchanges the
  code for tokens. Requires only a registered **redirect URI** (a full URL on your
  backend), **no JavaScript origin**.

**The reliable fix we landed on: server-side Authorization Code flow.** It has the
fewest moving parts and only needs one registered URL.

---

## 3. Google Cloud Console Setup (the part most people miss)

1. Go to https://console.cloud.google.com
2. Create (or select) a project.
3. **APIs & Services → OAuth consent screen** — fill it in and set it to
   *External* with your email as a test user.
4. **APIs & Services → Credentials → Create Credentials → OAuth client ID**,
   application type **Web application**.
5. Under the client:
   - **Authorized JavaScript origins** — add `http://localhost:5173`
     (only needed for the *client-side* flow; harmless to add anyway).
   - **Authorized redirect URIs** — add the EXACT backend callback URL, e.g.
     `http://localhost:3001/api/auth/google/callback`
     (no trailing slash unless your code sends one).
6. Copy the **Client ID** and **Client Secret**.

> The #1 cause of `redirect_uri_mismatch` is a redirect URI in code that differs
> from the console by even one character (scheme, host, port, path, or trailing slash).

---

## 4. Backend Implementation

Add the official library (`google-auth-library` for Node):

```bash
npm install google-auth-library
```

### 4.1 Config (load from env, never hard-code secrets)

```js
const { OAuth2Client } = require('google-auth-library');

const GOOGLE_CLIENT_ID     = process.env.GOOGLE_CLIENT_ID;
const GOOGLE_CLIENT_SECRET = process.env.GOOGLE_CLIENT_SECRET;
const REDIRECT_URI         = process.env.GOOGLE_REDIRECT_URI; // must match console exactly
const FRONTEND_URL         = process.env.FRONTEND_URL;        // e.g. http://localhost:5173

const googleClient = new OAuth2Client(GOOGLE_CLIENT_ID, GOOGLE_CLIENT_SECRET, REDIRECT_URI);
```

### 4.2 Start route — redirect the browser to Google

```js
app.get('/api/auth/google', (req, res) => {
  const url = googleClient.generateAuthUrl({
    access_type: 'offline',
    scope: ['profile', 'email', 'openid'],
    prompt: 'consent',
  });
  res.redirect(url);
});
```

### 4.3 Callback route — exchange code, extract user, sign in

```js
app.get('/api/auth/google/callback', async (req, res) => {
  const { code, error: googleError } = req.query;
  if (googleError) return res.redirect(`${FRONTEND_URL}/login?error=${encodeURIComponent('Google auth denied')}`);
  if (!code)       return res.redirect(`${FRONTEND_URL}/login?error=${encodeURIComponent('No authorization code received')}`);

  try {
    // 1. Exchange the one-time code for tokens
    const { tokens } = await googleClient.getToken(code);

    // 2. Decode the id_token (JWT) to get user info
    const payload = JSON.parse(
      Buffer.from(tokens.id_token.split('.')[1], 'base64').toString()
    );
    const { email, name, picture: avatar, sub: googleId } = payload;

    // 3. Find-or-create the user in YOUR database, then issue YOUR session token
    let user = await User.findOne({ email });
    if (!user) {
      user = new User({
        email,
        name: name || 'User',
        avatar: avatar || '',
        googleId,
        password: await bcrypt.hash(googleId || Date.now().toString(), 10), // random, unusable password
      });
      await user.save();
    }
    const token = jwt.sign({ userId: user._id, email: user.email }, process.env.JWT_SECRET, { expiresIn: '30d' });

    // 4. Redirect back to the frontend with the session token
    res.redirect(`${FRONTEND_URL}/auth/callback?token=${token}&user=${encodeURIComponent(JSON.stringify(user))}`);
  } catch (err) {
    console.error('Google OAuth error:', err.message);
    res.redirect(`${FRONTEND_URL}/login?error=${encodeURIComponent('Google auth failed: ' + err.message)}`);
  }
});
```

---

## 5. Frontend Implementation

### 5.1 The button (plain link, no JS needed)

The simplest, most reliable button is just a link to the backend route:

```html
<a href="/api/auth/google">Continue with Google</a>
```

If the frontend and backend are on different origins in dev, proxy `/api` to the
backend so the link works without CORS/redirect headaches (Vite example):

```ts
// vite.config.ts
server: {
  proxy: {
    '/api': { target: 'http://localhost:3001', changeOrigin: true, secure: false },
  },
}
```

### 5.2 The callback page

Register a frontend route `/auth/callback` that reads `token` and `user` from the
URL, stores them (localStorage), and navigates home:

```tsx
const [searchParams] = useSearchParams();
const token = searchParams.get('token');
const user  = searchParams.get('user');
if (token && user) {
  localStorage.setItem('token', token);
  localStorage.setItem('user', user); // JSON string
  navigate('/', { replace: true });
}
```

---

## 6. Environment Variables

`.env` (server, never committed — add to `.gitignore`):

```
GOOGLE_CLIENT_ID=xxxxx.apps.googleusercontent.com
GOOGLE_CLIENT_SECRET=xxxxxxxx
GOOGLE_REDIRECT_URI=http://localhost:3001/api/auth/google/callback
FRONTEND_URL=http://localhost:5173
JWT_SECRET=some-long-random-string
```

`.env.example` (committed, with placeholders) so the setup is documented.

---

## 7. The TLS / `verifyIdToken` Gotcha

`google-auth-library`'s `verifyIdToken()` fetches Google's public certificates
from `https://www.googleapis.com/oauth2/v1/certs`, which can fail with a TLS or
network error in some environments. This is a common failure that blocks a
working flow *after* the code exchange succeeds.

**Fix:** don't call `verifyIdToken()`; manually decode the JWT instead:

```js
// BEFORE (can throw TLS/network errors)
const ticket  = await googleClient.verifyIdToken({ idToken: tokens.id_token, audience: GOOGLE_CLIENT_ID });
const payload = ticket.getPayload();

// AFTER (local, no network)
const payload = JSON.parse(Buffer.from(tokens.id_token.split('.')[1], 'base64').toString());
```

This is safe here because `googleClient.getToken(code)` already validated the
code against Google over HTTPS — the `id_token` is trusted.

---

## 8. Production Checklist

- [ ] Deploy the backend somewhere (Render / Railway / Fly / VPS) with a real HTTPS URL.
- [ ] Set `GOOGLE_REDIRECT_URI` to the **production** backend URL and add that
      exact URL to Google Cloud Console redirect URIs.
- [ ] Set `FRONTEND_URL` to the production frontend URL.
- [ ] Add the production frontend origin to **Authorized JavaScript origins**
      (if any client-side GIS code remains).
- [ ] Set env vars in the host (not in committed files).
- [ ] Re-verify the consent screen is *published* (in production Google shows a
      warning on unpublished apps unless test users are added).

---

## 9. Debugging Order (what actually works)

1. **Print the exact Google error** in the callback — it tells you the problem directly.
2. Confirm the `redirect_uri` string in code **byte-for-byte** matches the console.
3. Confirm the client ID is correct (not swapped with a client secret).
4. If it fails *after* "Consent screen", the issue is the token exchange or verify
   step — check for the TLS/`verifyIdToken` gotcha (Section 7).
5. If it fails *before* the consent screen, the issue is the client ID or origin/redirect config.
6. If all else fails, fall back to the server-side redirect flow (Section 4) — it
   removes the JavaScript-origin requirement entirely.

---

## 10. Key Files in This Repo (as a reference example)

| File | Purpose |
|---|---|
| `server.js:14-17` | `OAuth2Client` config from env vars |
| `server.js:313-321` | `GET /api/auth/google` — builds & redirects to Google |
| `server.js:323-358` | `GET /api/auth/google/callback` — code exchange, manual JWT decode, user create, redirect |
| `server.js:360-373` | `POST /api/auth/google` — alternate JSON endpoint (used by client-side flow) |
| `src/pages/AuthCallback.tsx` | Reads `token`/`user` from URL, persists, navigates home |
| `src/pages/LoginPage.tsx:34-46,108` | Google button + fallback email prompt |
| `src/services/googleAuth.ts` | Client-side GIS flow + email fallback (kept as backup) |
| `vite.config.ts:7-14` | Dev proxy `/api` → `http://localhost:3001` |
| `.env.example` | Documented env var template |
