import { Spinner } from '@/components/spinner';

export function Loading() {
  return (
    <p role="status" className="agate flex items-center gap-3 py-14">
      <Spinner />
      Loading…
    </p>
  );
}
