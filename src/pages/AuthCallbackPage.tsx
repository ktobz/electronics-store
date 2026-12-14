import { useEffect } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import { useStore } from '../store/useStore';

export default function AuthCallbackPage() {
  const [params] = useSearchParams();
  const navigate = useNavigate();
  const signIn = useStore((s) => s.signIn);

  useEffect(() => {
    const token = params.get('token');
    const raw = params.get('user');
    if (token && raw) {
      try {
        const u = JSON.parse(decodeURIComponent(raw));
        signIn({
          id: u.id || u.email || 'google-user',
          name:
            u.name ||
            `${u.firstName ?? ''} ${u.lastName ?? ''}`.trim() ||
            u.email ||
            'Atelier Member',
          email: u.email || '',
          avatar: u.avatar || '',
          membership: u.membership || 'Atelier Member',
          since: u.since || String(new Date().getFullYear()),
        });
        try {
          localStorage.setItem('lecman-token', token);
        } catch {
          /* ignore storage errors */
        }
      } catch {
        /* ignore malformed payload */
      }
    }
    navigate('/profile', { replace: true });
  }, [params, navigate, signIn]);

  return (
    <div className="mx-auto flex min-h-[50vh] max-w-md flex-col items-center justify-center gap-4 px-6 text-center">
      <span className="font-display text-2xl font-extrabold tracking-[0.3em] text-noir-950">
        LECMAN
      </span>
      <p className="text-noir-600">Completing sign-in…</p>
    </div>
  );
}
