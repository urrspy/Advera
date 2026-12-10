import { Menu, X } from 'lucide-react';
import { useState } from 'react';
import { Link } from 'react-router-dom';
import { Logo } from './Logo';

const LINKS = [
  { href: '/discover', label: 'Discover Influencers', route: true },
  { href: '/#how-it-works', label: 'How It Works' },
  { href: '/#about', label: 'About' },
  { href: '/apply', label: 'For Creators', route: true },
];

export function PublicNav() {
  const [open, setOpen] = useState(false);
  return (
    <header className="sticky top-0 z-30 border-b border-white/10 bg-ink/90 text-white backdrop-blur">
      <div className="mx-auto flex h-16 max-w-[1200px] items-center justify-between px-5">
        <Link to="/" aria-label="ADVERE home"><Logo light /></Link>
        <nav className="hidden items-center gap-8 md:flex">
          {LINKS.map((l) =>
            l.route ? (
              <Link key={l.href} to={l.href} className="text-sm font-medium text-white/70 transition-colors hover:text-white">{l.label}</Link>
            ) : (
              <a key={l.href} href={l.href} className="text-sm font-medium text-white/70 transition-colors hover:text-white">{l.label}</a>
            ),
          )}
        </nav>
        <div className="hidden md:block"><Link to="/dashboard" className="btn-primary">Dashboard</Link></div>
        <button className="md:hidden" onClick={() => setOpen(!open)} aria-label="Toggle menu">{open ? <X size={22} /> : <Menu size={22} />}</button>
      </div>
      {open && (
        <div className="border-t border-white/10 bg-ink px-5 py-4 md:hidden">
          <div className="flex flex-col gap-3">
            {LINKS.map((l) =>
              l.route ? (
                <Link key={l.href} to={l.href} onClick={() => setOpen(false)} className="text-sm font-medium">{l.label}</Link>
              ) : (
                <a key={l.href} href={l.href} onClick={() => setOpen(false)} className="text-sm font-medium">{l.label}</a>
              ),
            )}
            <Link to="/dashboard" className="btn-primary mt-2">Dashboard</Link>
          </div>
        </div>
      )}
    </header>
  );
}

export function Footer() {
  return (
    <footer className="bg-ink text-white/70">
      <div className="mx-auto grid max-w-[1200px] gap-10 px-5 py-14 md:grid-cols-4">
        <div className="md:col-span-2">
          <Logo light />
          <p className="mt-4 max-w-sm text-sm leading-relaxed">Don't just measure influence. Measure trust.</p>
        </div>
        <div>
          <p className="text-sm font-semibold text-white">Product</p>
          <ul className="mt-3 space-y-2 text-sm">
            <li><Link to="/discover" className="hover:text-white">Discover influencers</Link></li>
            <li><Link to="/dashboard" className="hover:text-white">Brand dashboard</Link></li>
            <li><Link to="/review" className="hover:text-white">Submit a review</Link></li>
            <li><Link to="/apply" className="hover:text-white">Apply as influencer</Link></li>
          </ul>
        </div>
        <div>
          <p className="text-sm font-semibold text-white">Company</p>
          <ul className="mt-3 space-y-2 text-sm">
            <li><a href="/#how-it-works" className="hover:text-white">How it works</a></li>
            <li><a href="/#about" className="hover:text-white">About ADVERE</a></li>
          </ul>
        </div>
      </div>
      <div className="border-t border-white/10">
        <div className="mx-auto flex max-w-[1200px] flex-col gap-2 px-5 py-5 text-xs sm:flex-row sm:justify-between">
          <span>© 2026 ADVERE. Hackathon prototype — challenge M1.</span>
          <span>All influencer profiles and reviews shown are fictional demonstration data. Scores are brand-submitted assessments, not legal certification.</span>
        </div>
      </div>
    </footer>
  );
}
