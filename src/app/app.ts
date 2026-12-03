import { ChangeDetectionStrategy, Component, inject } from '@angular/core';
import { RouterOutlet } from '@angular/router';
import { AppLock } from './core/app-lock';
import { keepDataOnDevice } from './core/backup';
import { CatCheer } from './shared/cat-cheer';
import { LockScreen } from './shared/lock-screen';

@Component({
  imports: [RouterOutlet, CatCheer, LockScreen],
  selector: 'app-root',
  styleUrl: './app.scss',
  templateUrl: './app.html',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class App {
  protected readonly lock = inject(AppLock);

  constructor() {
    void keepDataOnDevice();
  }
}
