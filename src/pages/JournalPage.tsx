import { useMemo, useState } from 'react';
import { ArrowRight, Mail } from 'lucide-react';
import { journalPosts } from '../lib/products';
import { formatDate } from '../lib/format';
import { SmartImage } from '../components/ui/SmartImage';

const filters = ['All', 'Design', 'Engineering', 'Acoustics', 'Photography'] as const;

export default function JournalPage() {
  const [active, setActive] = useState<(typeof filters)[number]>('All');

  const filtered = useMemo(
    () =>
      active === 'All'
        ? journalPosts
        : journalPosts.filter((p) => p.category === active),
    [active],
  );

  const [lead, ...rest] = filtered;

  return (
    <div className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8">
      <div className="mb-8">
        <p className="text-xs font-semibold uppercase tracking-[0.25em] text-gold-600">
          News &amp; Insights
        </p>
        <h1 className="mt-2 text-3xl font-extrabold text-noir-950 sm:text-4xl">
          The Atelier Journal
        </h1>
        <p className="mt-2 max-w-xl text-[15px] text-noir-600">
          Field notes on design, engineering, acoustics and photography — written by the
          people who build and live with these instruments.
        </p>
      </div>

      {/* Filter pills */}
      <div className="mb-10 flex flex-wrap gap-2">
        {filters.map((f) => (
          <button
            key={f}
            type="button"
            onClick={() => setActive(f)}
            className={`rounded-full px-4 py-2 text-sm font-semibold transition ${
              active === f
                ? 'bg-noir-900 text-white'
                : 'border border-noir-200 text-noir-700 hover:border-noir-300'
            }`}
          >
            {f}
          </button>
        ))}
      </div>

      {/* Lead story */}
      {lead && (
        <article className="group mb-12 grid gap-6 overflow-hidden rounded-3xl border border-noir-200/70 bg-white lg:grid-cols-2">
          <div className="relative h-64 overflow-hidden bg-mist-100 lg:h-full">
            <SmartImage
              src={lead.image}
              alt={lead.title}
              className="h-full w-full object-cover transition-transform duration-700 group-hover:scale-105"
            />
            <span className="absolute left-4 top-4 rounded-full bg-white/90 px-3 py-1 text-[10px] font-bold uppercase tracking-wide text-gold-700 backdrop-blur">
              {lead.category}
            </span>
          </div>
          <div className="flex flex-col justify-center p-7 sm:p-10">
            <span className="text-xs font-semibold uppercase tracking-[0.2em] text-gold-600">
              Featured Story
            </span>
            <h2 className="mt-3 text-2xl font-extrabold leading-tight text-noir-950 sm:text-3xl">
              {lead.title}
            </h2>
            <p className="mt-3 text-[15px] leading-relaxed text-noir-600">
              {lead.excerpt}
            </p>
            <div className="mt-6 flex items-center gap-3 text-sm text-noir-500">
              <span className="font-semibold text-noir-800">{lead.author}</span>
              <span>·</span>
              <span>{formatDate(lead.date)}</span>
              <span>·</span>
              <span>{lead.readTime}</span>
            </div>
            <span className="mt-6 inline-flex items-center gap-2 text-sm font-bold text-noir-900">
              Read story <ArrowRight size={16} className="transition-transform group-hover:translate-x-1" />
            </span>
          </div>
        </article>
      )}

      {/* Grid */}
      <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
        {rest.map((post) => (
          <article
            key={post.id}
            className="group flex flex-col overflow-hidden rounded-2xl border border-noir-200/70 bg-white transition hover:-translate-y-1 hover:shadow-lg"
          >
            <div className="relative h-48 overflow-hidden bg-mist-100">
              <SmartImage
                src={post.image}
                alt={post.title}
                className="h-full w-full object-cover transition-transform duration-700 group-hover:scale-105"
              />
              <span className="absolute left-3 top-3 rounded-full bg-white/90 px-2.5 py-1 text-[10px] font-bold uppercase tracking-wide text-gold-700 backdrop-blur">
                {post.category}
              </span>
            </div>
            <div className="flex flex-1 flex-col p-5">
              <h3 className="line-clamp-2 text-lg font-bold leading-snug text-noir-900 group-hover:text-gold-700">
                {post.title}
              </h3>
              <p className="mt-2 line-clamp-2 text-sm text-noir-600">{post.excerpt}</p>
              <p className="mt-auto pt-4 text-xs text-noir-400">
                {formatDate(post.date)} · {post.readTime}
              </p>
            </div>
          </article>
        ))}
      </div>

      {rest.length === 0 && (
        <p className="mt-10 text-center text-noir-500">
          No stories in this category yet — check back soon.
        </p>
      )}

      {/* Newsletter */}
      <div className="mt-16 overflow-hidden rounded-3xl bg-noir-900 p-8 sm:p-12">
        <div className="mx-auto max-w-xl text-center">
          <Mail className="mx-auto h-8 w-8 text-gold-400" />
          <h2 className="mt-4 text-2xl font-extrabold text-white sm:text-3xl">
            Join the Atelier Dispatch
          </h2>
          <p className="mt-2 text-sm text-white/70">
            Occasional notes on new arrivals, design thinking and the craft behind the
            products. No noise, ever.
          </p>
          <form
            onSubmit={(e) => e.preventDefault()}
            className="mx-auto mt-6 flex max-w-md flex-col gap-3 sm:flex-row"
          >
            <input
              type="email"
              required
              placeholder="you@example.com"
              className="flex-1 rounded-full border border-white/20 bg-white/10 px-5 py-3 text-sm text-white placeholder-white/50 outline-none focus:border-gold-400"
            />
            <button
              type="submit"
              className="rounded-full bg-gold-400 px-6 py-3 text-sm font-bold text-noir-950 transition hover:bg-gold-500"
            >
              Subscribe
            </button>
          </form>
        </div>
      </div>
    </div>
  );
}
