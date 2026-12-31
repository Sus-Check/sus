export const SEEN_KEY = 'sus-check-press-seen';

/** Hides the front page before the first paint when the press is about to run. */
export const PRESS_SCRIPT = `if (location.pathname === '/' && self === top && !sessionStorage.getItem('${SEEN_KEY}') && document.documentElement.dataset.motion !== 'off') document.documentElement.dataset.press = 'waiting';`;
