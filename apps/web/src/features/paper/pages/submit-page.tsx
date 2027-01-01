import { Desk } from '@/components/desk';
import { PAGE_DESKS } from '@/features/layout/page-desks';
import { SubmissionDesk } from '@/features/submissions/submission-desk';

export function SubmitPage() {
  return (
    <Desk {...PAGE_DESKS.bounties}>
      <SubmissionDesk />
    </Desk>
  );
}
