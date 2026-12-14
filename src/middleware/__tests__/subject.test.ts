import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import subjectMiddleware, { extractDomain, InvalidHostnameError, parseSubdomains, UnknownSubjectError } from '../subject';

// Minimal RequestInfo stub — the middleware only reads request and ctx
function req(url: string): { request: Request; ctx: Record<string, unknown> } {
	return { request: new Request(url), ctx: {} };
}

// ─── extractDomain ────────────────────────────────────────────────────────────

describe('extractDomain', () => {
	it('mom-test.com bare domain', () => {
		expect(extractDomain('mom-test.com')).toEqual({ domain: 'mt', subdomains: [] });
	});

	it('subdomain of mom-test.com', () => {
		expect(extractDomain('at-proto.mom-test.com')).toEqual({ domain: 'mt', subdomains: ['at-proto'] });
	});

	it('two-part subdomain of mom-test.com', () => {
		expect(extractDomain('at-proto.int.mom-test.com')).toEqual({ domain: 'mt', subdomains: ['at-proto', 'int'] });
	});

	it('takes-the-mom-test.com bare domain', () => {
		expect(extractDomain('takes-the-mom-test.com')).toEqual({ domain: 'ttmt', subdomains: [] });
	});

	it('subdomain of takes-the-mom-test.com', () => {
		expect(extractDomain('at-proto.takes-the-mom-test.com')).toEqual({ domain: 'ttmt', subdomains: ['at-proto'] });
	});

	it('two-part subdomain of takes-the-mom-test.com', () => {
		expect(extractDomain('at-proto.int.takes-the-mom-test.com')).toEqual({
			domain: 'ttmt',
			subdomains: ['at-proto', 'int'],
		});
	});

	it('unrecognised domain throws InvalidHostnameError', () => {
		expect(() => extractDomain('google.com')).toThrow(InvalidHostnameError);
	});
});

// ─── parseSubdomains ──────────────────────────────────────────────────────────

describe('parseSubdomains', () => {
	it('no subdomains', () => {
		expect(parseSubdomains([], 'mom-test.com')).toEqual({ env: undefined, subjectSlug: undefined, explicitPrd: false });
	});

	it('int environment', () => {
		expect(parseSubdomains(['int'], 'mom-test.com')).toEqual({ env: 'int', subjectSlug: undefined, explicitPrd: false });
	});

	it('stg environment', () => {
		expect(parseSubdomains(['stg'], 'mom-test.com')).toEqual({ env: 'stg', subjectSlug: undefined, explicitPrd: false });
	});

	it('explicit prd environment', () => {
		expect(parseSubdomains(['prd'], 'mom-test.com')).toEqual({ env: 'prd', subjectSlug: undefined, explicitPrd: true });
	});

	it('subject with no environment', () => {
		expect(parseSubdomains(['at-proto'], 'mom-test.com')).toEqual({
			env: undefined,
			subjectSlug: 'at-proto',
			explicitPrd: false,
		});
	});

	it('subject with int environment', () => {
		expect(parseSubdomains(['at-proto', 'int'], 'mom-test.com')).toEqual({
			env: 'int',
			subjectSlug: 'at-proto',
			explicitPrd: false,
		});
	});

	it('subject with explicit prd environment', () => {
		expect(parseSubdomains(['at-proto', 'prd'], 'mom-test.com')).toEqual({
			env: 'prd',
			subjectSlug: 'at-proto',
			explicitPrd: true,
		});
	});

	it('throws InvalidHostnameError for more than 2 subdomains', () => {
		expect(() => parseSubdomains(['a', 'b', 'c'], 'mom-test.com')).toThrow(InvalidHostnameError);
	});

	it('throws InvalidHostnameError when second subdomain is not a reserved environment name', () => {
		expect(() => parseSubdomains(['a', 'b'], 'mom-test.com')).toThrow(InvalidHostnameError);
	});

	it('throws InvalidHostnameError when first subdomain (subject position) is a reserved environment name', () => {
		expect(() => parseSubdomains(['int', 'stg'], 'mom-test.com')).toThrow(InvalidHostnameError);
	});
});

// ─── subjectMiddleware ───────────────────────────────────────────────────────

