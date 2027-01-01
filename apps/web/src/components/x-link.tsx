import { classNames } from './class-names';

const X_PROFILE_URL = 'https://x.com/sus_check';

interface XLinkProps {
  className?: string;
}

/** External link to the SUS Check X profile rendered with an inline SVG icon. */
export function XLink({ className }: XLinkProps) {
  return (
    <a
      href={X_PROFILE_URL}
      target="_blank"
      rel="noopener noreferrer"
      aria-label="Follow SUS Check on X"
      title="Follow @sus_check on X"
      className={classNames(
        'inline-flex size-9 items-center justify-center border border-rule text-ink transition-colors hover:border-ink hover:bg-shade',
        className,
      )}
    >
      <svg aria-hidden="true" viewBox="0 0 24 24" className="size-4 fill-current">
        <path d="M18.244 2.25h3.308l-7.227 8.26 8.502 11.24H16.17l-5.214-6.817L4.99 21.75H1.68l7.73-8.835L1.254 2.25H8.08l4.713 6.231zm-1.161 17.52h1.833L7.084 4.126H5.117z" />
      </svg>
    </a>
  );
}
