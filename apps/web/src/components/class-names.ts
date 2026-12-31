export function classNames(...values: (string | false | undefined)[]): string {
  return values.filter(Boolean).join(' ');
}
