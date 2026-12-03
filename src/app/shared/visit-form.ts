import {
  ChangeDetectionStrategy,
  Component,
  OnInit,
  computed,
  input,
  output,
  signal,
} from '@angular/core';
import { VisitInput } from '../core/care-store';
import { todayKey } from '../core/date-keys';

function empty(): VisitInput {
  return { date: '', provider: '', specialty: '', said: '', tests: '' };
}

@Component({
  selector: 'app-visit-form',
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
    <div class="ui-field">
      <label [for]="idPrefix() + '-who'">Who I saw</label>
      <input
        [id]="idPrefix() + '-who'"
        class="ui-input"
        type="text"
        [value]="draft().provider"
        (input)="set('provider', $any($event.target).value)"
      />
    </div>
    <div class="ui-field">
      <label [for]="idPrefix() + '-type'">Type of care</label>
      <input
        [id]="idPrefix() + '-type'"
        class="ui-input"
        type="text"
        [value]="draft().specialty"
        (input)="set('specialty', $any($event.target).value)"
      />
    </div>
    <div class="ui-field">
      <label [for]="idPrefix() + '-said'">What was said</label>
      <textarea
        [id]="idPrefix() + '-said'"
        class="ui-textarea"
        [value]="draft().said"
        (input)="set('said', $any($event.target).value)"
      ></textarea>
    </div>
    <div class="ui-field">
      <label [for]="idPrefix() + '-note'">Other notes</label>
      <textarea
        [id]="idPrefix() + '-note'"
        class="ui-textarea"
        [value]="draft().tests"
        (input)="set('tests', $any($event.target).value)"
      ></textarea>
    </div>

    <div class="ui-actions">
      <button type="button" class="ui-btn" [disabled]="!canSave()" (click)="save()">
        {{ submitLabel() }}
      </button>
      @if (cancellable()) {
        <button type="button" class="ui-btn ui-btn--plain" (click)="cancelled.emit()">
          Cancel
        </button>
      }
    </div>
  `,
  styles: `
    :host {
      display: flex;
      flex-direction: column;
      gap: 16px;
    }
  `,
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class VisitForm implements OnInit {
  readonly initial = input<VisitInput>(empty());
  readonly idPrefix = input.required<string>();
  readonly submitLabel = input('Save entry');
  readonly cancellable = input(false);
  readonly clearAfterSave = input(false);

  readonly saved = output<VisitInput>();
  readonly cancelled = output<void>();

  protected readonly today = todayKey();
  protected readonly draft = signal<VisitInput>(empty());
  protected readonly canSave = computed(() => {
    const visit = this.draft();
    return !!(
      visit.provider.trim() ||
      visit.specialty.trim() ||
      visit.said.trim() ||
      visit.tests.trim()
    );
  });

  ngOnInit(): void {
    this.draft.set({ ...this.initial() });
  }

  protected set(field: keyof VisitInput, value: string): void {
    this.draft.update((current) => ({ ...current, [field]: value }));
  }

  protected save(): void {
    const visit = this.draft();
    this.saved.emit({
      date: visit.date && visit.date <= this.today ? visit.date : this.today,
      provider: visit.provider.trim(),
      specialty: visit.specialty.trim(),
      said: visit.said.trim(),
      tests: visit.tests.trim(),
    });
    if (this.clearAfterSave()) this.draft.set(empty());
  }
}
