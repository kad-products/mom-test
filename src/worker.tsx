import { BrowserSessionDurableObject } from '@kad-products/shed/browser-sessions';
import { botMiddleware, createLoggerMiddleware, headersMiddleware } from '@kad-products/shed/middleware';
import { handlePageError } from '@kad-products/shed/worker-error';
import { except, prefix, render, route } from 'rwsdk/router';
import { type DefaultAppContext, defineApp, type RequestInfo } from 'rwsdk/worker';
import AppDocument from '@/documents/app';
import hostnameMiddleware from '@/middleware/subject';
import Pages__about_us from '@/pages/about-us';
import devRoutes from '@/pages/dev/_routes';
import Pages__home from '@/pages/home';
import Pages__not_found from '@/pages/not-found';
import Pages__the_test from '@/pages/the-test';

export { BrowserSessionDurableObject };

export default defineApp([
	botMiddleware,
	createLoggerMiddleware(import.meta.env.DEV),
	headersMiddleware,
	hostnameMiddleware,
	...(import.meta.env.DEV ? [prefix('/dev', devRoutes.default)] : []),
	render(AppDocument, [
		except<RequestInfo<DefaultAppContext>>(handlePageError),
		route('/', Pages__home),
		route('/the-test', Pages__the_test),
		route('/about', Pages__about_us),
		route('*', Pages__not_found),
	]),
]);
