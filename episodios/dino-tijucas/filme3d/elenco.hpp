#pragma once
#include "stage.hpp"
const int coral=0xf74b2b, dark=0x182139, sea=0x0998a9, gum=0xff7b6b, butter=0xffebbe, pearl=0xfffafa, rubber=0x17152c, metal=0xc7deed, mango=0xffb31d;
float blink(float t,float beat){return .08f+.92f*soft(abs(t-beat)*12);}
float bounce(float t,float b){float k=max(0.f,t-b);return k>1?0:sin(k*16)*exp(-6*k);}
#include "janela.hpp"
struct World:Janela {
 using Janela::Janela;
 void eyeRig(T t,float open,float gaze,float mood,float size=1){
  T c=t.scale(size);
  ball(c,{.232f,.24f*open,.132f},pearl,.38,38);
  if(open>.19){
   T p=c.at(gaze*.056f,.012f,.105f);
   ball(p,{.158f,.176f*open,.067f},0x123753,.46,36);
   ball(p.at(0,0,.019),{.144f,.157f*open,.06f},sea,.65,34);
   ball(p.at(0,.011,.038),{.123f,.133f*open,.056f},0x080b23,.21,34);
   ball(p.at(-.045,.069*open,.089),{.041f,.042f*open,.019f},0xffffff,-1,20);
   ball(p.at(.047,-.043*open,.092),{.017f,.017f*open,.012f},0xffffff,-1,16);
  } else tube(c,{-.143,0,.137},{.143,0,.137},.019,rubber);
  T b=c.at(0,.33+.03*cosf(mood*3),.034).rz(mood);
  tube(b,{-.123,0,0},{.123,0,0},.035,rubber);
 }
 void grin(T t,float amp,float roundness=0){
  float h=.029f+amp*.136f, w=.254f-.085f*roundness;
  // Boca animada em três camadas, com língua e dentes.
  auto mouth=[&](float ymin,float ymax,int col,float lift){
   grid(26,5,[&](float u,float v){
    float x=(2*u-1),s=sqrtf(max(0.f,1-x*x)),f=ymin+(ymax-ymin)*v;
    V p{x*w,h*s*f+.065f*x*x*(1-roundness),lift+.023f*s};
    return project(t.pos(p),t.z,rgb(col),-.1f);
   });
  };
  mouth(-1,1,0x32162b,.008f);
  if(amp>.17f)mouth(-.97f,-.46f,0xff7974,.012f);
  if(roundness<.77f)mouth(amp>.12f?.52f:.1f,1,0xfff8de,.017f);
 }
 void wheel(T root,float rot) {
  T t=root.rx(rot);
  ball(t,{.169f,.395f,.395f},rubber,.11,36);
  for(int i=0;i<18;i++) {
   T m=t.rx(i*pi/9).at(0,.367,0);
   box(m,{.058,.027,.046},.018,0x20203a,.1);
  }
  ball(t.at(.1,0,0),{.077,.29,.29},butter,.25,36);
  ball(t.at(.14,0,0),{.047,.235,.235},metal,1,34);
  ball(t.at(.174,0,0),{.028,.188,.188},dark,.65,28);
  for(int i=0;i<5;i++)ball(t.rx(i*2*pi/5).at(.2,.13,0),{.024,.025,.025},mango);
  ball(t.at(.20,0,0),{.05,.092,.092},metal,1);
 }
 void ellLamp(T f){ball(f.at(0,0,.1),{.226,.226,.124},0xffeda7,-1,20);}
 void bug(T floor,float t,float a,float turn,float gaze,float speed) {
  const float j=bounce(t,3.55)+bounce(t,6.28)+bounce(t,12.1)+bounce(t,15.05);
  T b=floor.ry(turn);
  for(float side:{-1,1})for(float axle:{-.91f,.95f})contatoPneu(b,side,axle);
  bool closeup=windowShot(t);
  float suspension=closeup?.42f:1.f;
  T h=b.at(0,(.024*sin(t*14)+.145*j+.04*a)*suspension,0).rz((.04*sin(t*5)+.09*j)*suspension).rx(.038*cos(t*7)*suspension-.045*a);
  // Duas camadas de lataria e teto de marfim.
  box(h.at(0,.595,0),{.867,.305,1.35},.29,coral,.82);
  if(closeup)ball(h.at(0,.788,-.08),{.93,.318,1.522},coral,.8,56);
  else ball(h.at(0,.84,-.08),{.93,.48,1.522},coral,.8,56);
  if(closeup)cabine(h);
  else{
   ball(h.at(0,1.1,-.18),{.846,.854,1.154},butter,.65,64);
   ball(h.at(0,1.334,-.179),{.841,.562,1.086},0x123349,.85,64);
  }
  box(h.at(0,1.492,.812).rx(-.39),{.617,.317,.079},.077,dark,.65);
  box(h.at(0,1.492,.832).rx(-.39),{.59,.29,.077},.076,0x17546b,.77);
  for(int i=0;i<2;i++){
   T windshield=h.at(0,1.492,.833).rx(-.39);
   tube(windshield,{-.48f+.083f*i,-.18f,.081f},{-.21f+.083f*i,.19f,.081f},i?.008f:.021f,0x699eaa,.2f);
  }
  ball(h.at(0,1.825,-.14),{.705,.168,.796},butter,.76,52);
  ball(h.at(0,1.04,.87),{.675,.25,.732},coral,.97,54);
  tube(h,{0,1.28,.72},{0,1.19,1.37},.017,metal,.9);
  // Para-brisa, coluna, espelhos, pisca, estribo, faróis e olhos.
  for(float side:{-1,1}){
   T sideT=h.ry(side*pi/2);
   for(float z:{-.91f,.95f}){
    ball(h.at(.76*side,.735,z),{.365,.432,.624},coral,.85,40);
    ball(h.at(.844*side,.437,z),{.25,.446,.482},0x391e30,.08,32);
    wheel(b.at(.953*side,.39,z).ry(side>0?0:pi),t*speed*side);
   }
   box(h.at(.944*side,.343,0),{.105,.049,.55},.044,rubber);
   box(h.at(1.013*side,.368,0),{.065,.026,.57},.018,metal,.9);
   if(!closeup||side<0){
    tube(h,{side*.823f,1.12f,0},{side*.715f,1.816f,0},.042,0xe9d8a4);
    tube(h,{side*.858f,1.128f,.495f},{side*.585f,1.75f,.585f},.04,butter);
    tube(h,{side*.875f,1.11f,.4f},{side*1.034f,1.31f,.41f},.024,metal);
    ball(h.at(side*1.041,1.34,.42),{.137,.1,.062},butter,.85);
    tube(h,{side*.929f,.922f,-.086f},{side*.923f,.922f,.092f},.022,metal);
   }
   ball(h.at(.769*side,1.146,.996),{.106,.069,.155},mango,.55);
   T f=h.at(.687*side,.877,1.409).ry(side*.12);
   ball(f,{.294,.302,.155},dark,.4,38);
   ball(f.at(0,.005,.055),{.272,.276,.154},metal,1,38);
   float open=blink(t,.91)*blink(t,3.36)*blink(t,6.1)*blink(t,8.96)*blink(t,11.71)*blink(t,15.95);
   if(side>0)open*=blink(t,18.56);
   ellLamp(f);
   ball(h.at(side*.438,.682,1.524),{.103,.047,.035},gum,.25);
   for(int i=0;i<3;i++)ball(h.at(side*(.38+.054*i),.697-.018*(i%2),1.564),{.013,.013,.013},0x982c29);
  }
  box(h.at(0,.69,1.4),{.502,.276,.147},.146,coral,.7);
  box(h.at(0,.382,1.478),{1.041,.073,.123},.068,metal,1);
  for(float k:{-1,1})box(h.at(k*.656,.389,1.555),{.052,.123,.072},.043,rubber);
  ball(h.at(0,.96,1.594),{.071,.075,.037},metal,.8);
  ball(h.at(0,.96,1.624),{.046,.049,.016},sea);
  box(h.at(0,.715,1.575),{.325,.063,.022},.019,0x173a42);
  // Pequena mala de viagem com fivelas em cima do carro.
  for(float k:{-1,1})tube(h,{-.602f,1.997f,k*.289f-.12f},{.602f,1.997f,k*.289f-.12f},.032,metal);
  box(h.at(0,2.125,-.127),{.549,.135,.375},.076,0x158d92,.4);
  for(float k:{-1,1}) {
   box(h.at(k*.33,2.129,-.127),{.041,.143,.378},.025,0x763f2c,.3);
   box(h.at(k*.33,2.128,.26),{.052,.044,.016},.01,mango,.4);
  }
  tube(h,{-.102f,2.13f,.287f},{.102f,2.13f,.287f},.031,butter);
  if(closeup)passageiro(h,t);
 }
 void paper(T t,float tm,float shock){
  box(t.at(.02,-.027,-.033),{.579,.712,.026},.024,sea);
  box(t,{.56,.706,.032},.028,0xffefc4);
  box(t.at(0,.539,.041),{.454,.069,.012},.009,0x1ba794);
  for(int i=0;i<3;i++)box(t.at(-.055*(i%2),-.392-i*.084,.041),{.438f-.055f*(i%2),.016,.009},.004,0x72959b);
  for(float side:{-1,1}) {
   T arm=t.at(.529*side,-.14,0).rz(side*(.7+.4*sin(tm*11)+shock*.78));
   tube(arm,{0,0,0},{side*.31f,0,0},.03,0x0e5064);
   ball(arm.at(side*.34,0,0),{.091,.103,.084},mango);
   eyeRig(t.at(.215*side,.124,.04),blink(tm,4.27)*blink(tm,13.45),-.45f,-side*(.19f+shock*.15f),.67f);
   ball(t.at(.36*side,-.025,.046),{.077,.041,.018},gum);
  }
  grin(t.at(0,-.18,.044).scale(.7),.38f+shock*.58f,shock);
  T clip=t.at(-.28,.695,.05).rz(-.28);
  tube(clip,{0,-.144,0},{0,.04,0},.022,coral);
  tube(clip,{0,.04,0},{.073,.04,0},.022,coral);
  tube(clip,{.073,.04,0},{.073,-.09,0},.022,coral);
 }
};
