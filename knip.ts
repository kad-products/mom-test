export default {
	tags: ['-lintignore', '-knipTestExport'],
	ignoreExportsUsedInFile: true,
	entry: ['tests/mocks/**', 'scripts/set-wrangler-routes.ts'],
	ignoreFiles: ['src/client.tsx', 'release.config.js'],
	compilers: {
		css: (text: string): string => [...text.matchAll(/(?<=@)import[^;]+/g)].join('\n'),
	},
};
