import type { MockAccount } from './users';
import { getOrCreateStudentStore } from './studentData';

const DEFAULT_PARENT_ID = '77777777-7777-4777-8777-777777777777';
const DEFAULT_STUDENT_ID = '11111111-1111-4111-8111-111111111111';

let parentStudentLinks = new Map<string, string[]>();
let initialized = false;

function ensureInitialized() {
  if (initialized) return;
  initialized = true;
  parentStudentLinks = new Map([[DEFAULT_PARENT_ID, [DEFAULT_STUDENT_ID]]]);
  const youssefStore = getOrCreateStudentStore(DEFAULT_STUDENT_ID);
  youssefStore.linkingCode.used = true;
  youssefStore.linkingCode.linkedParentName = 'Nadia Farouk';
}

export function resetMockParentState(): void {
  initialized = false;
  parentStudentLinks.clear();
}

export function getLinkedStudentIds(parentId: string): string[] {
  ensureInitialized();
  return [...(parentStudentLinks.get(parentId) ?? [])];
}

export function addParentStudentLink(parentId: string, studentId: string): void {
  ensureInitialized();
  const list = parentStudentLinks.get(parentId) ?? [];
  if (!list.includes(studentId)) {
    parentStudentLinks.set(parentId, [...list, studentId]);
  }
}

export function removeParentStudentLink(parentId: string, studentId: string): boolean {
  ensureInitialized();
  const list = parentStudentLinks.get(parentId) ?? [];
  if (!list.includes(studentId)) {
    return false;
  }
  parentStudentLinks.set(
    parentId,
    list.filter((id) => id !== studentId),
  );
  const store = getOrCreateStudentStore(studentId);
  store.linkingCode.used = false;
  store.linkingCode.linkedParentName = null;
  return true;
}

export function redeemStudentLinkingCode(params: {
  rawCode: string;
  parentId: string;
  parentName: string;
  accounts: MockAccount[];
}): { ok: true; student: MockAccount } | { ok: false } {
  ensureInitialized();
  const normalized = params.rawCode.trim().toUpperCase();
  if (!normalized) return { ok: false };

  const students = params.accounts.filter((a) => a.role === 'Student');
  for (const student of students) {
    const store = getOrCreateStudentStore(student.id);
    if (store.linkingCode.code.toUpperCase() === normalized) {
      if (store.linkingCode.used) {
        return { ok: false };
      }
      store.linkingCode.used = true;
      store.linkingCode.linkedParentName = params.parentName;
      addParentStudentLink(params.parentId, student.id);
      return { ok: true, student };
    }
  }
  return { ok: false };
}
