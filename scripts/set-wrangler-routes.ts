#!/usr/bin/env node
import { readdirSync, readFileSync, writeFileSync } from 'node:fs';
import path from 'node:path';
import { applyEdits, modify } from 'jsonc-parser';

/**
 * Ensures each wrangler environment has the correct custom domain routes:
 *   - Two root routes: {env.}mom-test.com and {env.}takes-the-mom-test.com
 *   - Two routes per subject: {slug}.{env.}mom-test.com and {slug}.{env.}takes-the-mom-test.com
 *
 * Production uses bare domains (no env prefix).
 * Run with --dry-run to preview changes without writing.
 */

const MT = 'mom-test.com';
const TTMT = 'takes-the-mom-test.com';

const ENVS: Record<string, string> = {
	integration: 'int',
	staging: 'stg',
	production: '',
};

type Route = { pattern: string; custom_domain: true };

function subjectSlugs(): string[] {
	return readdirSync('content/subjects', { withFileTypes: true })
		.filter(d => {
			const isDraft = readFileSync(path.join('content/subjects', d.name, 'index.md'), 'utf-8')
				.toString()
				.includes('draft: true');
			return d.isDirectory() && !isDraft;
		})
		.map(d => d.name)
		.sort();
}

function routesForEnv(envPrefix: string, slugs: string[]): Route[] {
	const p = envPrefix ? `${envPrefix}.` : '';
	const routes: Route[] = [
		{ pattern: `${p}${MT}`, custom_domain: true },
		{ pattern: `${p}${TTMT}`, custom_domain: true },
	];
	for (const slug of slugs) {
		routes.push({ pattern: `${slug}.${p}${MT}`, custom_domain: true });
		routes.push({ pattern: `${slug}.${p}${TTMT}`, custom_domain: true });
	}
	return routes;
}

const dryRun = process.argv.includes('--dry-run');
const check = process.argv.includes('--check');
const wranglerPath = 'wrangler.jsonc';
const slugs = subjectSlugs();

console.log(`Subjects: ${slugs.join(', ')}\n`);

let text = readFileSync(wranglerPath, 'utf-8');
const original = readFileSync(wranglerPath, 'utf-8');

for (const [wranglerEnv, envPrefix] of Object.entries(ENVS)) {
	const routes = routesForEnv(envPrefix, slugs);
	const edits = modify(text, ['env', wranglerEnv, 'routes'], routes, {
		formattingOptions: { tabSize: 1, insertSpaces: false },
	});
	text = applyEdits(text, edits);
	console.log(`${wranglerEnv}: ${routes.length} routes`);
	for (const r of routes) console.log(`  ${r.pattern}`);
	console.log();
}

if (check) {
	if (original !== text) {
		console.log(`🚨 Changes required`);
		process.exit(1);
	} else {
		console.log(`✅ Wrangler routes up-to-date`);
		process.exit();
	}
}

if (dryRun) {
	console.log('-- dry run, not writing --\n');
	console.log(text);
} else {
	writeFileSync(wranglerPath, text, 'utf-8');
	console.log('wrangler.jsonc updated');
}
