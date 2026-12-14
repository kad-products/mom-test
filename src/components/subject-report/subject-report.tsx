import { subjectMap } from '@/content/subjects';
import type { Subject } from '@/types';

export function SubjectReport({ subject }: { subject: Subject }): React.ReactNode {
	const fullSubject = subjectMap.get(subject.slug);
	if (!fullSubject) {
		return <p>foo</p>;
	}
	const { Content } = fullSubject;
	return (
		<>
			<h2>{subject.title}</h2>
			<h3>{subject.subtitle}</h3>
			<h4>
				{subject.author.name} | {subject.date}
			</h4>
			<h3>The Test</h3>
			<Content />
		</>
	);
}
