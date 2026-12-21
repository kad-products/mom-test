import type { MDXContent } from 'mdx/types';
import type { Grade, Subject } from '@/types';
import { slugFromDir } from './utils';

interface subjectMdxModule {
	default: MDXContent;
	frontmatter: Subject;
}

interface gradesYamlModule {
	default: {
		grades: Grade[];
	};
}

export type SubjectEntry = {
	Content: MDXContent;
} & Subject;

const subjectMdxModules = import.meta.glob<subjectMdxModule>('../../content/subjects/*/index.md', { eager: true });
const gradesYamlModules = import.meta.glob<gradesYamlModule>('../../content/subjects/*/grades.yaml', { eager: true });

export const subjects: SubjectEntry[] = Object.entries(subjectMdxModules)
	.map(([path, mod]) => {
		const subjectDir = path.replace('/index.md', '');
		const subjectGrades = Object.entries(gradesYamlModules).find(
			([gradePath]) => gradePath.replace('/grades.yaml', '') === subjectDir,
		);
		return {
			...mod.frontmatter,
			Content: mod.default,
			slug: slugFromDir(path),
			grades: subjectGrades?.[1]?.default?.grades,
		};
	})
	.filter(s => !s.draft)
	.sort((a, b) => new Date(a.date).getTime() - new Date(b.date).getTime());

export const subjectMap = new Map<string, SubjectEntry>(subjects.map(entry => [entry.slug, entry]));
