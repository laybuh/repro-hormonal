import { Injectable, computed } from '@angular/core';
import { Collection, Syncable } from './collection';

export const PLAN_SECTIONS = [
  { key: 'body', label: 'What helps my body' },
  { key: 'mind', label: 'What helps my mind' },
  { key: 'letGo', label: 'What I can let go of today' },
  { key: 'notHelp', label: "What doesn't help" },
  { key: 'reach', label: 'Who I can reach out to' },
  { key: 'work', label: 'What to tell work or school' },
  { key: 'note', label: 'A note to myself' },
] as const;

export type PlanKey = (typeof PLAN_SECTIONS)[number]['key'];

export interface Plan extends Syncable {
  sections: Partial<Record<PlanKey, string>>;
}

const PLAN_ID = 'plan';

@Injectable({ providedIn: 'root' })
export class PlanStore {
  readonly collection = new Collection<Plan>('rht.plan.v1');

  readonly plan = computed(
    () => this.collection.items().find((item) => item.id === PLAN_ID) ?? null,
  );

  readonly hasContent = computed(() => {
    const sections = this.plan()?.sections ?? {};
    return PLAN_SECTIONS.some((section) => (sections[section.key] ?? '').trim() !== '');
  });

  text(key: PlanKey): string {
    return this.plan()?.sections[key] ?? '';
  }

  save(sections: Plan['sections']): void {
    if (this.plan()) this.collection.update(PLAN_ID, { sections });
    else this.collection.create({ sections }, PLAN_ID);
  }

  clearLocal(): void {
    this.collection.clear();
  }
}
