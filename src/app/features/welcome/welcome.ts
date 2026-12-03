import { ChangeDetectionStrategy, Component, inject, signal } from '@angular/core';
import { Router } from '@angular/router';
import { APP_NAME } from '../../core/app-config';
import { AppLock } from '../../core/app-lock';
import { CatStore } from '../../core/cat-store';
import { CatPicker } from '../../shared/cat-picker';
import { PinSetup } from '../../shared/pin-setup';

@Component({
  selector: 'app-welcome',
  imports: [CatPicker, PinSetup],
  template: `
    <main class="ui-page">
      <img class="logo" src="orbitr-logo.png" [alt]="appName" width="78" height="32" />

      @if (step() === 'cat') {
        <header>
          <h1 class="ui-title">
            Welcome to <em class="accent">{{ appName }}</em>
          </h1>
          <p class="ui-lede">Before you start, pick a cat to keep you company.</p>
        </header>

        <section class="ui-card" aria-labelledby="cat-picker-title">
          <app-cat-picker heading="Pick your cat" (done)="step.set('pin')" />
        </section>

        <p class="ui-quiet">You can change your cat any time in Settings.</p>
      } @else {
        <header>
          <h1 class="ui-title">Add a <em class="accent">PIN?</em></h1>
          <p class="ui-lede">
            It's optional. A PIN keeps others from opening orbitr on this device.
          </p>
        </header>

        <section class="ui-card">
          <p>
            orbitr will ask for it when you haven't used it for an hour. If you forget it, we can't
            recover it, and the only way back in is to delete everything orbitr saved on this
            device.
          </p>
          <p>
            For maximum privacy, we recommend using orbitr on a device you use alone and keeping it
            locked with a passcode, password, fingerprint, or face unlock.
          </p>
          <app-pin-setup (done)="finish()" />
        </section>

        <p class="ui-quiet">You can add, change, or turn off your PIN any time in Settings.</p>
      }
    </main>
  `,
  styles: `
    .logo {
      display: block;
      height: 32px;
      width: auto;
      align-self: flex-start;
      margin: 8px 0;
    }
  `,
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class Welcome {
  private readonly router = inject(Router);
  protected readonly appName = APP_NAME;
  private readonly lock = inject(AppLock);
  protected readonly step = signal<'cat' | 'pin'>(inject(CatStore).chosen() ? 'pin' : 'cat');

  protected finish(): void {
    this.lock.markAsked();
    this.router.navigateByUrl('/dashboard');
  }
}
