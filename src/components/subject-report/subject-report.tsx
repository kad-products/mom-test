import { subjectMap } from '@/content/subjects';
import type { Subject } from '@/types';
import SubjectGrades from '../subject-grades';
import subjectReportStyles from './subject-report.less?url';

export function SubjectReport({ subject }: { subject: Subject }): React.ReactNode {
	const fullSubject = subjectMap.get(subject.slug);
	if (!fullSubject) {
		return <p>foo</p>;
	}
	const { Content, grades } = fullSubject;
	const components = {
		// biome-ignore lint/correctness/noComponentHookFactories: server component — no reconciliation concern
		SubjectGrades: (): React.ReactNode => <SubjectGrades grades={grades} />,
	};
	return (
		<>
			<link rel="stylesheet" href={subjectReportStyles} precedence="component" />
			<h2>{subject.title}</h2>
			<h4>
				{subject.author.name} | {subject.date}
			</h4>
			<Content components={components} />
		</>
	);
}
