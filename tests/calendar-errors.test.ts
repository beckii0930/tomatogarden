import { describe,it,expect } from 'vitest';
import { calendarApiError,googleConsentError } from '../src/calendar-errors';
describe('Calendar errors',()=>{
 it('explains denied consent without printing sensitive response data',()=>{expect(googleConsentError('access_denied')).toContain('Test users');expect(googleConsentError('private-token')).not.toContain('private-token');});
 it('distinguishes expired credentials, disabled APIs and rate limits',()=>{expect(calendarApiError(401,null)).toContain('expired');expect(calendarApiError(403,{error:{status:'SERVICE_DISABLED'}})).toContain('disabled');expect(calendarApiError(403,{error:{errors:[{reason:'rateLimitExceeded'}]}})).toContain('limit');});
});
