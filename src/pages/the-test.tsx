import { genericContent } from '@/content/markdown';
import { GlobalLayout } from '@/layouts';

export default async function Pages__the_test(): Promise<React.JSX.Element> {
	return (
		<GlobalLayout siteSection="the-test">
			<genericContent.TheTest />
		</GlobalLayout>
	);
}
