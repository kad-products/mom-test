import { genericContent } from '@/content/markdown';
import { GlobalLayout } from '@/layouts';

export default async function Pages__about_us(): Promise<React.JSX.Element> {
	return (
		<GlobalLayout siteSection="about-us">
			<genericContent.AboutUs />
		</GlobalLayout>
	);
}
