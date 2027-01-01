/** Name in the history state for how far the reader is into the page. */
export const OFFSET_STATE = 'susOffset';

/** Shows the page of the address before the first paint. */
export const START_POSITION_SCRIPT = `(() => {
  const page = document.querySelector('[data-page="' + CSS.escape(location.pathname) + '"]');
  const offset = history.state?.${OFFSET_STATE} ?? 0;
  if (page && self === top) {
    scrollTo(0, page.offsetTop + offset);
    document.documentElement.dataset.placed = '';
  }
})()`.replaceAll('\n', '');
