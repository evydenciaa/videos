'use strict';
const {createCanvas, GlobalFonts, Path2D}=require('@napi-rs/canvas');
const ink='#101933', cream='#fff9e9',sun='#ffdc35',jade='#48f9dc',red='#ff533e';
const available=new Set(GlobalFonts.families.map(f=>f.family));
const font=available.has('Barlow Condensed')?'Barlow Condensed':available.has('Impact')?'Impact':'DejaVu Sans';
const clamp=x=>Math.min(1,Math.max(0,x));
const pop=x=>1+2.8*(clamp(x)-1)**3+1.8*(clamp(x)-1)**2;
const smooth=x=>clamp(x)**2*(3-2*clamp(x));
function titulos(width,plan){
  const canvas=createCanvas(width,width*16/9),ctx=canvas.getContext('2d');
  ctx.scale(width/540,width/540);
  ctx.lineJoin='round'; ctx.lineCap='round'; ctx.textBaseline='middle';ctx.textAlign='center';
  const group=(x,y,sc,rot,fn)=>{ctx.save();ctx.translate(x,y);ctx.scale(sc,sc);ctx.rotate(rot);fn();ctx.restore()};
  const grad=ctx.createLinearGradient(0,525,0,960);
  grad.addColorStop(0,'#04132c00');grad.addColorStop(.56,'#04132c62');grad.addColorStop(1,'#04132cbd');
  function label(s,y,size,w,color,depth=6){
    ctx.font='bold '+size+'px "'+font+'"';
    const fit=Math.min(1,w/Math.max(1,ctx.measureText(s).width));
    if(size*fit<29)throw Error('Divida o texto em blocos menores: '+s);
    ctx.font='bold '+size*fit+'px "'+font+'"';
    ctx.lineWidth=Math.min(12,size*fit*.165);ctx.strokeStyle=ink;
    ctx.strokeText(s,1,y+depth);ctx.strokeText(s,0,y);
    ctx.fillStyle=color;ctx.fillText(s,0,y);
  }
  function line(x,y,dx,dy,color,w){
    ctx.beginPath();ctx.moveTo(x,y);ctx.lineTo(x+dx,y+dy);ctx.lineWidth=w;ctx.strokeStyle=color;ctx.stroke();
  }
  function ring(n,t){
    for(let i=0;i<n;i++){
      const angle=Math.PI*2*i/n, r=46+38*clamp(t*2.7);
      group(0,0,1,angle,()=>line(0,r,0,24*(1-clamp(t*2.7)),i%2?cream:sun,5));
    }
  }
  return t=>{
    ctx.clearRect(0,0,540,960);ctx.fillStyle=grad;ctx.fillRect(0,0,540,960);
    let l=0,r=plan.falas.length;
    while(l<r){
      const mid=Math.floor((l+r)/2);
      if(plan.falas[mid][1]<=t)l=mid+1;
      else r=mid;
    }
    const i=l<plan.falas.length&&t>=plan.falas[l][0]?l:-1;
    if(i!==-1){
      let [start,end,frase,realce='']=plan.falas[i];
      const age=t-start, p=pop(age*5.9);
      const lines=frase.toLocaleUpperCase('pt-BR').split('|');
      const tilt= (i%2?1:-1)*(.032+(1-p)*.062);
      group(260,695+(1-p)*21,.8+.2*p,tilt,()=>{
        lines.forEach((s,l)=>{
          const chosen=realce?realce.toLocaleUpperCase('pt-BR')===s:l===lines.length-1;
          const z=chosen?.97+.03*pop(age*4):1;
          group(0,(l-(lines.length-1)*.5)*63,z,0,()=>{
            label(s,0,chosen?80:63,412,chosen?(i%4===2?jade:sun):cream);
          });
        });
      });
    }
    for(const [start,end,kind,word] of plan.efeitos){
      if(t<start||t>=end)continue;
      const age=t-start, p=pop(age*5.5),out=smooth((end-t)*8),scale=(.35+p*.65)*out;
      if(kind==='pergunta') {
        for(const side of [-1,1]){
          group(262+side*178,231+side*31+9*Math.sin(age*9+side),scale,.28*side+.07*Math.sin(t*11),()=>{
            label('?',0,111,105,side===1?cream:sun);
          });
        }
      }else if(kind==='contagem') {
        const value=Math.round(Number(word)*(1-(1-clamp(age*1.8))**3));
        group(264,210,.88*scale,-.12+.12*p,()=>{
          label(String(value),-25,152,260,sun);
          label('DIAS',65,75,250,cream);
        });
      }else if(kind==='explosao'){
        group(266,187,scale,-.17+.095*p,()=>{
          if(age<.3)ring(12,age);
          label(word,0,102,398,sun);
          line(-119,64,241,-3,red,9);
        });
      }else if(kind==='local'){
        group(264,184+7*Math.sin(t*5),scale,-.045,()=>{
          const logo=new Path2D('M-153 28 C-158 14 -178 0 -178 -13 A25 25 0 1 1 -128 -13 C-128 0 -148 14 -153 28Z');
          ctx.fillStyle=red;ctx.strokeStyle=ink;ctx.lineWidth=7;ctx.stroke(logo);ctx.fill(logo);
          ctx.beginPath();ctx.arc(-153,-13,9,0,2*Math.PI);ctx.fillStyle=cream;ctx.fill();
          group(22,0,1,0,()=>label(word,0,75,270,cream));
        });
      }else if(kind==='faixa'){
        group(265,192,scale,-.065,()=>{
          const w=195;ctx.fillStyle=ink;ctx.beginPath();ctx.roundRect(-w,-37,2*w,81,15);ctx.fill();
          label(word,0,59,352,jade,2);
        });
      }
    }
    return canvas;
  };
}
function fontSignature(){
  const canvas=createCanvas(460,80),ctx=canvas.getContext('2d');
  ctx.font='bold 44px "'+font+'"';
  ctx.fillText('Em Tijucas Çãê 123',0,55);
  return require('../story').digest(Buffer.from(canvas.data()));
}
module.exports={titulos,fontSignature};
