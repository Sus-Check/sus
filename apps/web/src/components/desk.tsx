import type { ReactNode } from 'react';
import { PageTitle } from '@/features/paper/page-title';
import { Halftone } from '@/features/halftone/halftone';
import type { SceneName } from '@/features/halftone/scenes';
import type { InkColor } from './tone';

export interface DeskPicture {
  scene: SceneName;
  color: InkColor;
}

export interface DeskContent {
  label: string;
  title: string;
  description: string;
  picture?: DeskPicture;
}

interface DeskProps extends DeskContent {
  children: ReactNode;
}

/** A working area: what to do on the left, the controls on the right. */
export function Desk({ label, title, description, picture, children }: DeskProps) {
  return (
    <section className="my-6 border-2 border-ink">
      <p className="label bg-ink px-4 py-2 text-paper lg:px-6">{label}</p>
      <div className="grid gap-6 p-4 lg:grid-cols-[2fr_3fr] lg:gap-10 lg:p-6">
        <div>
          <PageTitle className="headline registers print-in text-6xl lg:text-7xl">
            {title}
          </PageTitle>
          <p data-print="text" className="mt-4 max-w-prose">
            {description}
          </p>
          {picture && (
            <Halftone {...picture} className="mt-6 hidden aspect-[64/26] lg:block" />
          )}
        </div>
        <div className="min-w-0 bg-shade p-4 lg:p-6">{children}</div>
      </div>
    </section>
  );
}
