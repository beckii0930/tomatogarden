import { harvestVariant } from './harvest';
import type { Entry, State } from './timer';
export const GENERAL_PROJECT_ID='general';
export type Project = { id:string; name:string; icon:string; description:string; potColor:string; dailyGoalMinutes?:number; weeklyGoalMinutes?:number; deadline?:string; preferredMode?:string; priority:'low'|'normal'|'high'; archived:boolean };
export const generalProject = ():Project => ({id:GENERAL_PROJECT_ID,name:'General Focus',icon:'🌱',description:'A little space for anything on your mind.',potColor:'#d7a88c',priority:'normal',archived:false});
export function normalizeProjects(state:State):State {
 const projects=Array.isArray(state.projects)?state.projects.filter(p=>p && typeof p.id==='string' && typeof p.name==='string'):[];
 if(!projects.some(p=>p.id===GENERAL_PROJECT_ID)) projects.unshift(generalProject());
 const ids=new Set(projects.map(p=>p.id)), seen=new Set<string>(),dayCounts:Record<string,number>={};
 const entries=(Array.isArray(state.entries)?state.entries:[]).filter(e=>{if(!e || typeof e.id!=='string' || seen.has(e.id))return false;seen.add(e.id);return true;}).map(e=>{const d=new Date(e.completedAt);const key=`${d.getFullYear()}-${d.getMonth()}-${d.getDate()}`;const ordinal=dayCounts[key]=(dayCounts[key]||0)+1;return {...e,projectId:e.projectId && ids.has(e.projectId)?e.projectId:GENERAL_PROJECT_ID,mode:e.mode || 'Focus',status:'completed' as const,variant:e.variant ?? harvestVariant(ordinal)};});
 const selected=projects.find(p=>p.id===state.selectedProjectId && !p.archived)?.id || GENERAL_PROJECT_ID;
 const session=state.session ? {...state.session,projectId:state.session.projectId && ids.has(state.session.projectId)?state.session.projectId:GENERAL_PROJECT_ID,mode:state.session.mode || state.settings.workType} : null;
 return {...state,projects,selectedProjectId:selected,entries,session};
}
export function selectProject(state:State,id:string):State { if(state.session || !state.projects.some(p=>p.id===id&&!p.archived))return state; return {...state,selectedProjectId:id}; }
export function reassignEntry(state:State,entryId:string,projectId:string):State {if(!state.projects.some(p=>p.id===projectId))return state;return {...state,entries:state.entries.map(e=>e.id===entryId?{...e,projectId}:e),attempts:state.attempts.map(a=>a.id===entryId && a.completed?{...a,projectId}:a)};}
export function archiveProject(state:State,id:string,archived:boolean):State {if(id===GENERAL_PROJECT_ID || (state.session && state.session.projectId===id))return state;return {...state,projects:state.projects.map(p=>p.id===id?{...p,archived}:p),selectedProjectId:archived && state.selectedProjectId===id?GENERAL_PROJECT_ID:state.selectedProjectId};}
export function deleteProject(state:State,id:string):State {if(id===GENERAL_PROJECT_ID || (state.session && state.session.projectId===id))return state;return {...state,projects:state.projects.filter(p=>p.id!==id),entries:state.entries.filter(e=>(e.projectId || GENERAL_PROJECT_ID)!==id),attempts:state.attempts.filter(a=>(a.projectId || GENERAL_PROJECT_ID)!==id),selectedProjectId:state.selectedProjectId===id?GENERAL_PROJECT_ID:state.selectedProjectId};}
export type Period='today'|'week'|'month'|'all';
export function periodStart(now:Date,period:Period):number {if(period==='all')return -Infinity;const d=new Date(now);d.setHours(0,0,0,0);if(period==='week')d.setDate(d.getDate()-((d.getDay()+6)%7));if(period==='month')d.setDate(1);return d.getTime();}
export function projectEntries(entries:Entry[],id:string,now:Date,period:Period):Entry[] {const start=periodStart(now,period),end=now.getTime();return entries.filter(e=>(e.projectId||GENERAL_PROJECT_ID)===id && e.completedAt>=start && e.completedAt<=end && e.status!=='cancelled');}
export const focusMinutes=(entries:Entry[])=>entries.reduce((sum,e)=>sum+e.minutes,0);
export function recommendProject(projects:Project[],entries:Entry[],now:Date,scheduledId?:string):{project:Project;reason:string}|null {
 const options=projects.filter(p=>!p.archived && p.id!==GENERAL_PROJECT_ID);if(!options.length)return null;
 const scheduled=options.find(p=>p.id===scheduledId);if(scheduled)return {project:scheduled,reason:'This project is on your current schedule.'};
 const score=(p:Project)=>{let value=p.priority==='high'?100:p.priority==='low'?0:50;const daily=focusMinutes(projectEntries(entries,p.id,now,'today')),weekly=focusMinutes(projectEntries(entries,p.id,now,'week'));if(p.dailyGoalMinutes && daily<p.dailyGoalMinutes)value+=10+Math.min(5,(p.dailyGoalMinutes-daily)/30);if(p.weeklyGoalMinutes&&weekly<p.weeklyGoalMinutes)value+=5; if(p.deadline){const end=new Date(`${p.deadline}T23:59:59`).getTime();const days=(end-now.getTime())/86400000;if(Number.isFinite(days)&&days>=0&&days<7)value+=15+(7-days);}return value;};
 const project=[...options].sort((a,b)=>score(b)-score(a))[0];return {project,reason:project.priority==='high'?'This is one of your high-priority projects.':project.deadline && new Date(`${project.deadline}T23:59:59`).getTime()>=now.getTime() && new Date(`${project.deadline}T23:59:59`).getTime()-now.getTime()<7*86400000?'Its deadline is coming up.':project.dailyGoalMinutes && focusMinutes(projectEntries(entries,project.id,now,'today'))<project.dailyGoalMinutes?'There’s progress to make toward today’s goal.':project.weeklyGoalMinutes && focusMinutes(projectEntries(entries,project.id,now,'week'))<project.weeklyGoalMinutes?'There’s progress to make toward this week’s goal.':'A little time here can add up.'};
}
