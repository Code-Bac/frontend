import type { TFunction } from 'i18next';
import type { ChipVariant } from '../../../components/ui';

export interface AuditActionMeta {
  labelKey: string;
  variant: ChipVariant;
}

const AUDIT_ACTION_MAP: Record<string, AuditActionMeta> = {
  APPROVE_REVISION: { labelKey: 'auditLog.actions.APPROVE_REVISION', variant: 'success' },
  REQUEST_CHANGES: { labelKey: 'auditLog.actions.REQUEST_CHANGES', variant: 'butter' },
  SUBMIT_REVISION: { labelKey: 'auditLog.actions.SUBMIT_REVISION', variant: 'ice' },
  RESUBMIT_REVISION: { labelKey: 'auditLog.actions.RESUBMIT_REVISION', variant: 'ice' },
  SUBMIT_AI_QUESTION: { labelKey: 'auditLog.actions.SUBMIT_REVISION', variant: 'ice' },
  CREATE_CONTENT: { labelKey: 'auditLog.actions.CREATE_CONTENT', variant: 'teal' },
  CREATE_REVISION: { labelKey: 'auditLog.actions.CREATE_CONTENT', variant: 'teal' },
  UPDATE_CONTENT: { labelKey: 'auditLog.actions.SUBMIT_REVISION', variant: 'ice' },
  UPDATE_REVISION: { labelKey: 'auditLog.actions.RESUBMIT_REVISION', variant: 'ice' },
  SOFT_DELETE: { labelKey: 'auditLog.actions.SOFT_DELETE', variant: 'warning' },
  RESTORE_CONTENT: { labelKey: 'auditLog.actions.RESTORE_CONTENT', variant: 'success' },
  SUSPEND_USER: { labelKey: 'auditLog.actions.SUSPEND_USER', variant: 'warning' },
  BAN_USER: { labelKey: 'auditLog.actions.BAN_USER', variant: 'danger' },
  REACTIVATE_USER: { labelKey: 'auditLog.actions.REACTIVATE_USER', variant: 'success' },
  PROMOTE_REVIEWER: { labelKey: 'auditLog.actions.PROMOTE_REVIEWER', variant: 'lavender' },
  CREATE_REVIEWER: { labelKey: 'auditLog.actions.CREATE_REVIEWER', variant: 'lavender' },
  DELETE_POST: { labelKey: 'auditLog.actions.DELETE_POST', variant: 'danger' },
  DELETE_COMMUNITY_POST: { labelKey: 'auditLog.actions.DELETE_POST', variant: 'danger' },
  DELETE_ANSWER: { labelKey: 'auditLog.actions.DELETE_ANSWER', variant: 'danger' },
  DELETE_COMMUNITY_ANSWER: { labelKey: 'auditLog.actions.DELETE_ANSWER', variant: 'danger' },
  ADD_AI_SOURCE: { labelKey: 'auditLog.actions.ADD_AI_SOURCE', variant: 'teal' },
  REMOVE_AI_SOURCE: { labelKey: 'auditLog.actions.REMOVE_AI_SOURCE', variant: 'warning' },
  DELETE_AI_SOURCE: { labelKey: 'auditLog.actions.REMOVE_AI_SOURCE', variant: 'warning' },
  GENERATE_AI_QUESTIONS: {
    labelKey: 'auditLog.actions.GENERATE_AI_QUESTIONS',
    variant: 'lavender',
  },
  GENERATE_AI_DRAFTS: { labelKey: 'auditLog.actions.GENERATE_AI_QUESTIONS', variant: 'lavender' },
  MODERATOR_REPLY: { labelKey: 'auditLog.actions.MODERATOR_REPLY', variant: 'teal' },
  DISMISS_REPORTS: { labelKey: 'auditLog.actions.DISMISS_REPORTS', variant: 'ice' },
  TRIGGER_PASSWORD_RESET: {
    labelKey: 'auditLog.actions.TRIGGER_PASSWORD_RESET',
    variant: 'butter',
  },
  REINDEX_AI_SOURCE: { labelKey: 'auditLog.actions.REINDEX_AI_SOURCE', variant: 'teal' },
};

export const AUDIT_FILTER_ACTIONS = [
  'APPROVE_REVISION',
  'REQUEST_CHANGES',
  'SUBMIT_REVISION',
  'SOFT_DELETE',
  'RESTORE_CONTENT',
  'SUSPEND_USER',
  'BAN_USER',
  'REACTIVATE_USER',
  'PROMOTE_REVIEWER',
  'CREATE_REVIEWER',
  'TRIGGER_PASSWORD_RESET',
  'MODERATOR_REPLY',
  'DISMISS_REPORTS',
  'ADD_AI_SOURCE',
  'REINDEX_AI_SOURCE',
] as const;

export function getAuditActionDisplay(
  action: string,
  t: TFunction<'admin'>,
): { label: string; variant: ChipVariant } {
  const entry = AUDIT_ACTION_MAP[action];
  if (!entry) {
    return { label: action, variant: 'neutral' };
  }
  return {
    label: t(entry.labelKey as never, { defaultValue: action }),
    variant: entry.variant,
  };
}

export function getAuditEntityLabel(entityType: string, t: TFunction<'admin'>): string {
  return t(`auditLog.entities.${entityType}` as never, { defaultValue: entityType });
}