describe('subjectMiddleware', () => {
	describe('invalid hostname → throws InvalidHostnameError', () => {
		it('unrecognised domain', async () => {
			await expect(
				// eslint-disable-next-line @typescript-eslint/no-explicit-any
				subjectMiddleware(req('https://google.com/') as any),
			).rejects.toThrow(InvalidHostnameError);
		});

		it('malformed subdomain structure', async () => {
			await expect(
				// eslint-disable-next-line @typescript-eslint/no-explicit-any
				subjectMiddleware(req('https://a.b.mom-test.com/') as any),
			).rejects.toThrow(InvalidHostnameError);
		});
	});

	describe('explicit prd prefix → 301 to canonical url', () => {
		it('prd.mom-test.com → mom-test.com', async () => {
			// eslint-disable-next-line @typescript-eslint/no-explicit-any
			const response = await subjectMiddleware(req('https://prd.mom-test.com/') as any);
			expect((response as Response).status).toBe(301);
			expect((response as Response).headers.get('location')).toBe('https://mom-test.com/');
		});

		it('subject.prd.mom-test.com → subject.takes-the-mom-test.com', async () => {
			// eslint-disable-next-line @typescript-eslint/no-explicit-any
			const response = await subjectMiddleware(req('https://at-proto.prd.mom-test.com/') as any);
			expect((response as Response).status).toBe(301);
			expect((response as Response).headers.get('location')).toBe('https://at-proto.takes-the-mom-test.com/');
		});

		it('prd.takes-the-mom-test.com → mom-test.com', async () => {
			// eslint-disable-next-line @typescript-eslint/no-explicit-any
			const response = await subjectMiddleware(req('https://prd.takes-the-mom-test.com/') as any);
			expect((response as Response).status).toBe(301);
			expect((response as Response).headers.get('location')).toBe('https://mom-test.com/');
		});

		it('subject.prd.takes-the-mom-test.com → subject.takes-the-mom-test.com', async () => {
			// eslint-disable-next-line @typescript-eslint/no-explicit-any
			const response = await subjectMiddleware(req('https://at-proto.prd.takes-the-mom-test.com/') as any);
			expect((response as Response).status).toBe(301);
			expect((response as Response).headers.get('location')).toBe('https://at-proto.takes-the-mom-test.com/');
		});
	});

	describe('subject on mom-test.com → 301 to takes-the-mom-test.com', () => {
		it('production: at-proto.mom-test.com → at-proto.takes-the-mom-test.com', async () => {
			// eslint-disable-next-line @typescript-eslint/no-explicit-any
			const response = await subjectMiddleware(req('https://at-proto.mom-test.com/path') as any);
			expect((response as Response).status).toBe(301);
			expect((response as Response).headers.get('location')).toBe('https://at-proto.takes-the-mom-test.com/path');
		});

		it('int: at-proto.int.mom-test.com → at-proto.int.takes-the-mom-test.com', async () => {
			// eslint-disable-next-line @typescript-eslint/no-explicit-any
			const response = await subjectMiddleware(req('https://at-proto.int.mom-test.com/') as any);
			expect((response as Response).status).toBe(301);
			expect((response as Response).headers.get('location')).toBe('https://at-proto.int.takes-the-mom-test.com/');
		});

		it('stg: at-proto.stg.mom-test.com → at-proto.stg.takes-the-mom-test.com', async () => {
			// eslint-disable-next-line @typescript-eslint/no-explicit-any
			const response = await subjectMiddleware(req('https://at-proto.stg.mom-test.com/') as any);
			expect((response as Response).status).toBe(301);
			expect((response as Response).headers.get('location')).toBe('https://at-proto.stg.takes-the-mom-test.com/');
		});
	});

	describe('takes-the-mom-test.com with no subject → 301 to mom-test.com', () => {
		it('production: takes-the-mom-test.com → mom-test.com', async () => {
			// eslint-disable-next-line @typescript-eslint/no-explicit-any
			const response = await subjectMiddleware(req('https://takes-the-mom-test.com/about') as any);
			expect((response as Response).status).toBe(301);
			expect((response as Response).headers.get('location')).toBe('https://mom-test.com/about');
		});

		it('int: int.takes-the-mom-test.com → int.mom-test.com', async () => {
			// eslint-disable-next-line @typescript-eslint/no-explicit-any
			const response = await subjectMiddleware(req('https://int.takes-the-mom-test.com/') as any);
			expect((response as Response).status).toBe(301);
			expect((response as Response).headers.get('location')).toBe('https://int.mom-test.com/');
		});

		it('stg: stg.takes-the-mom-test.com → stg.mom-test.com', async () => {
			// eslint-disable-next-line @typescript-eslint/no-explicit-any
			const response = await subjectMiddleware(req('https://stg.takes-the-mom-test.com/') as any);
			expect((response as Response).status).toBe(301);
			expect((response as Response).headers.get('location')).toBe('https://stg.mom-test.com/');
		});
	});

	describe('serve → sets ctx and returns void', () => {
		it('production: at-proto.takes-the-mom-test.com', async () => {
			// eslint-disable-next-line @typescript-eslint/no-explicit-any
			const info = req('https://at-proto.takes-the-mom-test.com/');
			// eslint-disable-next-line @typescript-eslint/no-explicit-any
			const response = await subjectMiddleware(info as any);
			expect(response).toBeUndefined();
			expect(info.ctx.subject).toEqual({ slug: 'at-proto' });
		});

		it('int: at-proto.int.takes-the-mom-test.com', async () => {
			// eslint-disable-next-line @typescript-eslint/no-explicit-any
			const info = req('https://at-proto.int.takes-the-mom-test.com/');
			// eslint-disable-next-line @typescript-eslint/no-explicit-any
			const response = await subjectMiddleware(info as any);
			expect(response).toBeUndefined();
			expect(info.ctx.subject).toEqual({ slug: 'at-proto' });
		});

		it('stg: at-proto.stg.takes-the-mom-test.com', async () => {
			// eslint-disable-next-line @typescript-eslint/no-explicit-any
			const info = req('https://at-proto.stg.takes-the-mom-test.com/');
			// eslint-disable-next-line @typescript-eslint/no-explicit-any
			const response = await subjectMiddleware(info as any);
			expect(response).toBeUndefined();
			expect(info.ctx.subject).toEqual({ slug: 'at-proto' });
		});

		it('product site — no subject', async () => {
			// eslint-disable-next-line @typescript-eslint/no-explicit-any
			const info = req('https://mom-test.com/');
			// eslint-disable-next-line @typescript-eslint/no-explicit-any
			const response = await subjectMiddleware(info as any);
			expect(response).toBeUndefined();
			expect(info.ctx.subject).toBeUndefined();
		});

		it('unregistered subject throws UnknownSubjectError', async () => {
			await expect(
				// eslint-disable-next-line @typescript-eslint/no-explicit-any
				subjectMiddleware(req('https://nonexistent.takes-the-mom-test.com/') as any),
			).rejects.toThrow(UnknownSubjectError);
		});

		it('unregistered subject with env throws UnknownSubjectError', async () => {
			await expect(
				// eslint-disable-next-line @typescript-eslint/no-explicit-any
				subjectMiddleware(req('https://nonexistent.int.takes-the-mom-test.com/') as any),
			).rejects.toThrow(UnknownSubjectError);
		});
	});
});

