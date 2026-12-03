import {
  ChangeDetectionStrategy,
  Component,
  OnInit,
  computed,
  input,
  output,
  signal,
} from '@angular/core';
import { RecoveryInput } from '../core/recovery-store';

function empty(): RecoveryInput {
  return { what: '', start: '', end: '', note: '' };
}

@Component({
  selector: 'app-recovery-form',
  template: `
    <div class="ui-field">
      <label [for]="idPrefix() + '-what'">What I'm recovering from</label>
      <input
        [id]="idPrefix() + '-what'"
        class="ui-input"
        type="text"
        [value]="draft().what"
        (input)="set('what', $any($event.target).value)"
      />
    </div>
    <div class="dates">
      <div class="ui-field">
        <label [for]="idPrefix() + '-start'">Start date</label>
        <input
          [id]="idPrefix() + '-start'"
          class="ui-input"
          type="date"
          [value]="draft().start"
          (input)="set('start', $any($event.target).value)"
        />
      </div>
      <div class="ui-field">
        <label [for]="idPrefix() + '-end'">End date</label>
        <input
          [id]="idPrefix() + '-end'"
          class="ui-input"
          type="date"
          [min]="draft().start"
          [value]="draft().end"
          (input)="set('end', $any($event.target).value)"
        />
      </div>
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

    .dates {
      display: grid;
      grid-template-columns: repeat(auto-fit, minmax(200px, 1fr));
      gap: 16px;
    }
  `,
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class RecoveryForm implements OnInit {
  readonly initial = input<RecoveryInput>(empty());
  readonly idPrefix = input.required<string>();
  readonly submitLabel = input('Save recovery');
  readonly cancellable = input(false);
  readonly clearAfterSave = input(false);

  readonly saved = output<RecoveryInput>();
  readonly cancelled = output<void>();

  protected readonly draft = signal<RecoveryInput>(empty());
  protected readonly canSave = computed(() => {
    const entry = this.draft();
    return entry.what.trim() !== '' && (!entry.start || !entry.end || entry.end >= entry.start);
  });

  ngOnInit(): void {
    this.draft.set({ ...this.initial() });
  }

  protected set(field: keyof RecoveryInput, value: string): void {
    this.draft.update((current) => ({ ...current, [field]: value }));
  }

  protected save(): void {
    const entry = this.draft();
    this.saved.emit({
      what: entry.what.trim(),
      start: entry.start,
      end: entry.end,
      note: entry.note.trim(),
    });
    if (this.clearAfterSave()) this.draft.set(empty());
  }
}
