import type { RequestInfo } from 'rwsdk/worker';
import SubjectReport from '@/components/subject-report';
import SubjectsFeed from '@/components/subjects-feed/subjects-feed';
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
			<p>
				Clearly define what the heck the mom test is and why it mattters, totam rem aperiam, eaque ipsa quae ab illo inventore
				veritatis et quasi architecto beatae vitae dicta sunt explicabo. Nemo enim ipsam voluptatem quia voluptas sit aspernatur
				aut odit aut fugit, sed quia consequuntur magni dolores eos qui ratione voluptatem sequi nesciunt.
			</p>
			<SubjectsFeed />
		</GlobalLayout>
	);
}
