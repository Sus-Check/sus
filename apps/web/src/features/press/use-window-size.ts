import { useEffect, useState } from 'react';

const RESIZE_DELAY = 200;

/** Phones change the window height a little when their address bar moves. */
const SMALL_CHANGE = 120;

function readSize() {
  if (typeof window === 'undefined') {
    return { width: 0, height: 0 };
  }

  return { width: window.innerWidth, height: window.innerHeight };
}

/** Follows the window size once the reader has finished resizing. */
export function useWindowSize() {
  const [size, setSize] = useState(readSize);

  useEffect(() => {
    let timer = 0;

    function updateSize() {
      window.clearTimeout(timer);
      timer = window.setTimeout(() => {
        const next = readSize();

        setSize((current) => {
          const isSame =
            current.width === next.width &&
            Math.abs(current.height - next.height) < SMALL_CHANGE;
          return isSame ? current : next;
        });
      }, RESIZE_DELAY);
    }

    window.addEventListener('resize', updateSize);

    return () => {
      window.clearTimeout(timer);
      window.removeEventListener('resize', updateSize);
    };
  }, []);

  return size;
}
