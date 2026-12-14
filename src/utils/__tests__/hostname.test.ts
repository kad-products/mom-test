import { describe, expect, it } from 'vitest';
import { extractDomain, InvalidHostnameError, parseSubdomains } from '../hostname';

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
