import { ChangeDetectionStrategy, Component, inject, output, signal } from '@angular/core';
import { AppLock, isValidPin } from '../core/app-lock';

@Component({
  selector: 'app-pin-setup',
  template: `
    <form class="pin-form" (submit)="save($event)">
      <div class="ui-field">
        <label for="setup-pin">PIN (4 to 6 numbers)</label>
        <input
          id="setup-pin"
          class="ui-input"
          type="password"
          inputmode="numeric"
          autocomplete="off"
          maxlength="6"
          [value]="pin()"
          (input)="pin.set($any($event.target).value)"
        />
      </div>
      <div class="ui-field">
        <label for="setup-repeat">Type it again</label>
        <input
          id="setup-repeat"
          class="ui-input"
          type="password"
          inputmode="numeric"
          autocomplete="off"
          maxlength="6"
          [value]="repeat()"
          (input)="repeat.set($any($event.target).value)"
        />
      </div>
      <p class="ui-status" role="status" aria-live="polite">{{ status() }}</p>
      <div class="ui-actions">
        <button type="submit" class="ui-btn" [disabled]="saving()">Set my PIN</button>
        <button type="button" class="ui-btn ui-btn--plain" (click)="done.emit()">
          Maybe later
        </button>
      </div>
    </form>
  `,
  styles: `
    .pin-form {
      display: flex;
      flex-direction: column;
      gap: 14px;
      max-width: 320px;
    }
  `,
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class PinSetup {
  private readonly lock = inject(AppLock);
  readonly done = output<void>();

  protected readonly pin = signal('');
  protected readonly repeat = signal('');
  protected readonly status = signal('');
  protected readonly saving = signal(false);

  protected async save(event: Event): Promise<void> {
    event.preventDefault();
    if (!isValidPin(this.pin())) {
      this.status.set('Your PIN needs to be 4 to 6 numbers.');
      return;
    }
    if (this.pin() !== this.repeat()) {
      this.status.set("Those PINs don't match. Try again.");
      return;
    }
    this.saving.set(true);
    await this.lock.setPin(this.pin());
    this.saving.set(false);
    this.done.emit();
  }
}
