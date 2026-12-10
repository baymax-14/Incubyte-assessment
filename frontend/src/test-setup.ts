import '@testing-library/jest-dom/vitest';
import { afterEach } from 'vitest';
import { cleanup } from '@testing-library/react';

// Vitest has no globals here, so Testing Library can't register its own cleanup.
afterEach(cleanup);
