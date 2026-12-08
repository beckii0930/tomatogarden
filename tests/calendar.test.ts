import { describe,it,expect } from 'vitest';
import { freeTimeSuggestions } from '../src/calendar';
describe('calendar availability',()=>{
 const modes=[{label:'short',focus:5},{label:'long',focus:50}];
 it('excludes and merges busy intervals and selects fitting modes',()=>{const day='2026-01-05';const busy=[{start:'2026-01-05T09:00:00',end:'2026-01-05T10:00:00'},{start:'2026-01-05T09:30:00',end:'2026-01-05T10:30:00'}];expect(freeTimeSuggestions(day,'08:00','11:00',busy,modes)).toEqual([{start:'08:00',end:'09:00',mode:'long',description:'Suggested from available calendar time.'},{start:'10:30',end:'11:00',mode:'short',description:'Suggested from available calendar time.'}]);});
 it('handles busy intervals across midnight and ignores too-small gaps',()=>{expect(freeTimeSuggestions('2026-01-05','08:00','09:00',[{start:'2026-01-04T23:00:00',end:'2026-01-05T08:58:00'}],modes)).toEqual([]);});
});
