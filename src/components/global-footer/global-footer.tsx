import { Button, GitHubLogoIcon } from '@kad-products/sofrito';
import stylesUrl from './global-footer.less?url';

export function GlobalFooter(): React.ReactNode {
	return (
		<>
			<link rel="stylesheet" href={stylesUrl} precedence="component" />
			<footer className="global-footer">
				<nav className="footer-nav">
					<Button variant="soft" size="2" asChild>
						<a href="/the-test">The Mom Test</a>
					</Button>
					<Button variant="soft" size="2" asChild>
						<a href="/about">About</a>
					</Button>
					<Button variant="soft" size="2" asChild>
						<a href="https://blacksky.community/profile/mom-test.bsky.social">Blacksky</a>
					</Button>
					<Button variant="soft" size="2" asChild>
						<a href="https://github.com/kad-products/mom-test">
							<GitHubLogoIcon />
							GitHub
						</a>
					</Button>
				</nav>
			</footer>
		</>
	);
}
