import { onScroll } from '@/features/motion/scroll-signal';
import { jumpTo, limitLead } from '@/features/motion/smooth-scroll';
import { getJoinFrame, TAKEOVER } from './join-path';
import { getJoinEnd, getJoinStart, JoinRolls, type Join } from './join-rolls';
import type { PressScene, PressSize } from './press-scene';
import { getSheet } from './roll-canvas';

/** Milliseconds between two steps of painting pictures of the next pages. */
const PAINT_PAUSE = 100;

/** Milliseconds without scrolling after which the press may be painted while it shows. */
const REST_TIME = 180;

/** Longest way from the page to the wheel on the press, in screens. It sets the top speed. */
const LONGEST_LEAD = 0.35;

/** Attributes that change how a page looks: a new picture, and the front page fold. */
const WATCHED_ATTRIBUTES = ['width', 'data-unfolded'];

/** Runs the paper from one page to the next while the reader scrolls. */
export class JoinPress {
  private readonly canvas = document.createElement('canvas');
  private readonly size: PressSize;
  private readonly changes = new MutationObserver((records) => this.noteChanges(records));
  private scene?: PressScene;
  private rolls?: JoinRolls;
  private paintTimer = 0;
  private lastMove = 0;
  private position = window.scrollY;
  private stopWatching?: () => void;
  private isDisposed = false;

  constructor(
    private readonly holder: HTMLElement,
    private readonly onFailure: () => void,
  ) {
    this.size = { width: holder.clientWidth, height: holder.clientHeight };
    this.canvas.className = 'size-full';
    holder.replaceChildren(this.canvas);
    void this.start();
  }

  dispose(): void {
    this.isDisposed = true;
    window.clearTimeout(this.paintTimer);
    this.changes.disconnect();
    this.stopWatching?.();
    document.removeEventListener('input', this.noteInput);
    document.removeEventListener('focusin', this.uncoverFocus);
    this.canvas.removeEventListener('webglcontextrestored', this.repaintAll);
    this.rolls?.dispose();
    this.scene?.dispose();
    this.show(0);
  }

  private async start(): Promise<void> {
    const [{ PressScene }] = await Promise.all([
      import('./press-scene'),
      document.fonts.ready,
    ]);
    const sheet = getSheet();

    if (this.isDisposed || !sheet) {
      return;
    }

    try {
      this.scene = new PressScene(this.canvas, this.size);
    } catch {
      this.onFailure();
      return;
    }

    this.scene.addBackSheet();
    // Builds the shaders now, and not when the press first shows.
    this.scene.render({ view: 1, travel: 0 });
    this.rolls = new JoinRolls(this.scene, this.size);
    this.stopWatching = onScroll(({ position }) => this.follow(position));
    this.changes.observe(sheet, {
      subtree: true,
      childList: true,
      characterData: true,
      attributeFilter: WATCHED_ATTRIBUTES,
    });
    document.addEventListener('input', this.noteInput);
    document.addEventListener('focusin', this.uncoverFocus);
    this.canvas.addEventListener('webglcontextrestored', this.repaintAll);
  }

  private follow(position: number): void {
    if (position !== this.position) {
      this.lastMove = performance.now();
    }

    this.position = position;
    const join = this.findJoin();

    if (join) {
      this.draw(join);
    } else {
      this.show(0);
    }

    this.prepareSoon();
  }

  private findJoin(): Join | undefined {
    return this.rolls?.joins.find(
      (join) =>
        this.position > getJoinStart(join, this.size.height) - TAKEOVER &&
        this.position < getJoinEnd(join) + TAKEOVER,
    );
  }

  private draw(join: Join): void {
    const { rolls, scene } = this;

    if (!rolls || !scene) {
      return;
    }

    const isEntering = !this.holder.hasAttribute('data-running');

    if (!join.roll || (join.isStale && isEntering)) {
      rolls.paint(join);
    }

    const start = getJoinStart(join, this.size.height);
    const frame = getJoinFrame({
      scrolled: this.position - start,
      length: getJoinEnd(join) - start,
      distance: this.size.height - (rolls.startOnRoll % this.size.height),
    });

    if (join.roll) {
      scene.showRoll(join.roll);
      scene.render({ ...frame, travel: rolls.startOnRoll + frame.travel });
      this.show(frame.opacity);
    }
  }

  private show(opacity: number): void {
    this.holder.style.opacity = String(opacity);
    this.holder.style.visibility = opacity > 0 ? 'visible' : 'hidden';
    this.holder.toggleAttribute('data-running', opacity === 1);
    limitLead(opacity > 0 ? this.size.height * LONGEST_LEAD : undefined);
  }

  /** Paints in small steps while the reader scrolls, but never on a press that runs. */
  private prepareSoon(): void {
    this.paintTimer ||= window.setTimeout(() => {
      this.paintTimer = 0;

      if (this.isRunning()) {
        this.prepareSoon();
      } else if (this.rolls?.prepareNext(this.position)) {
        this.redraw();
        this.prepareSoon();
      }
    }, PAINT_PAUSE);
  }

  /** Waits for a pause in the changes, such as typing, before it paints. */
  private prepareAfterChange(): void {
    window.clearTimeout(this.paintTimer);
    this.paintTimer = 0;
    this.prepareSoon();
  }

  private isRunning(): boolean {
    const isMoving = performance.now() - this.lastMove < REST_TIME;
    return isMoving && Boolean(this.findJoin());
  }

  private redraw(): void {
    const join = this.findJoin();

    if (join) {
      this.draw(join);
    }
  }

  private noteChanges(records: MutationRecord[]): void {
    const places = new Set(records.map(({ target }) => target));
    this.rolls?.markStale(({ from, to }) =>
      [...places].some((place) => from.contains(place) || to.contains(place)),
    );
    this.prepareAfterChange();
  }

  private noteInput = (event: Event): void => {
    const field = event.target as Node;
    this.rolls?.markStale(({ from, to }) => from.contains(field) || to.contains(field));
    this.prepareAfterChange();
  };

  private repaintAll = (): void => {
    this.rolls?.markStale(() => true);
    this.prepareAfterChange();
  };

  /** Moves on when the keyboard reaches a link that the press covers. */
  private uncoverFocus = (): void => {
    requestAnimationFrame(() => {
      const target = document.activeElement;
      this.position = window.scrollY;
      const join = this.findJoin();

      if (join && target && !target.matches('[data-page]')) {
        this.leave(join, target);
      }
    });
  };

  private leave(join: Join, target: Element): void {
    if (join.from.contains(target)) {
      jumpTo(getJoinStart(join, this.size.height) - TAKEOVER);
    } else if (join.to.contains(target)) {
      jumpTo(getJoinEnd(join) + TAKEOVER);
    }
  }
}
