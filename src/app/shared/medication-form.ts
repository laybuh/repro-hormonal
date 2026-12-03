import {
  ChangeDetectionStrategy,
  Component,
  OnInit,
  computed,
  input,
  output,
  signal,
} from '@angular/core';
import { MedicationInput } from '../core/medication-store';

function empty(): MedicationInput {
  return { name: '', dose: '', schedule: '', started: '', note: '' };
}

@Component({
  selector: 'app-medication-form',
  template: `
    <div class="ui-field">
      <label [for]="idPrefix() + '-name'">Medication</label>
      <input
        [id]="idPrefix() + '-name'"
        class="ui-input"
        type="text"
        [value]="draft().name"
        (input)="set('name', $any($event.target).value)"
      />
    </div>
    <div class="ui-field">
      <label [for]="idPrefix() + '-dose'">Dose</label>
      <input
        [id]="idPrefix() + '-dose'"
        class="ui-input"
        type="text"
        [value]="draft().dose"
        (input)="set('dose', $any($event.target).value)"
      />
    </div>
    <div class="ui-field">
      <label [for]="idPrefix() + '-schedule'">When I take it</label>
      <input
        [id]="idPrefix() + '-schedule'"
        class="ui-input"
        type="text"
        [value]="draft().schedule"
        (input)="set('schedule', $any($event.target).value)"
      />
    </div>
    <div class="ui-field">
      <label [for]="idPrefix() + '-started'">Start date</label>
      <input
        [id]="idPrefix() + '-started'"
        class="ui-input"
        type="date"
        [value]="draft().started"
        (input)="set('started', $any($event.target).value)"
      />
    </div>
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
export class MedicationForm implements OnInit {
  readonly initial = input<MedicationInput>(empty());
  readonly idPrefix = input.required<string>();
  readonly submitLabel = input('Save medication');
  readonly cancellable = input(false);
  readonly clearAfterSave = input(false);

  readonly saved = output<MedicationInput>();
  readonly cancelled = output<void>();

  protected readonly draft = signal<MedicationInput>(empty());
  protected readonly canSave = computed(() => this.draft().name.trim() !== '');

  ngOnInit(): void {
    this.draft.set({ ...this.initial() });
  }

  protected set(field: keyof MedicationInput, value: string): void {
    this.draft.update((current) => ({ ...current, [field]: value }));
  }

  protected save(): void {
    const medication = this.draft();
    this.saved.emit({
      name: medication.name.trim(),
      dose: medication.dose.trim(),
      schedule: medication.schedule.trim(),
      started: medication.started,
      note: medication.note.trim(),
    });
    if (this.clearAfterSave()) this.draft.set(empty());
  }
}
