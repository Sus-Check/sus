import { ButtonLink } from '@/components/button';
import { Page } from '@/components/page';
import { Sheet } from '@/features/layout/sheet';

export default function NotFoundPage() {
  return (
    <Sheet>
      <Page
        title="Page not found"
        description="Check the link. A contract address has 42 characters and starts with 0x."
      >
        <ButtonLink href="/">Check a contract</ButtonLink>
      </Page>
    </Sheet>
  );
}
