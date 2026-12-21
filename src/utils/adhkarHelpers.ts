import type { DhikrCategoryId, DhikrItem } from '../data/adhkarData';

export function getAdhkarByCategory(
  items: DhikrItem[],
  category: DhikrCategoryId
): DhikrItem[] {
  return items.filter((item) => item.category === category);
}

export function incrementDhikrCount(current: number, target: number): number {
  const safeCurrent = Math.max(0, Math.floor(current));
  const safeTarget = Math.max(1, Math.floor(target));
  return Math.min(safeTarget, safeCurrent + 1);
}

export function getCategoryProgress(
  items: DhikrItem[],
  counts: Record<string, number>
): { completed: number; total: number; percent: number } {
  const total = items.length;
  if (total === 0) return { completed: 0, total: 0, percent: 0 };
  let completed = 0;
  for (const item of items) {
    if ((counts[item.id] ?? 0) >= item.targetCount) {
      completed += 1;
    }
  }
  return {
    completed,
    total,
    percent: Math.round((completed / total) * 100),
  };
}
