import { Check, X } from 'lucide-react';
import type { ReactNode } from 'react';
import { classNames } from './class-names';
import { Spinner } from './spinner';

export type StepState = 'done' | 'active' | 'waiting' | 'failed';

export interface Step {
  title: string;
  description: string;
  state: StepState;
}

const STATE_ICONS: Record<StepState, ReactNode> = {
  done: <Check aria-hidden className="size-5 text-green" />,
  active: <Spinner />,
  waiting: <span aria-hidden className="size-2 bg-rule" />,
  failed: <X aria-hidden className="size-5 text-rust" />,
};

const STATE_NAMES: Record<StepState, string> = {
  done: 'Done',
  active: 'In progress',
  waiting: 'Waiting',
  failed: 'Failed',
};

export function getStepState(index: number, activeIndex: number): StepState {
  if (index < activeIndex) {
    return 'done';
  }

  return index === activeIndex ? 'active' : 'waiting';
}

export function StepList({ steps }: { steps: Step[] }) {
  return (
    <ol className="divide-y divide-rule border-t-[3px] border-b border-t-ink border-b-rule">
      {steps.map((step) => (
        <li
          key={step.title}
          data-print="text"
          aria-current={step.state === 'active' ? 'step' : undefined}
          className={classNames(
            'grid grid-cols-[1.5rem_1fr_auto] items-center gap-3 py-3',
            step.state === 'waiting' && 'text-soft',
          )}
        >
          <span className="grid place-items-center">{STATE_ICONS[step.state]}</span>
          <span>
            <span className="agate block font-bold">{step.title}</span>
            <span className="agate block text-soft">{step.description}</span>
          </span>
          <span className="label">{STATE_NAMES[step.state]}</span>
        </li>
      ))}
    </ol>
  );
}
