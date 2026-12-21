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
				remarkPlugins: [remarkGfm, remarkFrontmatter, remarkMdxFrontmatter],
				rehypePlugins: [rehypeSlug, [rehypeAutolinkHeadings, { properties: { className: ['subject-heading-anchor'] } }]],
			}),
			yamlPlugin(),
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
