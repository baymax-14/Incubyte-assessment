import { flushSync } from 'react-dom';
import type { NavigateFunction } from 'react-router';

/** Shared name that lets the browser morph an event photo from its card into the event page. */
export const photoTransition = (eventId: number) => `event-photo-${eventId}`;

const prefersReducedMotion = () => window.matchMedia?.('(prefers-reduced-motion: reduce)').matches ?? false;

/**
 * Navigates inside a View Transition where the browser supports one, so elements with the same
 * view-transition-name morph between pages. Elsewhere, or with reduced motion, it just navigates.
 */
export function navigateWithTransition(navigate: NavigateFunction, to: string, state?: unknown) {
  const go = () => {
    navigate(to, { state });
    window.scrollTo(0, 0);
  };
  if (!document.startViewTransition || prefersReducedMotion()) return go();
  // flushSync so the new page is in the DOM when the browser takes its "after" snapshot
  document.startViewTransition(() => flushSync(go));
}
