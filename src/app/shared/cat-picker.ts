import {
  ChangeDetectionStrategy,
  Component,
  OnInit,
  inject,
  input,
  output,
  signal,
} from '@angular/core';
import { CAT_COLORS, CatColor, CatStore } from '../core/cat-store';
import { CatSprite } from './cat-sprite';

@Component({
  selector: 'app-cat-picker',
  imports: [CatSprite],
  template: `
    <h2 class="ui-card__title" id="cat-picker-title">{{ heading() }}</h2>

    <div class="cats" role="group" aria-labelledby="cat-picker-title">
      @for (option of colors; track option.color) {
        <button
          type="button"
          class="cats__option"
          [attr.aria-pressed]="color() === option.color"
          [attr.aria-label]="option.label + ' cat'"
          (click)="color.set(option.color)"
        >
          <app-cat-sprite
            [color]="option.color"
            [pose]="color() === option.color ? 'idle' : 'sit'"
            [scale]="3"
            [lively]="false"
            facing="right"
          />
        </button>
      }
    </div>

    <div class="ui-field">
      <label for="cat-name">Name your cat</label>
      <input
        id="cat-name"
        class="ui-input"
        type="text"
        maxlength="40"
        [value]="name()"
        (input)="name.set($any($event.target).value)"
        (keydown.enter)="save(false)"
      />
    </div>

    <div class="ui-actions">
      <button type="button" class="ui-btn" (click)="save(false)">Save my cat</button>
      <button type="button" class="ui-btn ui-btn--plain" (click)="save(true)">
        {{ cat.chosen() ? 'Hide my cat' : 'No cat for me' }}
      </button>
      @if (cancellable()) {
        <button type="button" class="ui-btn ui-btn--plain" (click)="done.emit(false)">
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

    .cats {
      display: flex;
      flex-wrap: wrap;
      justify-content: center;
      gap: 10px;

      &__option {
        flex: 0 1 96px;
        display: flex;
        flex-direction: column;
        align-items: center;
        gap: 6px;
        padding: 12px 6px 10px;
        background: transparent;
        border: 0;
        border-radius: var(--radius);
        cursor: pointer;
        transition: background 0.2s ease;

        &:hover {
          background: rgba(255, 255, 255, 0.35);
        }

        &[aria-pressed='true'] {
          background: #d6cdf4;
          box-shadow: 3px 3px 0 #bcaae8;
        }
      }
    }
  `,
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class CatPicker implements OnInit {
  protected readonly cat = inject(CatStore);

  readonly heading = input('Pick your cat');
  readonly cancellable = input(false);
  readonly done = output<boolean>();

  protected readonly colors = CAT_COLORS;
  protected readonly color = signal<CatColor>('grey');
  protected readonly name = signal('');

  ngOnInit(): void {
    const settings = this.cat.settings();
    if (settings) {
      this.color.set(settings.color);
      this.name.set(settings.name);
    }
  }

  protected save(hidden: boolean): void {
    this.cat.save({ color: this.color(), name: this.name(), hidden });
    this.done.emit(true);
  }
}
