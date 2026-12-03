import { ChangeDetectionStrategy, Component, inject } from '@angular/core';
import { RouterLink } from '@angular/router';
import { CatSprite } from '../../shared/cat-sprite';
import { GetApp } from '../../shared/get-app';
import { APP_NAME, APP_TAGLINE } from '../../core/app-config';
import { RESOURCES } from '../../core/resources';
import { CatStore } from '../../core/cat-store';

@Component({
  selector: 'app-landing',
  imports: [RouterLink, CatSprite, GetApp],
  templateUrl: './landing.html',
  styleUrl: './landing.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class Landing {
  protected readonly appName = APP_NAME;
  protected readonly tagline = APP_TAGLINE;
  protected readonly resources = RESOURCES;
  protected readonly started = inject(CatStore).chosen;
  protected readonly numerals = ['I', 'II', 'III', 'IV', 'V', 'VI', 'VII', 'VIII'];

  protected readonly features = [
    {
      title: 'Track how you’re doing',
      text: 'A place to check how your body is, how you are feeling, and your overall health.',
    },
    {
      title: 'A cycle tracker for anything you need',
      text: 'A place to log when your cycle starts and ends, with notes.',
    },
    {
      title: 'Get ready for the doctor',
      text: 'A place to prepare notes for your doctor and keep track of your visits.',
    },
    {
      title: 'Share how to support you',
      text: 'A page you can share with someone to help them understand how to support you.',
    },
    {
      title: 'Download a PDF of all your content',
      text: 'A PDF you choose the contents of to share with your doctor.',
    },
    {
      title: 'Other',
      text: 'A journal, sleep log, medication list, recovery log, a plan for rough days, and your own trackers for anything else.',
    },
  ];
}
