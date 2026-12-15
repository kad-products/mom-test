function hashSlug(slug: string): number {
	let h = 0;
	for (let i = 0; i < slug.length; i++) {
		h = (Math.imul(31, h) + slug.charCodeAt(i)) | 0;
	}
	return Math.abs(h);
}

type Props = {
	slug: string;
	width: number | string;
	height: number | string;
	className?: string;
};

export default function SubjectGradientImage({ slug, width, height, className }: Props): React.ReactNode {
	const hash = hashSlug(slug);
	const h1 = hash % 360;
	const h2 = (h1 + 120 + ((hash >> 8) % 60)) % 360;
	const h3 = (h1 + 240 + ((hash >> 16) % 60)) % 360;
	const angle = 110 + (hash % 60);

	const r1x = 60 + ((hash >> 4) % 30);
	const r1y = 60 + ((hash >> 6) % 30);
	const r2x = 10 + ((hash >> 10) % 30);
	const r2y = 40 + ((hash >> 12) % 30);
	const r3x = 40 + ((hash >> 14) % 30);
	const r3y = 10 + ((hash >> 16) % 30);

	const gradients = [
		`linear-gradient(${angle}deg, hsl(${h1} 90% 70%) 0%, hsl(${h2} 90% 40%) 100%)`,
		`conic-gradient(from ${angle}deg, hsl(${h1} 90% 70%) 0%, hsl(${h2} 90% 40%) 100%)`,
		`radial-gradient(at ${r1x}% ${r1y}%, hsl(${h1} 90% 65%), transparent 70%), radial-gradient(at ${r2x}% ${r2y}%, hsl(${h2} 90% 65%), transparent 70%), radial-gradient(at ${r3x}% ${r3y}%, hsl(${h3} 90% 65%), transparent 70%), hsl(${h1} 20% 15%)`,
		`linear-gradient(${angle}deg, hsl(${h1} 85% 72%) 0%, hsl(${h3} 80% 55%) 50%, hsl(${h2} 85% 38%) 100%)`,
		`conic-gradient(from ${angle}deg, hsl(${h1} 85% 68%) 0%, hsl(${h3} 80% 50%) 40%, hsl(${h2} 85% 42%) 100%)`,
		`radial-gradient(circle at ${r1x}% ${r1y}%, hsl(${h1} 90% 75%) 0%, hsl(${h2} 85% 42%) 60%, hsl(${h3} 80% 25%) 100%)`,
		`radial-gradient(ellipse at ${r2x}% ${r2y}%, hsl(${h2} 85% 70%) 0%, transparent 60%), radial-gradient(ellipse at ${r1x}% ${r1y}%, hsl(${h1} 90% 45%) 0%, hsl(${h3} 70% 20%) 100%)`,
		`linear-gradient(${angle}deg, hsl(${h2} 85% 38%) 0%, hsl(${h1} 85% 68%) 50%, hsl(${h3} 80% 55%) 100%)`,
	];

	const gradient = gradients[hash % gradients.length];

	return <div style={{ background: gradient, width, height }} className={className} aria-hidden="true" />;
}
