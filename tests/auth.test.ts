import { describe, it, expect } from 'vitest';
import { DatabaseSync } from 'node:sqlite';
import { betterAuth } from 'better-auth';
import { getMigrations } from 'better-auth/db/migration';
describe('account authentication',()=>{
 it('requires verified email and supports email sign in',async()=>{
  let verification=''; const options={baseURL:'http://localhost:5173',secret:'test-secret-at-least-thirty-two-characters-long',database:new DatabaseSync(':memory:'),emailAndPassword:{enabled:true,requireEmailVerification:true,minPasswordLength:12},emailVerification:{sendOnSignUp:true,sendVerificationEmail:async({url}:{url:string})=>{verification=url;}}};
  await (await getMigrations(options)).runMigrations();const auth=betterAuth(options);
  await auth.api.signUpEmail({body:{name:'Test',email:'user@example.test',password:'long-password-123'}});
  expect(verification).toContain('verify-email');
  await expect(auth.api.signInEmail({body:{email:'user@example.test',password:'long-password-123'}})).rejects.toThrow();
  const verified=await auth.handler(new Request(verification));expect(verified.status).toBeLessThan(400);
  const result=await auth.api.signInEmail({body:{email:'user@example.test',password:'long-password-123'}});expect(result.user.email).toBe('user@example.test');
 });
});
it('sends a reset link and accepts a new password',async()=>{
 let verification='',reset='';const options={baseURL:'http://localhost:5173',secret:'test-secret-at-least-thirty-two-characters-long',database:new DatabaseSync(':memory:'),emailAndPassword:{enabled:true,requireEmailVerification:true,minPasswordLength:12,sendResetPassword:async({url}:{url:string})=>{reset=url;}},emailVerification:{sendOnSignUp:true,sendVerificationEmail:async({url}:{url:string})=>{verification=url;}}};
 await (await getMigrations(options)).runMigrations();const auth=betterAuth(options);await auth.api.signUpEmail({body:{name:'Test',email:'reset@example.test',password:'old-password-123'}});await auth.handler(new Request(verification));
 await auth.api.requestPasswordReset({body:{email:'reset@example.test',redirectTo:'http://localhost:5173/?reset-password=1'}});expect(reset).toContain('reset-password');const redirect=await auth.handler(new Request(reset));const target=redirect.headers.get('location');expect(target).toBeTruthy();const token=new URL(target!).searchParams.get('token');expect(token).toBeTruthy();await auth.api.resetPassword({body:{newPassword:'new-password-123',token:token!}});await expect(auth.api.signInEmail({body:{email:'reset@example.test',password:'old-password-123'}})).rejects.toThrow();const session=await auth.api.signInEmail({body:{email:'reset@example.test',password:'new-password-123'}});expect(session.user.email).toBe('reset@example.test');
});
it('starts Google sign-in with the configured callback and identity-only scopes',async()=>{
 const options={baseURL:'http://localhost:5173',secret:'test-secret-at-least-thirty-two-characters-long',database:new DatabaseSync(':memory:'),socialProviders:{google:{clientId:'test-client.apps.googleusercontent.com',clientSecret:'test-client-secret'}}};
 await (await getMigrations(options)).runMigrations();const auth=betterAuth(options);
 const result=await auth.api.signInSocial({body:{provider:'google',callbackURL:'http://localhost:5173/',errorCallbackURL:'http://localhost:5173/?sign-in-error=1'}});
 const url=new URL(result.url!);expect(url.hostname).toBe('accounts.google.com');expect(url.searchParams.get('client_id')).toBe('test-client.apps.googleusercontent.com');expect(url.searchParams.get('redirect_uri')).toBe('http://localhost:5173/api/auth/callback/google');expect(url.searchParams.get('scope')).toContain('openid');expect(url.searchParams.get('scope')).not.toContain('calendar');
});
