import { promises as fs } from 'node:fs';
import path from 'node:path';
import { cloudflare } from '@cloudflare/vite-plugin';
import mdx from '@mdx-js/rollup';
import rehypeAutolinkHeadings from 'rehype-autolink-headings';
import rehypeSlug from 'rehype-slug';
import remarkFrontmatter from 'remark-frontmatter';
import remarkGfm from 'remark-gfm';
import remarkMdxFrontmatter from 'remark-mdx-frontmatter';
import { redwood } from 'rwsdk/vite';
import { defineConfig, loadEnv, type Plugin } from 'vite';
import { yamlPlugin } from 'vite-yaml-plugin';

// Copies non-markdown assets from content/subjects/{slug}/ to public/subjects/{slug}/
// so they are served by Vite's core static middleware (before the Worker) in dev,
// and are included in the dist/client/ bundle on build.
const SUBJECT_ASSET_EXTENSIONS = new Set(['png', 'jpg', 'jpeg', 'gif', 'svg', 'webp', 'pdf']);
function syncSubjectAssets(): Plugin {
	return {
		name: 'sync-subject-assets',
		async buildStart(): Promise<void> {
			const contentDir = path.join(process.cwd(), 'content', 'subjects');
			const publicDir = path.join(process.cwd(), 'public', 'subjects');

			const slugEntries = await fs.readdir(contentDir, { withFileTypes: true, encoding: 'utf8' }).catch(() => null);
			if (!slugEntries) return;

			for (const entry of slugEntries) {
				if (!entry.isDirectory()) continue;
				const srcDir = path.join(contentDir, entry.name);
				const destDir = path.join(publicDir, entry.name);
				const files = await fs.readdir(srcDir, { withFileTypes: true, encoding: 'utf8' });

				for (const file of files) {
					if (!file.isFile()) continue;
					const ext = file.name.split('.').pop()?.toLowerCase() ?? '';
					if (!SUBJECT_ASSET_EXTENSIONS.has(ext)) continue;
					await fs.mkdir(destDir, { recursive: true });
					await fs.copyFile(path.join(srcDir, file.name), path.join(destDir, file.name));
				}
			}
		},
	};
}

// Rewrites relative image paths in subject markdown files to absolute public
// paths so Vite doesn't bundle them as hashed assets. E.g.:
//   ./foo.png  →  /subjects/atproto/foo.png
// This runs at MDX compile time; the actual files are served from
// public/subjects/{slug}/ via syncSubjectAssets.
interface RemarkNode {
	type: string;
	url?: string;
	children?: RemarkNode[];
}
interface RemarkVFile {
	path?: string;
	history?: readonly string[];
}
function remarkSubjectImagePaths() {
	return (tree: RemarkNode, vfile: RemarkVFile): void => {
		const history = vfile.history;
		const filePath = vfile.path ?? (history && history.length > 0 ? history[history.length - 1] : '') ?? '';
		const match = /[/\\]content[/\\]subjects[/\\]([^/\\]+)[/\\]/.exec(filePath);
		if (!match) return;
		const slug = match[1];

		function walk(node: RemarkNode): void {
			if (node.type === 'image' && node.url !== undefined) {
				const { url } = node;
				if (!url.startsWith('http://') && !url.startsWith('https://') && !url.startsWith('/')) {
					node.url = `/subjects/${slug}/${url.replace(/^\.\//, '')}`;
				}
			}
			if (node.children) {
				for (const child of node.children) {
					walk(child);
				}
			}
		}
		walk(tree);
	};
}

// rwsdk's findExports detects named export declarations by checking
// `matchText.includes("export {")` (note the space). Minified node_modules
// files emit `export{...}` without a space, so findExports returns nothing,
// the RSC client-reference transform produces a stub with no exports, and
// Rollup fails with '"X" is not exported'. This plugin normalises the syntax
// before rwsdk sees those files.
// issue filed with rwsdk: https://github.com/redwoodjs/sdk/issues/1319
function normalizeMinifiedUseClientExports(): Plugin {
	return {
		name: 'normalize-minified-use-client-exports',
		enforce: 'pre',
		transform(code: string, id: string): { code: string; map: null } | null {
			if (!id.includes('node_modules')) return null;
			if (!code.includes('"use client"') && !code.includes("'use client'")) return null;
			if (!code.includes('export{')) return null;
			return { code: code.replace(/\bexport\{/g, 'export {'), map: null };
		},
	};
}

// Surfaces the real error ("missing 'use client'") in the HMR overlay before
// it gets swallowed and replaced by the cryptic RSC stream error:
// "chunk.reason.enqueueModel is not a function"
function detectMissingUseClient(): Plugin {
	const hookImportPattern =
		/import\s+\{[^}]*\b(useState|useEffect|useRef|useCallback|useMemo|useReducer|useContext|useLayoutEffect|useImperativeHandle)\b/;

	return {
		name: 'detect-missing-use-client',
		enforce: 'pre',
		transform(code: string, id: string): void {
			if (!id.includes('/src/') || id.includes('node_modules') || !/\.[jt]sx?$/.test(id)) {
				return;
			}
			if (/"use (client|server)"|'use (client|server)'/.test(code.slice(0, 256))) {
				return;
			}
			if (hookImportPattern.test(code)) {
				this.error(
					`Missing 'use client' directive: ${id.replace(`${process.cwd()}/`, '')} imports React hooks but has no 'use client' at the top of the file.`,
				);
			}
		},
	};
}

export default defineConfig(({ mode }) => {
	const env = loadEnv(mode, process.cwd(), '');
	const tunnelHost = env.VITE_BASE_URL ? new URL(env.VITE_BASE_URL).host : null;

	return {
		css: {
			modules: {
				localsConvention: 'camelCase',
			},
		},
		plugins: [
			normalizeMinifiedUseClientExports(),
			detectMissingUseClient(),
			mdx({
				include: /\.mdx?$/,
				mdExtensions: [],
				mdxExtensions: ['.md', '.mdx'],
				remarkPlugins: [remarkGfm, remarkFrontmatter, remarkMdxFrontmatter, remarkSubjectImagePaths],
				rehypePlugins: [rehypeSlug, [rehypeAutolinkHeadings, { properties: { className: ['subject-heading-anchor'] } }]],
			}),
			yamlPlugin(),
			syncSubjectAssets(),
			cloudflare({
				viteEnvironment: { name: 'worker' },
			}),
			redwood(),
		],
		server: {
			...(tunnelHost && {
				cors: false,
				allowedHosts: [tunnelHost],
				hmr: {
					host: tunnelHost,
					protocol: 'wss',
				},
			}),
		},
	};
});
