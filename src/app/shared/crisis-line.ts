import { ChangeDetectionStrategy, Component, input } from '@angular/core';
import { CRISIS_URL } from '../core/app-config';

@Component({
  selector: 'app-crisis-line',
  template: `
    <p class="ui-quiet">
      @if (variant() === 'journal') {
        If writing brings up thoughts of hurting yourself, please reach out to your local crisis
        line or emergency services. You can find one at
      } @else {
        If you are in crisis or thinking about hurting yourself, please contact your local crisis
        line or emergency services. You can find a line for your country at
      }
      <a [href]="url" target="_blank" rel="noopener noreferrer"
        >findahelpline.com<span class="sr-only"> (opens in a new tab)</span></a
      >.
    </p>
  `,
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class CrisisLine {
  readonly variant = input<'standard' | 'journal'>('standard');
  protected readonly url = CRISIS_URL;
}
