'use client';

import { Button } from '@/components/button';
import { Page } from '@/components/page';
import { Sheet } from '@/features/layout/sheet';

export default function ErrorPage({ reset }: { reset: () => void }) {
  return (
    <Sheet>
      <Page
        title="This page did not load"
        description="Try again. Your payments and requests are not affected."
      >
        <Button onClick={reset}>Try again</Button>
      </Page>
    </Sheet>
  );
}
