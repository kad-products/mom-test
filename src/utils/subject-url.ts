import { extractDomain, MT, parseSubdomains, TTMT } from '@/utils/hostname';

function envFromHostname(hostname: string): string | undefined {
	try {
		const { subdomains } = extractDomain(hostname);
		return parseSubdomains(subdomains, hostname).env;
	} catch {
		// Unrecognised hostname (e.g. internal Cloudflare domain) — treat as production
		return undefined;
	}
}

/**
 * Returns the URL for a subject, correctly handling env subdomains and the
 * two-domain split (mom-test.com / takes-the-mom-test.com).
 *
 * Pass 'global' as the slug to target the homepage (mom-test.com).
 *
 * In DEV mode the dev routing mechanism is used instead of constructing a
 * real hostname, since the worker runs on a single localhost origin.
 */
export function subjectUrl(slug: string, currentHostname: string, redirectPath = '/'): string {
	if (import.meta.env.DEV) {
		return `/dev/subjects/${slug}?devRedirect=${encodeURIComponent(redirectPath)}`;
	}

	const env = envFromHostname(currentHostname);
	const envDot = env ? `${env}.` : '';

	if (slug === 'global') {
		return `https://${envDot}${MT}${redirectPath}`;
	}
	return `https://${slug}.${envDot}${TTMT}${redirectPath}`;
}
