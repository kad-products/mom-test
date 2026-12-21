import type { RequestInfo } from 'rwsdk/worker';
import SubjectReport from '@/components/subject-report';
import SubjectsFeed from '@/components/subjects-feed/subjects-feed';
import { siteContent } from '@/content/site';
import { GlobalLayout, SubjectLayout } from '@/layouts';

export default async function Pages__home({ ctx }: RequestInfo): Promise<React.JSX.Element> {
	const subject = ctx.subject;

	if (subject) {
		return (
			<SubjectLayout subject={subject}>
				<SubjectReport subject={subject} />
			</SubjectLayout>
		);
	}

	return (
		<GlobalLayout siteSection="home">
			<siteContent.Home />
			<SubjectsFeed />
		</GlobalLayout>
	);
}
