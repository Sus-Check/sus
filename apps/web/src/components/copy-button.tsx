'use client';

import { Check, Copy } from 'lucide-react';
import { useState } from 'react';

const FEEDBACK_DURATION = 2_000;

interface CopyButtonProps {
  value: string;
  label: string;
}

export function CopyButton({ value, label }: CopyButtonProps) {
  const [isCopied, setIsCopied] = useState(false);
  const Icon = isCopied ? Check : Copy;

  async function copyValue() {
    await navigator.clipboard.writeText(value);
    setIsCopied(true);
    setTimeout(() => setIsCopied(false), FEEDBACK_DURATION);
  }

  return (
    <button
      type="button"
      onClick={copyValue}
      className="inline-flex min-h-6 items-center gap-1.5 agate text-link underline underline-offset-2"
    >
      <Icon aria-hidden className="size-4" />
      <span aria-live="polite">{isCopied ? 'Copied' : label}</span>
    </button>
  );
}
