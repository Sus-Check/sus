import Link from 'next/link';
import type { ComponentProps, ReactNode } from 'react';
import { classNames } from './class-names';

type ButtonVariant = 'primary' | 'secondary' | 'quiet';

const BASE_STYLE =
  'agate inline-flex min-h-11 items-center justify-center gap-2 border px-4 font-bold whitespace-nowrap transition-colors disabled:opacity-50';

const VARIANT_STYLES: Record<ButtonVariant, string> = {
  primary: 'border-ink bg-ink text-paper hover:bg-paper hover:text-ink',
  secondary: 'border-ink bg-paper text-ink hover:bg-ink hover:text-paper',
  quiet: 'border-dashed border-ink bg-paper font-normal text-ink hover:bg-shade',
};

interface ButtonProps extends ComponentProps<'button'> {
  variant?: ButtonVariant;
}

export function Button({
  variant = 'primary',
  type = 'button',
  className,
  ...props
}: ButtonProps) {
  return (
    <button
      type={type}
      className={classNames(BASE_STYLE, VARIANT_STYLES[variant], className)}
      {...props}
    />
  );
}

interface ButtonLinkProps {
  href: string;
  variant?: ButtonVariant;
  isExternal?: boolean;
  onClick?: () => void;
  children: ReactNode;
}

export function ButtonLink({
  href,
  variant = 'primary',
  isExternal = false,
  onClick,
  children,
}: ButtonLinkProps) {
  const externalProps = isExternal ? { target: '_blank', rel: 'noreferrer' } : {};

  return (
    <Link
      href={href}
      className={classNames(BASE_STYLE, VARIANT_STYLES[variant])}
      onClick={onClick}
      {...externalProps}
    >
      {children}
    </Link>
  );
}
