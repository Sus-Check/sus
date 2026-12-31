import type { TokenSummary } from '@/data/reports';

/** Score points kept free after each label so labels do not overlap. */
const LABEL_WIDTH = 9;

/** Places tokens in rows by score, using a new row only when labels would collide. */
export function arrangeInLanes(tokens: TokenSummary[]): TokenSummary[][] {
  const lanes: TokenSummary[][] = [];
  const sorted = tokens.toSorted((first, second) => first.score - second.score);

  for (const token of sorted) {
    const freeLane = lanes.find((lane) => {
      const lastToken = lane.at(-1);
      return !lastToken || token.score - lastToken.score >= LABEL_WIDTH;
    });

    if (freeLane) {
      freeLane.push(token);
    } else {
      lanes.push([token]);
    }
  }

  return lanes;
}
