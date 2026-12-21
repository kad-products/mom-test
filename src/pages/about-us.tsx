import { siteContent } from '@/content/site';
import { GlobalLayout } from '@/layouts';

export default async function Pages__about_us(): Promise<React.JSX.Element> {
	return (
		<GlobalLayout siteSection="about-us">
			<siteContent.AboutUs />
		</GlobalLayout>
	);
}
