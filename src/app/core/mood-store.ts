import { Injectable, computed } from '@angular/core';
import { Collection, Syncable } from './collection';
import { buildStrip } from './tracker-store';
import { FeelingLevel } from './tracker.models';

export interface MoodEntry extends Syncable {
  date: string;
  feeling: FeelingLevel | null;
  words: string[];
  note: string;
}

export interface FeelingWord extends Syncable {
  name: string;
}

export type MoodContent = Pick<MoodEntry, 'feeling' | 'words' | 'note'>;

export const EMOTION_OPTIONS: readonly { level: FeelingLevel; label: string }[] = [
  { level: 1, label: 'Awful' },
  { level: 2, label: 'Not great' },
  { level: 3, label: 'Okay' },
  { level: 4, label: 'Good' },
  { level: 5, label: 'Great' },
];

export function emotionLabel(level: FeelingLevel | null): string {
  const option = EMOTION_OPTIONS.find((item) => item.level === level);
  return option ? `${option.level} · ${option.label}` : '';
}

@Injectable({ providedIn: 'root' })
export class MoodStore {
  readonly entryCollection = new Collection<MoodEntry>('rht.mood.v1');
  readonly wordCollection = new Collection<FeelingWord>('rht.feeling-words.v1', true);

  readonly entries = computed(() =>
    this.entryCollection
      .items()
      .filter((entry) => entry.feeling !== null || entry.words.length > 0 || entry.note.trim())
      .sort((a, b) => b.date.localeCompare(a.date) || b.updatedAt.localeCompare(a.updatedAt)),
  );

  readonly words = this.wordCollection.items;

  readonly recentDays = computed(() => buildStrip(this.entries()));

  add(date: string, content: MoodContent): void {
    this.entryCollection.create({ date, ...content });
  }

  update(id: string, date: string, content: MoodContent): void {
    this.entryCollection.update(id, { date, ...content });
  }

  remove(id: string): void {
    this.entryCollection.remove(id);
  }

  addWord(name: string): void {
    const clean = name.trim();
    if (!clean) return;
    const exists = this.words().some((item) => item.name.toLowerCase() === clean.toLowerCase());
    if (!exists) this.wordCollection.create({ name: clean });
  }

  removeWord(id: string): void {
    this.wordCollection.remove(id);
  }

  clearLocal(): void {
    this.entryCollection.clear();
    this.wordCollection.clear();
  }
}
