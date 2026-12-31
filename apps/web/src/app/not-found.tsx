import { ButtonLink } from '@/components/button';
import { Page } from '@/components/page';

export default function NotFoundPage() {
  return (
    <Page
      title="Page not found"
      description="Check the link. A contract address has 42 characters and starts with 0x."
    >
      <ButtonLink href="/">Check a contract</ButtonLink>
    </Page>
  );
}
