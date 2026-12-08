import { describe,it,expect } from 'vitest';
import { harvestVariant } from '../src/harvest';
describe('harvest colors',()=>{it('awards golden tomatoes every fifth harvest and rainbow tomatoes every tenth',()=>{expect(harvestVariant(1)).toBe('tomato');expect(harvestVariant(5)).toBe('golden');expect(harvestVariant(10)).toBe('rainbow');expect(harvestVariant(15)).toBe('golden');expect(harvestVariant(20)).toBe('rainbow');});});
import { harvestBranchCount, harvestPosition } from '../src/harvest';
it('adds a branch after every twelve tomatoes without changing earlier positions',()=>{expect(harvestBranchCount(0)).toBe(1);expect(harvestBranchCount(12)).toBe(1);expect(harvestBranchCount(13)).toBe(2);expect(harvestBranchCount(25)).toBe(3);expect(harvestPosition(0)).toEqual({branch:0,x:-23,y:20});expect(harvestPosition(12).branch).toBe(1);});
import { sampleHarvest, SPECIAL_TOMATOES } from '../src/harvest';
it('samples a stable special for each fifth harvest',()=>{expect(sampleHarvest(4,'abc')).toBe('tomato');expect(SPECIAL_TOMATOES).toContain(sampleHarvest(5,'abc'));expect(sampleHarvest(5,'abc')).toBe(sampleHarvest(5,'abc'));expect(new Set(Array.from({length:100},(_,i)=>sampleHarvest(5,`session-${i}`))).size).toBe(SPECIAL_TOMATOES.length);});
