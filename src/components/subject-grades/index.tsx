import { Badge, Card, MinusCircledIcon, PlusCircledIcon } from '@kad-products/sofrito';
import type { Grade } from '@/types';

export default function SubjectGrades({ grades }: { grades?: Grade[] }): React.ReactNode {
	if (!grades) {
		return <p>No grades provided</p>;
	}

	return (
		<div>
			{grades.map(grade => {
				return (
					<Card title={grade.author.name} key={grade.author.name}>
						<div>
							<strong>Grade:</strong>
							{grade.grade}
						</div>
						<div>
							<div>
								<strong>Ratings:</strong>
							</div>
							<div>
								{grade.ratings.map(r => {
									return (
										<Badge key={r.adjective} color={r.rating === 1 ? 'green' : 'red'} size="2">
											{r.rating === 1 ? <PlusCircledIcon /> : <MinusCircledIcon />} {r.adjective}
										</Badge>
									);
								})}
							</div>
							<p>{grade.comment}</p>
						</div>
					</Card>
				);
			})}
		</div>
	);
}
