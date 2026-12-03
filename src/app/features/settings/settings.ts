import { ChangeDetectionStrategy, Component, computed, inject, signal } from '@angular/core';
import { Router, RouterLink } from '@angular/router';
import { AppLock, isValidPin } from '../../core/app-lock';
import { Backup } from '../../core/backup';
import { Streaks } from '../../core/streaks';
import { LocalData } from '../../core/local-data';
import { Cat } from '../../shared/cat';
import { CatPicker } from '../../shared/cat-picker';
import { GetApp } from '../../shared/get-app';

@Component({
  selector: 'app-settings',
  imports: [RouterLink, Cat, CatPicker, GetApp],
  templateUrl: './settings.html',
  styleUrl: './settings.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class Settings {
  private readonly router = inject(Router);
  private readonly localData = inject(LocalData);
  protected readonly backup = inject(Backup);
  protected readonly streaks = inject(Streaks);
  protected readonly lock = inject(AppLock);

  protected readonly status = signal('');
  protected readonly backupStatus = signal('');
  protected readonly confirmingDelete = signal(false);
  protected readonly deleteText = signal('');
  protected readonly lockMode = signal<'idle' | 'set' | 'change' | 'off'>('idle');
  protected readonly currentPin = signal('');
  protected readonly newPin = signal('');
  protected readonly repeatPin = signal('');
  protected readonly lockStatus = signal('');
  protected readonly savingLock = signal(false);

  protected readonly lastBackupText = computed(() => {
    const last = this.backup.lastBackup();
    if (!last) return '';
    return new Date(last).toLocaleDateString(undefined, {
      month: 'long',
      day: 'numeric',
      year: 'numeric',
    });
  });

  protected exportData(): void {
    this.backup.exportFile();
    this.backupStatus.set('Backup saved. Keep the file somewhere safe and private.');
  }

  protected async importFile(event: Event): Promise<void> {
    const input = event.target as HTMLInputElement;
    const file = input.files?.[0];
    input.value = '';
    if (!file) return;
    const result = this.backup.importText(await file.text());
    if (!result) {
      this.backupStatus.set("That file isn't an orbitr backup. Please choose a different file.");
      return;
    }
    this.backupStatus.set(
      result.added === 0
        ? 'Imported. Everything in that backup was already on this device.'
        : `Imported ${result.added} ${result.added === 1 ? 'entry' : 'entries'}.`,
    );
  }

  protected startLock(mode: 'set' | 'change' | 'off'): void {
    this.lockMode.set(mode);
    this.lockStatus.set('');
  }

  protected cancelLock(): void {
    this.lockMode.set('idle');
    this.currentPin.set('');
    this.newPin.set('');
    this.repeatPin.set('');
  }

  protected async saveLock(event: Event): Promise<void> {
    event.preventDefault();
    const mode = this.lockMode();
    if (mode !== 'set' && !(await this.lock.check(this.currentPin()))) {
      this.lockStatus.set("That isn't your current PIN.");
      return;
    }
    if (mode === 'off') {
      this.lock.turnOff();
      this.cancelLock();
      this.lockStatus.set('Lock turned off.');
      return;
    }
    if (!isValidPin(this.newPin())) {
      this.lockStatus.set('Your PIN needs to be 4 to 6 numbers.');
      return;
    }
    if (this.newPin() !== this.repeatPin()) {
      this.lockStatus.set("Those PINs don't match. Try again.");
      return;
    }
    this.savingLock.set(true);
    await this.lock.setPin(this.newPin());
    this.savingLock.set(false);
    this.cancelLock();
    this.lockStatus.set(mode === 'set' ? 'PIN set. orbitr is now locked.' : 'PIN changed.');
  }

  protected cancelDelete(): void {
    this.confirmingDelete.set(false);
    this.deleteText.set('');
  }

  protected async deleteAll(): Promise<void> {
    this.localData.clearAll();
    await this.router.navigateByUrl('/');
    location.reload();
  }
}
