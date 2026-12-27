#pragma once
#include "figurantes.hpp"
struct Scenes:Actors{
 using Actors::Actors;
 void plant(T tr,int i){
  for(int j=0;j<7;j++){
   T b=tr.ry(j*2.399f).rz(.45+.147*j+.088*sinf(t*3+i));
   V a{0,0,0},p{0,.95,0};
   grid(6,5,[&](float u,float v){
    V x{(.5f-u)*.44f*sinf(v*pi),v,-v*v*.411f-.044f*cosf(pi*u*2)};
    return project(b.pos(x),b.vec({0,.51,1}),rgb(blend(0x135243,0xacdd3b,sat(v*.81f-.22f+hashf(i+41*j)*.51f))),.02);});
  }
 }
 void drive(){
  float a=span(9.2,11.7),b=span(11.7,14.18);
  float z=(t-12)*5.35,x=1.05*sinf(z*.34);
  T car=T{}.at(x,0,z).ry(.343*cosf(z*.34)).scale(.78);
  V eye={x+3.8f-2.5f*a,6.4f-4.43f*a,z+5.19f-.99f*a};
  V aim={x,.51f,z-.34f};
  if(t>=11.69f){eye={x-2.2f-.69f*b,1.2f+.926f*b,z+3.47f+.61f*b};aim={x,1.32f,z};}
  float lens=1.23f,roll=.016f*sin(t*6.72f)+.061f*cos(t*3.54f);
  if(windowShot(t)){
   // Travelling paralelo à porta. O eixo acompanha as curvas da estrada.
   float q=span(14.23f,15.84f),push=span(14.27f,14.98f);
   float theta=1.05f+.23f*q,dist=3.68f-1.02f*push+.11f*span(15.44f,15.87f);
   V focusDoor{.91f,1.315f+.07f*push+.017f*sinf(14*t),.258f-.114f*q};
   aim=car.pos(focusDoor);
   eye=car.pos(focusDoor+V{dist*sinf(theta),.38f-.26f*q,dist*cosf(theta)});
   lens=1.55f+.044f*push;
   roll=-.017f+.027f*q+.004f*cosf(t*6.7f);
  }else if(t>=15.86f){
   // A identificação de Vailati entra em outro enquadramento.
   float v=span(15.86f,17.27f);
   eye={x-1.28f-1.16f*v,1.37f+.55f*v,z+4.87f-.34f*v};
   aim={x,1.30f,z+.37f};
  }
  camera(eye,aim,lens,roll);
  env(false,true);
  bug(car,t,0,0,0,16.2);
  for(int j=-4;j<5;j++)for(int s:{-1,1}){
   float k=(int(floor(z/2.7)+j))*2.7f;
   if(k>eye.z-.45f)continue;
   T post=T{}.at(s*2.44+1.05*sin(.34*k),0,k);
   box(post.at(0,.31,0),{.07,.32,.07},.02,cream);box(post.at(0,.5,0),{.072,.058,.072},.01,0xd04b32);
  }
 }
 void mato(){
  float a=span(17.25,18.93),b=span(18.97,19.92),c=span(20.14,21.58);
  camera({-1.04f+1.22f*a+1.19f*b,1.27f+.61f*a-.19f*b,6.8f-2.28f*a-.63f*b+1.71f*c},{0,1.64f+.18f*b,0},1.34f-.36f*c,.035*sinf(t*4));
  env(true);
  T floor=T{}.ry(.45-.68*c).scale(.68);
  stone=true;act();reptile(floor);stone=false;
  for(int s:{-1,1})for(int i=0;i<6;i++){
   T tr=T{}.at(s*(.75+.34*i),0,1.1+.14*cos(i)).scale(.77+.52*hashf(i*s+7));
   plant(tr,i+21);
  }
  if(t<19.2)for(int s:{-1,1}){
   T v=T{}.at(-.28+s*(.277+1.63*a),.07,3.41).scale(2.27).rz(-s*.45f*a);
   plant(v,s);
  }
 }
 void cheque(){
  float k=span(21.6,22.64),fly=span(24.49,26.51);
  T g;
  camera({1.87f-2.63f*k,3.51f-2.56f*fly,1.55f+.16f*sin(t*3)+1.4f*fly},{0,.06f+.78f*fly,.1f},1.24f+.26f*fly,.071f*sinf(t*2.3f));
  for(int j=-11;j<=11;j++){
   box(g.at(0,-.094,j*.634),{9,.093,.315},.015,blend(0x703628,0xcf6a3b,.42f+hashf(j+25)*.39),.08);
   for(int i=0;i<5;i++)box(g.at(1.42*sin(i*13+j),0,j*.634+i*.093-.185),{.36f+.14f*i,.003,.005},.002,0xa75930,.08);
  }
  for(int j=0;j<4;j++){
    T b=g.at(-1.37,.055+.098*j,-.96).ry(.72+.166*cosf(j*3.3));
    box(b,{.448,.041,.671},.014,cream);
    for(int i:{-1,1})box(b.at(0,.045*i,0),{.46,.006,.682},.005,j%2?0x116961:0xce392a);
  }
  T cup=g.at(1.22,0,-1.21);
  pole(cup,{0,0,0},{0,.54,0},.22,.28,0xffc633,.166,32);
  ell(cup.at(0,.539,0),.28,.028,.28,cream);
  ell(cup.at(0,.563,0),.248,.019,.248,0x3a161a);
  curve(cup,{.18,.477,0},{.56,.52,0},{.56,.01,0},{.18,.114,0},.042,.042,0xffc633);
  T note=g.at(.044*sin(t*7)*fly,.04+.89*fly,.13+.61*fly).ry(-.13+.08*k+.22*fly).rx(-.028+1.27*fly).rz(-.13*fly+.073*fly*sin(t*5));
  box(note,{.931,.021,.435},.014,0xfff1b3,.025);
  box(note.at(-.828,.022,0),{.085,.004,.427},.002,0x038983);
  for(int s:{-1,1}){
   box(note.at(.03,.027,.384*s),{.85,.004,.008},.002,0x128375);
   box(note.at(.863*s,.027,0),{.008,.004,.39},.002,0x128375);
  }
  box(note.at(-.463,.028,-.256),{.227,.003,.046},.003,0x258576);
  box(note.at(.59,.028,-.248),{.225,.004,.093},.003,0x85caaa);
  for(int i=0;i<3;i++)box(note.at(.024,.027,.118*i-.098),{.695,.004,.009},.003,0x669a7b);
  float prog=span(22.29,24.33);
  for(int j=0;j<8;j++)if(j<8*prog)box(note.at(-.558+.158*j,.034,.048),{.062f,.003,.013},.001,0x204053);
  T pen=note.at(-.61+1.2*prog,.042+.055*abs(sin(21*t))+span(24.29,24.99)*2,.058+.021*sinf(40*t)).rz(-.41f-.083*sin(t*15)).rx(-.33);
  pole(pen,{0,0,0},{0,.21,0},.006,.061,0xffae29,.61);
  pole(pen,{0,.21,0},{0,1.16,0},.061,.067,0x143249,.36,20);
  for(float p:{.22f,.91f,1.14f})pole(pen,{0,p-.023f,0},{0,p+.023f,0},.069,.069,mango,.6);
 }
 void cage(){
  // Construção em camadas a partir da mesma curva da malha final.
  T g;
  int c=0x773f2b;
  auto ring=[&](V p,float rad,float s=1){
    for(int k=0;k<14;k++){
     float a=k*2*pi/14,b=(k+1)*2*pi/14;
     pole(g,p+V{rad*cosf(a),0,rad*sinf(a)*s},p+V{rad*cosf(b),0,rad*sinf(b)*s},.016,.016,c,.36,6);
    }
  };
  float up=span(26.52,28.62)*4.55,finish=span(28.39,31.25)*4.4f;
  for(float k:{-1,1}){
   V p{k*.464f,0,.12};
   for(int j=0;j<4;j++)ring(p+V{0,.217f*j+.084f,0},.176f);
   for(float q:{-.14f,.14f})pole(g,p+V{q,0,0},p+V{q,1.14f,0},.024,.024,c);
   if(up>1.7f){
    tube(g,{k*.38f,1.81,.045},{.85f*k,1.79,.17},.048,c);
    tube(g,{.85f*k,1.79,.17},{1.19f*k,2.02,.53},.029,c);
   }
  }
  curve(g,{0,.91f,-.19f},{.83f,-.19f,-.88f},{2.84f,.31f,.13f},{3.5f,.091f,1.46f},.065,.02,c);
  for(int j=0;j<22;j++){
   float u=j/21.f;V a=neck(u);
   if(a.y>up||a.y<finish-.04)continue;
   ring(a,radius(u)*.88f);
   if(j<21)for(int i=0;i<6;i++){
     V dir={sinf(i*pi/3),0,cosf(i*pi/3)};
     pole(g,a+dir*(.88*radius(u)),neck(u+1/21.f)+dir*(radius(u+1/21.f)*.88),.014,.014,0x553322,.26,6);
   }
  }
  for(int j=0;j<5;j++)if(.42+j*.205>finish)ring({0,.49f+j*.205f,0},.327f+.084f*j);
  if(up>3.87){
   ring(head+V{0,0,.28},.369,1.9);
   ring(head+V{0,.17,.28},.284,1.9);
   ring(head+V{0,-.17,.28},.294,1.9);
  }
  if(finish>.01f){
   ceiling=finish;reptile(g);ceiling=999;
   T tool=g.at(.74*sin(10*t),finish,.832).rz(.037+.19*cos(8*t));
   limb(tool,{-.42,0,0},{.42,0,0},.113,.114,cream,22);
   tube(tool,{.49,0,0},{.59,-.33,0},.021,0x213548);
   limb(tool,{.59,-.33,0},{.62,-.74,0},.046,.046,0xf7522d);
  }
 }
 void build(){
  float a=span(26.55,28.63),b=span(28.65,31.55);
  float angle=1.15f-1.83f*span(26.55,31.9);
  float distance=3.62+1.55*a-.85*b;
  camera({distance*sinf(angle),1.15f+1.74f*a+.44f*b,distance*cosf(angle)},{.19f,1.41f+.67f*a+.566f*b,.23},1.15f,.028*sin(t*4));
  env();
  if(t<31.32){head={0,3.92f,.33f};shrug=.12;turn=0;tilt=.15;tiltHead=0;blinkV=1;amp=0;}
  if(t<31.22)cage();else reptile(T{});
  if(t<28.37){
    float k=abs(sinf((t-26.61)*pi*1.8));
    T hm=T{}.at(.41,.88+.6f*span(26.6,28.4)+.77*k,.74).ry(.52).rz(-.32-.92*k);
    box(hm,{.257,.107,.105},.03,0x455567,.4);
    limb(hm,{0,-.088,0},{0,-.694,0},.045,.059,0x992b19);
  }
 }
 void confetti(){
  for(int j=0;j<105;j++){
   float x=5.6*(hashf(j*46)-.5f),q=frac(hashf(j+72)*1.2f+(t-41.15f)*.43f);
   T m=T{}.at(x+.135*sin(7*t+j),5.23-5.5*q,hashf(14+j)*2.06-.11).ry(t*6+j*7).rz(t*7+j);
   int cols[]={0xfc4e23,0xffc037,0x68d6f2,0xea267a,0xcaf369};
   box(m,{.038,.063,.004},.002,cols[j%5],.22);
  }
 }
};
