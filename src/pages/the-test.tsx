import { siteContent } from '@/content/site';
import { GlobalLayout } from '@/layouts';

export default async function Pages__the_test(): Promise<React.JSX.Element> {
	return (
		<GlobalLayout siteSection="the-test">
			<siteContent.TheTest />
		</GlobalLayout>
	);
}