// ─── DEV mode ────────────────────────────────────────────────────────────────

describe('subjectMiddleware DEV mode', () => {
	beforeEach(() => {
		vi.stubEnv('DEV', true);
	});

	afterEach(() => {
		vi.unstubAllEnvs();
		delete (globalThis as { __devSubject?: string }).__devSubject;
	});

	it('no __devSubject → returns undefined without routing', async () => {
		// eslint-disable-next-line @typescript-eslint/no-explicit-any
		const info = req('https://google.com/');
		// eslint-disable-next-line @typescript-eslint/no-explicit-any
		const response = await subjectMiddleware(info as any);
		expect(response).toBeUndefined();
		expect(info.ctx.subject).toBeUndefined();
	});

	it('known __devSubject → sets ctx.subject', async () => {
		(globalThis as { __devSubject?: string }).__devSubject = 'at-proto';
		// eslint-disable-next-line @typescript-eslint/no-explicit-any
		const info = req('https://mom-test.com/');
		// eslint-disable-next-line @typescript-eslint/no-explicit-any
		const response = await subjectMiddleware(info as any);
		expect(response).toBeUndefined();
		expect(info.ctx.subject).toEqual({ slug: 'at-proto' });
	});

	it('unknown __devSubject → warns via ctx.logger and subject stays undefined', async () => {
		(globalThis as { __devSubject?: string }).__devSubject = 'nonexistent';
		const warn = vi.fn();
		// eslint-disable-next-line @typescript-eslint/no-explicit-any
		const info = { request: new Request('https://mom-test.com/'), ctx: { logger: { warn }, subject: undefined as unknown } };
		// eslint-disable-next-line @typescript-eslint/no-explicit-any
		const response = await subjectMiddleware(info as any);
		expect(response).toBeUndefined();
		expect(info.ctx.subject).toBeUndefined();
		expect(warn).toHaveBeenCalledWith('Subject failed to be set on ctx based on dev subject nonexistent');
	});
});
