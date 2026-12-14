import { Button } from '@kad-products/sofrito';
import { requestInfo } from 'rwsdk/worker';
import SubjectSelect from '@/components/subject-select';
import SubjectLink from '../subject-link/subject-link';
import stylesUrl from './global-header.less?url';

export function GlobalHeader(): React.ReactNode {
	const { ctx } = requestInfo;
	return (
		<>
			<link rel="stylesheet" href={stylesUrl} precedence="component" />
			<header className="global-header">
				<h1 className="global-title">
					<SubjectLink targetSubject="global">The Mom Test</SubjectLink>
				</h1>
				<nav className="global-nav">
					<SubjectSelect currentSubjectSlug={ctx.subject?.slug} />
					<Button asChild>
						<SubjectLink targetSubject="global" redirectPath="/about">
							About
						</SubjectLink>
					</Button>
				</nav>
			</header>
		</>
	);
}
