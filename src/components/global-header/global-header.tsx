import { Button, Heading } from '@kad-products/sofrito';
import { requestInfo } from 'rwsdk/worker';
import SubjectSelect from '@/components/subject-select';
import { subjectUrl } from '@/utils/subject-url';
import stylesUrl from './global-header.less?url';

export function GlobalHeader(): React.ReactNode {
	const { ctx, request } = requestInfo;
	const homeHref = subjectUrl('global', new URL(request.url).hostname);
	const aboutHref = subjectUrl('global', new URL(request.url).hostname, '/about');
	return (
		<>
			<link rel="stylesheet" href={stylesUrl} precedence="component" />
			<header className="global-header">
				<Heading size="1" className="global-title" weight="bold">
					<a href={homeHref}>The Mom Test</a>
				</Heading>
				<nav className="global-nav">
					<SubjectSelect currentSubjectSlug={ctx.subject?.slug} />
					<Button variant="soft" color="gray" asChild>
						<a href={aboutHref}>About</a>
					</Button>
				</nav>
			</header>
		</>
	);
}
