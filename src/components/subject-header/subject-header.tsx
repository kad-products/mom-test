import { TabNav } from '@kad-products/sofrito';
import type { Subject } from '@/types';
import subjectHeaderStyles from './subject-header.less?url';

export default function SubjectHeader({ subject }: { subject: Subject }): React.ReactNode {
	const subjectNavItems = [
		{
			key: 'subject-home',
			href: '/',
			label: subject.title,
		},
		{
			key: 'explanation',
			href: '#explanation',
			label: 'Explanation',
		},
		{
			key: 'grade',
			href: '#grade',
			label: 'Grade',
		},
		{
			key: 'reflection',
			href: '#reflection',
			label: 'Reflection',
		},
		{
			key: 'related',
			href: '#related',
			label: 'Related',
		},
	];

	return (
		<>
			<link rel="stylesheet" href={subjectHeaderStyles} precedence="component" />
			<header className="subject-header">
				<TabNav navItems={subjectNavItems} />
			</header>
		</>
	);
}
