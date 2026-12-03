import { ChangeDetectionStrategy, Component, inject } from '@angular/core';
import { RouterLink } from '@angular/router';
import { Cat } from '../../shared/cat';
import { CareStore } from '../../core/care-store';
import { NoteKind } from '../../core/tracker.models';

@Component({
  selector: 'app-notes',
  imports: [RouterLink, Cat],
  template: `
    <main class="ui-page">
      <a class="ui-back" routerLink="/dashboard">Back to your dashboard</a>

      <header>
        <app-cat pose="sit" says="is here with you as you write." />
        <h1 class="ui-title">Notes for my doctor</h1>
        <p class="ui-lede">
          Write down what you want to ask or bring up before a visit, so it is here when you are in
          the room.
        </p>
      </header>

      @for (block of blocks; track block.kind) {
        <section class="ui-card" [attr.aria-labelledby]="block.kind + '-heading'">
          <h2 class="ui-card__title" [id]="block.kind + '-heading'">{{ block.heading }}</h2>

          <div class="ui-field">
            <label [for]="block.kind + '-new'">{{ block.label }}</label>
            <textarea #field [id]="block.kind + '-new'" class="ui-textarea"></textarea>
          </div>
          <div class="ui-actions">
            <button type="button" class="ui-btn" (click)="add(field, block.kind)">Add</button>
          </div>

          @if (block.list().length) {
            <ul class="ui-list">
              @for (note of block.list(); track note.id) {
                <li class="ui-item">
                  <p class="ui-read">{{ note.text }}</p>
                  <label class="ui-check">
                    <input
                      type="checkbox"
                      [checked]="note.asked"
                      (change)="setDone(note.id, $any($event.target).checked)"
                    />
                    {{ block.doneLabel }}
                  </label>
                  <div class="ui-actions">
                    <button type="button" class="ui-btn ui-btn--plain" (click)="remove(note.id)">
                      Remove<span class="sr-only"> this note</span>
                    </button>
                  </div>
                </li>
              }
            </ul>
          }
        </section>
      }

      <section class="ui-card" aria-labelledby="more-heading">
        <h2 class="ui-card__title" id="more-heading">More for your visit</h2>
        <div class="ui-actions">
          <a class="ui-btn ui-btn--quiet" routerLink="/summary">Make a summary to share</a>
          <a class="ui-btn ui-btn--plain" routerLink="/visits">Visit history</a>
        </div>
      </section>
    </main>
  `,
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class Notes {
  private readonly care = inject(CareStore);

  protected readonly blocks = [
    {
      kind: 'question' as NoteKind,
      heading: 'Questions to ask',
      label: 'A question',
      doneLabel: 'Asked',
      list: this.care.questions,
    },
    {
      kind: 'topic' as NoteKind,
      heading: 'Other things to bring up',
      label: 'Something to mention',
      doneLabel: 'Brought up',
      list: this.care.topics,
    },
  ];

  protected add(field: HTMLTextAreaElement, kind: NoteKind): void {
    this.care.addNote(field.value, kind);
    field.value = '';
  }

  protected setDone(id: string, done: boolean): void {
    this.care.setQuestionAsked(id, done);
  }

  protected remove(id: string): void {
    this.care.removeQuestion(id);
  }
}
