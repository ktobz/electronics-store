import { useEffect, useState } from 'react';
import { createPortal } from 'react-dom';
import { Link, NavLink } from 'react-router-dom';
import { Menu, Search, ShoppingBag, User, X } from 'lucide-react';
import { cartCount, useStore } from '../../store/useStore';

const links = [
  { to: '/', label: 'Home' },
  { to: '/products', label: 'Products' },
  { to: '/departments', label: 'Departments' },
  { to: '/journal', label: 'Journal' },
];

export function Header() {
  const cart = useStore((s) => s.cart);
  const count = cartCount(cart);
  const [open, setOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 8);
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  // Lock body scroll + close on Escape while the mobile menu is open.
  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setOpen(false);
    };
    document.addEventListener('keydown', onKey);
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    return () => {
      document.removeEventListener('keydown', onKey);
      document.body.style.overflow = prevOverflow;
    };
  }, [open]);

  const navClass = ({ isActive }: { isActive: boolean }) =>
    `text-sm font-medium transition-colors ${
      isActive ? 'text-noir-900' : 'text-noir-500 hover:text-noir-900'
    }`;

  return (
    <header
      className={`sticky top-0 z-40 border-b transition-all ${
        scrolled
          ? 'border-noir-200/70 bg-white/90 backdrop-blur-2xl shadow-[0_1px_0_rgba(0,0,0,0.04)]'
          : 'border-transparent bg-white/80 backdrop-blur-xl'
      }`}
    >
      <div className="mx-auto flex h-16 max-w-7xl items-center justify-between gap-4 px-4 sm:px-6 lg:px-8">
        <div className="flex items-center gap-3">
          <button
            type="button"
            className="inline-flex h-10 w-10 items-center justify-center rounded-full text-noir-700 hover:bg-mist-100 lg:hidden"
            aria-label="Open menu"
            aria-expanded={open}
            onClick={() => setOpen(true)}
          >
            <Menu size={20} />
          </button>
          <Link
            to="/"
            className="font-display text-xl font-extrabold tracking-[0.35em] text-noir-950 sm:text-2xl"
          >
            LECMAN
          </Link>
        </div>

        <nav className="hidden items-center gap-8 lg:flex">
          {links.map((l) => (
            <NavLink key={l.to} to={l.to} className={navClass} end={l.to === '/'}>
              {l.label}
            </NavLink>
          ))}
        </nav>

        <div className="flex items-center gap-1 sm:gap-2">
          <Link
            to="/search"
            aria-label="Search"
            className="inline-flex h-10 w-10 items-center justify-center rounded-full text-noir-700 transition hover:bg-mist-100"
          >
            <Search size={19} />
          </Link>
          <Link
            to="/cart"
            aria-label="Cart"
            className="relative inline-flex h-10 w-10 items-center justify-center rounded-full text-noir-700 transition hover:bg-mist-100"
          >
            <ShoppingBag size={19} />
            {count > 0 && (
              <span className="absolute -right-0.5 -top-0.5 flex h-5 min-w-5 items-center justify-center rounded-full bg-gold-400 px-1 text-[10px] font-bold text-noir-950">
                {count > 99 ? '99+' : count}
              </span>
            )}
          </Link>
          <Link
            to="/profile"
            aria-label="Profile"
            className="inline-flex h-10 w-10 items-center justify-center rounded-full text-noir-700 transition hover:bg-mist-100"
          >
            <User size={19} />
          </Link>
        </div>
      </div>

      {/* Mobile drawer — portaled to <body> so the header's backdrop-blur
          doesn't become the containing block for position:fixed. */}
      {open &&
        createPortal(
          <div className="fixed inset-0 z-[100] lg:hidden">
            <div
              className="absolute inset-0 bg-noir-950/40 backdrop-blur-sm animate-fade-in"
              onClick={() => setOpen(false)}
            />
            <div className="absolute left-0 top-0 flex h-full w-72 max-w-[80%] flex-col bg-white p-6 shadow-2xl animate-slide-in">
              <div className="mb-6 flex shrink-0 items-center justify-between">
                <span className="font-display text-lg font-extrabold tracking-[0.3em] text-noir-950">
                  LECMAN
                </span>
                <button
                  type="button"
                  aria-label="Close menu"
                  onClick={() => setOpen(false)}
                  className="inline-flex h-9 w-9 items-center justify-center rounded-full text-noir-600 hover:bg-mist-100"
                >
                  <X size={20} />
                </button>
              </div>
              <nav className="flex flex-1 flex-col gap-1 overflow-y-auto">
                {[...links, { to: '/search', label: 'Search' }, { to: '/cart', label: `Cart${count ? ` (${count})` : ''}` }, { to: '/profile', label: 'Profile' }].map(
                  (l) => (
                    <NavLink
                      key={l.to}
                      to={l.to}
                      end={l.to === '/'}
                      onClick={() => setOpen(false)}
                      className={({ isActive }) =>
                        `rounded-xl px-3 py-3 text-base font-semibold transition ${
                          isActive
                            ? 'bg-gold-50 text-gold-700'
                            : 'text-noir-700 hover:bg-mist-100'
                        }`
                      }
                    >
                      {l.label}
                    </NavLink>
                  ),
                )}
              </nav>
            </div>
          </div>,
          document.body,
        )}
    </header>
  );
}
