import { demoRevenue, revenueByMonth, subscriptions } from '@/domain/revenue';
import type { Purchase } from '@/domain/types';

const now = new Date(2026, 11, 26, 12).getTime();
const buy = (at: number): Purchase => ({ id: String(at), packageId: 'math', plan: 'monthly', price: 149, at, buyerId: 'p', studentId: 's' });

describe('revenue report', () => {
  it('adds demo purchases of the current month only', () => {
    const base = revenueByMonth([], now);
    const next = revenueByMonth([buy(now), buy(new Date(2026, 10, 3).getTime())], now);
    expect(next[5].value - base[5].value).toBe(149);
    expect(next.slice(0, 5)).toEqual(base.slice(0, 5));
    expect(new Date(base[0].at).getMonth()).toBe(6);
  });
  it('counts purchases as subscriptions', () => {
    const get = (p: Purchase[]) => subscriptions(p).find((x) => x.p.id === 'math')!.count;
    expect(get([buy(now)])).toBe(get([]) + 1);
    expect(demoRevenue([buy(now), buy(now + 1)])).toBe(298);
  });
});
