import { createServer } from 'node:http';
import { DatabaseSync } from 'node:sqlite';
import { mkdir, readFile, stat } from 'node:fs/promises';
import { resolve, extname, sep } from 'node:path';
import { betterAuth } from 'better-auth';
import { toNodeHandler } from 'better-auth/node';
import { getMigrations } from 'better-auth/db/migration';

const port=Number(process.env.PORT || 8787);
const production=process.env.NODE_ENV==='production';
const origin=process.env.APP_ORIGIN || (production ? '' : 'http://localhost:5173');
const secret=process.env.BETTER_AUTH_SECRET || (production ? '' : 'tomato-garden-development-only-secret-not-for-production');
if (!origin || secret.length<32) throw new Error('Set APP_ORIGIN and a unique BETTER_AUTH_SECRET of at least 32 characters.');
if (production && !origin.startsWith('https://')) throw new Error('APP_ORIGIN must use HTTPS in production.');
const mailConfigured=Boolean(process.env.RESEND_API_KEY && process.env.AUTH_EMAIL_FROM);
const emailEnabled=mailConfigured || !production;
const googleEnabled=Boolean(process.env.GOOGLE_CLIENT_ID && process.env.GOOGLE_CLIENT_SECRET);
const dataDir=resolve(process.env.AUTH_DATA_DIR || './data'); await mkdir(dataDir,{recursive:true});
const database=new DatabaseSync(resolve(dataDir,'auth.sqlite'));
async function sendLink(email,url,kind){
 if(!mailConfigured){if(production)throw new Error('Email delivery is not configured.'); console.log(`[development only] ${kind} link for ${email}: ${url}`);return;}
 const response=await fetch('https://api.resend.com/emails',{method:'POST',headers:{Authorization:`Bearer ${process.env.RESEND_API_KEY}`,'Content-Type':'application/json'},body:JSON.stringify({from:process.env.AUTH_EMAIL_FROM,to:[email],subject:kind==='verify'?'Verify your Tomato Garden email':'Reset your Tomato Garden password',text:`Open this link to ${kind==='verify'?'verify your email':'reset your password'}: ${url}`})});
 if(!response.ok)throw new Error('Email delivery failed');
}
const options={
 baseURL:origin,secret,database,
 emailAndPassword:{enabled:emailEnabled,minPasswordLength:12,maxPasswordLength:128,requireEmailVerification:true,revokeSessionsOnPasswordReset:true,sendResetPassword:async ({user,url})=>sendLink(user.email,url,'reset')},
 emailVerification:{sendOnSignUp:true,autoSignInAfterVerification:false,sendVerificationEmail:async({user,url})=>sendLink(user.email,url,'verify')},
 socialProviders:googleEnabled?{google:{clientId:process.env.GOOGLE_CLIENT_ID,clientSecret:process.env.GOOGLE_CLIENT_SECRET}}:{},
 rateLimit:{enabled:true},
};
await (await getMigrations(options)).runMigrations();
const auth=betterAuth(options);
const handler=toNodeHandler(auth); const dist=resolve('dist');
const types={'.html':'text/html; charset=utf-8','.js':'text/javascript; charset=utf-8','.css':'text/css; charset=utf-8','.svg':'image/svg+xml','.png':'image/png','.wav':'audio/wav','.webmanifest':'application/manifest+json'};
createServer(async(req,res)=>{try{
 const pathname=new URL(req.url || '/',origin).pathname;
 if(pathname==='/api/auth-config'){res.writeHead(200,{'Content-Type':'application/json','Cache-Control':'no-store'});res.end(JSON.stringify({emailEnabled,googleEnabled,googleClientId:googleEnabled ? process.env.GOOGLE_CLIENT_ID.trim() : null,microsoftClientId:process.env.MICROSOFT_CLIENT_ID?.trim() || null,developmentEmail:!production && !mailConfigured}));return;}
 if(pathname.startsWith('/api/auth/')){await handler(req,res);return;}
 if(!production){res.writeHead(404);res.end();return;}
 let path=resolve(dist,`.${decodeURIComponent(pathname)}`);if(path!==dist && !path.startsWith(dist+sep)){res.writeHead(403);res.end();return;}
 try{if((await stat(path)).isDirectory())path=resolve(path,'index.html');const body=await readFile(path);res.writeHead(200,{'Content-Type':types[extname(path)]||'application/octet-stream','Cache-Control':pathname==='/sw.js'?'no-cache':'no-store'});res.end(body);}catch{res.writeHead(404);res.end('Not found');}
 }catch{res.writeHead(500);res.end('Server error');}}).listen(port,production?'0.0.0.0':'127.0.0.1',()=>console.log(`Tomato Garden server listening on ${port}`));
