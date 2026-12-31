'use client';

import { Newspaper, Waves } from 'lucide-react';
import { motionSetting } from '@/features/motion/settings';
import { useMotion } from '@/features/motion/use-setting';
import { usePress } from '@/features/press/press-provider';
import { SlugTool } from './slug-tool';

/** Shows every page of the site on the press. */
export function PressViewTool() {
  const { openPressView } = usePress();

  return (
    <SlugTool icon={Newspaper} name="Press view" onClick={openPressView}>
      <b className="uppercase">Press</b> view
    </SlugTool>
  );
}

export function MotionTool() {
  const motion = useMotion();

  return (
    <SlugTool
      icon={Waves}
      name="Motion"
      isPressed={motion === 'on'}
      onClick={motionSetting.toggle}
    >
      Motion <b className="uppercase">{motion}</b>
    </SlugTool>
  );
}
