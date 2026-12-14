import type { SubjectEntry } from '@/content/subjects';

const atProto: SubjectEntry = { slug: 'at-proto' } as unknown as SubjectEntry;

export const subjects: SubjectEntry[] = [atProto];
export const subjectMap = new Map<string, SubjectEntry>([['at-proto', atProto]]);
