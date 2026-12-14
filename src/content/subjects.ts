import type { Subject } from '@/types';
import { slugFromDir } from './utils';

interface subjectMdxModule {
	default: React.ComponentType;
	frontmatter: Subject;
}

export type SubjectEntry = {
	Content: React.ComponentType;
} & Subject;

const subjectMdxModules = import.meta.glob<subjectMdxModule>('../../content/subjects/*/index.md', { eager: true });

export const subjects: SubjectEntry[] = Object.entries(subjectMdxModules)
	.map(([path, mod]) => ({
		...mod.frontmatter,
		Content: mod.default,
		slug: slugFromDir(path),
	}))
	.sort((a, b) => new Date(a.date).getTime() - new Date(b.date).getTime());

export const subjectMap = new Map<string, SubjectEntry>(subjects.map(entry => [entry.slug, entry]));
