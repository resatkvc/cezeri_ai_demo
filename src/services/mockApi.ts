import type { User } from '@/domain/types';

/** Simulated network. Swap these functions for real endpoints later; screens only see promises. */
export const wait = (ms: number) => new Promise<void>((r) => setTimeout(r, ms));

export class ApiError extends Error {
  constructor(public code: 'credentials' | 'inactive' | 'phone' | 'otp' | 'declined' | 'email') {
    super(code);
  }
}

export const DEMO_OTP = '246810';
const digits = (x: string) => x.replace(/\D/g, '').replace(/^90(?=5)/, '').replace(/^0/, '');

async function checked(u: User | undefined, code: 'credentials' | 'phone'): Promise<User> {
  await wait(700);
  if (!u) throw new ApiError(code);
  if (!u.active) throw new ApiError('inactive');
  return u;
}

export const api = {
  loginNumber: (users: User[], number: string, password: string) => checked(users.find((u) => u.role === 'student' && u.number === number.trim() && u.password === password), 'credentials'),
  loginEmail: (users: User[], email: string, password: string) => checked(users.find((u) => u.email === email.trim().toLowerCase() && u.password === password), 'credentials'),
  requestOtp: (users: User[], phone: string) => checked(users.find((u) => !!u.phone && u.phone === digits(phone)), 'phone'),
  async verifyOtp(code: string) {
    await wait(600);
    if (code.trim() !== DEMO_OTP) throw new ApiError('otp');
  },
  async resetPassword(email: string) {
    await wait(800);
    if (!/^\S+@\S+\.\S+$/.test(email.trim())) throw new ApiError('email');
  },
  async pay(card: 'approved' | 'declined') {
    await wait(1600);
    if (card === 'declined') throw new ApiError('declined');
  },
};
