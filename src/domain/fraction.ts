export const gcd = (a: number, b: number): number => (b === 0 ? Math.abs(a) || 1 : gcd(b, a % b));
export const lcm = (a: number, b: number): number => Math.abs(a * b) / gcd(a, b);
export const simplify = (n: number, d: number) => {
  const g = gcd(n, d);
  return { n: n / g, d: d / g };
};
