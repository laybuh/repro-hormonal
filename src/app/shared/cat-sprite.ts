import {
  ChangeDetectionStrategy,
  Component,
  DestroyRef,
  computed,
  effect,
  inject,
  input,
  signal,
  untracked,
} from '@angular/core';
import { CatColor } from '../core/cat-store';
import { savePulse } from '../core/collection';

export type CatPose = 'idle' | 'sit' | 'lay' | 'sleep';

type Frame = readonly [row: number, col: number];

interface Clip {
  frames: readonly Frame[];
  ms: number;
}

function hold(frame: Frame, times: number): Frame[] {
  return Array.from({ length: times }, () => frame);
}

const LOOPS: Record<CatPose, Clip> = {
  idle: { frames: [...hold([1, 0], 6), [1, 1], [1, 0], [1, 1]], ms: 320 },
  sit: { frames: [...hold([3, 0], 8), [3, 1], [3, 2], [3, 3], [3, 2], [3, 1]], ms: 200 },
  lay: { frames: [...hold([5, 0], 8), [5, 1], [5, 2], [5, 3], [5, 2], [5, 1]], ms: 220 },
  sleep: { frames: [...hold([7, 0], 10), [7, 1]], ms: 650 },
};

const DOZE: Clip = {
  frames: [
    [7, 1],
    [7, 0],
  ],
  ms: 500,
};

const SETTLE: Record<CatPose, Clip> = {
  idle: { frames: [[2, 0]], ms: 160 },
  sit: {
    frames: [
      [2, 0],
      [3, 0],
    ],
    ms: 170,
  },
  lay: {
    frames: [
      [2, 0],
      [3, 0],
      [4, 0],
      [4, 1],
    ],
    ms: 190,
  },
  sleep: {
    frames: [
      [3, 0],
      [4, 0],
      [4, 1],
      [5, 0],
      [6, 0],
      [6, 0],
    ],
    ms: 230,
  },
};

const HOP: Clip = {
  frames: [
    [0, 0],
    [0, 1],
    [0, 2],
    [0, 3],
    [0, 0],
  ],
  ms: 110,
};
const PET: Clip = {
  frames: [
    [2, 0],
    [1, 0],
    [1, 1],
    [1, 0],
    [1, 1],
    [1, 0],
  ],
  ms: 230,
};

const TURN: Record<CatPose, Clip> = {
  idle: {
    frames: [
      [2, 0],
      [1, 0],
    ],
    ms: 180,
  },
  sit: {
    frames: [
      [2, 0],
      [2, 0],
      [3, 0],
    ],
    ms: 180,
  },
  lay: {
    frames: [
      [4, 1],
      [4, 0],
      [4, 1],
      [5, 0],
    ],
    ms: 200,
  },
  sleep: {
    frames: [
      [6, 0],
      [6, 0],
      [7, 0],
    ],
    ms: 400,
  },
};

const CHANCE: Record<CatPose, number> = { idle: 0.12, sit: 0.1, lay: 0.08, sleep: 0 };

let asleep = false;

const CELL = 32;
const OFFSET_X = 4;
const OFFSET_Y = 5;
const VIEW = 24;

@Component({
  selector: 'app-cat-sprite',
  template: `<span class="turn" [class.is-flipped]="flipped()"
    ><span class="body" [class.is-hopping]="hopping()"
      ><span class="sprite" [style]="spriteStyle()"></span></span
  ></span>`,
  styles: `
    :host {
      display: inline-block;
      line-height: 0;
    }

    .turn {
      display: block;
    }

    .is-flipped {
      transform: scaleX(-1);
    }

    .body {
      position: relative;
      display: block;
    }

    .sprite {
      display: block;
      image-rendering: pixelated;
      background-repeat: no-repeat;
    }

    .is-hopping {
      animation: hop 0.55s ease-out;
    }

    @keyframes hop {
      0%,
      100% {
        transform: translateY(0);
      }
      45% {
        transform: translateY(-22%);
      }
    }
  `,
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class CatSprite {
  readonly color = input.required<CatColor>();
  readonly pose = input<CatPose>('sit');
  readonly scale = input(3);
  readonly lively = input(true);
  readonly frozen = input(false);
  readonly facing = input<'left' | 'right' | 'random'>('random');

  private readonly frame = signal<Frame>([3, 0]);
  protected readonly hopping = signal(false);
  protected readonly flipped = signal(Math.random() < 0.5);
  private timer: ReturnType<typeof setTimeout> | undefined;
  private readonly still =
    typeof matchMedia === 'function' && matchMedia('(prefers-reduced-motion: reduce)').matches;

  protected readonly spriteStyle = computed(() => {
    const scale = this.scale();
    const [row, col] = this.frame();
    const size = VIEW * scale;
    return {
      width: `${size}px`,
      height: `${size}px`,
      'background-image': `url(cats/${this.color()}.png)`,
      'background-size': `${128 * scale}px ${256 * scale}px`,
      'background-position': `-${(col * CELL + OFFSET_X) * scale}px -${(row * CELL + OFFSET_Y) * scale}px`,
    };
  });

  constructor() {
    effect(() => {
      const facing = this.facing();
      if (facing !== 'random') untracked(() => this.flipped.set(facing === 'left'));
    });

    effect(() => {
      const pose = this.pose();
      untracked(() => this.settle(pose));
    });

    let lastPulse = savePulse();
    effect(() => {
      const count = savePulse();
      if (count === lastPulse) return;
      lastPulse = count;
      if (untracked(this.lively)) untracked(() => this.hop());
    });

    inject(DestroyRef).onDestroy(() => clearTimeout(this.timer));
  }

  hop(): void {
    if (this.still || this.frozen() || this.pose() === 'sleep') return;
    this.hopping.set(false);
    queueMicrotask(() => this.hopping.set(true));
    setTimeout(() => this.hopping.set(false), 600);
    this.play(HOP, () => this.settle(this.pose()));
  }

  pet(): void {
    if (this.still || this.frozen()) return;
    if (this.pose() === 'sleep') {
      this.play(DOZE, () => this.loop('sleep'));
      return;
    }
    this.play(PET, () => this.settle(this.pose()));
  }

  private settle(pose: CatPose): void {
    if (this.still || this.frozen()) {
      clearTimeout(this.timer);
      this.frame.set(LOOPS[pose].frames[0]);
      return;
    }
    if (pose === 'sleep') {
      if (asleep) {
        this.loop(pose);
        return;
      }
      asleep = true;
    }
    this.play(SETTLE[pose], () => this.loop(pose));
  }

  private loop(pose: CatPose): void {
    this.play(LOOPS[pose], () => {
      if (!this.lively() || Math.random() >= CHANCE[pose]) {
        this.loop(pose);
        return;
      }
      if ((pose === 'idle' || pose === 'sit') && Math.random() < 0.25) {
        this.hop();
        return;
      }
      this.turnAround(pose);
    });
  }

  private turnAround(pose: CatPose): void {
    const clip = TURN[pose];
    this.play({ frames: clip.frames.slice(0, 1), ms: clip.ms }, () => {
      this.flipped.update((value) => !value);
      this.play({ frames: clip.frames.slice(1), ms: clip.ms }, () => this.loop(pose));
    });
  }

  private play(clip: Clip, then: () => void): void {
    clearTimeout(this.timer);
    let index = 0;
    const step = () => {
      if (index >= clip.frames.length) {
        then();
        return;
      }
      this.frame.set(clip.frames[index]);
      index += 1;
      this.timer = setTimeout(step, clip.ms);
    };
    step();
  }
}
