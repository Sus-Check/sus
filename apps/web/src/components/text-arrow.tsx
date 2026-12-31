import { ArrowLeft, ArrowRight } from 'lucide-react';

const ARROWS = {
  back: { Icon: ArrowLeft, space: 'mr-1' },
  forward: { Icon: ArrowRight, space: 'ml-1' },
};

/** An arrow the size of the text beside it. It brings its own space. */
export function TextArrow({ direction }: { direction: keyof typeof ARROWS }) {
  const { Icon, space } = ARROWS[direction];

  return <Icon aria-hidden className={`inline size-[1.15em] align-[-0.2em] ${space}`} />;
}
