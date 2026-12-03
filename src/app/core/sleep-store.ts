import { Injectable, computed } from '@angular/core';
import { Collection, Syncable } from './collection';
import { FeelingLevel } from './tracker.models';

export interface SleepEntry extends Syncable {
  date: string;
  bedtime: string;
  wake: string;
  quality: FeelingLevel | null;
  note: string;
}

export type SleepInput = Pick<SleepEntry, 'date' | 'bedtime' | 'wake' | 'quality' | 'note'>;

export function clockTime(value: string): string {
  const [hours, minutes] = value.split(':').map(Number);
  const time = new Date(2000, 0, 1, hours, minutes);
  return time.toLocaleTimeString(undefined, { hour: 'numeric', minute: '2-digit' });
}

export function sleepLength(bedtime: string, wake: string): string {
  if (!bedtime || !wake) return '';
  const toMinutes = (value: string) => {
    const [hours, minutes] = value.split(':').map(Number);
    return hours * 60 + minutes;
  };
  const total = (toMinutes(wake) - toMinutes(bedtime) + 1440) % 1440;
  const hours = Math.floor(total / 60);
  const minutes = total % 60;
  return minutes ? `${hours} h ${minutes} min` : `${hours} h`;
}

export function sleepTimes(entry: Pick<SleepEntry, 'bedtime' | 'wake'>): string {
  const { bedtime, wake } = entry;
  if (bedtime && wake)
    return `${clockTime(bedtime)} to ${clockTime(wake)} (${sleepLength(bedtime, wake)})`;
  if (bedtime) return `Went to bed at ${clockTime(bedtime)}`;
  if (wake) return `Woke up at ${clockTime(wake)}`;
  return '';
}

@Injectable({ providedIn: 'root' })
export class SleepStore {
  readonly collection = new Collection<SleepEntry>('rht.sleep.v1');

  readonly entries = computed(() =>
    [...this.collection.items()].sort(
      (a, b) => b.date.localeCompare(a.date) || b.updatedAt.localeCompare(a.updatedAt),
    ),
  );

  add(input: SleepInput): void {
    this.collection.create(input);
  }

  update(id: string, input: SleepInput): void {
    this.collection.update(id, input);
  }

  remove(id: string): void {
    this.collection.remove(id);
  }

  clearLocal(): void {
    this.collection.clear();
  }
}
