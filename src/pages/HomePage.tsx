import { useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight, ChevronLeft, ChevronRight, Quote, Star } from 'lucide-react';
import {
  byCategory,
  categories,
  featuredProducts,
  journalPosts,
  testimonials,
} from '../lib/products';
import { ProductCard } from '../components/ui/ProductCard';
import { Section, SectionHeading } from '../components/ui/Section';
import { SmartImage } from '../components/ui/SmartImage';
import { formatDate } from '../lib/format';

const HERO_IMG =
  'https://images.unsplash.com/photo-1498050108023-c5249f4df085?auto=format&fit=crop&w=1600&q=80';

function Testimonials() {
  const [index, setIndex] = useState(0);
  const total = testimonials.length;
  const current = testimonials[index];

  return (
    <Section className="py-16 sm:py-24">
      <div className="rounded-3xl bg-mist-100 px-6 py-12 sm:px-14 sm:py-16">
        <div className="mx-auto max-w-3xl text-center">
          <p className="mb-2 text-xs font-semibold uppercase tracking-[0.25em] text-gold-600">
            Verified Customer Experiences
          </p>
          <Quote className="mx-auto mb-6 h-8 w-8 text-gold-400" />
          <blockquote
            key={current.id}
            className="animate-fade-in text-xl font-medium leading-relaxed text-noir-900 sm:text-2xl"
          >
            “{current.quote}”
          </blockquote>

          <div className="mt-8 flex items-center justify-center gap-1">
            {[1, 2, 3, 4, 5].map((i) => (
              <Star
                key={i}
                size={16}
                className={i <= current.rating ? 'text-gold-500' : 'text-noir-200'}
                fill="currentColor"
              />
            ))}
          </div>

          <div className="mt-5 flex items-center justify-center gap-3">
            <SmartImage
              src={current.avatar}
              alt={current.name}
              className="h-11 w-11 rounded-full object-cover"
            />
            <div className="text-left">
              <p className="text-sm font-bold text-noir-900">{current.name}</p>
              <p className="text-xs text-noir-500">{current.role}</p>
            </div>
          </div>

          <div className="mt-8 flex items-center justify-center gap-4">
            <button
              type="button"
              aria-label="Previous testimonial"
              onClick={() => setIndex((i) => (i - 1 + total) % total)}
              className="flex h-10 w-10 items-center justify-center rounded-full border border-noir-200 bg-white text-noir-700 transition hover:border-gold-400 hover:text-gold-700"
            >
              <ChevronLeft size={18} />
            </button>
            <div className="flex items-center gap-2">
              {testimonials.map((t, i) => (
                <button
                  key={t.id}
                  type="button"
                  aria-label={`Go to testimonial ${i + 1}`}
                  onClick={() => setIndex(i)}
                  className={`h-2 rounded-full transition-all ${
                    i === index ? 'w-6 bg-gold-500' : 'w-2 bg-noir-300'
                  }`}
                />
              ))}
            </div>
            <button
              type="button"
              aria-label="Next testimonial"
              onClick={() => setIndex((i) => (i + 1) % total)}
              className="flex h-10 w-10 items-center justify-center rounded-full border border-noir-200 bg-white text-noir-700 transition hover:border-gold-400 hover:text-gold-700"
            >
              <ChevronRight size={18} />
            </button>
          </div>
        </div>
      </div>
    </Section>
  );
}

