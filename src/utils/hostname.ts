export const MT = 'mom-test.com';
export const TTMT = 'takes-the-mom-test.com';
export const ENVIRONMENTS = new Set(['int', 'stg', 'prd']);

export class InvalidHostnameError extends Error {
	constructor(public readonly hostname: string) {
		super(`Invalid hostname: ${hostname}`);
		this.name = 'InvalidHostnameError';
	}
}

export class UnknownSubjectError extends Error {
	constructor(public readonly slug: string) {
		super(`Unknown subject: ${slug}`);
		this.name = 'UnknownSubjectError';
	}
}

export type DomainInfo = { domain: 'mt' | 'ttmt'; subdomains: string[] };
export type SubdomainInfo = { env: string | undefined; subjectSlug: string | undefined; explicitPrd: boolean };

export function extractDomain(hostname: string): DomainInfo {
	if (hostname === MT) return { domain: 'mt', subdomains: [] };
	if (hostname.endsWith(`.${MT}`)) return { domain: 'mt', subdomains: hostname.slice(0, -(MT.length + 1)).split('.') };
	if (hostname === TTMT) return { domain: 'ttmt', subdomains: [] };
	if (hostname.endsWith(`.${TTMT}`)) return { domain: 'ttmt', subdomains: hostname.slice(0, -(TTMT.length + 1)).split('.') };
	throw new InvalidHostnameError(hostname);
}

export function parseSubdomains(subdomains: string[], hostname: string): SubdomainInfo {
	if (subdomains.length > 2) throw new InvalidHostnameError(hostname);
	if (subdomains.length === 0) return { env: undefined, subjectSlug: undefined, explicitPrd: false };

	if (subdomains.length === 1) {
		const part = subdomains[0];
		if (ENVIRONMENTS.has(part)) return { env: part, subjectSlug: undefined, explicitPrd: part === 'prd' };
		return { env: undefined, subjectSlug: part, explicitPrd: false };
	}

	// 2 subdomains: must be {subject}.{env}.{domain}
	const first = subdomains[0];
	const second = subdomains[1];
	if (!ENVIRONMENTS.has(second) || ENVIRONMENTS.has(first)) throw new InvalidHostnameError(hostname);
	return { env: second, subjectSlug: first, explicitPrd: second === 'prd' };
}
