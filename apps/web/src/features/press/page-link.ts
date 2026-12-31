function isPlainClick(event: MouseEvent): boolean {
  const hasModifier = event.metaKey || event.ctrlKey || event.shiftKey || event.altKey;
  return event.button === 0 && !hasModifier;
}

/** Returns the link when a click is about to open another page of the site. */
export function getPageLinkTarget(event: MouseEvent): HTMLAnchorElement | null {
  if (!isPlainClick(event) || !(event.target instanceof Element)) {
    return null;
  }

  const link = event.target.closest('a');

  if (!link || link.target || link.closest('dialog')) {
    return null;
  }

  const isOtherPage =
    link.origin === window.location.origin && link.pathname !== window.location.pathname;

  return isOtherPage ? link : null;
}
