'use client';
import { Button, Cross1Icon, HamburgerMenuIcon } from '@kad-products/sofrito';
import { useState } from 'react';
import { subjectUrl } from '@/utils/subject-url';

export default function GlobalNavSmall({
	aboutHref,
	currentSubjectSlug,
	currentHostname,
	subjectLinks,
}: {
	aboutHref: string;
	currentSubjectSlug?: string;
	currentHostname: string;
	subjectLinks: { slug: string; title: string }[];
}): React.ReactNode {
	const [menuOpen, setMenuOpen] = useState(false);

	const toggleMenu = (): void => {
		setMenuOpen(!menuOpen);
	};
	return (
		<div className="global-nav-small">
			<Button onClick={toggleMenu} variant="soft" color="gray">
				{menuOpen ? <Cross1Icon /> : <HamburgerMenuIcon />}
			</Button>
			{menuOpen && (
				<nav className="global-nav-small-overlay">
					{subjectLinks.map(s => {
						if (s.slug === currentSubjectSlug) {
							return <div key={s.slug}>{s.title}</div>;
						}
						return (
							<a key={s.slug} href={subjectUrl(s.slug, currentHostname)}>
								{s.title}
							</a>
						);
					})}
					<Button variant="soft" color="gray" asChild>
						<a href={aboutHref}>About</a>
					</Button>
				</nav>
			)}
		</div>
	);
}
