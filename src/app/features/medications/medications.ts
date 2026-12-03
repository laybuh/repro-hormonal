import { ChangeDetectionStrategy, Component, inject, signal } from '@angular/core';
import { RouterLink } from '@angular/router';
import { Cat } from '../../shared/cat';
import { MedicationForm } from '../../shared/medication-form';
import { Medication, MedicationInput, MedicationStore } from '../../core/medication-store';
import { longDate } from '../../core/date-keys';

@Component({
  selector: 'app-medications',
  imports: [RouterLink, MedicationForm, Cat],
  template: `
    <main class="ui-page">
      <a class="ui-back" routerLink="/dashboard">Back to your dashboard</a>

      <header>
        <app-cat pose="sit" says="is watching you." />
        <h1 class="ui-title">My medications</h1>
      </header>

      <section class="ui-card" aria-label="New medication">
        <app-medication-form idPrefix="new" [clearAfterSave]="true" (saved)="add($event)" />
      </section>

      @if (medications().length) {
        <ol class="ui-list" aria-label="Saved medications">
          @for (medication of medications(); track medication.id) {
            <li class="ui-card">
              @if (editingId() === medication.id) {
                <app-medication-form
                  [initial]="inputOf(medication)"
                  [idPrefix]="'edit-' + medication.id"
                  submitLabel="Save changes"
                  [cancellable]="true"
                  (saved)="update(medication.id, $event)"
                  (cancelled)="editingId.set(null)"
                />
              } @else {
                <h2 class="ui-card__title">
                  {{ medication.name }}
                  @if (medication.dose) {
                    <span class="ui-meta"> · {{ medication.dose }}</span>
                  }
                </h2>
                @if (medication.schedule) {
                  <p>{{ medication.schedule }}</p>
                }
                @if (medication.started) {
                  <p class="ui-meta">Started {{ longDate(medication.started) }}</p>
                }
                @if (medication.note) {
                  <p class="ui-read">{{ medication.note }}</p>
                }

                @if (confirmingId() === medication.id) {
                  <p>Delete this medication?</p>
                  <div class="ui-actions">
                    <button type="button" class="ui-btn" (click)="remove(medication.id)">
                      Delete
                    </button>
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
                      (click)="editingId.set(medication.id)"
                    >
                      Edit<span class="sr-only"> {{ medication.name }}</span>
                    </button>
                    <button
                      type="button"
                      class="ui-btn ui-btn--plain"
                      (click)="confirmingId.set(medication.id)"
                    >
                      Delete<span class="sr-only"> {{ medication.name }}</span>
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
export class Medications {
  private readonly store = inject(MedicationStore);

  protected readonly medications = this.store.medications;
  protected readonly editingId = signal<string | null>(null);
  protected readonly confirmingId = signal<string | null>(null);
  protected readonly longDate = longDate;

  protected inputOf(medication: Medication): MedicationInput {
    const { name, dose, schedule, started, note } = medication;
    return { name, dose, schedule, started, note };
  }

  protected add(medication: MedicationInput): void {
    this.store.add(medication);
  }

  protected update(id: string, medication: MedicationInput): void {
    this.store.update(id, medication);
    this.editingId.set(null);
  }

  protected remove(id: string): void {
    this.store.remove(id);
    this.confirmingId.set(null);
  }
}
