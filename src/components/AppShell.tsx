import { ClipboardList, HardDrive, LayoutDashboard, Menu, PenSquare, RotateCcw, Search, Sparkles, X } from 'lucide-react';
import { useState, type ReactNode } from 'react';
import { Link, NavLink } from 'react-router-dom';
import { Logo } from './Logo';
import { ConfirmDialog } from './ConfirmDialog';
import { useStore } from '../services/store';
import { DATA_MODE } from '../services/localStore';
import { useToast } from './Toast';

const NAV = [
  { to: '/dashboard', label: 'Overview', icon: LayoutDashboard },
  { to: '/discover', label: 'Discover Influencers', icon: Search },
  { to: '/collaborations', label: 'My Collaborations', icon: ClipboardList },
  { to: '/review', label: 'Submit Review', icon: PenSquare },
  { to: '/compliance-check', label: 'AI Compliance Check', icon: Sparkles },
];

export function AppShell({ children }: { children: ReactNode }) {
  const [open, setOpen] = useState(false);
  const [confirm, setConfirm] = useState(false);
  const { reset } = useStore();
  const toast = useToast();

  const sidebar = (
    <div className="flex h-full flex-col">
      <div className="flex h-16 items-center justify-between px-5">
        <Link to="/" aria-label="ADVERE home"><Logo /></Link>
        <button className="lg:hidden text-ink-mute" onClick={() => setOpen(false)} aria-label="Close menu"><X size={20} /></button>
      </div>
      <nav className="mt-2 flex-1 space-y-0.5 px-3">
        {NAV.map(({ to, label, icon: Icon }) => (
          <NavLink
            key={to} to={to} onClick={() => setOpen(false)}
            className={({ isActive }) =>
              `flex items-center gap-3 rounded-lg px-3 py-2.5 text-sm font-medium transition-colors ${
                isActive ? 'bg-teal-light text-teal' : 'text-ink-soft hover:bg-canvas hover:text-ink'
              }`
            }
          >
            <Icon size={18} strokeWidth={1.9} />
            {label}
          </NavLink>
        ))}
      </nav>
      <div className="m-3 rounded-xl border border-line bg-canvas p-4">
        <div className="flex items-center gap-2 text-xs font-semibold text-ink">
          <HardDrive size={14} className="text-teal" /> {DATA_MODE.label}
        </div>
        <p className="mt-1.5 text-xs leading-relaxed text-ink-mute">{DATA_MODE.description} All profiles are fictional demo data.</p>
        <button onClick={() => setConfirm(true)} className="mt-3 inline-flex items-center gap-1.5 text-xs font-semibold text-teal hover:underline">
          <RotateCcw size={13} /> Reset demo data
        </button>
      </div>
    </div>
  );

  return (
    <div className="min-h-screen bg-canvas">
      <aside className="fixed inset-y-0 left-0 z-30 hidden w-64 border-r border-line bg-white lg:block">{sidebar}</aside>
      {open && (
        <div className="fixed inset-0 z-40 lg:hidden">
          <div className="absolute inset-0 bg-ink/30" onClick={() => setOpen(false)} />
          <aside className="absolute inset-y-0 left-0 w-72 bg-white shadow-lift">{sidebar}</aside>
        </div>
      )}
      <div className="lg:pl-64">
        <header className="sticky top-0 z-20 flex h-14 items-center justify-between border-b border-line bg-white/90 px-4 backdrop-blur lg:hidden">
          <button onClick={() => setOpen(true)} aria-label="Open menu" className="text-ink"><Menu size={22} /></button>
          <Logo />
          <span className="w-6" />
        </header>
        <main className="mx-auto max-w-[1280px] px-4 py-6 sm:px-6 lg:px-10 lg:py-8">{children}</main>
      </div>
      <ConfirmDialog
        open={confirm}
        title="Reset demo data?"
        body="This removes every review submitted in this browser and restores the original fictional dataset. This cannot be undone."
        confirmLabel="Reset data"
        onCancel={() => setConfirm(false)}
        onConfirm={() => {
          reset();
          setConfirm(false);
          toast({ title: 'Demo data reset', body: 'The original fictional dataset has been restored.' });
        }}
      />
    </div>
  );
}

export function PageHeader({ title, subtitle, actions }: { title: string; subtitle?: string; actions?: ReactNode }) {
  return (
    <div className="mb-6 flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
      <div>
        <h1 className="text-2xl font-bold text-ink sm:text-[28px]">{title}</h1>
        {subtitle && <p className="mt-1 text-sm text-ink-soft">{subtitle}</p>}
      </div>
      {actions && <div className="flex gap-2">{actions}</div>}
    </div>
  );
}
