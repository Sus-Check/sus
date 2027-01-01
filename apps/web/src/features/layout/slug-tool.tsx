import type { LucideIcon } from 'lucide-react';
import type { ReactNode } from 'react';
import { classNames } from '@/components/class-names';

interface SlugToolProps {
  icon: LucideIcon;
  name: string;
  isPressed?: boolean;
  /** Fills the button with color while what it opened is on the screen. */
  isFilled?: boolean;
  onClick: () => void;
  children: ReactNode;
}

/** A button in the bar at the foot of the page. Its text needs a wide screen. */
export function SlugTool({
  icon: Icon,
  name,
  isPressed,
  isFilled = false,
  onClick,
  children,
}: SlugToolProps) {
  return (
    <button
      type="button"
      aria-label={name}
      aria-pressed={isPressed}
      onClick={onClick}
      className={classNames(
        'flex min-h-12 min-w-11 items-center justify-center gap-2 border-l border-rule px-3 whitespace-nowrap -outline-offset-4',
        isFilled ? 'bg-yellow text-press' : 'hover:bg-shade',
      )}
    >
      <Icon aria-hidden className="size-4" />
      <span className="hidden in-[.contents-panel]:inline xl:inline">{children}</span>
    </button>
  );
}
