import { classNames } from './class-names';

/** The target a printer uses to line up each color plate. */
export function RegistrationMark({ className }: { className?: string }) {
  return (
    <svg
      aria-hidden
      viewBox="0 0 20 20"
      className={classNames('size-5 fill-none stroke-ink', className)}
    >
      <circle cx="10" cy="10" r="5.5" />
      <path d="M10 0v20M0 10h20" />
    </svg>
  );
}

/** Corner marks that show where the sheet is trimmed. */
export function CropMarks() {
  return (
    <div aria-hidden className="hidden lg:block">
      <span className="absolute top-14 left-5 h-3 w-3 border-r border-b border-ink" />
      <span className="absolute top-14 right-5 h-3 w-3 border-b border-l border-ink" />
    </div>
  );
}
