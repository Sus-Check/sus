const SMALLEST_ID = 10_000;
const ID_RANGE = 90_000;

/** Creates a short, readable ID such as "R-48210". */
export function createId(prefix: string): string {
  const number = SMALLEST_ID + Math.floor(Math.random() * ID_RANGE);
  return `${prefix}-${number}`;
}
