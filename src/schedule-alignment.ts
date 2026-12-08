import { BREAK_MODE, dateKey, recommendationAt, scheduleFor, type ScheduleBook } from './schedule';
import type { State } from './timer';
export type FocusMode = {label:string;focus:number;break:number;cycle:number;longBreak:number};
export function alignWithSchedule(state:State,book:ScheduleBook,modes:FocusMode[],now:Date,lastKey:string|null):{state:State;key:string|null} {
 const block=recommendationAt(scheduleFor(book,now),now);
 if(!block || block.mode===BREAK_MODE)return {state,key:null};
 const mode=modes.find(item=>item.label===block.mode);
 if(!mode)return {state,key:null};
 const key=`${dateKey(now)}|${block.start}|${block.end}|${block.mode}`;
 if(state.session || state.breakDue || state.cycleCount>=state.settings.cycle || key===lastKey)return {state,key:lastKey};
 return {state:{...state,settings:{...state.settings,workType:mode.label,focus:mode.focus,break:mode.break,cycle:mode.cycle,longBreak:mode.longBreak}},key};
}
