import { ChangeDetectionStrategy, Component, inject, signal } from '@angular/core';
import { RouterLink } from '@angular/router';
import { Cat } from '../../shared/cat';
import { SleepForm } from '../../shared/sleep-form';
import { SleepEntry, SleepInput, SleepStore, sleepTimes } from '../../core/sleep-store';
import { emotionLabel } from '../../core/mood-store';
import { longDate } from '../../core/date-keys';

@Component({
  selector: 'app-sleep',
  imports: [RouterLink, SleepForm, Cat],
  template: `
    <main class="ui-page">
      <a class="ui-back" routerLink="/dashboard">Back to your dashboard</a>

      <header>
        <app-cat pose="sleep" says="is falling asleep." />
        <h1 class="ui-title">Sleep log</h1>
      </header>

      <section class="ui-card" aria-label="New entry">
        <app-sleep-form idPrefix="new" [clearAfterSave]="true" (saved)="add($event)" />
      </section>

      @if (entries().length) {
        <ol class="ui-list" aria-label="Saved entries, newest first">
          @for (entry of entries(); track entry.id) {
            <li class="ui-card">
              @if (editingId() === entry.id) {
                <app-sleep-form
                  [initial]="inputOf(entry)"
                  [idPrefix]="'edit-' + entry.id"
                  submitLabel="Save changes"
                  [cancellable]="true"
                  (saved)="update(entry.id, $event)"
                  (cancelled)="editingId.set(null)"
                />
              } @else {
                <p class="ui-meta">{{ longDate(entry.date) }}</p>
                @if (sleepTimes(entry)) {
                  <p>{{ sleepTimes(entry) }}</p>
                }
                @if (entry.quality !== null) {
                  <p>{{ emotionLabel(entry.quality) }}</p>
                }
                @if (entry.note) {
                  <p class="ui-read">{{ entry.note }}</p>
                }

                @if (confirmingId() === entry.id) {
                  <p>Delete this entry?</p>
                  <div class="ui-actions">
                    <button type="button" class="ui-btn" (click)="remove(entry.id)">Delete</button>
                    <button
                      type="button"
                      class="ui-btn ui-btn--plain"
                      (click)="confirmingId.set(null)"
                    >
                      Keep it
                    </button>
                  </div>
                } @else {
                  <div class="ui-actions">
                    <button
                      type="button"
                      class="ui-btn ui-btn--quiet"
                      (click)="editingId.set(entry.id)"
                    >
                      Edit<span class="sr-only"> this entry</span>
                    </button>
                    <button
                      type="button"
                      class="ui-btn ui-btn--plain"
                      (click)="confirmingId.set(entry.id)"
                    >
                      Delete<span class="sr-only"> this entry</span>
                    </button>
                  </div>
                }
              }
            </li>
          }
        </ol>
      }
    </main>
  `,
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class Sleep {
  private readonly store = inject(SleepStore);

  protected readonly entries = this.store.entries;
  protected readonly editingId = signal<string | null>(null);
  protected readonly confirmingId = signal<string | null>(null);
  protected readonly longDate = longDate;
  protected readonly sleepTimes = sleepTimes;
  protected readonly emotionLabel = emotionLabel;

  protected inputOf(entry: SleepEntry): SleepInput {
    const { date, bedtime, wake, quality, note } = entry;
    return { date, bedtime, wake, quality, note };
  }

  protected add(entry: SleepInput): void {
    this.store.add(entry);
  }

  protected update(id: string, entry: SleepInput): void {
    this.store.update(id, entry);
    this.editingId.set(null);
  }

  protected remove(id: string): void {
    this.store.remove(id);
    this.confirmingId.set(null);
  }
}
