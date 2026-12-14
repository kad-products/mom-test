import { cloudflare } from '@cloudflare/vite-plugin';
import mdx from '@mdx-js/rollup';
import remarkFrontmatter from 'remark-frontmatter';
import remarkGfm from 'remark-gfm';
import remarkMdxFrontmatter from 'remark-mdx-frontmatter';
import { redwood } from 'rwsdk/vite';
import { defineConfig, loadEnv, type Plugin } from 'vite';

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
			detectMissingUseClient(),
			mdx({
				include: /\.md$/,
				remarkPlugins: [remarkGfm, remarkFrontmatter, remarkMdxFrontmatter],
			}),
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
