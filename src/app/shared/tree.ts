// Removes one item and everything under it (its children, their children…).
// Used to choose a parent: something can't go inside itself or its own branch.
export function withoutBranch<T extends { id: number }>(
  all: T[],
  id: number,
  parentOf: (item: T) => number | null,
): T[] {
  const removed = new Set([id]);
  let before = 0;
  while (removed.size > before) {
    before = removed.size;
    for (const item of all) {
      const parent = parentOf(item);
      if (parent !== null && removed.has(parent)) {
        removed.add(item.id);
      }
    }
  }
  return all.filter((item) => !removed.has(item.id));
}
