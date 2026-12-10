import { http, HttpResponse } from 'msw';
import { redeemStudentLinkingCode } from '../data/parentData';
import { getMockAccounts } from '../handlers/auth';
import { buildLinkedStudentSummary, requireParent } from '../handlers/parent';

export const parentProposedHandlers = [
  // Link another student while logged in as Parent (Section 9.9 multi-student support)
  http.post('*/api/v1/parent/students/link', async ({ request }) => {
    const { account, error } = requireParent(request);
    if (error) return error;

    const body = (await request.json().catch(() => ({}))) as { linkingCode?: string };
    const code = (body.linkingCode || '').trim();
    if (!code) {
      return HttpResponse.json(
        {
          status: 422,
          code: 'VALIDATION_FAILED',
          detail: 'Parent linking code is required.',
        },
        { status: 422 },
      );
    }

    const redeemed = redeemStudentLinkingCode({
      rawCode: code,
      parentId: account.id,
      parentName: account.fullName,
      accounts: getMockAccounts(),
    });
    if (!redeemed.ok) {
      return HttpResponse.json(
        {
          status: 400,
          code: 'INVALID_LINK_CODE',
          detail: 'Parent linking code is invalid or already used.',
        },
        { status: 400 },
      );
    }

    return HttpResponse.json(buildLinkedStudentSummary(redeemed.student), { status: 200 });
  }),
];
