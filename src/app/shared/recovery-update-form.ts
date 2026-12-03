import {
  ChangeDetectionStrategy,
  Component,
  OnInit,
  computed,
  input,
  output,
  signal,
} from '@angular/core';
import { todayKey } from '../core/date-keys';
import { EMOTION_OPTIONS } from '../core/mood-store';
import { RecoveryUpdateInput } from '../core/recovery-store';
import { FeelingLevel } from '../core/tracker.models';

function empty(): RecoveryUpdateInput {
  return { date: '', feeling: null, note: '' };
}

@Component({
  selector: 'app-recovery-update-form',
  template: `
    <div class="ui-field">
      <label [for]="idPrefix() + '-date'">Date (if left empty, today)</label>
      <input
        [id]="idPrefix() + '-date'"
        class="ui-input"
        type="date"
        [max]="today"
        [value]="draft().date"
        (input)="set('date', $any($event.target).value)"
      />
    </div>

    <section class="block" [attr.aria-labelledby]="idPrefix() + '-feeling'">
      <h3 class="block__title" [id]="idPrefix() + '-feeling'">How is recovery going?</h3>
      <div class="ui-scale" role="group" [attr.aria-labelledby]="idPrefix() + '-feeling'">
        @for (option of options; track option.level) {
          <button
            type="button"
            class="ui-scale__option"
            [attr.aria-pressed]="draft().feeling === option.level"
            (click)="setFeeling(option.level)"
          >
            <span class="ui-scale__number" aria-hidden="true">{{ option.level }}</span>
            <span class="ui-scale__label">{{ option.label }}</span>
          </button>
        }
      </div>
    </section>

    <div class="ui-field">
      <label [for]="idPrefix() + '-note'">Other notes</label>
      <textarea
        [id]="idPrefix() + '-note'"
        class="ui-textarea"
        [value]="draft().note"
        (input)="set('note', $any($event.target).value)"
      ></textarea>
    </div>

    <div class="ui-actions">
      <button type="button" class="ui-btn" [disabled]="!canSave()" (click)="save()">
        {{ submitLabel() }}
      </button>
      <button type="button" class="ui-btn ui-btn--plain" (click)="cancelled.emit()">Cancel</button>
    </div>
  `,
  styles: `
    :host {
      display: flex;
      flex-direction: column;
      gap: 20px;
    }

    .block {
      display: flex;
      flex-direction: column;
      gap: 14px;
    }

    .block__title {
      font-size: 1.1rem;
    }
  `,
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class RecoveryUpdateForm implements OnInit {
  readonly initial = input<RecoveryUpdateInput>(empty());
  readonly idPrefix = input.required<string>();
  readonly submitLabel = input('Save update');

  readonly saved = output<RecoveryUpdateInput>();
  readonly cancelled = output<void>();

  protected readonly today = todayKey();
  protected readonly options = EMOTION_OPTIONS;
  protected readonly draft = signal<RecoveryUpdateInput>(empty());
  protected readonly canSave = computed(() => {
    const entry = this.draft();
    return entry.feeling !== null || entry.note.trim() !== '';
  });

  ngOnInit(): void {
    this.draft.set({ ...this.initial() });
  }

  protected set(field: 'date' | 'note', value: string): void {
    this.draft.update((current) => ({ ...current, [field]: value }));
  }

  protected setFeeling(level: FeelingLevel): void {
    this.draft.update((current) => ({
      ...current,
      feeling: current.feeling === level ? null : level,
    }));
  }

  protected save(): void {
    const entry = this.draft();
    this.saved.emit({
      date: entry.date && entry.date <= this.today ? entry.date : this.today,
      feeling: entry.feeling,
      note: entry.note.trim(),
    });
  }
}
