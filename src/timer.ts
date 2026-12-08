import { sampleHarvest, type HarvestVariant } from './harvest';
export type Settings = { workType: string; focus: number; break: number; longBreak: number; cycle: number; sound: boolean; auto: boolean; dark: boolean };
export type Session = { id: string; kind: 'focus' | 'break'; duration: number; endAt: number | null; remaining: number; longBreak?: boolean };
export type Entry = { id: string; completedAt: number; minutes: number; variant?: HarvestVariant };
export type Attempt = { id: string; at: number; minutes: number; completed: boolean };
export type State = { settings: Settings; session: Session | null; cycleCount: number; entries: Entry[]; message: string; breakDue: boolean; attempts: Attempt[]; lastLongBreakAt: number };
export const defaults: Settings = { workType: '🍅 Classic Focus', focus: 25, break: 5, longBreak: 20, cycle: 4, sound: true, auto: false, dark: false };
export const initial = (): State => ({ settings: defaults, session: null, cycleCount: 0, entries: [], message: '', breakDue: false, attempts: [], lastLongBreakAt: 0 });
export const remaining = (session: Session, now: number) => session.endAt === null ? session.remaining : Math.max(0, session.endAt - now);
export const start = (state: State, kind: Session['kind'], now: number, id: string, forceLongBreak = false): State => {
  const longBreak = kind === 'break' && (forceLongBreak || state.cycleCount >= state.settings.cycle);
  const duration = (kind === 'focus' ? state.settings.focus : longBreak ? state.settings.longBreak : state.settings.break) * 60000;
  return { ...state, message: '', session: { id, kind, duration, remaining: duration, endAt: now + duration, longBreak } };
};
export const pause = (state: State, now: number): State => state.session && state.session.endAt !== null ? { ...state, session: { ...state.session, remaining: remaining(state.session, now), endAt: null } } : state;
export const resume = (state: State, now: number): State => state.session && state.session.endAt === null ? { ...state, session: { ...state.session, endAt: now + state.session.remaining } } : state;
export const complete = (state: State, now: number): State => {
  const s = state.session;
  if (!s || s.endAt === null || remaining(s, now) > 0) return state;
  if (s.kind === 'break') return { ...state, session: null, cycleCount: s.longBreak || state.cycleCount >= state.settings.cycle ? 0 : state.cycleCount, breakDue: false, lastLongBreakAt: s.longBreak ? s.endAt : state.lastLongBreakAt, message: 'Break complete. Ready to grow again?' };
  if (state.entries.some(e => e.id === s.id)) return { ...state, session: null };
  const todayCount=state.entries.filter(entry=>dayKey(entry.completedAt)===dayKey(s.endAt!)).length+1;
  const variant=sampleHarvest(todayCount,s.id);
  return { ...state, session: null, cycleCount: state.cycleCount + 1, breakDue: true, attempts: [...(state.attempts || []), {id:s.id, at:s.endAt, minutes:s.duration / 60000, completed:true}], entries: [...state.entries, { id: s.id, completedAt: s.endAt, minutes: s.duration / 60000, variant }], message: variant==='tomato' ? 'Lovely work! Your tomato is ripe.' : `You grew a special ${variant} tomato!` };
};
export const dayKey = (time: number) => { const d = new Date(time); return `${d.getFullYear()}-${d.getMonth()+1}-${d.getDate()}`; };

export const harvestedOn = (entries:Entry[], timestamp:number) => entries.filter(entry=>dayKey(entry.completedAt)===dayKey(timestamp));

export const cancel = (state: State, now: number): State => { const s = state.session; if (!s) return state; return { ...state, session:null, attempts: s.kind === 'focus' ? [...(state.attempts || []), {id:s.id, at:now, minutes:s.duration / 60000, completed:false}] : (state.attempts || []), message:'Session cancelled. Take your time.' }; };

export const formatDuration = (minutes:number) => { const seconds=Math.round(minutes*60); if (seconds===0) return '0 min'; const m=Math.floor(seconds/60), s=seconds%60; return m ? `${m} min${s ? ` ${s} sec` : ''}` : `${s} sec`; };
