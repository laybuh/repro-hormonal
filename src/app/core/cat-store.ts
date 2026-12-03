import { Injectable, computed } from '@angular/core';
import { Collection, Syncable } from './collection';

export type CatColor = 'black' | 'grey' | 'white' | 'orange' | 'brown';

export const CAT_COLORS: readonly { color: CatColor; label: string }[] = [
  { color: 'black', label: 'Black' },
  { color: 'grey', label: 'Grey' },
  { color: 'white', label: 'White' },
  { color: 'orange', label: 'Orange' },
  { color: 'brown', label: 'Brown' },
];

export interface CatSettings extends Syncable {
  color: CatColor;
  name: string;
  hidden: boolean;
}

export type CatInput = Pick<CatSettings, 'color' | 'name' | 'hidden'>;

const CAT_ID = 'cat';

@Injectable({ providedIn: 'root' })
export class CatStore {
  readonly collection = new Collection<CatSettings>('rht.cat.v1', true);

  readonly settings = computed(
    () => this.collection.items().find((item) => item.id === CAT_ID) ?? null,
  );
  readonly chosen = computed(() => this.settings() !== null);
  readonly visible = computed(() => {
    const settings = this.settings();
    return settings !== null && !settings.hidden;
  });
  readonly color = computed<CatColor>(() => {
    const color = this.settings()?.color;
    return CAT_COLORS.some((option) => option.color === color) ? color! : 'grey';
  });
  readonly name = computed(() => this.settings()?.name ?? '');

  save(input: CatInput): void {
    const clean = { ...input, name: input.name.trim() };
    if (this.settings()) this.collection.update(CAT_ID, clean);
    else this.collection.create(clean, CAT_ID);
  }

  clearLocal(): void {
    this.collection.clear();
  }
}
