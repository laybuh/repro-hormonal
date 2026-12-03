import { ChangeDetectionStrategy, Component } from '@angular/core';
import { RouterLink } from '@angular/router';
import { isInstalledApp } from '../../shared/get-app';

@Component({
  selector: 'app-get-app-page',
  imports: [RouterLink],
  template: `
    <main class="ui-page">
      <a class="ui-back" routerLink="/">Back</a>

      <header>
        <h1 class="ui-title">Put orbitr on your <em class="accent">home screen</em></h1>
        <p class="ui-lede">
          Install orbitr on your phone, tablet, or desktop to open it straight from your home screen or dock.
        </p>
      </header>

      @if (isInstalled) {
        <p class="ui-card done">You're already using orbitr as an app. You're all set!</p>
      }

      <section class="ui-card" aria-labelledby="iphone-title">
        <h2 class="ui-card__title" id="iphone-title">iPhone and iPad</h2>
        <ol class="steps">
          <li>Open orbitr in Safari.</li>
          <li>Tap <strong>Share</strong> (the square with the arrow).</li>
          <li>Scroll down and tap <strong>Add to Home Screen</strong>.</li>
          <li>Tap <strong>Add</strong>.</li>
        </ol>
        <p>
          <strong>Warning:</strong> the home screen version starts empty. If you already have
          entries in Safari, export them in <a routerLink="/settings">Settings</a> first, then
          import them in the app.
        </p>
        <p>
          Installing also stops Safari from clearing your entries when you haven't opened orbitr in
          a while.
        </p>
      </section>

      <section class="ui-card" aria-labelledby="android-title">
        <h2 class="ui-card__title" id="android-title">Android</h2>
        <ol class="steps">
          <li>Open orbitr in Chrome.</li>
          <li>Tap <strong>&#8942;</strong> in the top corner.</li>
          <li>
            Tap <strong>Install app</strong>. On some phones, it says
            <strong>Add to Home screen</strong>.
          </li>
          <li>Tap <strong>Install</strong>.</li>
        </ol>
      </section>

      <section class="ui-card" aria-labelledby="desktop-title">
        <h2 class="ui-card__title" id="desktop-title">Desktop with Chrome or Edge</h2>
        <p>Works on Windows and Mac.</p>
        <ol class="steps">
          <li>Open orbitr in Chrome or Edge.</li>
          <li>Click the install icon on the right side of the address bar.</li>
          <li>Click <strong>Install</strong>.</li>
        </ol>
      </section>

      <section class="ui-card" aria-labelledby="mac-title">
        <h2 class="ui-card__title" id="mac-title">Mac with Safari</h2>
        <ol class="steps">
          <li>Open orbitr in Safari.</li>
          <li>In the menu bar, click <strong>File</strong>, then <strong>Add to Dock</strong>.</li>
          <li>Click <strong>Add</strong>.</li>
        </ol>
        <p>
          <strong>Warning:</strong> the Dock version starts empty. If you already have entries in
          Safari, export them in <a routerLink="/settings">Settings</a> first, then import them in
          the app.
        </p>
      </section>
    </main>
  `,
  styles: `
    .steps {
      margin: 0;
      padding-left: 1.3em;
      display: grid;
      gap: 8px;
    }

    strong {
      font-weight: 600;
    }

    .done {
      font-weight: 500;
    }
  `,
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class GetAppPage {
  protected readonly isInstalled = isInstalledApp();
}
