import { dueText } from './due-text';

describe('dueText', () => {
  const now = new Date(2026, 2, 10, 23, 30); // late in the evening: still March 10

  it('says how late or how soon', () => {
    expect(dueText('2026-03-10', now)).toBe('today');
    expect(dueText('2026-03-11', now)).toBe('in 1 day');
    expect(dueText('2026-03-15', now)).toBe('in 5 days');
    expect(dueText('2026-03-09', now)).toBe('1 day late');
    expect(dueText('2026-02-28', now)).toBe('10 days late');
  });
});
