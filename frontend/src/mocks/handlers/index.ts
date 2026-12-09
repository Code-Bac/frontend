import { authHandlers } from './auth';
import { studentHandlers } from './student';
import { proposedHandlers } from '../proposed';

export const handlers = [...authHandlers, ...studentHandlers, ...proposedHandlers];
