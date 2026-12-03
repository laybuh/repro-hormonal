import { ChangeDetectionStrategy, Component } from '@angular/core';
import { RouterLink } from '@angular/router';

export function isInstalledApp(): boolean {
  if (typeof window === 'undefined') return false;
  const standalone = window.matchMedia?.('(display-mode: standalone)').matches;
  const iosStandalone = (navigator as Navigator & { standalone?: boolean }).standalone === true;
  return Boolean(standalone || iosStandalone);
}

@Component({
  selector: 'app-get-app',
  imports: [RouterLink],
  template: `
    @if (!isInstalled) {
      <section class="get-app" aria-labelledby="get-app-title">
        <h2 class="get-app__title" id="get-app-title">
          Put orbitr on your <em class="accent">home screen.</em>
        </h2>
        <p class="get-app__intro">
          Install orbitr on your phone or tablet to open it straight from your home screen.
        </p>
        <div>
          <a class="ui-btn" routerLink="/get-app">Add orbitr to your home screen</a>
        </div>
      </section>
    }
  `,
  styles: `
    .get-app {
      display: flex;
      flex-direction: column;
      gap: 16px;
      padding: 28px 26px;
      background: var(--surface);
      border: 1px solid var(--line-strong);
      border-radius: var(--radius-lg);
      box-shadow: var(--shadow);
    }

    .get-app__title {
      font-size: clamp(1.7rem, 4vw, 2.4rem);
      font-weight: 500;
      line-height: 1;
      letter-spacing: -0.045em;
    }

    .get-app__intro {
      max-width: 60ch;
    }
  `,
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class GetApp {
  protected readonly isInstalled = isInstalledApp();
}
