import { ChangeDetectionStrategy, Component, inject, signal } from '@angular/core';
import { RouterLink } from '@angular/router';
import { Cat } from '../../shared/cat';
import { CycleForm } from '../../shared/cycle-form';
import { CycleEntry, CycleInput, CycleStore, cycleDates, cycleGap } from '../../core/cycle-store';

@Component({
  selector: 'app-cycles',
  imports: [RouterLink, CycleForm, Cat],
  template: `
    <main class="ui-page">
      <a class="ui-back" routerLink="/dashboard">Back to your dashboard</a>

      <header>
        <app-cat pose="lay" says="is keeping you company." />
        <h1 class="ui-title">Cycle tracker</h1>
      </header>

      <section class="ui-card" aria-label="New entry">
        <app-cycle-form idPrefix="new" [clearAfterSave]="true" (saved)="add($event)" />
      </section>

      @if (entries().length) {
        <ol class="ui-list" aria-label="Saved entries, newest first">
          @for (entry of entries(); track entry.id; let index = $index) {
            <li class="ui-card">
              @if (editingId() === entry.id) {
                <app-cycle-form
                  [initial]="inputOf(entry)"
                  [idPrefix]="'edit-' + entry.id"
                  submitLabel="Save changes"
                  [cancellable]="true"
                  (saved)="update(entry.id, $event)"
                  (cancelled)="editingId.set(null)"
                />
              } @else {
                <p>{{ cycleDates(entry) }}</p>
                @if (cycleGap(entry, entries()[index + 1])) {
                  <p class="ui-meta">{{ cycleGap(entry, entries()[index + 1]) }}</p>
                }
                @if (entry.symptoms.length) {
                  <p>Symptoms: {{ entry.symptoms.join(', ') }}</p>
                }
                @if (entry.places.length) {
                  <p>Where it hurts: {{ entry.places.join(', ') }}</p>
                }
                @if (entry.emotions.length) {
                  <p>Emotions: {{ entry.emotions.join(', ') }}</p>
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
export class Cycles {
  private readonly store = inject(CycleStore);

  protected readonly entries = this.store.entries;
  protected readonly editingId = signal<string | null>(null);
  protected readonly confirmingId = signal<string | null>(null);
  protected readonly cycleDates = cycleDates;
  protected readonly cycleGap = cycleGap;

  protected inputOf(entry: CycleEntry): CycleInput {
    const { start, end, symptoms, places, emotions, note } = entry;
    return { start, end, symptoms, places, emotions, note };
  }

  protected add(entry: CycleInput): void {
    this.store.add(entry);
  }

  protected update(id: string, entry: CycleInput): void {
    this.store.update(id, entry);
    this.editingId.set(null);
  }

  protected remove(id: string): void {
    this.store.remove(id);
    this.confirmingId.set(null);
  }
}
