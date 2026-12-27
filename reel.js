#!/usr/bin/env node
'use strict';
const {project, init, read, plan}=require('./lib/story');
async function main([cmd,slug,...args]) {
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
