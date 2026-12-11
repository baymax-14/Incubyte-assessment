import '@testing-library/jest-dom/vitest';
import { afterEach } from 'vitest';
import { cleanup } from '@testing-library/react';

// Vitest has no globals here, so Testing Library can't register its own cleanup.
afterEach(cleanup);

// jsdom has no scrolling; Layout scrolls to the top on every page change
window.scrollTo = () => {};

// jsdom has no matchMedia or ResizeObserver; GSAP's scroll motion needs both (and stays off when nothing matches)
window.matchMedia ??= (query: string) =>
  ({ matches: false, media: query, onchange: null, addListener() {}, removeListener() {}, addEventListener() {}, removeEventListener() {}, dispatchEvent: () => false }) as MediaQueryList;
window.ResizeObserver ??= class { observe() {} unobserve() {} disconnect() {} };
