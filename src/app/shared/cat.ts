import {
  ChangeDetectionStrategy,
  Component,
  DestroyRef,
  computed,
  signal,
  inject,
  input,
  viewChild,
} from '@angular/core';
import { CatStore } from '../core/cat-store';
import { CatPose, CatSprite } from './cat-sprite';

const AWAKE = [
  'is checking up on you.',
  'is staring at you lovingly.',
  'is supporting you.',
  'loves you.',
  'is here to comfort you.',
  'is right here with you.',
  'is keeping you company.',
  'is happy to see you.',
  'is proud of you.',
];

const LINES: Record<CatPose, string[]> = {
  idle: AWAKE,
  sit: AWAKE,
  lay: [...AWAKE, 'is sleepy.', 'is curled up near you.', 'is purring softly.'],
  sleep: [
    'is sleepy.',
    'is falling asleep.',
    'is dozing next to you.',
    'is purring softly.',
    'is snoozing nearby.',
    'is dreaming sweet dreams.',
  ],
};

const CHANGE_MS = 25000;

@Component({
  selector: 'app-cat',
  imports: [CatSprite],
  template: `
    @if (cat.visible()) {
      <div class="spot">
        @if (line()) {
          @for (text of [line()]; track text) {
            <p class="bubble">{{ text }}</p>
          }
        }
        <button
          type="button"
          class="cat"
          [attr.aria-label]="'Pet ' + (shownName() || 'your cat')"
          [title]="shownName() || 'Your cat'"
          (click)="sprite()?.pet()"
        >
          <app-cat-sprite [color]="cat.color()" [pose]="pose()" [scale]="scale()" />
        </button>
      </div>
    }
  `,
  styles: `
    :host {
      display: block;
    }

    .spot {
      display: flex;
      align-items: center;
      justify-content: flex-end;
      gap: 14px;
      margin-bottom: 6px;
    }

    .bubble {
      position: relative;
      width: max-content;
      max-width: min(520px, calc(100vw - 170px));
      padding: 10px 18px;
      border-radius: 18px;
      font-family: var(--font-pixel);
      font-weight: 500;
      font-size: 0.95rem;
      line-height: 1.35;
      color: var(--ink);
      background: var(--accent-tint);
      border: 2px solid var(--accent);
      box-shadow: 3px 3px 0 #bcaae8;
      animation: appear 0.4s ease-out both;

      &::after {
        content: '';
        position: absolute;
        top: 50%;
        right: -8px;
        width: 12px;
        height: 12px;
        margin-top: -6px;
        background: inherit;
        border-top: 2px solid var(--accent);
        border-right: 2px solid var(--accent);
        transform: rotate(45deg);
      }
    }

    .cat {
      display: block;
      padding: 0;
      background: none;
      border: 0;
      cursor: pointer;
      border-radius: 0;
    }

    @keyframes appear {
      from {
        opacity: 0;
        transform: translateY(4px);
      }
    }
  `,
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class Cat {
  protected readonly cat = inject(CatStore);
  readonly pose = input<CatPose>('sit');
  readonly scale = input(3);
  readonly says = input('');
  readonly only = input<string[]>([]);
  readonly hideName = input(false);
  protected readonly shownName = computed(() => (this.hideName() ? '' : this.cat.name()));
  protected readonly sprite = viewChild(CatSprite);

  private readonly pick = signal(Math.random());

  private readonly lines = computed(() => {
    if (this.only().length) return this.only();
    const says = this.says();
    if (!says) return [];
    return [says, ...LINES[this.pose()].filter((line) => line !== says)];
  });

  protected readonly line = computed(() => {
    const lines = this.lines();
    if (!lines.length) return '';
    const chosen = lines[Math.floor(this.pick() * lines.length)];
    return `${this.shownName() || 'Your cat'} ${chosen}`;
  });

  constructor() {
    const timer = setInterval(() => {
      const current = this.line();
      let next = Math.random();
      for (let tries = 0; tries < 5; tries++) {
        this.pick.set(next);
        if (this.line() !== current) break;
        next = Math.random();
      }
    }, CHANGE_MS);
    inject(DestroyRef).onDestroy(() => clearInterval(timer));
  }
}
