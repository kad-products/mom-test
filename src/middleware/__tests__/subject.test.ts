import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { InvalidHostnameError, UnknownSubjectError } from '@/utils/hostname';
import subjectMiddleware from '../subject';

// Minimal RequestInfo stub — the middleware only reads request and ctx
function req(url: string): { request: Request; ctx: Record<string, unknown> } {
	return { request: new Request(url), ctx: {} };
}

// ─── subjectMiddleware ───────────────────────────────────────────────────────

describe('subjectMiddleware', () => {
	describe('invalid hostname → throws InvalidHostnameError', () => {
		it('unrecognised domain', async () => {
			// eslint-disable-next-line @typescript-eslint/no-explicit-any
			await expect(subjectMiddleware(req('https://google.com/') as any)).rejects.toThrow(InvalidHostnameError);
		});

		it('malformed subdomain structure', async () => {
			// eslint-disable-next-line @typescript-eslint/no-explicit-any
			await expect(subjectMiddleware(req('https://a.b.mom-test.com/') as any)).rejects.toThrow(InvalidHostnameError);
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
