import { packages, priceOf } from './packages';
import type { Purchase } from './types';

/** Fictional figures for the presentation. Everything built on them is labelled as sample data. */
const PAST = [136_900, 160_800, 184_900, 207_700, 237_800, 253_758];
const SUBSCRIBERS: Record<string, number> = { math: 96, science: 71, english: 64, turkish: 58, premium: 83 };

const monthStart = (now: number, back: number) => {
  const d = new Date(now);
  return new Date(d.getFullYear(), d.getMonth() - back, 1).getTime();
};

/** Six months, oldest first; demo purchases of the current month sit on top of the sample figure. */
export function revenueByMonth(purchases: Purchase[], now: number): { at: number; value: number }[] {
  const start = monthStart(now, 0);
  const extra = purchases.filter((p) => p.at >= start).reduce((n, p) => n + p.price, 0);
  return PAST.map((v, i) => ({ at: monthStart(now, PAST.length - 1 - i), value: v + (i === PAST.length - 1 ? extra : 0) }));
}

export const subscriptions = (purchases: Purchase[]) => packages.map((p) => ({ p, count: SUBSCRIBERS[p.id] + purchases.filter((x) => x.packageId === p.id).length }));
export const demoRevenue = (purchases: Purchase[]) => purchases.reduce((n, x) => n + priceOf(packages.find((p) => p.id === x.packageId)!, x.plan), 0);
