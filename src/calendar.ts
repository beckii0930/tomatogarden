import { toMinutes, toTime, type Recommendation } from './schedule';
export type BusyInterval = { start:string; end:string };
export function freeTimeSuggestions(date:string, start:string, end:string, busy:BusyInterval[], modes:{label:string;focus:number}[]):Recommendation[] {
 const day=new Date(`${date}T00:00:00`); if(!Number.isFinite(day.getTime())) return [];
 const beginning=toMinutes(start),ending=toMinutes(end); if(!Number.isFinite(beginning)||!Number.isFinite(ending)||beginning>=ending)return [];
 const localMinutes=(d:Date)=> { const offset=(Date.UTC(d.getFullYear(),d.getMonth(),d.getDate())-Date.UTC(day.getFullYear(),day.getMonth(),day.getDate()))/86400000; return offset*1440+d.getHours()*60+d.getMinutes()+d.getSeconds()/60; };
 const blocked=busy.map(b=>({start:localMinutes(new Date(b.start)),end:localMinutes(new Date(b.end))})).filter(b=>Number.isFinite(b.start)&&Number.isFinite(b.end)&&b.end>beginning&&b.start<ending).map(b=>({start:Math.max(beginning,Math.floor(b.start)),end:Math.min(ending,Math.ceil(b.end))})).sort((a,b)=>a.start-b.start);
 const free:{start:number;end:number}[]=[];let cursor=beginning;for(const b of blocked){if(b.start>cursor)free.push({start:cursor,end:b.start});cursor=Math.max(cursor,b.end);}if(cursor<ending)free.push({start:cursor,end:ending});
 return free.filter(g=>g.end-g.start>=5).flatMap(g=>{const length=g.end-g.start;const fitting=modes.filter(m=>m.focus<=length).sort((a,b)=>b.focus-a.focus);const mode=fitting[0];return mode?[{start:toTime(g.start),end:toTime(g.end),mode:mode.label,description:'Suggested from available calendar time.'}]:[];});
}
