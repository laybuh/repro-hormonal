import { ChangeDetectionStrategy, Component } from '@angular/core';
import { RouterLink } from '@angular/router';

@Component({
  selector: 'app-your-data',
  imports: [RouterLink],
  template: `
    <main class="ui-page">
      <a routerLink="/"
        ><img class="logo" src="orbitr-logo.png" alt="orbitr" width="78" height="32"
      /></a>

      <header>
        <h1 class="ui-title">Data &amp; <em class="accent">backups</em></h1>
      </header>

      <article class="ui-card legal">
        <h2>Where your entries live</h2>
        <p>
          By default, everything created in orbitr remains local. Everything is stored in your
          browser on the device where you created it. It's never uploaded, so no one else can see it
          unless they can get into your device. Because orbitr is local, orbitr on your phone
          doesn't have any information about what you saved on your computer, nor can we retrieve
          your lost data for you. You are completely in control of your orbitr data, but also
          responsible for making sure it doesn't get lost. Use Export my data and Import a backup to
          keep a copy and to move your data to a new device.
        </p>

        <h2>Export my data</h2>
        <p>
          In <a routerLink="/settings">Settings</a>, simply tap Export my data. It bundles all your
          inputs, preferences, and even your cat into a single file named something like
          <strong>orbitr-backup-2026-12-01.json</strong>.
        </p>
        <ul>
          <li>If you are on a computer, the file is probably saved to your Downloads folder.</li>
          <li>
            If you are on an iPhone or iPad, it is probably in the Downloads folder of the Files
            app.
          </li>
          <li>On Android, it goes to Downloads.</li>
        </ul>
        <p>
          The file is neither encrypted nor password-protected. Anyone who gets this file can read
          your entries.
        </p>

        <h2>Import a backup</h2>
        <p>To import your data, go to Settings, tap Import a backup, and choose the file.</p>
        <ul>
          <li>Nothing on this device is erased.</li>
          <li>
            If the backup contains an entry already stored on your device, orbitr keeps the one that
            was edited most recently.
          </li>
          <li>Importing the same file more than once will not duplicate your entries.</li>
        </ul>

        <h2>Moving to a new device</h2>
        <ol>
          <li>On your old device, go to Settings and tap Export my data.</li>
          <li>
            Send the file to your new device by AirDrop, email, iCloud, Google Drive, or a USB
            drive.
          </li>
          <li>On your new device, open orbitr, go to Settings, and tap Import a backup.</li>
          <li>Select the file. Your entries, preferences, and cat will appear.</li>
          <li>Delete any copies of the file you don't need, such as the one in your email.</li>
        </ol>

        <h2>Make backups</h2>
        <ul>
          <li>
            We suggest exporting your data every two or three weeks. orbitr will remind you if you
            haven't done it in the last two weeks.
          </li>
          <li>
            If you don't open orbitr for at least a week on an iPhone or iPad, Safari may clear
            orbitr's website data.
          </li>
          <li>Clearing your browser's cache and site data also removes orbitr's data.</li>
          <li>
            Before doing either of those, or before resetting your device or switching browsers,
            make a fresh backup!
          </li>
        </ul>

        <h2>Keep your backup file private</h2>
        <ul>
          <li>
            A backup is not encrypted or protected. Treat it like an open journal and be careful
            with it.
          </li>
          <li>
            Store it somewhere only you can access, like a password-protected folder or a cloud
            service with two-step verification turned on.
          </li>
          <li>
            If you email it to yourself to move it between devices, delete the email and any other
            copies right after.
          </li>
          <li>Delete any backup you no longer need.</li>
        </ul>

        <h2>Lock your device</h2>
        <ul>
          <li>
            If you haven't already, protect your phone, tablet, or computer with a passcode,
            password, fingerprint, or face unlock, and set it to lock its screen automatically after
            a short time.
          </li>
          <li>
            You can also protect orbitr with a PIN in <a routerLink="/settings">Settings</a>. This
            keeps others out of the app but does not encrypt your data, so your device lock remains
            the most important protection. If you forget the PIN, the only way back in is to delete
            your orbitr data.
          </li>
          <li>
            Anyone who can use your browser can also open orbitr. Be careful with shared computers.
          </li>
        </ul>

        <h2>Use your own browser</h2>
        <ul>
          <li>
            Avoid using orbitr on public computers or in a private (incognito) window, since those
            clear data when you close them.
          </li>
          <li>
            Only install browser extensions you trust. Extensions can read information on the pages
            you visit.
          </li>
        </ul>

        <h2>Share PDFs carefully</h2>
        <p>
          A PDF summary contains the health information you choose to include. Only share it with
          people you trust, like your healthcare provider, and delete copies you don't need.
        </p>

        <h2>Before you give away or sell a device</h2>
        <p>
          To keep your entries, export a backup first. Then go to Settings and tap Delete all my
          data. A factory reset also deletes all of your data.
        </p>

        <h2>If you lose your device</h2>
        <p>
          We do not store or have access to your orbitr data. If your phone or computer is lost or
          stolen, use its built-in tools (like Find My iPhone or Find My Device) to lock or erase it
          remotely, then import your latest backup on your new device.
        </p>

        <h2>Deleting your data</h2>
        <p>
          Choosing Delete all my data in Settings removes all orbitr data saved on your device. You
          must type DELETE in capital letters to confirm, and it can't be undone. Export your data
          first if you think you may need it later.
        </p>
      </article>

      <p class="other">
        See also the <a routerLink="/privacy">Privacy Policy</a> and the
        <a routerLink="/privacy/health">Consumer Health Data Privacy Policy</a>.
      </p>
    </main>
  `,
  styleUrl: './legal.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class YourData {}
