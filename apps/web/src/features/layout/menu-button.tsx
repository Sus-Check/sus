'use client';

import { Menu, X } from 'lucide-react';
import { Button } from '@/components/button';
import { CONTENTS_PANEL_ID, useContents } from './contents-provider';

/** Opens the contents panel on screens that are too narrow for the full menu. */
export function MenuButton() {
  const { isOpen, toggle } = useContents();
  const Icon = isOpen ? X : Menu;

  return (
    <Button
      variant="secondary"
      aria-expanded={isOpen}
      aria-controls={CONTENTS_PANEL_ID}
      onClick={toggle}
    >
      <Icon aria-hidden className="size-4" />
      Menu
    </Button>
  );
}
