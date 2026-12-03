import { Injectable, computed } from '@angular/core';
import { Collection, Syncable } from './collection';
import { clockTime } from './sleep-store';

export interface CustomTracker extends Syncable {
  name: string;
}

export interface CustomEntry extends Syncable {
  trackerId: string;
  date: string;
  start: string;
  end: string;
  note: string;
}

export type CustomEntryInput = Pick<CustomEntry, 'date' | 'start' | 'end' | 'note'>;

export function entryTimes(entry: Pick<CustomEntry, 'start' | 'end'>): string {
  if (entry.start && entry.end) return `${clockTime(entry.start)} to ${clockTime(entry.end)}`;
  if (entry.start) return `Started at ${clockTime(entry.start)}`;
  if (entry.end) return `Ended at ${clockTime(entry.end)}`;
  return '';
}

function sortKey(entry: CustomEntry): string {
  return `${entry.date || entry.updatedAt.slice(0, 10)}|${entry.start}|${entry.updatedAt}`;
}

@Injectable({ providedIn: 'root' })
export class CustomStore {
  readonly trackerCollection = new Collection<CustomTracker>('rht.custom-trackers.v1');
  readonly entryCollection = new Collection<CustomEntry>('rht.custom-entries.v1');

  readonly trackers = computed(() =>
    [...this.trackerCollection.items()].sort((a, b) => a.name.localeCompare(b.name)),
  );

  readonly entries = computed(() =>
    [...this.entryCollection.items()].sort((a, b) => sortKey(b).localeCompare(sortKey(a))),
  );

  readonly entriesByTracker = computed(() => {
    const grouped = new Map<string, CustomEntry[]>();
    for (const entry of this.entries()) {
      grouped.set(entry.trackerId, [...(grouped.get(entry.trackerId) ?? []), entry]);
    }
    return grouped;
  });

  addTracker(name: string): void {
    const clean = name.trim();
    if (clean) this.trackerCollection.create({ name: clean });
  }

  renameTracker(id: string, name: string): void {
    const clean = name.trim();
    if (clean) this.trackerCollection.update(id, { name: clean });
  }

  removeTracker(id: string): void {
    for (const entry of this.entriesByTracker().get(id) ?? []) {
      this.entryCollection.remove(entry.id);
    }
    this.trackerCollection.remove(id);
  }

  addEntry(trackerId: string, input: CustomEntryInput): void {
    this.entryCollection.create({ trackerId, ...input });
  }

  editEntry(id: string, input: CustomEntryInput): void {
    this.entryCollection.update(id, input);
  }

  removeEntry(id: string): void {
    this.entryCollection.remove(id);
  }

  clearLocal(): void {
    this.trackerCollection.clear();
    this.entryCollection.clear();
  }
}
