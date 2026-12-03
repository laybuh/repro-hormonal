import {
  ChangeDetectionStrategy,
  Component,
  OnInit,
  computed,
  input,
  output,
  signal,
} from '@angular/core';
import { CustomEntryInput } from '../core/custom-store';

function empty(): CustomEntryInput {
  return { date: '', start: '', end: '', note: '' };
}

@Component({
  selector: 'app-custom-entry-form',
  template: `
    <div class="ui-field">
      <label [for]="idPrefix() + '-date'">Date</label>
      <input
        [id]="idPrefix() + '-date'"
        class="ui-input"
        type="date"
        [value]="draft().date"
        (input)="set('date', $any($event.target).value)"
      />
    </div>
    <div class="times">
      <div class="ui-field">
        <label [for]="idPrefix() + '-start'">Start time</label>
        <input
          [id]="idPrefix() + '-start'"
          class="ui-input"
          type="time"
          [value]="draft().start"
          (click)="openPicker($event)"
          (input)="set('start', $any($event.target).value)"
        />
      </div>
      <div class="ui-field">
        <label [for]="idPrefix() + '-end'">End time</label>
        <input
          [id]="idPrefix() + '-end'"
          class="ui-input"
          type="time"
          [value]="draft().end"
          (click)="openPicker($event)"
          (input)="set('end', $any($event.target).value)"
        />
      </div>
    </div>
    <div class="ui-field">
      <label [for]="idPrefix() + '-note'">Notes</label>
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
      gap: 16px;
    }

    .times {
      display: grid;
      grid-template-columns: repeat(auto-fit, minmax(160px, 1fr));
      gap: 16px;
    }
  `,
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class CustomEntryForm implements OnInit {
  readonly initial = input<CustomEntryInput>(empty());
  readonly idPrefix = input.required<string>();
  readonly submitLabel = input('Save entry');

  readonly saved = output<CustomEntryInput>();
  readonly cancelled = output<void>();

  protected readonly draft = signal<CustomEntryInput>(empty());
  protected readonly canSave = computed(() => {
    const entry = this.draft();
    return !!(entry.date || entry.start || entry.end || entry.note.trim());
  });

  ngOnInit(): void {
    this.draft.set({ ...this.initial() });
  }

  protected set(field: keyof CustomEntryInput, value: string): void {
    this.draft.update((current) => ({ ...current, [field]: value }));
  }

  protected openPicker(event: Event): void {
    const field = event.target as HTMLInputElement;
    try {
      field.showPicker();
    } catch {}
  }

  protected save(): void {
    const entry = this.draft();
    this.saved.emit({ ...entry, note: entry.note.trim() });
  }
}
