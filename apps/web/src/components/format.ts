const dateFormat = new Intl.DateTimeFormat('en-GB', {
  day: 'numeric',
  month: 'short',
  year: 'numeric',
  hour: '2-digit',
  minute: '2-digit',
  timeZone: 'UTC',
});

const numberFormat = new Intl.NumberFormat('en-US');

export function formatDate(value: string): string {
  return `${dateFormat.format(new Date(value))} UTC`;
}

export function formatTokenAmount(value: number): string {
  return `${numberFormat.format(value)} $SUS`;
}

export function formatCount(count: number, singular: string): string {
  return `${count} ${singular}${count === 1 ? '' : 's'}`;
}