export default function HomePage() {
  const featured = useMemo(() => featuredProducts().slice(0, 8), []);
  const latestPosts = useMemo(() => journalPosts.slice(0, 3), []);

  return (
    <div>
      {/* Hero */}
      <section className="relative isolate overflow-hidden">
        <div className="absolute inset-0 bg-noir-950" />
        <img
          src={HERO_IMG}
          alt="The Lecman Store atelier"
          className="absolute inset-0 h-full w-full object-cover opacity-80"
          onError={(e) => {
            (e.currentTarget as HTMLImageElement).style.display = 'none';
          }}
        />
        <div className="absolute inset-0 bg-gradient-to-r from-black/85 via-black/55 to-transparent" />
        <div className="absolute inset-0 bg-gradient-to-t from-black/60 via-transparent to-transparent" />

        <div className="relative mx-auto flex min-h-[540px] max-w-7xl flex-col justify-center px-4 py-24 sm:px-6 lg:min-h-[620px] lg:px-8">
          <div className="max-w-2xl animate-fade-up">
            <span className="inline-flex items-center gap-2 rounded-full border border-white/20 bg-white/10 px-4 py-1.5 text-[11px] font-semibold uppercase tracking-[0.2em] text-gold-200 backdrop-blur">
              <Star size={12} fill="currentColor" /> The Digital Atelier
            </span>
            <h1 className="mt-6 text-4xl font-extrabold leading-[1.05] text-white sm:text-5xl lg:text-6xl">
              Precision Tech,
              <br />
              Curated for Craft.
            </h1>
            <p className="mt-5 max-w-lg text-base leading-relaxed text-white/80 sm:text-lg">
              A considered collection of instruments — laptops, audio, cameras and
              more — selected for people who care about the details.
            </p>
            <div className="mt-9 flex flex-wrap items-center gap-4">
              <Link
                to="/products"
                className="group inline-flex items-center gap-2 rounded-full bg-gold-400 px-7 py-3.5 text-sm font-bold text-noir-950 transition hover:bg-gold-500"
              >
                Explore Collection
                <ArrowRight
                  size={16}
                  className="transition-transform group-hover:translate-x-1"
                />
              </Link>
              <Link
                to="/journal"
                className="inline-flex items-center gap-2 rounded-full border border-white/30 px-7 py-3.5 text-sm font-semibold text-white transition hover:bg-white/10"
              >
                Read the Journal
              </Link>
            </div>
          </div>
        </div>
      </section>

      {/* Departments */}
      <Section className="py-16 sm:py-24">
        <SectionHeading
          eyebrow="Shop by Department"
          title="Find your instrument"
          description="Six curated departments, each stocked with pieces chosen by our atelier."
          action={{ label: 'All departments', to: '/departments' }}
        />
        <div className="mt-10 grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-6">
          {categories.map((cat) => {
            const count = byCategory(cat.slug).length;
            return (
              <Link
                key={cat.slug}
                to={`/products?category=${cat.slug}`}
                className="group relative flex flex-col overflow-hidden rounded-2xl border border-noir-200/70 bg-white transition hover:-translate-y-1 hover:border-gold-400/50 hover:shadow-lg"
              >
                <div className="relative aspect-[4/3] overflow-hidden bg-mist-100">
                  <SmartImage
                    src={cat.image}
                    alt={cat.name}
                    className="h-full w-full object-cover transition-transform duration-700 group-hover:scale-110"
                  />
                </div>
                <div className="p-3.5">
                  <p className="text-sm font-bold text-noir-900 group-hover:text-gold-700">
                    {cat.name}
                  </p>
                  <p className="mt-0.5 text-xs text-noir-500">{count} instruments</p>
                </div>
              </Link>
            );
          })}
        </div>
      </Section>

      {/* Featured */}
      <Section className="pb-4">
        <SectionHeading
          eyebrow="Featured Products"
          title="Atelier selections"
          description="This week's most considered pieces, hand-picked by our curators."
          action={{ label: 'View all products', to: '/products' }}
        />
        <div className="mt-10 grid grid-cols-2 gap-4 md:grid-cols-3 lg:grid-cols-4">
          {featured.map((p) => (
            <ProductCard key={p.id} product={p} />
          ))}
        </div>
      </Section>

      {/* Testimonials */}
      <Testimonials />

      {/* Journal */}
      <Section className="pb-8">
        <SectionHeading
          eyebrow="Tech Insights & News"
          title="Atelier Journal"
          description="Field notes on design, engineering and the craft of good tools."
          action={{ label: 'Read all articles', to: '/journal' }}
        />
        <div className="mt-10 grid gap-6 md:grid-cols-3">
          {latestPosts.map((post) => (
            <Link
              key={post.id}
              to="/journal"
              className="group flex flex-col overflow-hidden rounded-2xl border border-noir-200/70 bg-white transition hover:-translate-y-1 hover:shadow-lg"
            >
              <div className="relative h-52 overflow-hidden bg-mist-100">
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
                <p className="mt-2 line-clamp-2 text-sm text-noir-600">
                  {post.excerpt}
                </p>
                <p className="mt-auto pt-4 text-xs font-medium text-noir-400">
                  {formatDate(post.date)} · {post.readTime}
                </p>
              </div>
            </Link>
          ))}
        </div>
      </Section>
    </div>
  );
}
