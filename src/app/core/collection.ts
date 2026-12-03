import { computed, effect, signal } from '@angular/core';
import { createId, readList, writeList } from './local-store';

export interface Syncable {
  id: string;
  updatedAt: string;
  deleted?: boolean;
}

type Content<T extends Syncable> = Omit<T, keyof Syncable>;

const pulse = signal(0);
export const savePulse = pulse.asReadonly();

export class Collection<T extends Syncable> {
  private readonly list = signal<T[]>([]);

  readonly all = this.list.asReadonly();
  readonly items = computed(() => this.list().filter((item) => !item.deleted));

  constructor(
    private readonly storageKey: string,
    private readonly quiet = false,
  ) {
    this.list.set(readList<T>(storageKey));
    effect(() => writeList(this.storageKey, this.list()));
  }

  create(content: Content<T>, id: string = createId()): T {
    const item = { ...content, id, updatedAt: new Date().toISOString() } as unknown as T;
    this.list.update((items) => [...items, item]);
    if (!this.quiet) pulse.update((count) => count + 1);
    return item;
  }

  update(id: string, patch: Partial<Content<T>>): void {
    const updatedAt = new Date().toISOString();
    this.list.update((items) =>
      items.map((item) =>
        item.id === id && !item.deleted ? { ...item, ...patch, updatedAt } : item,
      ),
    );
    if (!this.quiet) pulse.update((count) => count + 1);
  }

  remove(id: string): void {
    const updatedAt = new Date().toISOString();
    this.list.update((items) =>
      items.map((item) => (item.id === id ? ({ id, updatedAt, deleted: true } as T) : item)),
    );
  }

  merge(remote: T[]): void {
    this.list.update((local) => {
      const byId = new Map(local.map((item) => [item.id, item]));
      for (const incoming of remote) {
        const mine = byId.get(incoming.id);
        if (!mine || incoming.updatedAt > mine.updatedAt) byId.set(incoming.id, incoming);
      }
      return [...byId.values()];
    });
  }

  clear(): void {
    this.list.set([]);
  }
}
