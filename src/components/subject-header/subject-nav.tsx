'use client';
import { TabNav, type TabNavItem } from '@kad-products/sofrito';
import { useEffect, useState } from 'react';

export default function SubjectNav({ navItems }: { navItems: TabNavItem[] }): React.ReactNode {
	const [currentNavItem, setCurrentNavItem] = useState<string | undefined>(undefined);

	useEffect(() => {
		const update = (): void => {
			const hash = window.location.hash.slice(1); // strip the #
			const match = navItems.find(item => item.href === `#${hash}`);
			setCurrentNavItem(match?.key);
		};
		update();
		window.addEventListener('hashchange', update);
		return (): void => window.removeEventListener('hashchange', update);
	}, [navItems]);

	return <TabNav navItems={navItems} currentNavItem={currentNavItem} size={{ initial: '1', sm: '2' }} />;
}
