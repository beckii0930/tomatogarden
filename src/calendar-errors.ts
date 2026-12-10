export function googleConsentError(code:string):string {
 if(code==='access_denied')return 'Google denied Calendar access. If your Google project is in Testing, add this Google account under Google Auth Platform → Audience → Test users, then try again.';
 if(code==='origin_mismatch')return 'Add this app’s exact address to Authorized JavaScript origins in your Google OAuth client.';
 return 'Google Calendar authorization was not completed. Please try again.';
}
export function calendarApiError(status:number, body:unknown):string {
 if(status===401)return 'Your Google authorization expired. Connect again.';
 if(status===403){const error=(body as {error?:{status?:string;errors?:{reason?:string}[]}} | null)?.error;const reasons=[error?.status,...(error?.errors||[]).map(x=>x.reason)].filter(Boolean);
  if(reasons.some(x=>['accessNotConfigured','SERVICE_DISABLED','serviceDisabled'].includes(x!)))return 'The Google Calendar API is disabled for this Google Cloud project. Enable it, then try again.';
  if(reasons.some(x=>['rateLimitExceeded','userRateLimitExceeded','quotaExceeded','RESOURCE_EXHAUSTED'].includes(x!)))return 'Google Calendar’s request limit was reached. Wait a little and try again.';
  if(reasons.some(x=>['insufficientPermissions','ACCESS_TOKEN_SCOPE_INSUFFICIENT'].includes(x!)))return 'Calendar permission was not granted. Connect again and allow access to your availability.';
  return 'Google denied Calendar access. Check that the Calendar API is enabled and your account is an allowed test user.';
 }
 return `Calendar request failed (${status}). Please try again.`;
}
