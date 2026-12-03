import { ChangeDetectionStrategy, Component, inject, signal } from '@angular/core';
import { AppLock } from '../core/app-lock';
import { LocalData } from '../core/local-data';
import { Cat } from './cat';

@Component({
  selector: 'app-lock-screen',
  imports: [Cat],
  templateUrl: './lock-screen.html',
  styleUrl: './lock-screen.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class LockScreen {
  private readonly lock = inject(AppLock);
  private readonly localData = inject(LocalData);

  protected readonly welcome = [
    'welcomes you back.',
    'is happy to see you.',
    'misses you.',
    "is so glad you're here.",
    'saved you a spot.',
  ];
  protected readonly pin = signal('');
  protected readonly error = signal('');
  protected readonly checking = signal(false);
  protected readonly forgot = signal(false);
  protected readonly deleteText = signal('');

  protected async unlock(event: Event): Promise<void> {
    event.preventDefault();
    if (this.checking() || !this.pin()) return;
    this.checking.set(true);
    const ok = await this.lock.unlock(this.pin());
    this.checking.set(false);
    if (!ok) {
      this.error.set("That PIN isn't right. Try again.");
      this.pin.set('');
    }
  }

  protected cancelForgot(): void {
    this.forgot.set(false);
    this.deleteText.set('');
  }

  protected startOver(): void {
    this.localData.clearAll();
    location.replace('/');
  }
}
