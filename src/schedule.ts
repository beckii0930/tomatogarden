export type Recommendation = { start: string; end: string; mode: string; description: string; projectId?: string };
export const defaultSchedule: Recommendation[] = [
 { start:'09:00', end:'10:00', mode:'🌿 Deep Work', description:'Make space for meaningful work.' },
 { start:'11:00', end:'11:30', mode:'🍅 Classic Focus', description:'Give one task your attention.' },
 { start:'14:00', end:'14:30', mode:'🍅 Classic Focus', description:'Settle into an afternoon task.' },
];
/** Update only the untouched former default; preserve all user edits. */
export function migrateDefaultSchedule(items:Recommendation[]):Recommendation[] {
 const old=[['07:00','09:00','🌱 Quick Start','Build momentum, check emails, and plan your day.'],['09:00','11:30','🌿 Deep Work','Tackle complex tasks while your mind is fresh.'],['11:30','13:00','🍅 Classic Focus','Finish outstanding tasks before lunch.'],['13:00','14:00','🌱 Quick Start','Ease back into work after lunch.'],['14:00','16:00','🍅 Classic Focus','Maintain steady afternoon productivity.'],['16:00','18:00','🌱 Quick Start','Wrap up loose ends and prepare for tomorrow.']];
 return items.length===old.length && items.every((x,i)=>Object.keys(x).length===4 && x.start===old[i][0] && x.end===old[i][1] && x.mode===old[i][2] && x.description===old[i][3]) ? defaultSchedule.map(x=>({...x})) : items;
}
export function recommendationAt(schedule: Recommendation[], now: Date): Recommendation | undefined {
 const time = now.getHours()*60+now.getMinutes();
 const minutes = (value:string) => { if (!/^([01]\d|2[0-3]):[0-5]\d$/.test(value)) return NaN; const [h,m]=value.split(':').map(Number); return h*60+m; };
 return schedule.find(item => { const start=minutes(item.start),end=minutes(item.end); return start < end && time >= start && time < end; });
}
export const BREAK_MODE = '☕ Break';
export function toMinutes(value: string): number { if(!/^([01]\d|2[0-3]):[0-5]\d$/.test(value)) return NaN; const [h,m] = value.split(':').map(Number); return h*60+m; }
export function toTime(minutes: number): string { const n=Math.max(0,Math.min(1439,Math.round(minutes))); return `${String(Math.floor(n/60)).padStart(2,'0')}:${String(n%60).padStart(2,'0')}`; }
export function validateSchedule(items: Recommendation[]): string | null {
 const sorted=[...items].sort((a,b)=>toMinutes(a.start)-toMinutes(b.start));
 for(let i=0;i<sorted.length;i++){const a=toMinutes(sorted[i].start),b=toMinutes(sorted[i].end);if(!Number.isFinite(a)||!Number.isFinite(b)||a>=b)return 'Each end time must be later than its start time.';if(i && a<toMinutes(sorted[i-1].end))return 'Time blocks cannot overlap.';}
 return null;
}
export function findGap(items: Recommendation[], duration=30): {start:string;end:string}|null {
 let previous=0; for(const item of [...items].sort((a,b)=>toMinutes(a.start)-toMinutes(b.start))){if(toMinutes(item.start)-previous>=duration)return {start:toTime(previous),end:toTime(previous+duration)};previous=Math.max(previous,toMinutes(item.end));}return 1439-previous>=duration?{start:toTime(previous),end:toTime(previous+duration)}:null;
}
export function dateKey(d:Date):string{return `${d.getFullYear()}-${String(d.getMonth()+1).padStart(2,'0')}-${String(d.getDate()).padStart(2,'0')}`;}
export type ScheduleBook = { weekday:Recommendation[]; weekend:Recommendation[]; custom:Record<string,Recommendation[]> };
export function scheduleFor(book:ScheduleBook,date:Date):Recommendation[]{return book.custom[dateKey(date)] ?? (date.getDay()===0||date.getDay()===6?book.weekend:book.weekday);}
/** Move a boundary and, when it enters a neighbor, move that neighbor's boundary with it. */
export function adjustBlock(items: Recommendation[], index:number, patch:Partial<Recommendation>):Recommendation[] {
 const result=items.map(item=>({...item})); const original=items[index]; if(!original)return result;
 result[index]={...original,...patch};
 if(patch.start !== undefined && index>0) { const prev=items[index-1]; if(toMinutes(patch.start)<toMinutes(prev.end)) result[index-1].end=patch.start; }
 if(patch.end !== undefined && index<items.length-1) { const next=items[index+1]; if(toMinutes(patch.end)>toMinutes(next.start)) result[index+1].start=patch.end; }
 return result;
}
