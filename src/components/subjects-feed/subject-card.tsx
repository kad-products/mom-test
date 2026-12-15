import { Box, Flex, Text } from '@kad-products/sofrito';
import { requestInfo } from 'rwsdk/worker';
import type { Subject } from '@/types';
import { subjectUrl } from '@/utils/subject-url';

export default function SubjectCard({ author, title, subtitle, grade, date, slug }: Subject): React.ReactNode {
	const { request } = requestInfo;
	return (
		<Flex gap="6" direction="row" className="subject-card">
			<Box width="162px" height="162px">
				image here
			</Box>
			<Box flexGrow="1">
				<Flex direction="column" gap="2">
					<Text size="4" weight="bold">
						<a href={subjectUrl(slug, new URL(request.url).hostname)}>{title}</a>
					</Text>
					<Text size="2" color="gray">
						{subtitle}
					</Text>
					<Text size="3" color="gray">
						{author.name} | {date}
					</Text>
				</Flex>
			</Box>
			<Box width="162px" height="162px">
				<Text size="8" color="red">
					{grade}
				</Text>
			</Box>
		</Flex>
	);
}
