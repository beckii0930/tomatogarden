export type HarvestVariant = 'tomato' | 'golden' | 'rainbow' | 'sapphire' | 'blossom' | 'mint' | 'sunset' | 'twilight' | 'dewdrop' | 'aurora' | 'peaches';
export const SPECIAL_TOMATOES: readonly HarvestVariant[] = ['golden','rainbow','blossom','sunset','twilight','dewdrop','aurora','peaches'];
/** Preserve colors assigned by the previous version for existing harvests. */
export function harvestVariant(position:number):HarvestVariant {
 return position>0 && position%10===0 ? 'rainbow' : position>0 && position%5===0 ? 'golden' : 'tomato';
}
/** Session IDs are randomly generated, so hashing the ID samples a stable special. */
export function sampleHarvest(position:number, sessionId:string):HarvestVariant {
 if(position<=0 || position%5!==0) return 'tomato';
 let hash=2166136261; for(let i=0;i<sessionId.length;i++){hash^=sessionId.charCodeAt(i);hash=Math.imul(hash,16777619);}
 return SPECIAL_TOMATOES[(hash>>>0)%SPECIAL_TOMATOES.length];
}
export const TOMATOES_PER_BRANCH = 12;
export function harvestBranchCount(count:number):number { return Math.max(1,Math.ceil(Math.max(0,count)/TOMATOES_PER_BRANCH)); }
export function harvestPosition(index:number):{branch:number;x:number;y:number} {
 const branch=Math.floor(index/TOMATOES_PER_BRANCH), slot=index%TOMATOES_PER_BRANCH;
 const side=slot%2===0?-1:1, distance=23+Math.floor(slot/2)*11;
 return {branch,x:side*distance,y:20-branch*35-Math.floor(slot/2)*3};
}
