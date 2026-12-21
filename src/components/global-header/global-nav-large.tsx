import { Button } from '@kad-products/sofrito';
import SubjectSelect from '@/components/subject-select';

export default function GlobalNavLarge({
	aboutHref,
	currentSubjectSlug,
	subjectLinks,
}: {
	aboutHref: string;
	currentSubjectSlug?: string;
	subjectLinks: { slug: string; title: string }[];
}): React.ReactNode {
	return (
		<div className="global-nav-large">
			<SubjectSelect currentSubjectSlug={currentSubjectSlug} subjectLinks={subjectLinks} />
			<Button variant="soft" color="gray" asChild>
				<a href={aboutHref}>About</a>
			</Button>
		</div>
	);
}
