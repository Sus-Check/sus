'use client';

import { Moon, Sun } from 'lucide-react';
import { editionSetting } from '@/features/motion/settings';
import { useEdition } from '@/features/motion/use-setting';
import { SlugTool } from './slug-tool';

export function EditionButton() {
  const edition = useEdition();

  return (
    <SlugTool
      icon={edition === 'day' ? Sun : Moon}
      name="Night edition"
      isPressed={edition === 'night'}
      onClick={editionSetting.toggle}
    >
      <b className="uppercase">{edition}</b> edition
    </SlugTool>
  );
}
