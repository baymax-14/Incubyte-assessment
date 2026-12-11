import { useLayoutEffect, useRef } from 'react';
import { NavLink, Outlet, useLocation } from 'react-router';
import { useAuth } from '../lib/auth';
import { MOTION_OK, ScrollTrigger, gsap, useGSAP } from '../lib/gsap';

const link = ({ isActive }: { isActive: boolean }) =>
  `rounded-md px-3 py-1.5 text-sm font-medium transition-colors ${isActive ? 'bg-white/12 text-white' : 'text-night-muted hover:text-white'}`;

export function Layout() {
  const { user, logout } = useAuth();
  const { pathname } = useLocation();
  // The router keeps the old scroll position, so start each new page at the top.
  // Keyed on the path only: changing filters on the same page must not jump.
  useLayoutEffect(() => {
    window.scrollTo(0, 0); // braces: an effect must return nothing or a cleanup function
  }, [pathname]);

  // The footer wordmark rises into place as the page's end scrolls into view, finishing at the last
  // scroll position. On a page too short to scroll, the start sits just before the end, so it is in place.
  const footer = useRef<HTMLElement>(null);
  useGSAP(() => {
    gsap.matchMedia().add(MOTION_OK, () => {
      gsap.from('[data-wordmark]', {
        yPercent: 45,
        ease: 'none',
        scrollTrigger: {
          trigger: footer.current,
          start: () => {
            const footerEntersView = footer.current!.getBoundingClientRect().top + window.scrollY - window.innerHeight;
            return Math.min(Math.max(0, footerEntersView), ScrollTrigger.maxScroll(window) - 1);
          },
          end: 'max',
          scrub: true,
        },
      });
    });
    // Pages fill in after their data loads, which moves the footer; re-measure when the page height changes.
    let frame = 0;
    const observer = new ResizeObserver(() => {
      cancelAnimationFrame(frame);
      frame = requestAnimationFrame(() => ScrollTrigger.refresh());
    });
    observer.observe(document.body);
    return () => (observer.disconnect(), cancelAnimationFrame(frame));
  }, { scope: footer });
  return (
    <div className="flex min-h-dvh flex-col">
      <header className="on-dark bg-night text-white">
        <div className="mx-auto flex max-w-7xl flex-wrap items-center gap-x-6 gap-y-3 px-4 py-4 md:px-12">
          <NavLink to="/" aria-label="Stub home" className="flex items-center gap-2">
            <Logo />
            <span className="headline text-2xl">Stub</span>
          </NavLink>
          <nav className="order-last -mx-3 flex w-full gap-1 sm:order-none sm:mx-0 sm:w-auto" aria-label="Main">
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
            <span className="hidden text-night-muted md:inline">
              {user?.name}
              {user?.role === 'admin' && ' (admin)'}
            </span>
            <button type="button" className="btn-light py-1.5" onClick={logout}>
              Log out
            </button>
          </div>
        </div>
      </header>
      <main className="flex-1">
        <Outlet />
      </main>
      <footer ref={footer} className="on-dark overflow-hidden bg-night text-night-muted">
        <div className="mx-auto flex max-w-7xl flex-col gap-4 px-4 pt-12 pb-6 text-sm sm:flex-row sm:items-center sm:justify-between md:px-12">
          <p className="flex items-center gap-2">
            <Logo className="h-5 w-7 text-white" />
            Tickets for concerts, conferences, sport and theatre.
          </p>
          <nav className="flex gap-5" aria-label="Footer">
            <NavLink to="/" className="hover:text-white">Events</NavLink>
            <NavLink to="/bookings" className="hover:text-white">My bookings</NavLink>
          </nav>
        </div>
        {/* The name set poster-large, cropped by the page edge and fading into the night. */}
        <p
          aria-hidden
          data-wordmark
          className="headline pointer-events-none -mb-[0.14em] text-center text-[clamp(7rem,34vw,26rem)] leading-[0.8] text-night-line select-none [mask-image:linear-gradient(to_bottom,black_30%,transparent)]"
        >
          Stub
        </p>
      </footer>
    </div>
  );
}

/** A ticket with notched sides and a tear line: our own mark. */
export function Logo({ className = 'h-6 w-8' }: { className?: string }) {
  return (
    <svg viewBox="0 0 32 24" className={className} aria-hidden>
      <path
        fill="currentColor"
        fillRule="evenodd"
        d="M3 3h26a1 1 0 0 1 1 1v5a3 3 0 0 0 0 6v5a1 1 0 0 1-1 1H3a1 1 0 0 1-1-1v-5a3 3 0 0 0 0-6V4a1 1 0 0 1 1-1Zm18 3v2h1.6V6H21Zm0 5v2h1.6v-2H21Zm0 5v2h1.6v-2H21Z"
      />
    </svg>
  );
}

/** Page section wrapper with the standard width and gutters. */
export function Container({ className = '', children }: { className?: string; children: React.ReactNode }) {
  return <div className={`mx-auto max-w-7xl px-4 md:px-12 ${className}`}>{children}</div>;
}
