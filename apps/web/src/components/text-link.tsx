import Link from 'next/link';
import type { ReactNode } from 'react';
import { TextArrow } from './text-arrow';

interface TextLinkProps {
  href: string;
  children: ReactNode;
}

export function TextLink({ href, children }: TextLinkProps) {
  return (
    <Link
      href={href}
      className="text-link underline decoration-1 underline-offset-2 hover:decoration-2"
    >
      {children}
    </Link>
  );
}

/** Sends the reader to the page where a story continues. */
export function JumpLink({ href, children }: TextLinkProps) {
  return (
    <span className="agate italic">
      <TextLink href={href}>
        {children}
        <TextArrow direction="forward" />
      </TextLink>
    </span>
  );
}
