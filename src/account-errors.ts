export function googleSignInError(search:string):string {
 const error=new URLSearchParams(search).get('error');
 if(error==='account_not_linked') return 'An account may already exist for this email. Verify the email on your existing account, then try Google again. You can enter your email below and choose Resend verification.';
 if(error==='access_denied') return 'Google sign-in was cancelled. You can try again whenever you’re ready.';
 return 'Google sign-in was not completed. Please try again.';
}
