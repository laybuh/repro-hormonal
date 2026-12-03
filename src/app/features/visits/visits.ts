import { ChangeDetectionStrategy, Component, inject, signal } from '@angular/core';
import { RouterLink } from '@angular/router';
import { Cat } from '../../shared/cat';
import { VisitForm } from '../../shared/visit-form';
import { CareStore, VisitInput } from '../../core/care-store';
import { longDate } from '../../core/date-keys';
import { DoctorVisit } from '../../core/tracker.models';

@Component({
  selector: 'app-visits',
  imports: [RouterLink, VisitForm, Cat],
  template: `
    <main class="ui-page">
      <a class="ui-back" routerLink="/dashboard">Back to your dashboard</a>

      <header>
        <app-cat pose="sit" says="is listening." />
        <h1 class="ui-title">Visit history</h1>
      </header>

      <section class="ui-card" aria-label="New visit">
        <app-visit-form idPrefix="new" [clearAfterSave]="true" (saved)="add($event)" />
      </section>

      @if (visits().length) {
        <ol class="ui-list" aria-label="Saved visits, newest first">
          @for (visit of visits(); track visit.id) {
            <li class="ui-card">
              @if (editingId() === visit.id) {
                <app-visit-form
                  [initial]="inputOf(visit)"
                  [idPrefix]="'edit-' + visit.id"
                  submitLabel="Save changes"
                  [cancellable]="true"
                  (saved)="update(visit.id, $event)"
                  (cancelled)="editingId.set(null)"
                />
              } @else {
                <p class="ui-meta">{{ longDate(visit.date) }}</p>
                <h2 class="ui-card__title">
                  {{ visit.provider || 'Visit' }}
                  @if (visit.specialty) {
                    <span class="ui-meta"> · {{ visit.specialty }}</span>
                  }
                </h2>
                @if (visit.said) {
                  <div>
                    <p class="ui-meta">What was said</p>
                    <p class="ui-read">{{ visit.said }}</p>
                  </div>
                }
                @if (visit.tests) {
                  <div>
                    <p class="ui-meta">Other notes</p>
                    <p class="ui-read">{{ visit.tests }}</p>
                  </div>
                }

                @if (confirmingId() === visit.id) {
                  <p>Delete this visit?</p>
                  <div class="ui-actions">
                    <button type="button" class="ui-btn" (click)="remove(visit.id)">Delete</button>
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
                      (click)="editingId.set(visit.id)"
                    >
                      Edit<span class="sr-only"> this visit</span>
                    </button>
                    <button
                      type="button"
                      class="ui-btn ui-btn--plain"
                      (click)="confirmingId.set(visit.id)"
                    >
                      Delete<span class="sr-only"> this visit</span>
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
export class Visits {
  private readonly care = inject(CareStore);

  protected readonly visits = this.care.visits;
  protected readonly editingId = signal<string | null>(null);
  protected readonly confirmingId = signal<string | null>(null);
  protected readonly longDate = longDate;

  protected inputOf(visit: DoctorVisit): VisitInput {
    const { date, provider, specialty, said, tests } = visit;
    return { date, provider, specialty, said, tests };
  }

  protected add(visit: VisitInput): void {
    this.care.addVisit(visit);
  }

  protected update(id: string, visit: VisitInput): void {
    this.care.updateVisit(id, visit);
    this.editingId.set(null);
  }

  protected remove(id: string): void {
    this.care.removeVisit(id);
    this.confirmingId.set(null);
  }
}
