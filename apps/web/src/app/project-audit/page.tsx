import type { Metadata } from 'next';
import { Desk } from '@/components/desk';
import { PAGE_DESKS } from '@/features/layout/page-desks';
import { ProjectAuditForm } from '@/features/requests/project-audit-form';

export const metadata: Metadata = { title: 'Audit your project' };

export default function ProjectAuditPage() {
  return (
    <Desk {...PAGE_DESKS.projects}>
      <ProjectAuditForm />
    </Desk>
  );
}
