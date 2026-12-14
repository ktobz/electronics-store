import { Link } from 'react-router-dom';
import { Instagram, Mail, MapPin, Twitter, Youtube } from 'lucide-react';

const columns = [
  {
    title: 'Explore',
    links: [
      { label: 'Products', to: '/products' },
      { label: 'Departments', to: '/departments' },
      { label: 'Atelier Journal', to: '/journal' },
      { label: 'Search', to: '/search' },
    ],
  },
  {
    title: 'Atelier',
    links: [
      { label: 'Our Story', to: '/journal' },
      { label: 'Account', to: '/profile' },
      { label: 'Orders', to: '/orders/demo' },
      { label: 'Wishlist', to: '/profile' },
    ],
  },
  {
    title: 'Legal',
    links: [
      { label: 'Privacy Policy', to: '/profile' },
      { label: 'Terms of Service', to: '/profile' },
      { label: 'Shipping & Returns', to: '/orders/demo' },
      { label: 'Contact', to: '/profile' },
    ],
  },
];

export function Footer() {
  return (
    <footer className="mt-24 border-t border-noir-200/70 bg-mist-100">
      <div className="mx-auto max-w-7xl px-4 py-16 sm:px-6 lg:px-8">
        <div className="grid gap-12 lg:grid-cols-[1.4fr_repeat(3,1fr)]">
          <div>
            <span className="font-display text-2xl font-extrabold tracking-[0.3em] text-noir-950">
              LECMAN
            </span>
            <p className="mt-4 max-w-xs text-sm leading-relaxed text-noir-600">
              The Digital Atelier. Precision tech, curated for craft — a considered
              collection of instruments for people who care about the details.
            </p>
            <div className="mt-6 flex items-center gap-3 text-noir-500">
              <Instagram size={18} />
              <Twitter size={18} />
              <Youtube size={18} />
              <Mail size={18} />
            </div>
          </div>

          {columns.map((col) => (
            <div key={col.title}>
              <h4 className="text-xs font-bold uppercase tracking-[0.2em] text-noir-900">
                {col.title}
              </h4>
              <ul className="mt-4 space-y-3">
                {col.links.map((l) => (
                  <li key={l.label}>
                    <Link
                      to={l.to}
                      className="text-sm text-noir-600 transition hover:text-gold-700"
                    >
                      {l.label}
                    </Link>
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </div>

        <div className="mt-14 flex flex-col gap-4 border-t border-noir-200/70 pt-8 text-sm text-noir-500 sm:flex-row sm:items-center sm:justify-between">
          <p>© 2025 The Lecman Store. All rights reserved.</p>
          <p className="flex items-center gap-2">
            <MapPin size={15} />
            Crafted with care in Lagos &amp; London
          </p>
        </div>
      </div>
    </footer>
  );
}
