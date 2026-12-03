import { ChangeDetectionStrategy, Component, computed, inject } from '@angular/core';
import { RouterLink } from '@angular/router';
import { AppLock } from '../../core/app-lock';
import { CatStore } from '../../core/cat-store';
import { Cat } from '../../shared/cat';
import { CatPose } from '../../shared/cat-sprite';
import { APP_NAME } from '../../core/app-config';
import { MoodStore, EMOTION_OPTIONS } from '../../core/mood-store';
import { TrackerStore } from '../../core/tracker-store';
import { DayCell, FEELING_OPTIONS, FeelingLevel } from '../../core/tracker.models';
import { longDate } from '../../core/date-keys';
import { Streaks } from '../../core/streaks';

interface QuickLink {
  path: string;
  label: string;
  detail: string;
}

@Component({
  selector: 'app-home',
  imports: [RouterLink, Cat],
  templateUrl: './home.html',
  styleUrl: './home.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class Home {
  private readonly store = inject(TrackerStore);
  private readonly mood = inject(MoodStore);
  protected readonly cat = inject(CatStore);
  protected readonly streaks = inject(Streaks);
  protected readonly lock = inject(AppLock);

  protected readonly appName = APP_NAME;

  protected readonly quickLinks: QuickLink[] = [
    {
      path: '/check-in',
      label: 'Physical wellbeing',
      detail: 'A place to check how your body is, your symptoms, and your overall physical health.',
    },
    { path: '/journal', label: 'Journal', detail: 'Write whatever is on your mind.' },
    {
      path: '/emotional',
      label: 'Emotional wellbeing',
      detail: 'A place to check how you are feeling emotionally and mentally.',
    },
    {
      path: '/cycles',
      label: 'Cycle tracker',
      detail: 'A place to log when your cycle starts and ends, with notes.',
    },
    {
      path: '/recovery',
      label: 'Recovery log',
      detail: 'A place to keep track of what you are recovering from and how you are doing.',
    },
    {
      path: '/medications',
      label: 'My medications',
      detail: 'A list of the medications you take, with doses and when you take them.',
    },
    { path: '/sleep', label: 'Sleep log', detail: 'A place to keep track of how you sleep.' },
    {
      path: '/plan',
      label: 'Rough day plan',
      detail: 'A plan to help you prepare through difficult days.',
    },
    {
      path: '/support',
      label: 'How to support me',
      detail: 'A page you can share with someone to help them understand how to support you.',
    },
    {
      path: '/notes',
      label: 'Notes for my doctor',
      detail: 'A place to prepare notes for your doctor.',
    },
    {
      path: '/visits',
      label: "Doctor's visit history",
      detail: 'A place to keep track of your doctor visits.',
    },
    {
      path: '/summary',
      label: 'Summary for my doctor',
      detail: 'A PDF you choose the contents of to share with your doctor.',
    },
    {
      path: '/custom',
      label: 'Write your own',
      detail:
        'Do not see a page you need? Create your own page with what you need to track and log.',
    },
  ];

  protected readonly greeting = computed(() => {
    const hour = new Date().getHours();
    if (hour >= 22 || hour < 5) return 'Hi, still up?';
    if (hour < 12) return 'Good morning!';
    if (hour < 18) return 'Good afternoon!';
    return 'Good evening!';
  });

  protected readonly greetingLead = computed(() =>
    this.greeting().split(' ').slice(0, -1).join(' '),
  );

  protected readonly greetingEnd = computed(() => this.greeting().split(' ').at(-1));

  protected readonly catPose = computed<CatPose>(() => {
    const hour = new Date().getHours();
    if (hour < 5 || hour >= 22) return 'sleep';
    if (hour >= 18) return 'lay';
    if (hour < 12) return 'idle';
    return 'sit';
  });

  protected readonly catSays = computed(() => {
    switch (this.catPose()) {
      case 'sleep':
        return 'is falling asleep next to you.';
      case 'lay':
        return 'is curled up for the evening.';
      case 'idle':
        return 'is stretching awake with you.';
      default:
        return 'is here with you.';
    }
  });

  protected readonly charts = computed(() => [
    { label: 'Physical wellbeing', days: this.store.recentDays(), options: FEELING_OPTIONS },
    { label: 'Emotional wellbeing', days: this.mood.recentDays(), options: EMOTION_OPTIONS },
  ]);

  protected summaryOf(days: DayCell[]): string {
    const logged = days.filter((day) => day.logged).length;
    if (logged === 0) return 'Nothing logged in the last two weeks.';
    if (logged === 1) return 'One day logged in the last two weeks.';
    return `${logged} of the last 14 days logged.`;
  }

  protected describeDay(
    cell: DayCell,
    options: readonly { level: FeelingLevel; label: string }[],
  ): string {
    const when = longDate(cell.date);
    const option = options.find((item) => item.level === cell.feeling);
    if (option) return `${when}: ${option.level} · ${option.label}`;
    if (cell.logged) return `${when}: logged, no number chosen`;
    return `${when}: nothing logged`;
  }
}
