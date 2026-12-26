import type { Role, User } from '@/domain/types';

/** Simulated network. Swap these functions for real endpoints later; screens only see promises. */
export const wait = (ms: number) => new Promise<void>((r) => setTimeout(r, ms));

export class ApiError extends Error {
  constructor(
    public code: 'empty' | 'credentials' | 'role' | 'inactive' | 'phone' | 'otp' | 'declined' | 'email',
    /** For `role`: whose account it really is. */
    public owner?: Role,
  ) {
    super(code);
  }
}

export const DEMO_OTP = '246810';
const digits = (x: string) => x.replace(/\D/g, '').replace(/^90(?=5)/, '').replace(/^0/, '');

/** An account opens only through the sign-in of its own role. */
async function checked(u: User | undefined, role: Role, code: 'credentials' | 'phone'): Promise<User> {
  await wait(700);
  if (!u) throw new ApiError(code);
  if (u.role !== role) throw new ApiError('role', u.role);
  if (!u.active) throw new ApiError('inactive');
  return u;
}

export const api = {
  /** Student number or e-mail, with the password. */
  async login(users: User[], role: Role, name: string, password: string) {
    const id = name.trim().toLowerCase();
    if (!id || !password) throw new ApiError('empty');
    return checked(users.find((u) => (u.email === id || u.number === id) && u.password === password), role, 'credentials');
  },
  async requestOtp(users: User[], role: Role, phone: string) {
    if (!digits(phone)) throw new ApiError('empty');
    return checked(users.find((u) => !!u.phone && u.phone === digits(phone)), role, 'phone');
  },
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
