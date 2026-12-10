import '@testing-library/jest-dom/vitest';
import { afterEach } from 'vitest';
import { cleanup } from '@testing-library/react';

// Vitest has no globals here, so Testing Library can't register its own cleanup.
afterEach(cleanup);

// jsdom has no scrolling; Layout scrolls to the top on every page change
window.scrollTo = () => {};
