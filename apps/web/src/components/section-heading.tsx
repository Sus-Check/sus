import { classNames } from './class-names';
import { PlateTag } from './badge';
import type { InkColor } from './tone';

export type HeadingStyle = 'slab' | 'outline' | 'leaded';

const HEADING_STYLES: Record<HeadingStyle, string> = {
  slab: 'bg-ink px-3.5 py-2.5 text-paper',
  outline: 'border-[3px] border-ink px-3 py-1.5',
  leaded: 'border-y-8 border-yellow py-1.5',
};

interface SectionHeadingProps {
  title: string;
  tag: string;
  color: InkColor;
  style: HeadingStyle;
}

/** The nameplate above a story, with its page tag. */
export function SectionHeading({ title, tag, color, style }: SectionHeadingProps) {
  return (
    <p
      data-print="box"
      className={classNames(
        'flex items-end justify-between gap-4',
        HEADING_STYLES[style],
      )}
    >
      <span className="headline tilts text-5xl">{title}</span>
      <span className="pb-1 md:max-lg:hidden">
        <PlateTag color={color}>{tag}</PlateTag>
      </span>
    </p>
  );
}
