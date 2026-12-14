import { ThemeProvider } from '@kad-products/sofrito';
import { StrictMode } from 'react';
import { GlobalFooter } from '@/components/global-footer/global-footer';
import { GlobalHeader } from '@/components/global-header/global-header';

export function GlobalLayout({ siteSection, children }: { siteSection: string; children: React.ReactNode }): React.ReactNode {
	return (
		<StrictMode>
			<ThemeProvider>
				<GlobalHeader />
				<main className={`site-section-${siteSection}`}>{children}</main>
				<GlobalFooter />
			</ThemeProvider>
		</StrictMode>
	);
}
