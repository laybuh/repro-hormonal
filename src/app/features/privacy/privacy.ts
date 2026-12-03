import { ChangeDetectionStrategy, Component } from '@angular/core';
import { RouterLink } from '@angular/router';
import { CONTACT_EMAIL, LEGAL_UPDATED } from '../../core/legal';

@Component({
  selector: 'app-privacy',
  imports: [RouterLink],
  template: `
    <main class="ui-page">
      <a routerLink="/"
        ><img class="logo" src="orbitr-logo.png" alt="orbitr" width="78" height="32"
      /></a>

      <header>
        <h1 class="ui-title">Privacy Policy</h1>
        <p class="updated">Effective date: {{ updated }}</p>
      </header>

      <article class="ui-card legal">
        <p>
          orbitr is created and managed by layba.dev. For any questions the user might have about any
          of this, please reach out to <a [href]="'mailto:' + email">{{ email }}</a
          >.
        </p>
        <p>
          Any data entered into orbitr stays on the user's device. We have no user accounts or
          database, and we never receive user entries.
        </p>
        <p>
          The <a routerLink="/privacy/health">Consumer Health Data Privacy Policy</a> covers these
          points in more detail.
        </p>
        <p>The user needs to be 18 or older to use orbitr.</p>
        <p>
          orbitr does not collect the data the user enters. All of it is saved only on the user's device,
          in the browser's storage.
        </p>
        <p>
          orbitr doesn't have sign-up or sign-in, so we never ask for the user's name, email address,
          or a password.
        </p>
        <p>
          The hosting provider, Vercel, keeps standard logs when orbitr is loaded in the user's browser
          to keep its systems running. These include the user's IP address, information about the
          user's browser and operating system, and a timestamp. They never contain user entries, and Vercel
          keeps them only for a limited time.
        </p>
        <p>orbitr doesn't get or buy data about the user from any third parties.</p>
        <p>
          The app does not sell data or share information, nor does it use analytics tools or ads.
        </p>
        <p>
          For legal requests, we have no user entries to hand over. At most, we could provide the
          hosting logs mentioned above, and only when required by law.
        </p>
        <p>
          For maximum privacy, we recommend using orbitr on a device the user uses alone and keeping
          it locked with a passcode, password, fingerprint, or face unlock.
        </p>
        <p>
          The user can also add an optional PIN in Settings to keep their data safe from others on
          their device. The PIN is stored on the user's device in a scrambled form and is never sent
          to us. If the user forgets it, the only way back into orbitr is to delete all data on that
          device.
        </p>
        <p>
          The user has access to all their entries and can edit or delete them in the app. In
          <a routerLink="/settings">Settings</a>, the user can use Export my data, Import a backup,
          and Delete all my data to remove their entries completely.
        </p>
        <p>
          The user can also contact <a [href]="'mailto:' + email">{{ email }}</a> with any privacy
          question, and we'll respond within 45 days. The user may also have rights under their
          state's privacy laws, and we will honor those as well.
        </p>
        <p>
          <strong>California.</strong> orbitr does not follow the user over time or across websites, and
          we do not allow third parties to do so through orbitr, so there's nothing for a Do Not
          Track signal to turn off. We also don't sell or share the user's personal data or use it for
          behavioral advertising. California consumers can exercise any of the choices and rights
          outlined in this policy by emailing us at <a [href]="'mailto:' + email">{{ email }}</a
          >.
        </p>
        <p>
          <strong>Washington and other states with health data laws.</strong> These laws protect the
          confidentiality of consumer health information. orbitr does not collect, disclose, or sell
          the user's health information, because it is kept exclusively on the user's device. Our
          <a routerLink="/privacy/health">Consumer Health Data Privacy Policy</a> explains this in
          detail, along with the user's rights under it.
        </p>

        <h2>Cookies</h2>
        <p>
          There are no cookies in orbitr. We only use the browser's local storage to keep the
          user's entries and preferences on their device.
        </p>

        <h2>Changes to this policy</h2>
        <p>
          Should we materially update this policy, we'll let the user know in the app and update the
          date at the top of this page. Should we change how orbitr handles the user's health data,
          we'll ask the user to agree to the change first.
        </p>

        <h2>Contact</h2>
        <p>
          <a [href]="'mailto:' + email">{{ email }}</a>
        </p>
      </article>

      <p class="other">
        See also the <a routerLink="/privacy/health">Consumer Health Data Privacy Policy</a> and the
        <a routerLink="/your-data">Data &amp; backups</a> guide.
      </p>
    </main>
  `,
  styleUrl: './legal.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class Privacy {
  protected readonly email = CONTACT_EMAIL;
  protected readonly updated = LEGAL_UPDATED;
}
