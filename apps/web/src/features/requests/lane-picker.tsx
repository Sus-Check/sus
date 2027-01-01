import { classNames } from '@/components/class-names';
import { formatTokenAmount } from '@/components/format';
import { getLanePrice, type AuditLane } from '@/data/pricing';

const LANES: { id: AuditLane; name: string; description: string }[] = [
  {
    id: 'standard',
    name: 'Standard queue',
    description: 'Runs in the order requests arrive.',
  },
  {
    id: 'priority',
    name: 'Priority queue',
    description: 'Runs before every standard request.',
  },
];

interface LanePickerProps {
  value: AuditLane;
  onChange: (lane: AuditLane) => void;
}

export function LanePicker({ value, onChange }: LanePickerProps) {
  return (
    <fieldset>
      <legend className="label mb-2">Queue</legend>
      <div className="grid gap-3 sm:grid-cols-2">
        {LANES.map((lane) => (
          <label
            key={lane.id}
            data-print="text"
            className={classNames(
              'flex cursor-pointer gap-3 border p-4',
              value === lane.id ? 'border-ink bg-ink text-paper' : 'border-ink bg-paper',
            )}
          >
            <input
              type="radio"
              name="lane"
              value={lane.id}
              checked={value === lane.id}
              onChange={() => onChange(lane.id)}
              className="mt-0.5 size-4 accent-yellow"
            />
            <span className="agate">
              <span className="block font-bold">{lane.name}</span>
              <span className="block">{lane.description}</span>
              <span className="headline mt-3 block text-3xl">
                {formatTokenAmount(getLanePrice(lane.id))}
              </span>
            </span>
          </label>
        ))}
      </div>
    </fieldset>
  );
}
