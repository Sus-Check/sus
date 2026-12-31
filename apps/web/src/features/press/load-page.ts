import { getSheet } from './roll-canvas';

const CHECK_INTERVAL = 50;
const LONGEST_WAIT = 5000;

function wait(time: number): Promise<void> {
  return new Promise((resolve) => window.setTimeout(resolve, time));
}

/** True when the page has its content and every visible picture is printed. */
function isPrinted(page: Document): boolean {
  const pictures = page.querySelectorAll<HTMLCanvasElement>('canvas[data-picture]');
  const hasContent = Boolean(page.querySelector('main h1')?.getClientRects().length);

  return (
    hasContent &&
    Array.from(pictures).every(
      (picture) => picture.clientWidth === 0 || picture.dataset.picture === 'printed',
    )
  );
}

async function waitUntilPrinted(page: Document): Promise<void> {
  const start = performance.now();

  while (!isPrinted(page) && performance.now() - start < LONGEST_WAIT) {
    await wait(CHECK_INTERVAL);
  }
}

function getFontKey({ family, style, weight, unicodeRange }: FontFace): string {
  return [family, style, weight, unicodeRange].join();
}

/** The copy is drawn by this page, so it needs the same fonts as the other one. */
async function loadSameFonts(page: Document): Promise<void> {
  await page.fonts.ready;

  const usedFonts = new Set(
    Array.from(page.fonts)
      .filter((font) => font.status === 'loaded')
      .map(getFontKey),
  );
  const missingFonts = Array.from(document.fonts).filter(
    (font) => font.status !== 'loaded' && usedFonts.has(getFontKey(font)),
  );

  await Promise.allSettled(missingFonts.map((font) => font.load()));
}

/** Opens a page in a hidden frame for as long as it takes to copy it. */
export async function loadPage(
  href: string,
  copy: (root: HTMLElement) => void,
): Promise<void> {
  const frame = document.createElement('iframe');
  frame.setAttribute('aria-hidden', 'true');
  frame.tabIndex = -1;
  frame.style.cssText = `position:fixed;left:-200vw;top:0;border:0;width:${window.innerWidth}px;height:${window.innerHeight}px`;

  const loaded = new Promise((resolve) => frame.addEventListener('load', resolve));
  frame.src = href;
  document.body.append(frame);
  await loaded;

  const page = frame.contentDocument;

  if (page) {
    await waitUntilPrinted(page);
    await loadSameFonts(page);
    const root = getSheet(page);

    if (root) {
      copy(root);
    }
  }

  frame.remove();
}
