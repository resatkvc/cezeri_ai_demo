import { useMe, useStore } from '@/store';

/** The student a parent follows, or the student who is signed in. */
export function useChild() {
  const me = useMe()!;
  const users = useStore((s) => s.users);
  const child = me.role === 'student' ? me : users.find((u) => u.id === me.childId);
  return { me, child, first: child?.name.split(' ')[0] ?? '' };
}
