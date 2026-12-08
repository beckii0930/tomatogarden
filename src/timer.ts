export type Settings = { workType: string; focus: number; break: number; longBreak: number; cycle: number; sound: boolean; auto: boolean; dark: boolean };
export type Session = { id: string; kind: 'focus' | 'break'; duration: number; endAt: number | null; remaining: number; longBreak?: boolean };
export type Entry = { id: string; completedAt: number; minutes: number };
export type State = { settings: Settings; session: Session | null; cycleCount: number; entries: Entry[]; message: string; breakDue: boolean };
export const defaults: Settings = { workType: 'Everyday productivity', focus: 25, break: 5, longBreak: 20, cycle: 4, sound: true, auto: false, dark: false };
export const initial = (): State => ({ settings: defaults, session: null, cycleCount: 0, entries: [], message: '', breakDue: false });
export const remaining = (session: Session, now: number) => session.endAt === null ? session.remaining : Math.max(0, session.endAt - now);
export const start = (state: State, kind: Session['kind'], now: number, id: string): State => {
  const longBreak = kind === 'break' && state.cycleCount >= state.settings.cycle;
  const duration = (kind === 'focus' ? state.settings.focus : longBreak ? state.settings.longBreak : state.settings.break) * 60000;
  return { ...state, message: '', session: { id, kind, duration, remaining: duration, endAt: now + duration, longBreak } };
};
export const pause = (state: State, now: number): State => state.session && state.session.endAt !== null ? { ...state, session: { ...state.session, remaining: remaining(state.session, now), endAt: null } } : state;
export const resume = (state: State, now: number): State => state.session && state.session.endAt === null ? { ...state, session: { ...state.session, endAt: now + state.session.remaining } } : state;
export const complete = (state: State, now: number): State => {
  const s = state.session;
  if (!s || s.endAt === null || remaining(s, now) > 0) return state;
  if (s.kind === 'break') return { ...state, session: null, cycleCount: s.longBreak || state.cycleCount >= state.settings.cycle ? 0 : state.cycleCount, breakDue: false, message: 'Break complete. Ready to grow again?' };
  if (state.entries.some(e => e.id === s.id)) return { ...state, session: null };
  return { ...state, session: null, cycleCount: state.cycleCount + 1, breakDue: true, entries: [...state.entries, { id: s.id, completedAt: s.endAt, minutes: s.duration / 60000 }], message: 'Lovely work! Your tomato is ripe.' };
};
export const dayKey = (time: number) => { const d = new Date(time); return `${d.getFullYear()}-${d.getMonth()+1}-${d.getDate()}`; };
