import { NavLink, Outlet } from 'react-router';
import { useAuth } from '../lib/auth';

const link = ({ isActive }: { isActive: boolean }) =>
  `rounded-full px-3 py-1.5 text-sm font-semibold transition ${isActive ? 'bg-ink text-paper' : 'text-muted hover:text-ink'}`;

export function Layout() {
  const { user, logout } = useAuth();
  return (
    <div className="min-h-dvh">
      <header className="sticky top-0 z-20 border-b border-line bg-paper/85 backdrop-blur">
        <div className="mx-auto flex max-w-6xl flex-wrap items-center gap-x-6 gap-y-2 px-4 py-3 sm:px-6">
          <NavLink to="/" className="flex items-center gap-2 text-lg font-extrabold tracking-tight">
            <Logo /> Stub
          </NavLink>
          <nav className="order-last flex w-full gap-1 sm:order-none sm:w-auto" aria-label="Main">
            <NavLink to="/" end className={link}>
              Events
            </NavLink>
            <NavLink to="/bookings" className={link}>
              My bookings
            </NavLink>
            {user?.role === 'admin' && (
              <NavLink to="/admin" className={link}>
                Admin
              </NavLink>
            )}
          </nav>
          <div className="ml-auto flex items-center gap-3 text-sm">
            <span className="hidden text-muted md:inline">
              {user?.name}
              {user?.role === 'admin' && <span className="ml-1.5 font-mono text-[10px] text-accent uppercase">admin</span>}
            </span>
            <button type="button" className="btn-ghost py-1.5" onClick={logout}>
              Log out
            </button>
          </div>
        </div>
      </header>
      <main className="mx-auto max-w-6xl px-4 py-8 sm:px-6 sm:py-12">
        <Outlet />
      </main>
    </div>
  );
}

export function Logo({ className = 'h-7 w-7' }: { className?: string }) {
  return (
    <svg viewBox="0 0 32 32" className={className} aria-hidden>
      <path d="M4 8a2 2 0 0 1 2-2h20a2 2 0 0 1 2 2v4a4 4 0 0 0 0 8v4a2 2 0 0 1-2 2H6a2 2 0 0 1-2-2v-4a4 4 0 0 0 0-8z" fill="var(--color-accent)" />
      <path d="M20 9v14" stroke="var(--color-paper)" strokeWidth="2" strokeDasharray="2 2.5" />
    </svg>
  );
}
