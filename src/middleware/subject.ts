import type { RequestInfo } from 'rwsdk/worker';
import { subjectMap } from '@/content/subjects';
import { extractDomain, MT, parseSubdomains, TTMT, UnknownSubjectError } from '@/utils/hostname';

export default async function subjectMiddleware({ request, ctx }: RequestInfo): Promise<Response | undefined> {
	const url = new URL(request.url);
	// In dev, subject is controlled via /dev/subjects/:subject and stored on globalThis.
	if (import.meta.env.DEV) {
		const devSubject = (globalThis as { __devSubject?: string }).__devSubject;
		if (devSubject) {
			ctx.subject = subjectMap.get(devSubject);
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
