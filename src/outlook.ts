import type { BusyInterval } from './calendar';
export type OutlookEvent = { start?:{dateTime?:string;timeZone?:string}; end?:{dateTime?:string;timeZone?:string}; showAs?:string; isCancelled?:boolean };
function utcTime(value:{dateTime?:string;timeZone?:string}|undefined):string {
 if(!value?.dateTime || (value.timeZone && value.timeZone.toUpperCase()!=='UTC')) throw new Error('Outlook returned an unexpected time zone.');
 const source=value.dateTime.replace(/(\.\d{3})\d+(?=Z|[+-]\d\d:\d\d|$)/i,'$1');const normalized=/(?:Z|[+-]\d\d:\d\d)$/i.test(source)?source:`${source}Z`;const date=new Date(normalized);if(!Number.isFinite(date.getTime())) throw new Error('Outlook returned an invalid event time.');return date.toISOString();
}
export function outlookBusyIntervals(events:OutlookEvent[]):BusyInterval[] {
 return events.filter(event=>event.isCancelled!==true && event.showAs?.toLowerCase()!=='free').map(event=>{const start=utcTime(event.start),end=utcTime(event.end);if(Date.parse(start)>=Date.parse(end))throw new Error('Outlook returned an invalid event range.');return {start,end};});
}
export function outlookNextLink(value:unknown):string|null {
 if(value===undefined||value===null)return null;if(typeof value!=='string')throw new Error('Outlook returned an invalid next page.');const url=new URL(value);if(url.protocol!=='https:'||url.hostname!=='graph.microsoft.com'||url.username||url.password||url.port||!url.pathname.startsWith('/v1.0/'))throw new Error('Outlook returned an unsafe next page.');return url.toString();
}
export class OutlookAuthExpired extends Error { constructor(){super('Your Outlook authorization expired. Connect again.');this.name='OutlookAuthExpired';} }
export async function fetchOutlookBusy(token:string,start:Date,end:Date,request:typeof fetch=fetch):Promise<BusyInterval[]> {
 if(!Number.isFinite(start.getTime())||!Number.isFinite(end.getTime())||end<=start)throw new Error('Choose a valid date.');
 const url=new URL('https://graph.microsoft.com/v1.0/me/calendarView');url.searchParams.set('startDateTime',start.toISOString());url.searchParams.set('endDateTime',end.toISOString());url.searchParams.set('$select','start,end,showAs,isCancelled');url.searchParams.set('$top','100');let next:string|null=url.toString();const events:OutlookEvent[]=[];let pages=0;
 while(next){if(++pages>50)throw new Error('Too many Outlook calendar pages. Please try a different date.');const response=await request(next,{cache:'no-store',redirect:'error',headers:{Authorization:`Bearer ${token}`,Prefer:'outlook.timezone="UTC"'}});if(!response.ok){if(response.status===401)throw new OutlookAuthExpired();if(response.status===403)throw new Error('Microsoft denied calendar access. Check the app permissions or ask your work or school administrator.');throw new Error(`Outlook Calendar request failed (${response.status}).`);}const body=await response.json();if(!Array.isArray(body.value))throw new Error('Outlook returned an incomplete calendar response.');events.push(...body.value);next=outlookNextLink(body['@odata.nextLink']);}
 return outlookBusyIntervals(events);
}
