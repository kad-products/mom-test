export type Subject = {
	author: {
		name: string;
	};
	date: string;
	grade: string;
	image?: string;
	problem: string;
	slug: string;
	subtitle: string;
	title: string;
	nav: {
		labels: {
			overview: string;
			journey: string;
			topics: string;
		};
	};
};
