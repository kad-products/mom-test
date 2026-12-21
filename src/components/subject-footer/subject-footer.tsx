import { Button, DoubleArrowLeftIcon, DoubleArrowRightIcon } from '@kad-products/sofrito';
import { requestInfo } from 'rwsdk/worker';
import type { Subject } from '@/types';
import { subjectUrl } from '@/utils/subject-url';
import stylesUrl from './subject-footer.less?url';

export default function SubjectFooter({
	prevSubject,
	nextSubject,
}: {
	prevSubject?: Subject;
	nextSubject?: Subject;
}): React.ReactNode {
	const { request } = requestInfo;
	return (
		<>
			<link rel="stylesheet" href={stylesUrl} precedence="component" />
			<nav className="subject-footer">
				{prevSubject ? (
					<Button variant="soft" size="4" asChild>
						<a href={subjectUrl(prevSubject.slug, new URL(request.url).hostname)}>
							<DoubleArrowLeftIcon />
							Prev Topic: {prevSubject.title}
						</a>
					</Button>
				) : (
					<span />
				)}
				{nextSubject ? (
					<Button variant="soft" size="4" asChild>
						<a href={subjectUrl(nextSubject.slug, new URL(request.url).hostname)}>
							Next Topic: {nextSubject.title}
							<DoubleArrowRightIcon />
						</a>
					</Button>
				) : (
					<span />
				)}
			</nav>
		</>
	);
}
