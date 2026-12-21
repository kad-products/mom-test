export type Subject = {
	title: string;
	intro: string;
	date: string;
	author: {
		name: string;
	};
	overallGrade: string;
	image?: string;
	slug: string;
	draft?: boolean;
	grades?: Grade[];
};

export type Grade = {
	author: {
		handle?: string;
		name: string;
	};
	grade: string;
	ratings: {
		adjective: string;
		rating: number;
	}[];
	comment: string;
};
