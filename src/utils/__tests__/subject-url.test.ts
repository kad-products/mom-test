import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { subjectUrl } from '../subject-url';

// tests/setup.ts stubs DEV=false globally, so the production-path tests below
// run without additional setup.

// ─── production mode ─────────────────────────────────────────────────────────

describe('subjectUrl (production)', () => {
	describe('subject slug → takes-the-mom-test.com', () => {
		it('from bare mt domain (production)', () => {
			expect(subjectUrl('at-proto', 'mom-test.com')).toBe('https://at-proto.takes-the-mom-test.com/');
		});

		it('from env-prefixed mt domain preserves env', () => {
			expect(subjectUrl('at-proto', 'int.mom-test.com')).toBe('https://at-proto.int.takes-the-mom-test.com/');
		});

		it('from stg mt domain preserves env', () => {
			expect(subjectUrl('at-proto', 'stg.mom-test.com')).toBe('https://at-proto.stg.takes-the-mom-test.com/');
		});

		it('from subject ttmt domain (switching subjects, same env)', () => {
			expect(subjectUrl('kubernetes', 'at-proto.takes-the-mom-test.com')).toBe('https://kubernetes.takes-the-mom-test.com/');
		});

		it('from env subject ttmt domain (switching subjects, same env)', () => {
			expect(subjectUrl('kubernetes', 'at-proto.int.takes-the-mom-test.com')).toBe(
				'https://kubernetes.int.takes-the-mom-test.com/',
			);
		});

		it('with a non-root redirectPath', () => {
			expect(subjectUrl('at-proto', 'mom-test.com', '/the-test')).toBe('https://at-proto.takes-the-mom-test.com/the-test');
		});
	});

	describe("'global' slug → mom-test.com", () => {
		it('from bare mt domain (production)', () => {
			expect(subjectUrl('global', 'mom-test.com')).toBe('https://mom-test.com/');
		});

		it('from env-prefixed mt domain preserves env', () => {
			expect(subjectUrl('global', 'int.mom-test.com')).toBe('https://int.mom-test.com/');
		});

		it('from subject ttmt domain extracts env and targets mt', () => {
			expect(subjectUrl('global', 'at-proto.int.takes-the-mom-test.com')).toBe('https://int.mom-test.com/');
		});

		it('from bare ttmt domain (no env) targets bare mt', () => {
			expect(subjectUrl('global', 'takes-the-mom-test.com')).toBe('https://mom-test.com/');
		});

		it('with a non-root redirectPath', () => {
			expect(subjectUrl('global', 'int.mom-test.com', '/about')).toBe('https://int.mom-test.com/about');
		});
	});

	describe('unrecognised hostname fallback', () => {
		it('falls back to production (no env) for internal CF domain', () => {
			expect(subjectUrl('at-proto', 'mom-test.kad-products.com')).toBe('https://at-proto.takes-the-mom-test.com/');
		});

		it('global falls back to bare mt for internal CF domain', () => {
			expect(subjectUrl('global', 'mom-test.kad-products.com')).toBe('https://mom-test.com/');
		});
	});
});

// ─── DEV mode ─────────────────────────────────────────────────────────────────

describe('subjectUrl (DEV)', () => {
	beforeEach(() => {
		vi.stubEnv('DEV', true);
	});

	afterEach(() => {
		vi.unstubAllEnvs();
	});

	it('subject slug → dev route with encoded redirectPath', () => {
		expect(subjectUrl('at-proto', 'localhost')).toBe('/dev/subjects/at-proto?devRedirect=%2F');
	});

	it("'global' → dev route", () => {
		expect(subjectUrl('global', 'localhost')).toBe('/dev/subjects/global?devRedirect=%2F');
	});

	it('non-root redirectPath is encoded', () => {
		expect(subjectUrl('global', 'localhost', '/about')).toBe('/dev/subjects/global?devRedirect=%2Fabout');
	});

	it('hostname is irrelevant in DEV mode', () => {
		expect(subjectUrl('at-proto', 'anything.example.com')).toBe('/dev/subjects/at-proto?devRedirect=%2F');
	});
});
