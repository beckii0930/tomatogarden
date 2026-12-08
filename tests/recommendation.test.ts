import { describe, expect, it } from 'vitest';
import { recommend, defaultSmart } from '../src/recommendation';
import { defaultSchedule } from '../src/schedule';
import { cancel, complete, initial, start } from '../src/timer';
const base = { now:new Date(2026,0,5,10), preferences:defaultSmart, entries:[], attempts:[], lastLongBreakAt:0, schedule:defaultSchedule };
describe('smart recommendations',()=>{
 it('uses workday, peak, lunch and energy rules',()=>{expect(recommend(base)?.mode).toBe('🌿 Deep Work');expect(recommend({...base,now:new Date(2026,0,5,8,15)})?.mode).toBe('🌱 Quick Start');expect(recommend({...base,now:new Date(2026,0,5,12,15)})).toBeNull();expect(recommend({...base,preferences:{...defaultSmart,energy:'low'}})?.mode).toBe('🌱 Quick Start');expect(recommend({...base,preferences:{...defaultSmart,enabled:false}})).toBeNull();});
 it('recommends a break after accumulated focus and resets after a completed long break',()=>{let s=initial(); s.entries=[{id:'1',completedAt:1000,minutes:50},{id:'2',completedAt:2000,minutes:50}]; expect(recommend({...base,entries:s.entries})?.kind).toBe('long-break'); s=start(s,'break',3000,'break',true);s=complete(s,1203000);expect(s.lastLongBreakAt).toBe(1203000);expect(recommend({...base,entries:s.entries,lastLongBreakAt:s.lastLongBreakAt})?.kind).toBe('mode');});
 it('tracks cancellations and adapts to recent outcomes',()=>{let s=start(initial(),'focus',0,'a');s=cancel(s,1);expect(s.attempts[0].completed).toBe(false);const attempts=Array.from({length:4},(_,i)=>({id:String(i),at:base.now.getTime()-1000-i,minutes:50,completed:false}));expect(recommend({...base,attempts})?.mode).toBe('🌱 Quick Start');});
 it('learns a duration from completions with enough history',()=>{const attempts=Array.from({length:5},(_,i)=>({id:String(i),at:base.now.getTime()-1000-i,minutes:25,completed:true}));expect(recommend({...base,attempts})?.mode).toBe('🍅 Classic Focus');});
});
