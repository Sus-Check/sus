import type { ScoreLabel } from '@sus/core';

type ShareColor = ScoreLabel | 'paper' | 'ink' | 'soft';

/** Images cannot read CSS variables, so these repeat the tokens in `globals.css`. */
export const SHARE_COLORS: Record<ShareColor, string> = {
  paper: '#eeeae3',
  ink: '#2d2926',
  soft: '#58544e',
  Clean: '#3c7347',
  Caution: '#d4c14f',
  SUS: '#c8752d',
  'Very SUS': '#a03e24',
};
