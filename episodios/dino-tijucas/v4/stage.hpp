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
// Coordenadas da matéria em metros. Nos sólidos, seguem a pose local.
struct P {float x,y,d; V color; V uvw{}; float grain=0;};
inline float pigment(int x,int y,int z) {
 uint32_t n=(uint32_t(x)*2246822519u)^(uint32_t(y)*3266489917u)^(uint32_t(z)*668265263u);
 n=(n^(n>>15))*0x7feb352du; n^=n>>16;
 return float(n&65535)/65535.f-.5f;
}
inline float fleck(V p) {
 int x=int(floorf(p.x)),y=int(floorf(p.y)),z=int(floorf(p.z));
 float u=soft(p.x-x),v=soft(p.y-y),r=soft(p.z-z);
 auto row=[&](int j,int k){return (1-u)*pigment(x,j,k)+u*pigment(x+1,j,k);};
 return (1-r)*((1-v)*row(y,z)+v*row(y+1,z))+r*((1-v)*row(y,z+1)+v*row(y+1,z+1));
}
struct Pix {V c;float d;};
struct Stage {
 int frame=0,shotId=0;float progress=0,clockT=0;
 float storm=0,night=0,gold=0; V haze=V{251,224,174}; float ceiling=999; int w,h; float focal,focus; V eye,right,up,front;
 vector<Pix> zbuf;
 vector<uint8_t> result;
 V sun=V{-.64f,.79f,.57f}.unit();
 Stage(int W):w(W),h(W*16/9),zbuf(w*h),result(w*h*3){}
 void camera(V from,V target,float lens,float roll=0) {
  eye=from;front=(target-eye).unit();focus=(target-eye).len();focal=w*lens;
  V r=front.cross(Y).unit(), u=r.cross(front);right=r*cosf(roll)+u*sinf(roll);up=right.cross(front);
  for(int y=0;y<h;y++) {
   float gr=soft(float(y)/h*1.64f);
   sun=mix(V{-.61f,.79f,.57f},V{-.98f,.48f,.16f},gold*.88f).unit();
   V sky=mix(mix(rgb(0x1598d2),rgb(0xfff2d2),gr),mix(rgb(0x598ecf),rgb(0xffcb8e),gr),gold);
   sky=mix(sky,mix(rgb(0x435d73),rgb(0xbbced5),gr),storm);
   sky=mix(sky,mix(rgb(0x102351),rgb(0x66609f),gr),night);
   fill_n(zbuf.begin()+w*y,w,Pix{sky,1000});
  }
 }
 P project(V a,V n,V color,float gloss){
  if(a.y>ceiling)return P{0,0,-1,color}; V v=a-eye;float d=v.dot(front),f=focal/max(.001f,d);
  float u=v.dot(right)*f+w*.5f,b=h*.5f-v.dot(up)*f;
  float coat=0;
  if(gloss>=0){
   bool green=(color.y>color.x*1.5f && color.z>color.y*.59f && color.y>84.f);
   bool belly=(color.x==255 && color.y==230 && color.z==182);
   if(green||belly||(color.x==143&&color.y==185))coat=belly?.45f:.74f;
   else if(gloss<=.12f && gloss>0.f)coat=.32f;
   V vv=v.unit()*-1; n=n.unit();
   float lam=sat(n.dot(sun)*.76f+.24f), sky=sat(n.y*.5f+.5f);
   float edge=1-sat(abs(vv.dot(n))), rim=sq(edge)*(.25f+.75f*sky);
   V r=n*(2*n.dot(vv))-vv;
   float shine=sat((r.dot(sun)-.74f)*3.85f);
   float line=soft((r.y-.32f)*9)*soft((.69f-r.y)*12)*(.35f+.65f*sat(-r.z));
   float band=soft((r.y+.16f)*16)*soft((.05f-r.y)*15);
   float spark=shine*shine;
   float back=sq(sat(n.dot(V{.64f,.58f,-.50f})));
   float bounce=sq(sat(-n.y))*.13f;
   if(coat>.5f){
    // Refletor suave de céu. Contraluz âmbar recorta a borda da escultura.
    float edgeLight=(.24f+.76f*edge)*back;
    color=color*V{1.04f,1.02f,1.f}+V{21,26,18}*bounce+V{44,27,10}*edgeLight;
    gloss*=.86f;
    color=mix(color,V{54,213,155},.16*lam*sky);
    color=color+V{48,27,4}*(sq(edge)*sat(-n.x+.55f*n.y)) + V{18,9,2}*(1-sky);
   }
   if(gloss>.58f){
    // Reflexos de árvores e luz do céu no verniz, cromados e vidros.
    float env=.3+.7*soft(5*(r.y+.2f+.07f*sinf(18*r.x+3*r.z)));
    float strip=soft(55*(r.y-.06f))*soft(18*(.20f-r.y));
    float flake=powf(sat(r.dot(sun)),32);
    color=color*(.8f+.22f*env)+V{88,128,155}*((.18f+.63f*sq(edge))*env*gloss)+V{122,166,170}*(strip*gloss*.45f)+V{230,172,109}*flake;
   }
   if(color.y>color.x*1.13f && color.y>color.z*1.3f && n.y>0.f){
    color=color+V{25,20,0}*(.2+.8*back);
   }
   color=color*(V{.365f,.45f,.55f}+V{.69f,.57f,.41f}*lam+V{.14f,.14f,.145f}*sky+V{1,.74f,.41f}*bounce)+
     V{255,231,181}*(gloss*(spark*spark*.58f+line*.21f+band*.09f))+
     V{255,219,128}*(rim*(.18f+gloss*.21f+.46f*sat(-n.x+n.y*.42f)));
   color=color*(V{1,1,1}-V{.17,.115,.03}*storm-V{.39,.35,.13}*night+V{.11,.01,-.085}*gold);
   float kicker=(.34f+1.3f*gold)*(.85f-.5f*night)*(1-.85f*storm);
   color=color+V{91,53,19}*(kicker*back*(.18f+.82f*edge));
   color=color+V{1.f,.70f,.35f}*(64.f*sq(rim)*sat(.7f*n.x+n.y-.5f*n.z)*(1-storm));
   color=mix(color,haze,sat((d-focus-1.1f)*.024f));
  }
  return {u,b,d,color,a,coat};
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
    if(z<row[x].d){
      V col=a.color+c1*e+c2*g;
      if(a.grain>0 && z<focus+4.5f){
       V p=a.uvw+(b.uvw-a.uvw)*e+(c.uvw-a.uvw)*g;
       float coarse=fleck(p*13.f), sand=fleck(p*111.f), pore=pigment(int(p.x*293),int(p.y*293),int(p.z*293));
       float relief=(.066f*coarse+.16f*sand+.095f*pore-.10f*soft((-sand-.25f)*6.f));
       if(a.grain>.65f){
        float yy=p.y*45.f+p.z*13.f;
        float xx=(p.x+.51f*p.z)*42.f+.5f*(int(floorf(yy))&1);
        float i=frac(xx)-.5f,j=frac(yy)-.5f;
        float cell=soft((.26f-i*i-j*j)*10.f);
        relief+=.064f*(cell-.42f)+.112f*cell*j+.08f*coarse;
       }
       col=col*(1.f+a.grain*relief)+V{6,5,3}*(coarse*a.grain);
      }
      row[x]={col,z};
    }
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
   P q=project(tr.pos(radius*n),tr.vec({n.x/radius.x,n.y/radius.y,n.z/radius.z}),clr,gloss);
   q.uvw=radius*n;
   if(col==0xe95726){
    float a=atan2f(n.y,n.x),i=sat(.52f+.37f*sinf(27*a)+.21f*cosf(41*a));
    q.color=mix(rgb(0x8f3821),rgb(0xffbc50),i*(.52-.44*n.y));
   }
   return q;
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
 // Pré-filtro em escala reduzida, separado por profundidade. Uma média
 // normalizada impede que o primeiro plano contamine o fundo da praça.
 vector<V> defocus;
 vector<Pix> tmpLens;
 int lw=0,lh=0;
 void prepareLens(){
  lw=(w+3)/4;lh=(h+3)/4;
  int rad=max(1,int(w*.0044f));
  tmpLens.resize(lw*lh);defocus.resize(lw*lh);
  vector<Pix> line(max(lw,lh));
  for(int y=0;y<lh;y++){
   for(int x=0;x<lw;x++){
    V c{};float z=0;
    for(int j=4*y;j<min(h,4*y+4);j++)for(int i=4*x;i<min(w,4*x+4);i++){
     const Pix &p=zbuf[j*w+i];if(p.d<focus+.64f)continue;
     c=c+p.c;z++;
    }
    line[x]={c,z};
   }
   V sum{};float wt=0;
   for(int i=-rad;i<lw;i++){
    if(i+rad<lw){sum=sum+line[i+rad].c;wt+=line[i+rad].d;}
    if(i>rad){sum=sum-line[i-rad-1].c;wt-=line[i-rad-1].d;}
    if(i>=0)tmpLens[y*lw+i]={sum,wt};
   }
  }
  for(int x=0;x<lw;x++){
   V sum{};float wt=0;
   for(int j=-rad;j<lh;j++){
    if(j+rad<lh){auto &a=tmpLens[(j+rad)*lw+x];sum=sum+a.c;wt+=a.d;}
    if(j>rad){auto &a=tmpLens[(j-rad-1)*lw+x];sum=sum-a.c;wt-=a.d;}
    if(j>=0)defocus[j*lw+x]=sum*(1.f/max(wt,1.f));
   }
  }
 }
 void output(){
  prepareLens();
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
    c=c*(1-.077f*cover);
   }
   float blur=soft((a.d-focus-.9f)*.39f);
   if(blur>0){
    float px=max(0.f,x*.25f-.375f),py=max(0.f,y*.25f-.375f);
    int ix=int(px),iy=int(py),jx=min(ix+1,lw-1),jy=min(iy+1,lh-1);
    V nearRow=mix(defocus[iy*lw+ix],defocus[iy*lw+jx],px-ix);
    V farRow=mix(defocus[jy*lw+ix],defocus[jy*lw+jx],px-ix);
    c=mix(c,mix(nearRow,farRow,py-iy),blur*.945f);
   }
   float u=float(x)/w,v=float(y)/h;
   float vignette=1-.456f*(sq(u-.5f)+sq(v-.45f));
   float sunbeam=sat(1.f-1.7f*sq(u-.05f)-3.1f*sq(v-.2f));
   float wrap=sq(sunbeam)*(.12f+.88f*gold)*(1.f-night)*(1.f-storm);
   c=c+V{34,16,6}*(wrap*(.28f+.72f*sat((a.d-focus+1.f)*.37f)));
   // Curva de contraste e ombro suave nas altas luzes, preservando o branco.
   auto grade=[](float k){
    k=(k-98.f)*1.065f+100.f;
    if(k>215.f)k=215.f+(k-215.f)/(1.f+.012f*(k-215.f));
    return k;
   };
   c={grade(c.x)+2.f,grade(c.y)+2.5f,grade(c.z)+4.f};
   float toe=sat((136.f-c.y)*.0082f);
   c=c*vignette+V{3.5f,7,10}*toe;
   float flare=soft(1.f-1.7f*sq(u-.98f)-2.95f*sq(v-.11f))*(1-storm)*(1-night);
   c=c+V{34,18,6}*sq(flare)*(.29+.88*gold);
   float tint= (c.x+c.y+c.z)*.3333f;
   c=(c-V{tint,tint,tint})*1.025f+V{tint,tint,tint};
   result[i*3]=clamp(c.x,0.f,255.f);result[i*3+1]=clamp(c.y,0.f,255.f);result[i*3+2]=clamp(c.z,0.f,255.f);
  }
  fwrite(result.data(),1,result.size(),stdout);
 }
};

constexpr int leaf=0x147868, jade=0x159879, pine=0x09473e, moss=0x71c989, warm=0xffe6b6, cream=0xfff8da, coal=0x251b32;
float smooth(float a,float b,float t){return soft((t-a)/(b-a));}
float bell(float t,float c,float r){return expf(-sq((t-c)/r));}
float hashf(int k){unsigned int s=k;s=(s^61u)^(s>>16u);s+=s<<3u;s^=s>>4u;s*=0x27d4eb2du;s^=s>>15u;return (s&65535)/65535.f;}
int blend(int a,int b,float t){V c=mix(rgb(a),rgb(b),sat(t));return int(c.x)*65536+int(c.y)*256+int(c.z);}
V bez(V a,V b,V c,V d,float t){float q=1-t;return a*(q*q*q)+b*(3*q*q*t)+c*(3*q*t*t)+d*(t*t*t);}
T basal(V a,V b,V axis=X){V y=(b-a).unit(),z=axis.cross(y).unit();if(z.len()<.1)z=Y.cross(y).unit();return T{a,y.cross(z),y,z};}
