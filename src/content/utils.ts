// ---------------------------------------------------------------------------
// Helpers
// ---------------------------------------------------------------------------

/** For flat files: slug is the filename without extension. */
export function slugFromPath(path: string): string {
	const filename = path.split('/').at(-1) ?? path;
	return filename.replace(/\.mdx?$/, '');
}

/** For index.md-in-subdirectory files: slug is the directory name. */
export function slugFromDir(path: string): string {
	return path.split('/').at(-2) ?? slugFromPath(path);
}
