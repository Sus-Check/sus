import type { ReactNode } from 'react';

interface NoticeProps {
  title: string;
  children: ReactNode;
  action?: ReactNode;
}

export function Notice({ title, children, action }: NoticeProps) {
  return (
    <div
      role="status"
      className="flex flex-wrap items-center justify-between gap-4 border-[3px] border-ink p-4"
    >
      <div className="max-w-2xl">
        <p className="headline text-2xl">{title}</p>
        <div className="mt-1">{children}</div>
      </div>
      {action}
    </div>
  );
}
