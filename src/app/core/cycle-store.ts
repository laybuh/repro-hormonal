import { Injectable, computed } from '@angular/core';
import { Collection, Syncable } from './collection';
import { daysBetween, longDate } from './date-keys';

export interface CycleEntry extends Syncable {
  start: string;
  end: string;
  symptoms: string[];
  places: string[];
  emotions: string[];
  note: string;
}

export type CycleInput = Pick<
  CycleEntry,
  'start' | 'end' | 'symptoms' | 'places' | 'emotions' | 'note'
>;

function plural(count: number, one: string, many: string): string {
  return `${count} ${count === 1 ? one : many}`;
}

export function cycleDates(entry: Pick<CycleEntry, 'start' | 'end'>): string {
  if (!entry.end) return `Started ${longDate(entry.start)}`;
  const length = daysBetween(entry.start, entry.end) + 1;
  return `${longDate(entry.start)} to ${longDate(entry.end)} (${plural(length, 'day', 'days')})`;
}

export function cycleGap(entry: CycleEntry, before: CycleEntry | undefined): string {
  if (!before) return '';
  return `${plural(daysBetween(before.start, entry.start), 'day', 'days')} after the one before`;
}

@Injectable({ providedIn: 'root' })
export class CycleStore {
  readonly collection = new Collection<CycleEntry>('rht.cycles.v1');

  readonly entries = computed(() =>
    this.collection
      .items()
      .map((entry) => ({
        ...entry,
        symptoms: entry.symptoms ?? [],
        places: entry.places ?? [],
        emotions: entry.emotions ?? [],
      }))
      .sort((a, b) => b.start.localeCompare(a.start) || b.updatedAt.localeCompare(a.updatedAt)),
  );

  add(input: CycleInput): void {
    this.collection.create(input);
  }

  update(id: string, input: CycleInput): void {
    this.collection.update(id, input);
  }

  remove(id: string): void {
    this.collection.remove(id);
  }

  clearLocal(): void {
    this.collection.clear();
  }
}
