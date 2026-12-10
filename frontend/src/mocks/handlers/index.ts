import { authHandlers } from './auth';
import { adminHandlers } from './admin';
import { parentHandlers } from './parent';
import { reviewerHandlers } from './reviewer';
import { studentHandlers } from './student';
import { proposedHandlers } from '../proposed';

export const handlers = [
  ...authHandlers,
  ...studentHandlers,
  ...adminHandlers,
  ...reviewerHandlers,
  ...parentHandlers,
  ...proposedHandlers,
];
