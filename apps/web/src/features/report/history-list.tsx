import type { HistoryEvent } from '@sus/core';
import { TransactionLink } from '@/components/explorer-link';
import { formatDate } from '@/components/format';

export function HistoryList({ events }: { events: HistoryEvent[] }) {
  return (
    <ol className="agate divide-y divide-rule border-t-[3px] border-b border-t-ink border-b-rule">
      {events.map((event) => (
        <li
          key={`${event.date}-${event.description}`}
          className="flex flex-wrap items-center gap-x-6 gap-y-1 py-3"
        >
          <time dateTime={event.date} className="w-52 text-soft">
            {formatDate(event.date)}
          </time>
          <span className="grow">{event.description}</span>
          {event.hash && <TransactionLink hash={event.hash} />}
        </li>
      ))}
    </ol>
  );
}
