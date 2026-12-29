#!/usr/bin/env node
'use strict';
const {project, init, read, plan}=require('./lib/story');
async function main([cmd,slug,...args]) {
  if(cmd==='studio'){
    const {spawnSync}=require('node:child_process');
    const file=require('node:path').join(__dirname,'lib','estudio.py');
    const run=exe=>spawnSync(exe,['-X','utf8',file,...(slug?[slug,...args]:['--help'])],
      {stdio:'inherit',windowsHide:true});
    let result=run(process.env.EM_PYTHON||'python');
    if(result.error?.code==='ENOENT'&&!process.env.EM_PYTHON)result=run(process.platform==='win32'?'py':'python3');
    if(result.error)throw result.error;
    process.exitCode=result.status??1;
    return;
  }
  if(cmd==='check') return require('./lib/render').check();
  if(!cmd || !slug) throw Error('Uso: node reel.js new|decupar|cinema|plan|preview|final|omni|voz|sync nome-do-projeto');
  const p=project(slug);
  if(cmd==='new'){ init(p); console.log(p.dir); return; }
  if(cmd==='cinema')return require('./lib/cinema').cinema(p,args.includes('--hd'));
  const data=read(p,cmd==='final');
  switch(cmd) {
    case 'decupar': require('./lib/cinema/montagem').decupar(p,data); break;
    case 'sync': require('./lib/sync').proposal(p,data); break;
    case 'plan':
      console.log(p.out, data.seconds+' s', plan(p,data)); break;
    case 'preview':
    case 'final':
      await require('./lib/render').render(p,data,cmd==='final',args.includes('--hd'));break;
    case 'omni':
    case 'voz':
      await require('./lib/providers').generate(p,data,cmd,args[0],args);break;
    default: throw Error('Comando desconhecido');
  }
}
main(process.argv.slice(2)).catch(err=>{console.error(err.message);process.exitCode=1});
