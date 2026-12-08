import { authHandlers } from './auth';
import { proposedHandlers } from '../proposed';

export const handlers = [...authHandlers, ...proposedHandlers];
