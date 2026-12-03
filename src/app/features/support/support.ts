import {
  ChangeDetectionStrategy,
  Component,
  computed,
  effect,
  inject,
  signal,
  untracked,
} from '@angular/core';
import { RouterLink } from '@angular/router';
import { Cat } from '../../shared/cat';
import { copyToClipboard } from '../../core/clipboard';
import { downloadPdf, textDoc } from '../../core/summary-pdf';
import {
  SUPPORT_SECTIONS,
  SupportContent,
  SupportKey,
  SupportPage,
  SupportStore,
} from '../../core/support-store';

function contentOf(page: SupportPage | null): SupportContent {
  return page ? { name: page.name, sections: { ...page.sections } } : { name: '', sections: {} };
}

@Component({
  selector: 'app-support',
  imports: [RouterLink, Cat],
  templateUrl: './support.html',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class Support {
  private readonly store = inject(SupportStore);

  protected readonly sections = SUPPORT_SECTIONS;
  protected readonly pages = this.store.pages;

  private readonly selectedId = signal<string | null>(null);

  protected readonly page = computed<SupportPage | null>(() => {
    const all = this.pages();
    return all.find((item) => item.id === this.selectedId()) ?? all[0] ?? null;
  });

  protected readonly draft = signal<SupportContent>(contentOf(null));
  protected readonly dirty = signal(false);
  protected readonly status = signal('');
  protected readonly confirmingId = signal<string | null>(null);
  protected readonly pendingId = signal<string | null>(null);

  constructor() {
    effect(() => {
      const current = this.page();
      if (!untracked(this.dirty)) this.draft.set(contentOf(current));
    });
  }

  private change(content: SupportContent): void {
    this.draft.set(content);
    this.dirty.set(true);
    this.status.set('Not saved yet.');
  }

  protected setName(name: string): void {
    this.change({ ...this.draft(), name });
  }

  protected setSection(key: SupportKey, text: string): void {
    const current = this.draft();
    this.change({ ...current, sections: { ...current.sections, [key]: text } });
  }

  protected save(): void {
    const current = this.page();
    if (!current) return;
    this.store.save(current.id, this.draft());
    this.dirty.set(false);
    this.status.set('Saved.');
  }

  protected select(id: string): void {
    if (id === this.page()?.id) return;
    if (this.dirty()) {
      this.pendingId.set(id);
      return;
    }
    this.switchTo(id);
  }

  protected saveAndContinue(): void {
    this.save();
    this.continueToPending();
  }

  protected discardAndContinue(): void {
    this.dirty.set(false);
    this.continueToPending();
  }

  private continueToPending(): void {
    const id = this.pendingId();
    this.pendingId.set(null);
    if (id) this.switchTo(id);
  }

  private switchTo(id: string): void {
    this.dirty.set(false);
    this.status.set('');
    this.confirmingId.set(null);
    this.selectedId.set(id);
    this.draft.set(contentOf(this.page()));
  }

  protected addPage(event: Event, field: HTMLInputElement): void {
    event.preventDefault();
    if (this.dirty()) this.save();
    const created = this.store.add(field.value);
    field.value = '';
    this.switchTo(created.id);
  }

  protected remove(id: string): void {
    this.store.remove(id);
    this.dirty.set(false);
    this.status.set('');
    this.confirmingId.set(null);
  }

  protected async copy(): Promise<void> {
    const copied = await copyToClipboard(this.store.toText(this.draft()));
    this.status.set(copied ? 'Copied.' : 'Could not copy. You can select the text instead.');
  }

  protected async savePdf(): Promise<void> {
    const content = this.draft();
    const doc = textDoc(
      'How to support me',
      '',
      SUPPORT_SECTIONS.map(({ key, label }) => ({
        heading: `${label}:`,
        text: content.sections[key] ?? '',
      })),
    );
    const name = content.name
      .trim()
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, '-')
      .replace(/^-|-$/g, '');
    try {
      await downloadPdf(doc, name ? `how-to-support-me-${name}.pdf` : 'how-to-support-me.pdf');
      this.status.set('Saved to your device.');
    } catch {
      this.status.set('The PDF could not be made. Nothing was lost.');
    }
  }
}
