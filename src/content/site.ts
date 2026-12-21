import type React from 'react';

// ---------------------------------------------------------------------------
// MDX module shapes
// These describe what @mdx-js/rollup + remark-mdx-frontmatter emit per file.
// Each directory gets its own interface so the frontmatter is properly typed.
// ---------------------------------------------------------------------------

interface GenericContentMdxModule {
	default: React.ComponentType;
	// generic content in the root of the content folder has no frontmatter
}

// ---------------------------------------------------------------------------
// Generic content  (content/*.md — no frontmatter, component only)
// ---------------------------------------------------------------------------

const genericContentModules = import.meta.glob<GenericContentMdxModule>('../../content/*.md', { eager: true });

function getComponent(slug: string): React.ComponentType {
	return genericContentModules[`../../content/${slug}.md`].default;
}

// Add an entry here whenever a new file is added to content/*.
// Keys are PascalCase; values reference the slug (filename without extension).
export const siteContent = {
	Home: getComponent('home'),
	AboutUs: getComponent('about-us'),
	TheTest: getComponent('the-test'),
};
