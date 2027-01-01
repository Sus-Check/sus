'use client';

import { Newspaper, Waves } from 'lucide-react';
import { motionSetting } from '@/features/motion/settings';
import { useMotion } from '@/features/motion/use-setting';
import { usePress } from '@/features/press/press-provider';
import { SlugTool } from './slug-tool';

/** Shows every page of the site on the press, or puts them away. */
export function PressViewTool() {
  const { frontPage, openPressView, closePressView } = usePress();
  const isOpen = frontPage !== null;

  return (
    <SlugTool
      icon={Newspaper}
      name="Press view"
      isPressed={isOpen}
      isFilled={isOpen}
      onClick={isOpen ? closePressView : openPressView}
    >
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
