import { Button } from '@kad-products/sofrito';
import SubjectSelect from '@/components/subject-select';

export default function GlobalNavLarge({
	aboutHref,
	currentSubjectSlug,
}: {
	aboutHref: string;
	currentSubjectSlug?: string;
}): React.ReactNode {
	return (
		<div className="global-nav-large">
			<SubjectSelect currentSubjectSlug={currentSubjectSlug} />
			<Button variant="soft" color="gray" asChild>
				<a href={aboutHref}>About</a>
			</Button>
		</div>
	);
}
