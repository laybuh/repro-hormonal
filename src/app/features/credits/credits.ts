import { ChangeDetectionStrategy, Component } from '@angular/core';
import { RouterLink } from '@angular/router';

interface Credit {
  what: string;
  by: string;
  href: string;
  note?: string;
}

@Component({
  selector: 'app-credits',
  imports: [RouterLink],
  template: `
    <main class="ui-page">
      <a routerLink="/"
        ><img class="logo" src="orbitr-logo.png" alt="orbitr" width="78" height="32"
      /></a>

      <header>
        <h1 class="ui-title"><em class="accent">Credits</em></h1>
      </header>

      <article class="ui-card legal">
        <p>orbitr is made by layba.dev, with help from these wonderful people.</p>

        <h2>Inspiration</h2>
        <p>
          orbitr began as an idea by layba.dev, further inspired by the advocacy work of
          <a href="https://www.instagram.com/inkk.advocates/" target="_blank" rel="noopener noreferrer"
            >&#64;inkk.advocates<span class="sr-only"> (opens in a new tab)</span></a
          >.
        </p>

        <h2>Art and photos</h2>
        <ul>
          @for (credit of art; track credit.what) {
            <li>
              {{ credit.what }} by
              <a [href]="credit.href" target="_blank" rel="noopener noreferrer"
                >{{ credit.by }}<span class="sr-only"> (opens in a new tab)</span></a
              >{{ credit.note ? '. ' + credit.note : '' }}.
            </li>
          }
        </ul>

        <h2>Fonts</h2>
        <ul>
          @for (credit of fonts; track credit.what) {
            <li>
              <a [href]="credit.href" target="_blank" rel="noopener noreferrer"
                >{{ credit.what }}<span class="sr-only"> (opens in a new tab)</span></a
              >
              by {{ credit.by }}
            </li>
          }
        </ul>
        <p>All fonts are used under the SIL Open Font License.</p>
      </article>
    </main>
  `,
  styleUrl: '../privacy/legal.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class Credits {
  protected readonly art: Credit[] = [
    { what: 'Pixel cat art', by: 'delinear-te', href: 'https://delinear-te.itch.io/' },
    {
      what: 'Original photo',
      by: 'Vlada Karpovich',
      href: 'https://www.pexels.com/@vlada-karpovich/',
      note: 'Edited by layba.dev',
    },
  ];

  protected readonly fonts: Credit[] = [
    {
      what: 'Instrument Serif',
      by: 'Instrument',
      href: 'https://fonts.google.com/specimen/Instrument+Serif',
    },
    {
      what: 'Pixelify Sans',
      by: 'Stefie Justprince',
      href: 'https://fonts.google.com/specimen/Pixelify+Sans',
    },
    {
      what: 'Inter Tight',
      by: 'Rasmus Andersson',
      href: 'https://fonts.google.com/specimen/Inter+Tight',
    },
    { what: 'Outfit', by: 'Rodrigo Fuenzalida', href: 'https://fonts.google.com/specimen/Outfit' },
  ];
}
