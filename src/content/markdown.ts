import type React from 'react';
import { slugFromDir, slugFromPath } from './utils';

// ---------------------------------------------------------------------------
// MDX module shapes
// These describe what @mdx-js/rollup + remark-mdx-frontmatter emit per file.
// Each directory gets its own interface so the frontmatter is properly typed.
// ---------------------------------------------------------------------------

interface JourneyMdxModule {
	default: React.ComponentType;
	frontmatter: {
		title: string;
		order: number;
		navLabel?: string;
	};
}

interface TopicMdxModule {
	default: React.ComponentType;
	frontmatter: {
		title: string;
		order: number;
		navLabel?: string;
		short?: string;
	};
}

interface HomeSectionMdxModule {
	default: React.ComponentType;
	// Not all files in content/home/ have frontmatter (e.g. intro.md has none).
	frontmatter: {
		title: string;
		order: number;
	};
}

interface GenericContentMdxModule {
	default: React.ComponentType;
	// generic content in the root of the content folder has no frontmatter
}

// ---------------------------------------------------------------------------
// Exported entry types
// ---------------------------------------------------------------------------

export type JourneyEntry = {
	slug: string;
	title: string;
	order: number;
	navLabel?: string;
	Content: React.ComponentType;
};

export type TopicEntry = {
	slug: string;
	title: string;
	order: number;
	navLabel?: string;
	short?: string;
	Content: React.ComponentType;
};

export type HomeSectionEntry = {
	slug: string;
	title: string;
	order: number;
	Content: React.ComponentType;
};

// ---------------------------------------------------------------------------
// Journey  (content/journey/*.md)
// ---------------------------------------------------------------------------

const journeyModules = import.meta.glob<JourneyMdxModule>('../../content/subjects/at-proto/journey/*.md', { eager: true });

export const journey: JourneyEntry[] = Object.entries(journeyModules)
	.map(([path, mod]) => ({
		slug: slugFromPath(path),
		Content: mod.default,
		...mod.frontmatter,
	}))
	.sort((a, b) => a.order - b.order);

// ---------------------------------------------------------------------------
// Topics  (content/topics/<slug>/index.md)
// ---------------------------------------------------------------------------

const topicsModules = import.meta.glob<TopicMdxModule>('../../content/subjects/at-proto/topics/*/index.md', { eager: true });

export const topics: TopicEntry[] = Object.entries(topicsModules)
	.map(([path, mod]) => ({
		slug: slugFromDir(path),
		Content: mod.default,
		...mod.frontmatter,
	}))
	.sort((a, b) => a.order - b.order);

// ---------------------------------------------------------------------------
// Home sections  (content/home/*.md)
// ---------------------------------------------------------------------------

const homeCardModules = import.meta.glob<HomeSectionMdxModule>('../../content/subjects/at-proto/home-cards/*.md', {
	eager: true,
});

export const homeCards: HomeSectionEntry[] = Object.entries(homeCardModules)
	.map(([path, mod]) => ({
		slug: slugFromPath(path),
		Content: mod.default,
		...mod.frontmatter,
	}))
	.sort((a, b) => a.order - b.order);

// ---------------------------------------------------------------------------
// Generic content  (content/*.md — no frontmatter, component only)
// ---------------------------------------------------------------------------

const genericContentModules = import.meta.glob<GenericContentMdxModule>('../../content/subjects/at-proto/*.md', { eager: true });

function getComponent(slug: string): React.ComponentType {
	return genericContentModules[`../../content/subjects/at-proto/${slug}.md`].default;
}

// Add an entry here whenever a new file is added to content/*.
// Keys are PascalCase; values reference the slug (filename without extension).
export const genericContent = {
	AboutUs: getComponent('about-us'),
	HomeIntro: getComponent('home-intro'),
	HomeOutro: getComponent('home-outro'),
	JourneyHome: getComponent('journey-home'),
	OurGoal: getComponent('our-goal'),
	TheTest: getComponent('the-test'),
	TopicsHome: getComponent('topics-home'),
};
