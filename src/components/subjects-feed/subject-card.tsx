import { Box, Flex, Text } from '@kad-products/sofrito';
import { requestInfo } from 'rwsdk/worker';
import type { Subject } from '@/types';
import { subjectUrl } from '@/utils/subject-url';
import SubjectGradientImage from './subject-gradient-image';

export default function SubjectCard({ author, title, intro, overallGrade, date, slug, image }: Subject): React.ReactNode {
	const { request } = requestInfo;
	return (
		<Flex direction="row" className="subject-card">
			<Box width="162px" height="162px">
				{image ? (
					<img src={image} alt={title} width={162} height={162} />
				) : (
					<SubjectGradientImage slug={slug} width={162} height={162} />
				)}
			</Box>
			<Box flexGrow="1" className="subject-card-content">
				<Flex direction="column" gap="2">
					<Text size="4" weight="bold" className="subject-title">
						<a href={subjectUrl(slug, new URL(request.url).hostname)}>{title}</a>
					</Text>
					<Text size="2" color="gray">
						{intro}
					</Text>
					<Text size="3" color="gray">
						{author.name} | {date}
					</Text>
				</Flex>
			</Box>
			<Flex width="162px" height="162px" align="center" justify="center">
				<Text size="8" color="red" className="subject-grade">
					{overallGrade}
				</Text>
			</Flex>
		</Flex>
	);
}
