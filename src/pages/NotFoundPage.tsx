import { Link } from 'react-router-dom';
import { ArrowLeft } from 'lucide-react';

export default function NotFoundPage() {
  return (
    <div className="mx-auto flex min-h-[60vh] max-w-md flex-col items-center justify-center gap-5 px-6 text-center">
      <span className="font-display text-6xl font-extrabold tracking-[0.2em] text-noir-200">
        404
      </span>
      <h1 className="text-2xl font-extrabold text-noir-950">Page not found</h1>
      <p className="text-noir-600">
        The page you’re looking for doesn’t exist or has moved.
      </p>
      <Link
        to="/"
        className="inline-flex items-center gap-2 rounded-full bg-gold-400 px-6 py-3 text-sm font-bold text-noir-950 transition hover:bg-gold-500"
      >
        <ArrowLeft size={16} /> Back to home
      </Link>
    </div>
  );
}
