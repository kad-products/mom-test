import { ThemeProvider } from '@kad-products/sofrito';
import { StrictMode } from 'react';
import { GlobalFooter } from '@/components/global-footer/global-footer';
import { GlobalHeader } from '@/components/global-header/global-header';
import SubjectFooter from '@/components/subject-footer/subject-footer';
import SubjectHeader from '@/components/subject-header/subject-header';
import { subjects } from '@/content/subjects';
import type { Subject } from '@/types/subjects';

export function SubjectLayout({ subject, children }: { subject: Subject; children: React.ReactNode }): React.ReactNode {
	const thisSubjectIdx = subjects.findIndex(s => s.slug === subject.slug);
	const prevSubject = subjects[thisSubjectIdx - 1];
	const nextSubject = subjects[thisSubjectIdx + 1];

	return (
		<StrictMode>
			<div id="top" />
			<ThemeProvider>
				<GlobalHeader />
				<SubjectHeader subject={subject} />
				<main>{children}</main>
				<SubjectFooter prevSubject={prevSubject} nextSubject={nextSubject} />
				<GlobalFooter />
			</ThemeProvider>
		</StrictMode>
	);
}
