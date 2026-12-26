import { withoutBranch } from './tree';

describe('withoutBranch', () => {
  // 1 > 2 > 3, and 4 alone. The child comes before its parent in the list on purpose
  const all = [
    { id: 3, parent: 2 },
    { id: 2, parent: 1 },
    { id: 1, parent: null },
    { id: 4, parent: null },
  ];
  const left = (id: number) => withoutBranch(all, id, (item) => item.parent).map((i) => i.id);

  it('removes the item and everything under it', () => {
    expect(left(1)).toEqual([4]);
    expect(left(2)).toEqual([1, 4]);
    expect(left(3)).toEqual([2, 1, 4]);
  });
});
