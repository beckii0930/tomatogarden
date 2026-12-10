import { describe, expect, it } from 'vitest';
import { defaultSchedule, recommendationAt } from '../src/schedule';
describe('daily recommendations',()=>{
 it('matches boundaries and leaves gaps in local time',()=>{expect(recommendationAt(defaultSchedule,new Date(2026,0,1,9,0))?.mode).toBe('🌿 Deep Work');expect(recommendationAt(defaultSchedule,new Date(2026,0,1,10,0))).toBeUndefined();expect(recommendationAt(defaultSchedule,new Date(2026,0,1,11,0))?.mode).toBe('🍅 Classic Focus');expect(recommendationAt(defaultSchedule,new Date(2026,0,1,18,0))).toBeUndefined();});
 it('honors custom periods and ignores invalid ranges',()=>{const schedule=[{start:'14:00',end:'13:00',mode:'invalid',description:''},{start:'12:00',end:'15:00',mode:'Custom',description:'hello'}];expect(recommendationAt(schedule,new Date(2026,0,1,14,0))?.mode).toBe('Custom');});
});

import { validateSchedule, findGap, scheduleFor } from '../src/schedule';
describe('editable schedules',()=>{
 const block=(start:string,end:string)=>({start,end,mode:'focus',description:''});
 it('rejects overlapping and invalid blocks while allowing adjacent blocks',()=>{expect(validateSchedule([block('09:00','10:00'),block('09:30','11:00')])).toContain('overlap');expect(validateSchedule([block('11:00','10:00')])).toContain('end time');expect(validateSchedule([block('09:00','10:00'),block('10:00','11:00')])).toBeNull();});
 it('finds a free interval for duplicated or added blocks',()=>{expect(findGap([block('00:00','08:00'),block('09:00','23:59')],30)).toEqual({start:'08:00',end:'08:30'});});
 it('selects custom dates before weekday and weekend schedules',()=>{const a=[block('09:00','10:00')],b=[block('10:00','11:00')],c=[block('11:00','12:00')];const book={weekday:a,weekend:b,custom:{'2026-01-05':c}};expect(scheduleFor(book,new Date(2026,0,5))).toEqual(c);expect(scheduleFor(book,new Date(2026,0,6))).toEqual(a);expect(scheduleFor(book,new Date(2026,0,4))).toEqual(b);});
});
import { adjustBlock } from '../src/schedule';
it('moves touching block boundaries together without overlap',()=>{const items=[{start:'09:00',end:'10:00',mode:'a',description:''},{start:'10:00',end:'11:00',mode:'b',description:''}];const later=adjustBlock(items,0,{end:'10:30'});expect(later[1].start).toBe('10:30');expect(validateSchedule(later)).toBeNull();const earlier=adjustBlock(items,1,{start:'09:30'});expect(earlier[0].end).toBe('09:30');expect(validateSchedule(earlier)).toBeNull();expect(validateSchedule(adjustBlock(items,0,{end:'11:30'}))).not.toBeNull();});
it('allows gaps when a block is shortened',()=>{const items=[{start:'09:00',end:'10:00',mode:'a',description:''},{start:'10:00',end:'11:00',mode:'b',description:''}];const result=adjustBlock(items,0,{end:'09:45'});expect(result[0].end).toBe('09:45');expect(result[1].start).toBe('10:00');expect(validateSchedule(result)).toBeNull();});
