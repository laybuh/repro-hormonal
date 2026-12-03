import { ChangeDetectionStrategy, Component, computed, inject, signal } from '@angular/core';
import { RouterLink } from '@angular/router';
import { Cat } from '../../shared/cat';
import { PhysicalForm, PhysicalSave } from '../../shared/physical-form';
import { longDate, todayKey } from '../../core/date-keys';
import { PlanStore } from '../../core/plan-store';
import { CheckInContent, TrackerStore } from '../../core/tracker-store';
import { CheckIn as CheckInRecord, feelingLabel, painLabel } from '../../core/tracker.models';

@Component({
  selector: 'app-check-in',
  imports: [RouterLink, PhysicalForm, Cat],
  template: `
    <main class="ui-page">
      <a class="ui-back" routerLink="/dashboard">Back to your dashboard</a>

      <header>
        <app-cat pose="lay" says="is resting with you." />
        <h1 class="ui-title">Physical wellbeing</h1>
      </header>

      <section class="ui-card" aria-label="New entry">
        <app-physical-form idPrefix="new" [clearAfterSave]="true" (saved)="add($event)" />
      </section>

      @if (showPlanPrompt()) {
        <aside class="ui-card" aria-label="Your plan">
          <p>Want to see your plan?</p>
          <div class="ui-actions">
            <a class="ui-btn ui-btn--quiet" routerLink="/plan">See my plan</a>
            <button type="button" class="ui-btn ui-btn--plain" (click)="planPromptOpen.set(false)">
              Not now
            </button>
          </div>
        </aside>
      }

      @if (entries().length) {
        <ol class="ui-list" aria-label="Saved entries, newest first">
          @for (entry of entries(); track entry.id) {
            <li class="ui-card">
              @if (editingId() === entry.id) {
                <app-physical-form
                  [initial]="contentOf(entry)"
                  [initialDate]="entry.date"
                  [idPrefix]="'edit-' + entry.id"
                  submitLabel="Save changes"
                  [cancellable]="true"
                  (saved)="update(entry.id, $event)"
                  (cancelled)="editingId.set(null)"
                />
              } @else {
                <p class="ui-meta">{{ longDate(entry.date) }}</p>
                @for (line of describe(entry); track line) {
                  <p>{{ line }}</p>
                }
                @if (entry.note.trim()) {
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
export class CheckIn {
  private readonly tracker = inject(TrackerStore);
  private readonly plan = inject(PlanStore);

  protected readonly entries = this.tracker.checkIns;
  protected readonly editingId = signal<string | null>(null);
  protected readonly confirmingId = signal<string | null>(null);
  protected readonly longDate = longDate;

  protected readonly planPromptOpen = signal(false);
  protected readonly showPlanPrompt = computed(
    () => this.planPromptOpen() && this.plan.hasContent(),
  );

  protected contentOf(entry: CheckInRecord): CheckInContent {
    return { feeling: entry.feeling, symptoms: entry.symptoms, pain: entry.pain, note: entry.note };
  }

  protected describe(entry: CheckInRecord): string[] {
    const lines: string[] = [];
    if (entry.feeling !== null) lines.push(feelingLabel(entry.feeling));
    if (entry.symptoms.length) lines.push(`Symptoms: ${entry.symptoms.join(', ')}`);
    if (entry.pain.length) lines.push(`Where it hurt: ${entry.pain.map(painLabel).join(', ')}`);
    return lines;
  }

  protected add({ date, content }: PhysicalSave): void {
    this.tracker.add(date, content);
    this.planPromptOpen.set(date === todayKey() && content.feeling === 1);
  }

  protected update(id: string, { date, content }: PhysicalSave): void {
    this.tracker.update(id, date, content);
    this.editingId.set(null);
  }

  protected remove(id: string): void {
    this.tracker.remove(id);
    this.confirmingId.set(null);
  }
}
