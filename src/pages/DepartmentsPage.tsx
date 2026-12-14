import { Link } from 'react-router-dom';
import { ArrowRight, ArrowUpRight, Headphones, Sparkles } from 'lucide-react';
import { byCategory, categories } from '../lib/products';
import { Section } from '../components/ui/Section';
import { SmartImage } from '../components/ui/SmartImage';

const spotlights = [
  {
    slug: 'laptops',
    eyebrow: 'Mobile Workstations',
    title: 'Laptops & Mobile Workstations',
    copy: 'Silicon, screens and chassis engineered for creators who move between desks.',
    image:
      'https://images.unsplash.com/photo-1496181133206-80ce9b88a853?auto=format&fit=crop&w=1200&q=80',
  },
  {
    slug: 'audio',
    eyebrow: 'High-Fidelity',
    title: 'Audio & Hi-Fi',
    copy: 'Reference headphones, earbuds and speakers tuned by the atelier’s acoustic lab.',
    image:
      'https://images.unsplash.com/photo-1505740420928-5e560c06d30e?auto=format&fit=crop&w=1200&q=80',
  },
];

export default function DepartmentsPage() {
  return (
    <div className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8">
      <div className="mb-10">
        <p className="text-xs font-semibold uppercase tracking-[0.25em] text-gold-600">
          The Directory
        </p>
        <h1 className="mt-2 text-3xl font-extrabold text-noir-950 sm:text-4xl">
          All Departments
        </h1>
        <p className="mt-2 max-w-xl text-[15px] text-noir-600">
          Six departments, each curated around a discipline. Explore spotlight
          collections or browse the full directory below.
        </p>
      </div>

      {/* Spotlight */}
      <div className="grid gap-6 md:grid-cols-2">
        {spotlights.map((s) => (
          <Link
            key={s.slug}
            to={`/products?category=${s.slug}`}
            className="group relative flex min-h-[320px] overflow-hidden rounded-3xl"
          >
            <SmartImage
              src={s.image}
              alt={s.title}
              className="absolute inset-0 h-full w-full object-cover transition-transform duration-700 group-hover:scale-105"
            />
            <div className="absolute inset-0 bg-gradient-to-t from-noir-950/85 via-noir-950/40 to-transparent" />
            <div className="relative mt-auto p-8">
              <p className="text-xs font-semibold uppercase tracking-[0.2em] text-gold-300">
                {s.eyebrow}
              </p>
              <h2 className="mt-2 text-2xl font-extrabold text-white sm:text-3xl">
                {s.title}
              </h2>
              <p className="mt-2 max-w-sm text-sm text-white/75">{s.copy}</p>
              <span className="mt-5 inline-flex items-center gap-2 text-sm font-semibold text-white">
                Shop collection
                <ArrowRight
                  size={16}
                  className="transition-transform group-hover:translate-x-1"
                />
              </span>
            </div>
          </Link>
        ))}
      </div>

      {/* Directory grid */}
      <div className="mt-14">
        <h2 className="mb-6 text-xl font-extrabold text-noir-950">
          Browse all departments
        </h2>
        <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {categories.map((cat) => {
            const items = byCategory(cat.slug);
            const topSeller = [...items].sort((a, b) => b.rating - a.rating)[0];
            return (
              <Link
                key={cat.slug}
                to={`/products?category=${cat.slug}`}
                className="group flex flex-col overflow-hidden rounded-2xl border border-noir-200/70 bg-white transition hover:-translate-y-1 hover:border-gold-400/50 hover:shadow-lg"
              >
                <div className="relative aspect-[16/9] overflow-hidden bg-mist-100">
                  <SmartImage
                    src={cat.image}
                    alt={cat.name}
                    className="h-full w-full object-cover transition-transform duration-700 group-hover:scale-105"
                  />
                  <span className="absolute right-3 top-3 flex items-center gap-1 rounded-full bg-white/90 px-2.5 py-1 text-[10px] font-bold uppercase tracking-wide text-noir-800 backdrop-blur">
                    {items.length} items
                  </span>
                </div>
                <div className="flex flex-1 flex-col p-5">
                  <div className="flex items-center justify-between">
                    <h3 className="text-lg font-bold text-noir-900 group-hover:text-gold-700">
                      {cat.name}
                    </h3>
                    <ArrowUpRight
                      size={18}
                      className="text-noir-400 transition group-hover:text-gold-600"
                    />
                  </div>
                  <p className="mt-1 text-sm text-noir-600">{cat.description}</p>
                  {topSeller && (
                    <p className="mt-4 text-xs text-noir-500">
                      <span className="font-semibold text-noir-700">Top seller:</span>{' '}
                      {topSeller.name}
                    </p>
                  )}
                </div>
              </Link>
            );
          })}
        </div>
      </div>

      {/* Concierge banner */}
      <Section className="mt-16 px-0">
        <div className="overflow-hidden rounded-3xl bg-noir-900 p-8 sm:p-12">
          <div className="flex flex-col items-start gap-6 sm:flex-row sm:items-center sm:justify-between">
            <div className="max-w-xl">
              <span className="inline-flex items-center gap-2 rounded-full bg-gold-400/15 px-3 py-1 text-xs font-semibold uppercase tracking-[0.2em] text-gold-300">
                <Sparkles size={13} /> Atelier Concierge
              </span>
              <h2 className="mt-4 text-2xl font-extrabold text-white sm:text-3xl">
                Not sure where to begin?
              </h2>
              <p className="mt-2 text-sm leading-relaxed text-white/70">
                Book a complimentary consultation with our concierge. We'll match you
                with the right instruments for your craft — no pressure, no upselling.
              </p>
            </div>
            <Link
              to="/profile"
              className="inline-flex shrink-0 items-center gap-2 rounded-full bg-gold-400 px-6 py-3.5 text-sm font-bold text-noir-950 transition hover:bg-gold-500"
            >
              <Headphones size={16} /> Book a consultation
            </Link>
          </div>
        </div>
      </Section>
    </div>
  );
}
