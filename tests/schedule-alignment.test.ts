import { describe,it,expect } from 'vitest';
import { alignWithSchedule } from '../src/schedule-alignment';
import { defaultSchedule, type ScheduleBook } from '../src/schedule';
import { initial,start } from '../src/timer';
const book:ScheduleBook={weekday:defaultSchedule,weekend:defaultSchedule,custom:{}};
const modes=[{label:'🌿 Deep Work',focus:50,break:10,cycle:2,longBreak:20},{label:'🌱 Quick Start',focus:5,break:1,cycle:4,longBreak:5}];
const now=new Date(2026,0,5,9,30);
describe('schedule alignment',()=>{
 it('selects the current scheduled mode while idle',()=>{const result=alignWithSchedule(initial(),book,modes,now,null);expect(result.state.settings.focus).toBe(50);expect(result.state.settings.break).toBe(10);});
 it('does not change active sessions or a break due',()=>{const state=start(initial(),'focus',now.getTime(),'a');expect(alignWithSchedule(state,book,modes,now,null).state).toBe(state);const due={...initial(),breakDue:true};expect(alignWithSchedule(due,book,modes,now,null).state).toBe(due);});
 it('keeps a manual override within the same scheduled block',()=>{const result=alignWithSchedule(initial(),book,modes,now,null);const overridden={...result.state,settings:{...result.state.settings,focus:15}};expect(alignWithSchedule(overridden,book,modes,now,result.key).state.settings.focus).toBe(15);});
 it('does not select a mode outside a block or for a scheduled break',()=>{expect(alignWithSchedule(initial(),book,modes,new Date(2026,0,5,23),null).state.settings.focus).toBe(25);});
});
