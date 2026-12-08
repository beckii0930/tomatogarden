import { spawn } from 'node:child_process';
const processes=[spawn(process.execPath,['--env-file-if-exists=.env','server/index.mjs'],{stdio:'inherit'}),spawn(process.platform==='win32'?'npx.cmd':'npx',['vite','--port',process.env.VITE_PORT || '5173','--strictPort'],{stdio:'inherit'})];
for(const child of processes) child.on('exit',()=>{for(const p of processes)if(p!==child)p.kill();process.exitCode=1;});
for(const signal of ['SIGINT','SIGTERM']) process.on(signal,()=>{for(const child of processes)child.kill(signal);});
