import { BREAK_MODE, recommendationAt, type Recommendation } from './schedule';
import type { Entry, Attempt } from './timer';
export type Energy = 'unset' | 'low' | 'medium' | 'high';
export type SmartPreferences = { enabled:boolean; workStart:string; workEnd:string; lunchStart:string; lunchEnd:string; peakStart:string; peakEnd:string; energy:Energy };
export const defaultSmart: SmartPreferences = { enabled:true, workStart:'08:00', workEnd:'17:00', lunchStart:'12:00', lunchEnd:'13:00', peakStart:'09:00', peakEnd:'11:30', energy:'unset' };
export type SmartResult = { kind:'mode'|'long-break'; mode?:string; explanation:string; key:string };
const modes = { quick:'🌱 Quick Start', classic:'🍅 Classic Focus', deep:'🌿 Deep Work' };
const mins = (value:string) => { if(!/^([01]\d|2[0-3]):[0-5]\d$/.test(value)) return NaN; const [h,m]=value.split(':').map(Number); return h*60+m; };
export function recommend(input:{now:Date; preferences:SmartPreferences; entries:Entry[]; attempts:Attempt[]; lastLongBreakAt:number; schedule:Recommendation[]}): SmartResult | null {
 const {now,preferences:p,entries,attempts,lastLongBreakAt,schedule}=input;
 if(!p.enabled) return null;
 const since = entries.filter(e=>e.completedAt>lastLongBreakAt && e.completedAt<=now.getTime()).reduce((sum,e)=>sum+e.minutes,0);
 if(since>=100) return {kind:'long-break',explanation:`You’ve focused for ${Math.round(since)} minutes since your last long break. Take a longer rest when you’re ready.`,key:'long-break'};
 const time=now.getHours()*60+now.getMinutes(), start=mins(p.workStart), end=mins(p.workEnd), lunchStart=mins(p.lunchStart), lunchEnd=mins(p.lunchEnd), peakStart=mins(p.peakStart), peakEnd=mins(p.peakEnd);
 if(!Number.isFinite(start)||!Number.isFinite(end)||start>=end||time<start||time>=end) return null;
 if(lunchStart<lunchEnd && time>=lunchStart && time<lunchEnd) return null;
 if(recommendationAt(schedule,now)?.mode===BREAK_MODE) return {kind:'long-break',explanation:'Your schedule has a break now. Take a moment to recharge.',key:'scheduled-break'};
 let mode:string, reason:string;
 if(p.energy==='low'){mode=modes.quick;reason='A short session can help when your energy is low.';}
 else if(p.energy==='high'){mode=modes.deep;reason='Your energy is high, so this could be a good time for deeper work.';}
 else if(p.energy==='medium'){mode=modes.classic;reason='A steady session fits your current energy.';}
 else if(time<start+60 || (Number.isFinite(lunchEnd) && time>=lunchEnd && time<lunchEnd+60) || time>=end-60){mode=modes.quick;reason=time>=end-60?'A short session can help you wrap up your day.':'A short session can help you build momentum.';}
 else if(time>=peakStart && time<peakEnd){mode=modes.deep;reason='This is within your preferred deep work hours.';}
 else {const scheduled=recommendationAt(schedule,now);if(scheduled?.mode===BREAK_MODE) return {kind:'long-break',explanation:'Your schedule has a break now. Take a moment to recharge.',key:'scheduled-break'};mode=scheduled?.mode || modes.classic;reason=scheduled?.description || 'A steady session fits your working hours.';}
 const recent=attempts.filter(a=>a.at<=now.getTime() && a.at>=now.getTime()-14*86400000).slice(-12);
 if(p.energy==='unset' && recent.length>=4 && recent.filter(a=>!a.completed).length/recent.length>=0.5){mode=modes.quick;reason='Recent sessions have been hard to finish, so a smaller start may help.';}
 else if(p.energy==='unset') {
  const sameHour=recent.filter(a=>new Date(a.at).getHours()===now.getHours()); const candidates = sameHour.length>=5?sameHour:recent;
  const groups=[{mode:modes.quick,min:1,max:14},{mode:modes.classic,min:15,max:44},{mode:modes.deep,min:45,max:180}].map(g=>{const group=candidates.filter(a=>a.minutes>=g.min&&a.minutes<=g.max);return {...g,n:group.length,rate:group.filter(a=>a.completed).length/group.length};}).filter(g=>g.n>=3 && g.rate>=0.75).sort((a,b)=>b.rate-a.rate || b.n-a.n);
  if(groups.length && groups[0].mode!==mode){mode=groups[0].mode;reason=sameHour.length>=5?'Sessions of this length have worked well around this time for you.':'You’ve recently completed sessions of this length more often.';}
 }
 return {kind:'mode',mode,explanation:reason,key:`${mode}|${reason}`};
}
