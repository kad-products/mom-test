export default {
	tags: ['-lintignore', '-knipTestExport'],
	ignoreExportsUsedInFile: true,
	entry: ['tests/mocks/**'],
	ignoreFiles: ['src/client.tsx', 'release.config.js', 'scripts/set-wrangler-routes.ts'],
	compilers: {
		css: (text: string): string => [...text.matchAll(/(?<=@)import[^;]+/g)].join('\n'),
	},
};
