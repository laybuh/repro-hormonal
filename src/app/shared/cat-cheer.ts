import {
  ChangeDetectionStrategy,
  Component,
  DestroyRef,
  computed,
  effect,
  inject,
  signal,
  untracked,
} from '@angular/core';
import { CatStore } from '../core/cat-store';
import { savePulse } from '../core/collection';
import { Streaks } from '../core/streaks';
import { CatSprite } from './cat-sprite';

const CHEERS = [
  'is proud of you!',
  'thinks you did great.',
  'is cheering for you!',
  'is so happy you checked in.',
  'loves that you took care of yourself.',
];

const SHOW_MS = 4500;

@Component({
  selector: 'app-cat-cheer',
  imports: [CatSprite],
  templateUrl: './cat-cheer.html',
  styleUrl: './cat-cheer.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class CatCheer {
  protected readonly cat = inject(CatStore);
  private readonly streaks = inject(Streaks);

  protected readonly open = signal(false);
  private readonly cheer = signal(CHEERS[0]);
  private timer: ReturnType<typeof setTimeout> | undefined;

  protected readonly line = computed(() => {
    const who = this.cat.visible() ? this.cat.name() || 'Your cat' : 'You';
    return this.cat.visible() ? `${who} ${this.cheer()}` : 'Nice work taking care of yourself.';
  });

  protected readonly streakLine = computed(() => {
    const count = this.streaks.count();
    if (!this.streaks.enabled() || count < 2) return '';
    return `That's ${count} days in a row.`;
  });

  constructor() {
    let last = savePulse();
    effect(() => {
      const count = savePulse();
      if (count === last) return;
      last = count;
      untracked(() => this.show());
    });
    inject(DestroyRef).onDestroy(() => clearTimeout(this.timer));
  }

  private show(): void {
    if (!this.open()) this.cheer.set(CHEERS[Math.floor(Math.random() * CHEERS.length)]);
    this.open.set(true);
    clearTimeout(this.timer);
    this.timer = setTimeout(() => this.open.set(false), SHOW_MS);
  }

  protected close(): void {
    clearTimeout(this.timer);
    this.open.set(false);
  }
}
