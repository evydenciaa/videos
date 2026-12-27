// Miniestúdio 3D por CPU, sem janela ou GPU. Coordenadas em metros, Y para cima.
// O palco usa profundidade, normais, luz de recorte, reflexos e oclusão em tela.
#pragma once
#include <algorithm>
#include <cmath>
#include <cstdint>
#include <cstdio>
#include <cstdlib>
#include <vector>
#include <string>
#include <fstream>
#include <iostream>
#ifdef _WIN32
#include <fcntl.h>
#include <io.h>
#endif
using namespace std;
constexpr float pi=3.14159265f;
float sat(float v){return min(1.f,max(0.f,v));}
float soft(float v){v=sat(v);return v*v*(3-2*v);}
float frac(float v){return v-floor(v);}
float sq(float v){return v*v;}
struct V{
 float x=0,y=0,z=0;
 V operator+(V a)const{return {x+a.x,y+a.y,z+a.z};}
 V operator-(V a)const{return {x-a.x,y-a.y,z-a.z};}
 V operator*(float s)const{return {x*s,y*s,z*s};}
 V operator*(V a)const{return {x*a.x,y*a.y,z*a.z};}
 float dot(V a)const{return x*a.x+y*a.y+z*a.z;}
 V cross(V a)const{return {y*a.z-z*a.y,z*a.x-x*a.z,x*a.y-y*a.x};}
 float len()const{return sqrtf(dot(*this));}
 V unit()const{return *this*(1/max(1.e-8f,len()));}
};
V mix(V a,V b,float t){return a+(b-a)*t;}
V rgb(int k){return V{float((k>>16)&255),float((k>>8)&255),float(k&255)};}
const V X{1,0,0},Y{0,1,0},Z{0,0,1},white{255,255,255};
struct T{
 V o{},x=X,y=Y,z=Z;
 V vec(V v)const{return x*v.x+y*v.y+z*v.z;}
 V pos(V p)const{return o+vec(p);}
 T at(float a,float b,float c)const{return {pos({a,b,c}),x,y,z};}
 T rx(float a)const{return {o,x,y*cosf(a)+z*sinf(a),z*cosf(a)-y*sinf(a)};}
 T ry(float a)const{return {o,x*cosf(a)-z*sinf(a),y,z*cosf(a)+x*sinf(a)};}
 T rz(float a)const{return {o,x*cosf(a)+y*sinf(a),y*cosf(a)-x*sinf(a),z};}
 T scale(float a)const{return {o,x*a,y*a,z*a};}
};
struct P {float x,y,d; V color;};
struct Pix {V c;float d;};
struct Stage {
 int w,h; float focal,focus; V eye,right,up,front;
 vector<Pix> zbuf;
 vector<uint8_t> result;
 V sun=V{-.56f,.81f,.52f}.unit();
 Stage(int W):w(W),h(W*16/9),zbuf(w*h),result(w*h*3){}
 void camera(V from,V target,float lens,float roll=0) {
  eye=from;front=(target-eye).unit();focus=(target-eye).len();focal=w*lens;
  V r=front.cross(Y).unit(), u=r.cross(front);right=r*cosf(roll)+u*sinf(roll);up=right.cross(front);
  for(int y=0;y<h;y++) {
   V sky=mix(rgb(0x43bdea),rgb(0xffeed4),sat(y*1.7f/h));
   fill_n(zbuf.begin()+w*y,w,Pix{sky,1000});
  }
 }
 P project(V a,V n,V color,float gloss){
  V v=a-eye;float d=v.dot(front),f=focal/max(.001f,d);
  float u=v.dot(right)*f+w*.5f,b=h*.5f-v.dot(up)*f;
  if(gloss>=0){
   V vv=v.unit()*-1; n=n.unit();
   float lam=sat(n.dot(sun)*.76f+.24f), sky=sat(n.y*.5f+.5f);
   float edge=1-sat(vv.dot(n)), rim=sq(edge)*(.25f+.75f*sky);
   V r=n*(2*n.dot(vv))-vv;
   float shine=sat((r.dot(sun)-.74f)*3.85f);
   float line=soft((r.y-.32f)*9)*soft((.69f-r.y)*12)*(.35f+.65f*sat(-r.z));
   float band=soft((r.y+.16f)*16)*soft((.05f-r.y)*15);
   float spark=shine*shine;
   color=color*(V{.54f,.60f,.69f}+V{.47f,.39f,.28f}*lam+V{.11f,.09f,.09f}*sky)+
     V{255,231,181}*(gloss*(spark*spark*.58f+line*.21f+band*.09f))+
     V{151,211,250}*(rim*(.29f+gloss*.33f));
   color=mix(color,rgb(0xffeeda),sat((d-focus-1)*.025f));
  }
  return {u,b,d,color};
 }
 void tri(P a,P b,P c) {
  if(min({a.d,b.d,c.d})<.04f)return;
  int l=max(0,int(floor(min({a.x,b.x,c.x})))),r=min(w-1,int(ceil(max({a.x,b.x,c.x}))));
  int t=max(0,int(floor(min({a.y,b.y,c.y})))),bt=min(h-1,int(ceil(max({a.y,b.y,c.y}))));
  if(l>r||bt<t)return;
  float s=b.x-a.x,v=b.y-a.y,m=c.x-a.x,n=c.y-a.y;
  float det=s*n-v*m;if(fabsf(det)<1e-5f)return;
  float dx=n/det,ex=-v/det,dy=-m/det,ey=s/det;
  float z1=b.d-a.d,z2=c.d-a.d;V c1=b.color-a.color,c2=c.color-a.color;
  for(int y=t;y<=bt;y++){
   float e=(l-a.x)*dx+(y-a.y)*dy,g=(l-a.x)*ex+(y-a.y)*ey;
   Pix* row=zbuf.data()+w*y;
   for(int x=l;x<=r;x++,e+=dx,g+=ex){
    if(e<-.00008f||g<-.00008f||e+g>1.00008f)continue;
    float z=a.d+e*z1+g*z2;
    if(z<row[x].d)row[x]={a.color+c1*e+c2*g,z};
   }
  }
 }
 template<typename F> void grid(int a,int b,F vertex){
  P prev[130],now[130];
  for(int j=0;j<=b;j++){
   for(int i=0;i<=a;i++)now[i]=vertex(float(i)/a,float(j)/b);
   if(j)for(int i=0;i<a;i++){
    tri(prev[i],prev[i+1],now[i]);tri(now[i],prev[i+1],now[i+1]);
   }
   copy_n(now,a+1,prev);
  }
 }
 void ball(T tr,V radius,int col,float gloss=.44f,int res=24) {
  V clr=rgb(col);
  grid(res,res/2,[&](float u,float v){
   float el=pi*(v-.5f),a=u*pi*2;V n{cosf(a)*cosf(el),sinf(el),sinf(a)*cosf(el)};
   return project(tr.pos(radius*n),tr.vec({n.x/radius.x,n.y/radius.y,n.z/radius.z}),clr,gloss);
  });
 }
 void box(T tr,V d,float bevel,int col,float gloss=.2f){
  V clr=rgb(col);bevel=min({d.x*.98f,d.y*.98f,d.z*.98f,bevel});
  V core=d-V{bevel,bevel,bevel};
  auto vtx=[&](V point){
   V p=point*d;V c{clamp(p.x,-core.x,core.x),clamp(p.y,-core.y,core.y),clamp(p.z,-core.z,core.z)};
   V n=(p-c).unit();return project(tr.pos(c+n*bevel),tr.vec(n),clr,gloss);
  };
  for(int face=0;face<6;face++){
   int ax=face%3;V axis[3]={X,Y,Z};V norm=axis[ax]*(face<3?1.f:-1.f);
   V u=axis[(ax+1)%3],v=axis[(ax+2)%3];
   if(tr.vec(norm).dot(eye-tr.o)<-.1f)continue;
   auto edge=[&](float p,V a){float k=bevel/a.dot(d);return p<.5f?-1+k*p*3:1-k*(1-p)*3;};
   grid(3,3,[&](float i,float j){return vtx(norm+u*edge(i,u)+v*edge(j,v));});
  }
 }
 void tube(T tr,V a,V b,float r,int col,float gloss=.2f){
  V m=(b-a).unit(),u=m.cross(abs(m.z)<.85?Z:Y).unit(),v=m.cross(u);
  grid(14,1,[&](float i,float j){V n=u*cosf(i*pi*2)+v*sinf(i*pi*2);
   return project(tr.pos(mix(a,b,j)+n*r),tr.vec(n),rgb(col),gloss);});
  for(auto p:{a,b})ball(tr.at(p.x,p.y,p.z),{r,r,r},col,gloss,12);
 }
 void output(){
  int r1=max(1,w/100),r2=max(2,w/47);
  #pragma omp parallel for schedule(static)
  for(int i=0;i<w*h;i++){
   int x=i%w,y=i/w; Pix a=zbuf[i]; V c=a.c;
   if(x>=r2&&x<w-r2&&y>=r2&&y<h-r2) {
    float cover=0;
    int steps[6]={r1,r1*w,r1*w+r1,r1*w-r1,r2,r2*w};
    for(int s:steps){
     float a1=a.d-zbuf[i+s].d,a2=a.d-zbuf[i-s].d;
     if(a1+a2>.015f) cover+=sat(min(a1+a2,.39f)*13.f)*sat(1.32f-(a1+a2)*1.15f);
    }
    c=c*(1-.045f*cover);
    float b=sat((a.d-focus-1.5f)*.42f);
    if(b>0) {
     int k=max(1,int(w*.006f*b));
     V sum=c;int n=1;
     for(int dx:{-k,0,k})for(int dy:{-k,0,k}){
      auto &p=zbuf[i+dy*w+dx];if(p.d>focus+.7f){sum=sum+p.c;n++;}
     }
     c=mix(c,sum*(1.f/n),b);
    }
   }
   float vignette=1-.21f*(sq(float(x)/w-.5f)+sq(float(y)/h-.5f));
   c=c*vignette;
   result[i*3]=clamp(c.x,0.f,255.f);result[i*3+1]=clamp(c.y,0.f,255.f);result[i*3+2]=clamp(c.z,0.f,255.f);
  }
  fwrite(result.data(),1,result.size(),stdout);
 }
};
