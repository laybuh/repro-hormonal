import { Injectable, computed, inject, signal } from '@angular/core';
import { JournalStore } from './journal-store';
import { MoodStore } from './mood-store';
import { SleepStore } from './sleep-store';
import { TrackerStore } from './tracker-store';
import { daysAgoKey, toDateKey } from './date-keys';
import { readText, writeText } from './local-store';

export const STREAKS_KEY = 'rht.streaks.v1';

@Injectable({ providedIn: 'root' })
export class Streaks {
  private readonly tracker = inject(TrackerStore);
  private readonly mood = inject(MoodStore);
  private readonly sleep = inject(SleepStore);
  private readonly journal = inject(JournalStore);

  readonly enabled = signal(readText(STREAKS_KEY) !== 'off');

  private readonly loggedDays = computed(() => {
    const days = new Set<string>();
    for (const item of this.tracker.checkIns()) days.add(item.date);
    for (const item of this.mood.entries()) days.add(item.date);
    for (const item of this.sleep.entries()) days.add(item.date);
    for (const item of this.journal.entries()) days.add(toDateKey(new Date(item.createdAt)));
    return days;
  });

  readonly count = computed(() => {
    const days = this.loggedDays();
    let offset = days.has(daysAgoKey(0)) ? 0 : 1;
    let count = 0;
    while (days.has(daysAgoKey(offset))) {
      count++;
      offset++;
    }
    return count;
  });

  setEnabled(on: boolean): void {
    this.enabled.set(on);
    writeText(STREAKS_KEY, on ? 'on' : 'off');
  }
}
