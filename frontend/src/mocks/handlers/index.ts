import { authHandlers } from './auth';
import { adminHandlers } from './admin';
import { studentHandlers } from './student';
import { proposedHandlers } from '../proposed';

export const handlers = [
  ...authHandlers,
  ...studentHandlers,
  ...adminHandlers,
  ...proposedHandlers,
];
