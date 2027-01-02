import Link from 'next/link';
import { Box } from '@/components/box';
import { JumpLink } from '@/components/text-link';
import type { AuditRequestEntry } from '@/data/requests';
import { Halftone } from '@/features/halftone/halftone';
import {
  REQUEST_KIND_NAMES,
  REQUEST_STATUS_NAMES,
} from '@/features/requests/request-status';

const VISIBLE_COUNT = 3;

export function QueueBox({ requests }: { requests: AuditRequestEntry[] }) {
  return (
    <Box
      title="In the queue"
      picture={
        <Halftone
          scene="clock"
          color="magenta"
          className="aspect-[64/22] border-x-0 border-t-0"
        />
      }
    >
      {requests.length > 0 ? (
        <ul className="mb-3 divide-y divide-rule">
          {requests.slice(0, VISIBLE_COUNT).map((request) => (
            <li key={request.id} className="py-2.5 first:pt-0">
              <Link href={`/queue/${request.id}`} className="misprints headline text-3xl">
                {request.tokenName ?? 'Unnamed token'}
              </Link>
              <p className="agate mt-1">
                {REQUEST_KIND_NAMES[request.kind]}. {REQUEST_STATUS_NAMES[request.status]}
                .
              </p>
            </li>
          ))}
        </ul>
      ) : (
        <p className="agate mb-3 text-soft">The public queue is empty.</p>
      )}
      <JumpLink href="/queue">See the whole queue on page 3</JumpLink>
    </Box>
  );
}
