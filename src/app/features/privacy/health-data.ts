import { ChangeDetectionStrategy, Component } from '@angular/core';
import { RouterLink } from '@angular/router';
import { CONTACT_EMAIL, LEGAL_UPDATED } from '../../core/legal';

@Component({
  selector: 'app-health-data',
  imports: [RouterLink],
  template: `
    <main class="ui-page">
      <a routerLink="/"
        ><img class="logo" src="orbitr-logo.png" alt="orbitr" width="78" height="32"
      /></a>

      <header>
        <h1 class="ui-title">Consumer Health Data Privacy Policy</h1>
        <p class="updated">Effective date: {{ updated }}</p>
      </header>

      <article class="ui-card legal">
        <p>
          This policy explains how orbitr handles the health information users enter into the app,
          in line with our general <a routerLink="/privacy">Privacy Policy</a>. orbitr is managed by
          layba.dev (<a [href]="'mailto:' + email">{{ email }}</a
          >). Users must be at least 18 years of age to use the app.
        </p>
        <p>
          The health data is kept on the user's own device. The user's health information is not
          uploaded, collected, stored, shared, or sold.
        </p>

        <p>orbitr lets the user keep track of things like:</p>
        <ul>
          <li>How the user is feeling, symptoms, and where it hurts</li>
          <li>Period and cycle dates, plus related symptoms and moods</li>
          <li>Sleep logs</li>
          <li>Medications, doses, and schedules</li>
          <li>Recovery plans and progress</li>
          <li>Journal entries and personal plans</li>
          <li>Notes and questions for the user's doctor</li>
          <li>Visit history</li>
          <li>Other data the user adds, such as custom trackers</li>
        </ul>
        <p>
          Data stays on the user's current device while the app saves entries, shows history,
          charts, and other data, and creates files, such as a PDF summary for the user's doctor, as
          requested. The app does not send the user's data to any server. orbitr does not offer medical
          advice.
        </p>
        <p>
          Data is accessible only to the user and to anyone who can access the user's device and browser.
          We do not recommend using a shared device.
        </p>

        <h2>Backups and moving devices</h2>
        <p>
          Export my data in Settings creates a backup file with all of the user's data, which can be
          saved anywhere or used to move to a new device. There is no way for us to retrieve the
          user's data. If a user loses their device or clears their browser data without a backup,
          the data is permanently gone.
        </p>
        <p>
          For simple ways to safeguard the user's entries, visit the
          <a routerLink="/your-data">Data &amp; backups</a> section.
        </p>

        <h2>Delete data</h2>
        <p>
          Users can edit or delete any entry at any time. Delete all my data in
          <a routerLink="/settings">Settings</a> erases everything orbitr saved on that device.
        </p>

        <h2>Inquiries</h2>
        <p>
          Email <a [href]="'mailto:' + email">{{ email }}</a> if the user has any questions. We will
          respond within 45 days. If the user is not satisfied with our response, they can reply to
          appeal, and if they are still not satisfied, they can contact their state attorney
          general.
        </p>
        <p>
          If orbitr ever intends to send the user's health data anywhere, we will first update
          this policy and ask for the user's consent before any data leaves their device.
        </p>
      </article>

      <p class="other">See also the <a routerLink="/privacy">Privacy Policy</a>.</p>
    </main>
  `,
  styleUrl: './legal.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class HealthData {
  protected readonly email = CONTACT_EMAIL;
  protected readonly updated = LEGAL_UPDATED;
}
