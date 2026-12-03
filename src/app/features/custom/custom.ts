import { ChangeDetectionStrategy, Component, computed, inject, signal } from '@angular/core';
import { RouterLink } from '@angular/router';
import { Cat } from '../../shared/cat';
import { CustomEntryForm } from '../../shared/custom-entry-form';
import {
  CustomEntry,
  CustomEntryInput,
  CustomStore,
  CustomTracker,
  entryTimes,
} from '../../core/custom-store';
import { longDate } from '../../core/date-keys';

@Component({
  selector: 'app-custom',
  imports: [RouterLink, CustomEntryForm, Cat],
  templateUrl: './custom.html',
  styleUrl: './custom.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class Custom {
  private readonly store = inject(CustomStore);

  protected readonly trackers = this.store.trackers;
  protected readonly newName = signal('');
  protected readonly canAdd = computed(() => this.newName().trim() !== '');
  protected readonly renamingId = signal<string | null>(null);
  protected readonly renameText = signal('');
  protected readonly confirmingId = signal<string | null>(null);
  protected readonly addingTo = signal<string | null>(null);
  protected readonly editingEntryId = signal<string | null>(null);
  protected readonly confirmingEntryId = signal<string | null>(null);
  protected readonly longDate = longDate;
  protected readonly entryTimes = entryTimes;

  protected entriesFor(id: string): CustomEntry[] {
    return this.store.entriesByTracker().get(id) ?? [];
  }

  protected inputOf(entry: CustomEntry): CustomEntryInput {
    const { date, start, end, note } = entry;
    return { date, start, end, note };
  }

  protected addTracker(): void {
    if (!this.canAdd()) return;
    this.store.addTracker(this.newName());
    this.newName.set('');
  }

  protected startRename(tracker: CustomTracker): void {
    this.renameText.set(tracker.name);
    this.renamingId.set(tracker.id);
  }

  protected rename(id: string): void {
    if (!this.renameText().trim()) return;
    this.store.renameTracker(id, this.renameText());
    this.renamingId.set(null);
  }

  protected removeTracker(id: string): void {
    this.store.removeTracker(id);
    this.confirmingId.set(null);
  }

  protected addEntry(trackerId: string, input: CustomEntryInput): void {
    this.store.addEntry(trackerId, input);
    this.addingTo.set(null);
  }

  protected editEntry(id: string, input: CustomEntryInput): void {
    this.store.editEntry(id, input);
    this.editingEntryId.set(null);
  }

  protected removeEntry(id: string): void {
    this.store.removeEntry(id);
    this.confirmingEntryId.set(null);
  }
}
