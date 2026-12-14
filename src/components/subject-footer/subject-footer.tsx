import { Button, DoubleArrowLeftIcon, DoubleArrowRightIcon } from '@kad-products/sofrito';
import stylesUrl from './subject-footer.less?url';

export default function SubjectFooter(): React.ReactNode {
	return (
		<>
			<link rel="stylesheet" href={stylesUrl} precedence="component" />
			<nav className="subject-footer">
				<Button variant="soft" size="4" asChild>
					<a href="/prev">
						<DoubleArrowLeftIcon />
						Prev Subject
					</a>
				</Button>
				<Button variant="soft" size="4" asChild>
					<a href="/next">
						Next Subject <DoubleArrowRightIcon />
					</a>
				</Button>
			</nav>
		</>
	);
}
