const DAY = 24 * 60 * 60 * 1000;

// "3 days late", "today", "in 2 days". Both dates at midnight UTC: a day always has 24 hours there,
// even when the clock changes
export function dueText(date: string, now = new Date()): string {
  const today = Date.UTC(now.getFullYear(), now.getMonth(), now.getDate());
  const days = Math.round((Date.parse(date) - today) / DAY);
  if (days === 0) {
    return 'today';
  }
  const count = Math.abs(days) === 1 ? '1 day' : `${Math.abs(days)} days`;
  return days < 0 ? `${count} late` : `in ${count}`;
}
