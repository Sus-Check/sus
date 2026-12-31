import type { LucideIcon } from 'lucide-react';
import type { ReactNode } from 'react';

interface SlugToolProps {
  icon: LucideIcon;
  name: string;
  isPressed?: boolean;
  onClick: () => void;
  children: ReactNode;
}

/** A button in the bar at the foot of the page. Its text needs a wide screen. */
export function SlugTool({
  icon: Icon,
  name,
  isPressed,
  onClick,
  children,
}: SlugToolProps) {
  return (
    <button
      type="button"
      aria-label={name}
      aria-pressed={isPressed}
      onClick={onClick}
      className="flex min-h-12 min-w-11 items-center justify-center gap-2 border-l border-rule px-3 whitespace-nowrap -outline-offset-4 hover:bg-shade"
    >
      <Icon aria-hidden className="size-4" />
      <span className="hidden in-[.contents-panel]:inline xl:inline">{children}</span>
    </button>
  );
}
