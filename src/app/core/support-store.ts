import { Injectable } from '@angular/core';
import { Collection, Syncable } from './collection';

export const SUPPORT_SECTIONS = [
  { key: 'going', label: "What's going on" },
  { key: 'helps', label: 'What helps' },
  { key: 'need', label: 'What I need from you' },
  { key: 'checkin', label: 'How to check in with me' },
  { key: 'note', label: 'A note from me' },
] as const;

export type SupportKey = (typeof SUPPORT_SECTIONS)[number]['key'];

export interface SupportPage extends Syncable {
  name: string;
  sections: Partial<Record<SupportKey, string>>;
}

export type SupportContent = Pick<SupportPage, 'name' | 'sections'>;

@Injectable({ providedIn: 'root' })
export class SupportStore {
  readonly collection = new Collection<SupportPage>('rht.support.v1');

  readonly pages = this.collection.items;

  add(name: string): SupportPage {
    return this.collection.create({ name: name.trim(), sections: {} });
  }

  save(id: string, content: SupportContent): void {
    this.collection.update(id, { name: content.name.trim(), sections: content.sections });
  }

  remove(id: string): void {
    this.collection.remove(id);
  }

  toText(page: SupportContent): string {
    const blocks = SUPPORT_SECTIONS.map(({ key, label }) => {
      const text = (page.sections[key] ?? '').trim();
      return text ? `${label}:\n${text}` : '';
    }).filter(Boolean);
    return ['How to support me', ...blocks].join('\n\n');
  }

  clearLocal(): void {
    this.collection.clear();
  }
}
