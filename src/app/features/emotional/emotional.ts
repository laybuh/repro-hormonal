import { ChangeDetectionStrategy, Component, computed, inject, signal } from '@angular/core';
import { RouterLink } from '@angular/router';
import { Cat } from '../../shared/cat';
import { EmotionalForm, EmotionalSave } from '../../shared/emotional-form';
import { longDate, todayKey } from '../../core/date-keys';
import { MoodContent, MoodEntry, MoodStore, emotionLabel } from '../../core/mood-store';
import { PlanStore } from '../../core/plan-store';

@Component({
  selector: 'app-emotional',
  imports: [RouterLink, EmotionalForm, Cat],
  template: `
    <main class="ui-page">
      <a class="ui-back" routerLink="/dashboard">Back to your dashboard</a>

      <header>
        <app-cat pose="lay" says="is curled up close by." />
        <h1 class="ui-title">Emotional wellbeing</h1>
      </header>

      <section class="ui-card" aria-label="New entry">
        <app-emotional-form idPrefix="new" [clearAfterSave]="true" (saved)="add($event)" />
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
                <app-emotional-form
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
export class Emotional {
  private readonly mood = inject(MoodStore);
  private readonly plan = inject(PlanStore);

  protected readonly entries = this.mood.entries;
  protected readonly editingId = signal<string | null>(null);
  protected readonly confirmingId = signal<string | null>(null);
  protected readonly longDate = longDate;

  protected readonly planPromptOpen = signal(false);
  protected readonly showPlanPrompt = computed(
    () => this.planPromptOpen() && this.plan.hasContent(),
  );

  protected contentOf(entry: MoodEntry): MoodContent {
    return { feeling: entry.feeling, words: entry.words, note: entry.note };
  }

  protected describe(entry: MoodEntry): string[] {
    const lines: string[] = [];
    if (entry.feeling !== null) lines.push(emotionLabel(entry.feeling));
    if (entry.words.length) lines.push(`Emotions: ${entry.words.join(', ')}`);
    return lines;
  }

  protected add({ date, content }: EmotionalSave): void {
    this.mood.add(date, content);
    this.planPromptOpen.set(date === todayKey() && content.feeling === 1);
  }

  protected update(id: string, { date, content }: EmotionalSave): void {
    this.mood.update(id, date, content);
    this.editingId.set(null);
  }

  protected remove(id: string): void {
    this.mood.remove(id);
    this.confirmingId.set(null);
  }
}
