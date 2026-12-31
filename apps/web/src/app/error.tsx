'use client';

import { Button } from '@/components/button';
import { Page } from '@/components/page';

export default function ErrorPage({ reset }: { reset: () => void }) {
  return (
    <Page
      title="This page did not load"
      description="Try again. Your payments and requests are not affected."
    >
      <Button onClick={reset}>Try again</Button>
    </Page>
  );
}
