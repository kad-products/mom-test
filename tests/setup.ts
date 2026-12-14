import { vi } from 'vitest';

// Vitest sets import.meta.env.DEV = true by default.
// Tests target production middleware behaviour, so disable the DEV guard globally.
vi.stubEnv('DEV', false);
