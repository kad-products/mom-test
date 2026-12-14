import { GlobalLayout } from '@/layouts';

export default function Pages__not_found(): React.JSX.Element {
	return (
		<GlobalLayout siteSection="">
			<h1>Page not found</h1>
			<p>The page you were looking for doesn't exist.</p>
		</GlobalLayout>
	);
}
