import { ChangeDetectionStrategy, Component, computed, inject, signal } from '@angular/core';
import { RouterLink } from '@angular/router';
import { Cat } from '../../shared/cat';
import { CrisisLine } from '../../shared/crisis-line';
import { BUILT_IN_PROMPTS, JournalEntry, JournalStore } from '../../core/journal-store';
import { JOURNAL_DRAFT_KEY } from '../../core/local-data';
import { removeKey, readJson, writeJson } from '../../core/local-store';

interface Draft {
  title: string;
  body: string;
}

function readDraft(): Draft {
  const saved = readJson<Partial<Draft> | null>(JOURNAL_DRAFT_KEY, null);
  return { title: saved?.title ?? '', body: saved?.body ?? '' };
}

function writeDraft(draft: Draft): void {
  if (!draft.title && !draft.body) removeKey(JOURNAL_DRAFT_KEY);
  else writeJson(JOURNAL_DRAFT_KEY, draft);
}

function entryDate(iso: string): string {
  const date = new Date(iso);
  const day = date.toLocaleDateString(undefined, {
    month: 'long',
    day: 'numeric',
    year: 'numeric',
  });
  const time = date.toLocaleTimeString(undefined, { hour: 'numeric', minute: '2-digit' });
  return `${day}, ${time}`;
}

@Component({
  selector: 'app-journal',
  imports: [RouterLink, CrisisLine, Cat],
  templateUrl: './journal.html',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class Journal {
  private readonly store = inject(JournalStore);

  protected readonly entries = this.store.entries;
  protected readonly customPrompts = this.store.customPrompts;

  protected readonly draft = signal<Draft>(readDraft());
  protected readonly canSave = computed(() => this.draft().body.trim() !== '');

  protected readonly editingId = signal<string | null>(null);
  protected readonly editBodyText = signal('');
  protected readonly confirmingId = signal<string | null>(null);

  protected readonly promptsOpen = signal(false);
  protected readonly currentPrompt = signal<string | null>(null);
  protected readonly ownOpen = signal(false);
  protected readonly editingPromptId = signal<string | null>(null);

  protected setDraft(field: keyof Draft, value: string): void {
    this.draft.update((current) => {
      const next = { ...current, [field]: value };
      writeDraft(next);
      return next;
    });
  }

  protected saveNew(event: Event): void {
    event.preventDefault();
    if (!this.canSave()) return;
    const { title, body } = this.draft();
    this.store.addEntry(title, body);
    this.draft.set({ title: '', body: '' });
    writeDraft({ title: '', body: '' });
  }

  protected startEdit(entry: JournalEntry): void {
    this.editBodyText.set(entry.body);
    this.editingId.set(entry.id);
  }

  protected saveEdit(id: string, title: string, body: string): void {
    if (!body.trim()) return;
    this.store.updateEntry(id, title, body);
    this.editingId.set(null);
  }

  protected remove(id: string): void {
    this.store.removeEntry(id);
    this.confirmingId.set(null);
  }

  protected when(entry: JournalEntry): string {
    return entryDate(entry.createdAt);
  }

  protected openPrompts(): void {
    this.promptsOpen.set(true);
    this.nextPrompt();
  }

  protected closePrompts(): void {
    this.promptsOpen.set(false);
    this.currentPrompt.set(null);
    this.ownOpen.set(false);
    this.editingPromptId.set(null);
  }

  protected nextPrompt(): void {
    const pool = [...BUILT_IN_PROMPTS, ...this.customPrompts().map((prompt) => prompt.text)];
    const current = this.currentPrompt();
    const choices = pool.length > 1 ? pool.filter((prompt) => prompt !== current) : pool;
    this.currentPrompt.set(choices[Math.floor(Math.random() * choices.length)] ?? null);
  }

  protected addOwn(field: HTMLTextAreaElement): void {
    this.store.addPrompt(field.value);
    field.value = '';
  }

  protected savePrompt(id: string, text: string): void {
    this.store.updatePrompt(id, text);
    this.editingPromptId.set(null);
  }

  protected removePrompt(id: string): void {
    this.store.removePrompt(id);
  }
}
