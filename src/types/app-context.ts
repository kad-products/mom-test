import type { Logger } from '@kad-products/shed/logger';
import type { Subject } from './subjects';

export interface AppContext {
	logger: Logger;
	subject?: Subject;
}
