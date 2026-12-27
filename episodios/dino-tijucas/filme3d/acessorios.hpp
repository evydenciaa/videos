#pragma once
#include "elenco.hpp"
struct Atelier:World{
 using World::World;
 float t=0,amp=0,oo=0;
 float span(float a,float b){return smooth(a,b,t);}
 float win(float a,float b,float d=.35){return span(a,a+d)-span(b-d,b);}
 float bump(float c,float d=.22){return bell(t,c,d);}
 void orb(T tr,float r,int col,float shiny=.17,int n=18){ball(tr,{r,r,r},col,shiny,n);}
 void ell(T tr,float a,float b,float c,int col,float shiny=.17,int n=20){ball(tr,{a,b,c},col,shiny,n);}
 void pole(T tr,V a,V b,float r,float rr,int col,float gloss=.16f,int n=10){
   T ax=basal(a,b);
   grid(n,1,[&](float u,float v){float j=u*2*pi;V k=ax.x*cosf(j)+ax.z*sinf(j);return project(tr.pos(mix(a,b,v)+k*(r+(rr-r)*v)),tr.vec(k+ax.y*((r-rr)/max(.0001f,(a-b).len()))),rgb(col),gloss);});
 }
 void limb(T tr,V a,V b,float r,float rr,int col,int n=12){
   pole(tr,a,b,r,rr,col,.16,n);orb(tr.at(a.x,a.y,a.z),r,col,.16,n);orb(tr.at(b.x,b.y,b.z),rr,col,.16,n);
 }
 void curve(T tr,V a,V b,V c,V d,float r,float rr,int col,int div=16,float gl=.2,int n=10){
  grid(n,div,[&](float u,float v){float j=u*2*pi;V p=bez(a,b,c,d,v);T ax=basal(bez(a,b,c,d,v-.001),bez(a,b,c,d,v+.001),Z);V k=ax.x*cosf(j)+ax.z*sinf(j);return project(tr.pos(p+k*(r+(rr-r)*v)),tr.vec(k),rgb(col),gl);});
 }
 void lamp(T b){
  pole(b,{0,0,0},{0,3.42,0},.05,.034,0xf3ebd2);
  ell(b.at(0,3.45,0),.273,.13,.273,0xffe291,-1);
  ell(b.at(0,3.52,0),.33,.061,.33,cream);
  ell(b.at(0,3.57,0),.21,.052,.21,0x1b6b72);
 }
};
