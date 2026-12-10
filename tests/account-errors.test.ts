import { describe,expect,it } from 'vitest';
import { googleSignInError } from '../src/account-errors';
describe('Google sign-in errors',()=>{
 it('explains how to resolve an unlinked account',()=>{expect(googleSignInError('?sign-in-error=1&error=account_not_linked')).toContain('Verify the email');});
 it('shows a safe generic message for other errors',()=>{expect(googleSignInError('?error=unexpected')).toBe('Google sign-in was not completed. Please try again.');});
});
