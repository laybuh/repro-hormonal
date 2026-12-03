import { Injectable, computed } from '@angular/core';
import { Collection, Syncable } from './collection';

export interface JournalEntry extends Syncable {
  title: string;
  body: string;
  createdAt: string;
}

export interface CustomPrompt extends Syncable {
  text: string;
}

export const BUILT_IN_PROMPTS: readonly string[] = [
  "What's on your mind today?",
  'How are you feeling right now?',
  'What do you need today?',
  'What are you looking forward to?',
  'Describe today in three words.',
];

@Injectable({ providedIn: 'root' })
export class JournalStore {
  readonly entryCollection = new Collection<JournalEntry>('rht.journal.v1');
  readonly promptCollection = new Collection<CustomPrompt>('rht.prompts.v1', true);

  readonly entries = computed(() =>
    [...this.entryCollection.items()].sort((a, b) => b.createdAt.localeCompare(a.createdAt)),
  );

  readonly customPrompts = this.promptCollection.items;

  addEntry(title: string, body: string): void {
    if (!body.trim()) return;
    this.entryCollection.create({
      title: title.trim(),
      body: body.trim(),
      createdAt: new Date().toISOString(),
    });
  }

  updateEntry(id: string, title: string, body: string): void {
    if (!body.trim()) return;
    this.entryCollection.update(id, { title: title.trim(), body: body.trim() });
  }

  removeEntry(id: string): void {
    this.entryCollection.remove(id);
  }

  addPrompt(text: string): void {
    const clean = text.trim();
    if (clean) this.promptCollection.create({ text: clean });
  }

  updatePrompt(id: string, text: string): void {
    const clean = text.trim();
    if (clean) this.promptCollection.update(id, { text: clean });
  }

  removePrompt(id: string): void {
    this.promptCollection.remove(id);
  }

  clearLocal(): void {
    this.entryCollection.clear();
    this.promptCollection.clear();
  }
}
