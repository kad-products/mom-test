import { requestInfo } from 'rwsdk/worker';
import { subjectUrl } from '@/utils/subject-url';

export default function SubjectLink({
	targetSubject,
	children,
	targetPath = '/',
}: {
	targetSubject: string;
	children: React.ReactNode;
	targetPath?: string;
}): React.ReactNode {
	const { request } = requestInfo;
	const href = subjectUrl(targetSubject, new URL(request.url).hostname, targetPath);
	return <a href={href}>{children}</a>;
}
