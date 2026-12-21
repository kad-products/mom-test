import { Heading } from '@kad-products/sofrito';
import { requestInfo } from 'rwsdk/worker';
import { subjects } from '@/content/subjects';
import { subjectUrl } from '@/utils/subject-url';
import stylesUrl from './global-header.less?url';
import GlobalNavLarge from './global-nav-large';
import GlobalNavSmall from './global-nav-small';

export function GlobalHeader(): React.ReactNode {
	const { ctx, request } = requestInfo;
	const currentHostname = new URL(request.url).hostname;
	const homeHref = subjectUrl('global', currentHostname);
	const aboutHref = subjectUrl('global', currentHostname, '/about');
	const subjectLinks = subjects.map(s => ({ slug: s.slug, title: s.title }));
	return (
		<>
			<link rel="stylesheet" href={stylesUrl} precedence="component" />
			<header className="global-header">
				<Heading size="1" className="global-title" weight="bold">
					<a href={homeHref}>The Mom Test</a>
				</Heading>
				<GlobalNavLarge aboutHref={aboutHref} currentSubjectSlug={ctx.subject?.slug} subjectLinks={subjectLinks} />
				<GlobalNavSmall
					aboutHref={aboutHref}
					currentSubjectSlug={ctx.subject?.slug}
					currentHostname={currentHostname}
					subjectLinks={subjectLinks}
				/>
			</header>
		</>
	);
}
