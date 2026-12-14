import { Flex } from '@kad-products/sofrito';
import { subjects } from '@/content/subjects';
import SubjectCard from './subject-card';
import subjectFeedStylesUrl from './subjects-feed.less?url';

export default function SubjectsFeed(): React.ReactNode {
	return (
		<>
			<link rel="stylesheet" href={subjectFeedStylesUrl} precedence="component" />
			<Flex direction="column" gap="6" className="subjects-feed">
				{subjects.map(entry => (
					<SubjectCard key={entry.slug} {...entry} />
				))}
			</Flex>
		</>
	);
}
