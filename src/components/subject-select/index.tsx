'use client';
import { Select } from '@kad-products/sofrito';
import { subjects } from '@/content/subjects';
import { subjectUrl } from '@/utils/subject-url';

export default function SubjectSelect({ currentSubjectSlug }: { currentSubjectSlug?: string }): React.ReactNode {
	const onSubjectChange = (value: string): void => {
		window.location.href = subjectUrl(value, window.location.hostname);
	};
	const subjectOptions = subjects.map(s => ({
		value: s.slug,
		label: s.title,
	}));
	return (
		<Select options={subjectOptions} selectedOption={currentSubjectSlug} onChange={onSubjectChange} placeholder="All Subjects" />
	);
}
