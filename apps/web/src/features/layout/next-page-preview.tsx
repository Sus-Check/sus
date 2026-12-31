import { Desk } from '@/components/desk';
import { PageOpener } from '@/components/page';
import { ProjectAuditForm } from '@/features/requests/project-audit-form';
import { SubmissionForm } from '@/features/submissions/submission-form';
import { PAGE_DESKS } from './page-desks';
import { PAGE_OPENERS, type SitePage } from './pages';

/** The first screen of a page, before the reader has reached it. */
export function NextPagePreview({ page }: { page: SitePage }) {
  if (page.href === '/submit') {
    return (
      <Desk {...PAGE_DESKS.bounties} as="p">
        <SubmissionForm initialAddress="" />
      </Desk>
    );
  }

  if (page.href === '/project-audit') {
    return (
      <Desk {...PAGE_DESKS.projects} as="p">
        <ProjectAuditForm />
      </Desk>
    );
  }

  const opener = Object.values(PAGE_OPENERS).find(({ title }) => title === page.title);

  return <div className="py-6">{opener && <PageOpener {...opener} as="p" />}</div>;
}
