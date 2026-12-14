import { Box, Flex, Text } from '@kad-products/sofrito';
import type { Subject } from '@/types';
import SubjectLink from '../subject-link/subject-link';

export default function SubjectCard({ author, title, subtitle, grade, date, slug }: Subject): React.ReactNode {
	return (
		<Flex gap="6" direction="row" className="subject-card">
			<Box width="162px" height="162px">
				image here
			</Box>
			<Box flexGrow="1">
				<Flex direction="column" gap="2">
					<Text size="4" weight="bold">
						<SubjectLink targetSubject={slug}>{title}</SubjectLink>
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
