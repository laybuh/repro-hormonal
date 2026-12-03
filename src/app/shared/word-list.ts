import {
  ChangeDetectionStrategy,
  Component,
  ElementRef,
  input,
  output,
  signal,
  viewChild,
} from '@angular/core';

export interface ListWord {
  id: string;
  name: string;
}

@Component({
  selector: 'app-word-list',
  template: `
    @if (words().length) {
      @if (!managing() && hint()) {
        <p class="ui-quiet">{{ hint() }}</p>
      }
      <div class="ui-actions" role="group" [attr.aria-label]="groupLabel()">
        @for (word of words(); track word.id) {
          @if (managing()) {
            <button type="button" class="ui-chip chip--delete" (click)="removed.emit(word.id)">
              {{ word.name }}<span class="sr-only">, tap to delete from your list</span>
            </button>
          } @else {
            <button
              type="button"
              class="ui-chip"
              [attr.aria-pressed]="selected().includes(word.name)"
              (click)="toggled.emit(word.name)"
            >
              {{ word.name }}
            </button>
          }
        }
      </div>
      @if (managing()) {
        <p class="ui-quiet">Tap a tag to delete it from your list.</p>
      }
    }

    <div class="ui-field">
      <label [for]="fieldId()">{{ fieldLabel() }}</label>
      <input
        #field
        [id]="fieldId()"
        class="ui-input"
        type="text"
        autocomplete="off"
        (input)="pendingChange.emit(field.value)"
        (keydown.enter)="add(); $event.preventDefault()"
      />
    </div>

    <div class="ui-actions">
      <button type="button" class="ui-btn ui-btn--quiet" (click)="add()">Add</button>
      @if (words().length) {
        <button
          type="button"
          class="ui-btn ui-btn--plain"
          [attr.aria-pressed]="managing()"
          (click)="managing.set(!managing())"
        >
          {{ managing() ? 'Done' : 'Edit my list' }}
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

    .chip--delete {
      border-style: dashed;
    }
  `,
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class WordList {
  readonly words = input.required<ListWord[]>();
  readonly selected = input.required<string[]>();
  readonly fieldId = input.required<string>();
  readonly fieldLabel = input.required<string>();
  readonly groupLabel = input('');
  readonly hint = input('');

  readonly toggled = output<string>();
  readonly added = output<string>();
  readonly removed = output<string>();
  readonly pendingChange = output<string>();

  protected readonly managing = signal(false);

  private readonly field = viewChild.required<ElementRef<HTMLInputElement>>('field');

  takePending(): string {
    const element = this.field().nativeElement;
    const text = element.value.trim();
    element.value = '';
    this.pendingChange.emit('');
    return text;
  }

  protected add(): void {
    const text = this.takePending();
    if (text) this.added.emit(text);
  }
}
