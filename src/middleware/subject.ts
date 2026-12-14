import type { RequestInfo } from 'rwsdk/worker';
import { subjectMap } from '@/content/subjects';

const MT = 'mom-test.com';
const TTMT = 'takes-the-mom-test.com';
const ENVIRONMENTS = new Set(['int', 'stg', 'prd']);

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

type DomainInfo = { domain: 'mt' | 'ttmt'; subdomains: string[] };
type SubdomainInfo = { env: string | undefined; subjectSlug: string | undefined; explicitPrd: boolean };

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

export default async function subjectMiddleware({ request, ctx }: RequestInfo): Promise<Response | undefined> {
	const url = new URL(request.url);
	// In dev, subject is controlled via /dev/subjects/:subject and stored on globalThis.
	if (import.meta.env.DEV) {
		const devSubject = (globalThis as { __devSubject?: string }).__devSubject;
		if (devSubject) {
			ctx.subject = subjectMap.get(devSubject ?? '');
			if (!ctx.subject) {
				ctx.logger.warn(`Subject failed to be set on ctx based on dev subject ${devSubject}`);
			}
			return;
		} else {
			return;
		}
	}
	const pathAndSearch = url.pathname + url.search;

	const domainInfo = extractDomain(url.hostname);
	const parts = parseSubdomains(domainInfo.subdomains, url.hostname);

	const { domain } = domainInfo;
	const { env, subjectSlug, explicitPrd } = parts;
	const envPrefix = env !== undefined && env !== 'prd' ? `${env}.` : '';

	if (explicitPrd) {
		return Response.redirect(
			subjectSlug ? `https://${subjectSlug}.${TTMT}${pathAndSearch}` : `https://${MT}${pathAndSearch}`,
			301,
		);
	}

	if (domain === 'mt' && subjectSlug) {
		return Response.redirect(`https://${subjectSlug}.${envPrefix}${TTMT}${pathAndSearch}`, 301);
	}

	if (domain === 'ttmt' && !subjectSlug) {
		return Response.redirect(`https://${envPrefix}${MT}${pathAndSearch}`, 301);
	}

	if (subjectSlug !== undefined) {
		const subject = subjectMap.get(subjectSlug);
		if (!subject) throw new UnknownSubjectError(subjectSlug);
		ctx.subject = subject;
	}
}
