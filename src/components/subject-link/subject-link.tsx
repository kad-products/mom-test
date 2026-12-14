import { requestInfo } from 'rwsdk/worker';

export default function SubjectLink({
	targetSubject,
	children,
	redirectPath = '/',
}: {
	targetSubject: string;
	children: React.ReactNode;
	redirectPath?: string;
}): React.ReactNode {
	const { ctx } = requestInfo;
	const { subject: currentSubject } = ctx;
	const onGlobalDomain = !currentSubject?.slug;
	return (
		<a
			href={
				onGlobalDomain
					? `/dev/subjects/${targetSubject}?devRedirect=${redirectPath}`
					: `/dev/subjects/${targetSubject}?devRedirect=${redirectPath}`
			}
		>
			{children}
		</a>
	);
}
