import { readdirSync, readFileSync } from 'node:fs';
import { join } from 'node:path';
import { describe, expect, it } from 'vitest';

const SUBJECTS_DIR = join(__dirname, '../../content/subjects');
const ALLOWED_H3S = new Set(['Explanation', 'Grades', 'Reflection', 'Related']);

const slugs = readdirSync(SUBJECTS_DIR, { withFileTypes: true })
	.filter(e => e.isDirectory())
	.map(e => e.name);

function parseFrontmatter(raw: string): { fm: string; body: string } | null {
	const match = raw.match(/^---\r?\n([\s\S]*?)\r?\n---(?:\r?\n|$)([\s\S]*)$/);
	return match ? { fm: match[1], body: match[2] } : null;
}

function isDraft(fm: string): boolean {
	return /^draft:\s*true\b/m.test(fm);
}

// ─── Frontmatter ─────────────────────────────────────────────────────────────

describe('subject frontmatter', () => {
	it.each(slugs)('%s — required fields present', slug => {
		const raw = readFileSync(join(SUBJECTS_DIR, slug, 'index.md'), 'utf-8');
		const parsed = parseFrontmatter(raw);

		expect(parsed, 'missing --- frontmatter delimiters').not.toBeNull();
		if (!parsed || isDraft(parsed.fm)) return;

		const { fm } = parsed;
		expect(fm, 'missing title').toMatch(/^title:/m);
		expect(fm, 'missing date').toMatch(/^date:/m);
		expect(fm, 'missing intro').toMatch(/^intro:/m);
		expect(fm, 'missing author').toMatch(/^author:/m);
		expect(fm, 'missing author.name').toMatch(/^\s+name:/m);
	});
});

// ─── Headings ────────────────────────────────────────────────────────────────

describe('subject headings', () => {
	it.each(slugs)('%s — heading structure is valid', slug => {
		const raw = readFileSync(join(SUBJECTS_DIR, slug, 'index.md'), 'utf-8');
		const parsed = parseFrontmatter(raw);
		if (!parsed || isDraft(parsed.fm)) return;

		const headings = [...parsed.body.matchAll(/^(#{1,6})\s+(.+)$/gm)].map(m => ({
			level: m[1].length,
			text: m[2].trim(),
		}));

		expect(
			headings.filter(h => h.level === 1).map(h => h.text),
			'h1s not allowed',
		).toStrictEqual([]);
		expect(
			headings.filter(h => h.level === 2).map(h => h.text),
			'h2s not allowed',
		).toStrictEqual([]);

		const invalidH3s = headings.filter(h => h.level === 3 && !ALLOWED_H3S.has(h.text));
		expect(
			invalidH3s.map(h => `### ${h.text}`),
			`h3s must be one of: ${[...ALLOWED_H3S].map(s => `### ${s}`).join(', ')}`,
		).toStrictEqual([]);

		const presentH3s = new Set(headings.filter(h => h.level === 3).map(h => h.text));
		const missingH3s = [...ALLOWED_H3S].filter(h => !presentH3s.has(h));
		expect(
			missingH3s.map(h => `### ${h}`),
			'missing required h3 sections',
		).toStrictEqual([]);
	});
});
