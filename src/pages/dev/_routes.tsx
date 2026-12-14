import { route } from 'rwsdk/router';
import type { RequestInfo } from 'rwsdk/worker';

async function setDevSubject({ params, request }: RequestInfo): Promise<Response> {
	if (params.subjectSlug === 'global') {
		(globalThis as { __devSubject?: string }).__devSubject = undefined;
	} else {
		(globalThis as { __devSubject?: string }).__devSubject = params.subjectSlug;
	}
	const url = new URL(request.url);
	const redirectTo = url.searchParams.get('devRedirect') || '/';
	console.log(`[DEV] Set dev subject to "${params.subjectSlug}", redirecting to ${redirectTo}`);
	return new Response(null, { status: 302, headers: { Location: redirectTo } });
}

export default {
	default: [route('/subjects/:subjectSlug', setDevSubject)],
};
