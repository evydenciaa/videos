#pragma once
#include "stage.hpp"
#include <stdexcept>

// O passageiro é uma fotografia de arquivo, sem animação facial. A câmera,
// o banco e o retrato compartilham as coordenadas de suspensão da carroceria.
struct Janela:Stage {
 using Stage::Stage;
 static bool windowShot(float t){return t>=14.21f&&t<15.86f;}
 void contatoPneu(T carro,float lado,float eixo){
  // A sombra estreita toca a banda de rodagem e conserva o grão do chão.
  V base=carro.pos({lado*.953f,.001f,eixo});
  int l=w,r=0,a=h,b=0;
  for(float dx:{-.39f,.39f})for(float dz:{-.61f,.61f}){
   P q=project(base+carro.vec({dx,0,dz}),Y,{},-1);
   if(q.d<=.02f)return;
   l=min(l,int(q.x)-2);r=max(r,int(q.x)+2);a=min(a,int(q.y)-2);b=max(b,int(q.y)+2);
  }
  float k=1/carro.x.dot(carro.x);
  for(int j=max(0,a);j<min(h,b);j++){
   V row=front+up*((h*.5f-j)/focal);
   for(int i=max(0,l);i<min(w,r);i++){
    V ray=row+right*((i-w*.5f)/focal);
    if(ray.y>=-.0001f)continue;
    float d=-eye.y/ray.y;
    Pix &ground=zbuf[j*w+i];
    if(abs(ground.d-d)>.02f)continue;
    V p=eye+ray*d-base;
    float rr=sq(p.dot(carro.x)*k/.39f)+sq(p.dot(carro.z)*k/.61f);
    ground.c=ground.c*(1-.52f*soft(1-rr)-.29f*soft(1-rr*4.5f));
   }
  }
 }
 void cabine(T frame){
  // Janelas e teto usam a mesma silhueta curva dos planos abertos. A malha
  // fica vazada na lateral da câmera e revela o interior atrás da moldura.
  auto shell=[&](T m,V radii,int c,float gloss){
   grid(112,56,[&](float u,float v){
    float a=u*2*pi,e=(v-.5f)*pi;
    V n{cosf(a)*cosf(e),sinf(e),sinf(a)*cosf(e)};
    V p=radii*n;
    V local=p+V{0,(m.o-frame.o).dot(frame.y)/frame.y.dot(frame.y),-.18f};
    if(local.x>0 && local.y>1.085f && local.y<1.84f &&
       local.z>-.456f && local.z<.88f-.32f*(local.y-1.1f))
      return P{0,0,-1,{}};
    return project(m.pos(p),m.vec({n.x/radii.x,n.y/radii.y,n.z/radii.z}),rgb(c),gloss);
   });
  };
  shell(frame.at(0,1.1,-.18),{.846,.854,1.154},butter,.65f);
  shell(frame.at(0,1.334,-.18),{.841,.562,1.086},0x123349,.85f);
  // Revestimento, encosto, costuras e reflexo frio do vidro traseiro.
  box(frame.at(.035,1.35,.016),{.29,.41,.682},.105,0x102538,.05);
  box(frame.at(.455,1.1,.126),{.267,.137,.634},.077,0x1e2f3a,.08);
  tube(frame,{.683,1.186,-.379},{.683,1.186,.711},.018,0x33444d,.13);
  box(frame.at(.41,1.23,-.152).rx(-.123),{.255,.275,.15},.095,0x804431,.16);
  box(frame.at(.455,1.535,-.212).rx(-.123),{.17,.106,.099},.068,0x9d5842,.17);
  for(int i=0;i<3;i++)
   tube(frame,{.646f,1.23f+i*.063f,-.23f},{.646f,1.23f+i*.063f,-.1f},.006,0x643827,.13);
  box(frame.at(.552,1.46,-.663).rz(.16),{.12,.34,.259},.103,0x123549,.76);
  for(int j=0;j<2;j++)
   tube(frame,{.716f,1.297f,-.799f+.085f*j},{.69f,1.65f,-.673f+.085f*j},j?.006:.017,0x438998,.53);
  // Juntas de borracha escuras, friso de marfim e montantes arredondados.
  auto edge=[&](V a,V b,float r){
   tube(frame,a,b,r,0x10212c,.11);
   tube(frame,a+V{.023f,0,0},b+V{.023f,0,0},r*.77,0xffe8ad,.61);
  };
  edge({.837,1.105,-.466},{.687,1.808,-.437},.065);
  edge({.687,1.808,-.437},{.635,1.806,.559},.063);
  edge({.635,1.806,.559},{.795,1.12,.822},.07);
  // A porta, mais próxima da câmera, cobre a parte inferior do retrato.
  box(frame.at(.811,.85,.127),{.111,.271,.641},.084,0xf54b2c,.86);
  tube(frame,{.883,1.119,-.5},{.883,1.119,.762},.038,0x2b2831,.11);
  tube(frame,{.927,1.098,-.5},{.927,1.098,.742},.021,0xf5cca1,.78);
  tube(frame,{.927,1.039,-.503},{.927,1.039,.746},.009,0xff9d5f,.63);
  for(float k:{-.435f,.681f})tube(frame,{.92f,.707f,k},{.92f,1.059f,k},.007,0x9a342a,.08);
  box(frame.at(.927,.934,-.254),{.009,.042,.113},.008,0x8e3328,.16);
  tube(frame,{.956,.937,-.327},{.956,.937,-.161},.021,metal,.9);
  tube(frame,{.86,1.106,.682},{1.016,1.265,.789},.02,metal,.84);
  ball(frame.at(1.039,1.275,.795),{.125,.087,.056},butter,.81,48);
 }
 void passageiro(T frame,float t){
  constexpr int W=512,H=640;
  static const vector<uint8_t> photo=[](){
   vector<uint8_t> raw(512*640*4);
   ifstream f("som/retrato.rgba",ios::binary);
   if(!f.read((char*)raw.data(),raw.size()))throw runtime_error("retrato.rgba ausente ou incompleto");
   return raw;
  }();
  // O movimento breve vem da inclinação do tronco e da suspensão do carro.
  float lean=smooth(14.23f,14.64f,t),accent=bell(t,15.08f,.157f);
  float slide=.765f+.235f*lean+.039f*accent-.048f*smooth(15.57f,15.9f,t);
  T p=frame.at(slide,1.424f+.035f*lean+.021f*accent+.009f*sinf(8*t),.142f)
           .ry(1.197f-.045f*lean).rx(.115f+.11f*lean).rz(.055f-.092f*lean+.032f*accent);
  V n=p.z.unit(),xaxis=p.x.unit(),yaxis=p.y.unit(),origin=p.o-eye;
  float sy=p.y.len()*1.07f,sx=sy*.8f,d0=origin.dot(n);
  int left=w,top=h,r=0,b=0;
  for(float a:{-.5f,.5f})for(float q:{-.5f,.5f}){
   P corner=project(p.o+xaxis*(sx*a)+yaxis*(sy*q),n,{},-1);
   left=min(left,int(corner.x)-2);r=max(r,int(corner.x)+2);
   top=min(top,int(corner.y)-2);b=max(b,int(corner.y)+2);
  }
  // Projetar o peitoril no mesmo espaço da fotografia. Os ombros passam
  // por trás da borracha mesmo quando o rosto se projeta para fora.
  V rim=frame.pos({.891f,1.131f,.12f})-eye;
  float sillDepth=rim.dot(frame.x),invScale=1.f/frame.y.dot(frame.y);
  // Interseção em perspectiva e amostragem bilinear com alfa pré-multiplicado.
  for(int j=max(0,top);j<min(h,b);j++){
   V row=front+up*((h*.5f-j)/focal);
   for(int i=max(0,left);i<min(w,r);i++){
    V ray=row+right*((i-w*.5f)/focal);
    float depth=d0/ray.dot(n);
    V pos=ray*depth-origin;
    float u=.5f+pos.dot(xaxis)/sx,v=.5f-pos.dot(yaxis)/sy;
    if(u<=0||u>=1||v<=0||v>=1)continue;
    // Ombros recuam para dentro da cabine. O peitoril e o retrovisor são
    // sólidos no mesmo buffer de profundidade e ocultam a base da foto.
    float clearance=(ray*(sillDepth/ray.dot(frame.x))-rim).dot(frame.y)*invScale;
    if(clearance<=0)continue;
    depth+=sy*(.133f*soft((v-.62f)/.39f)+.109f*sq(u-.5f));
    Pix &dst=zbuf[j*w+i];if(depth>=dst.d)continue;
    float x=u*(W-1),y=v*(H-1),a=x-int(x),q=y-int(y);
    int offset=(int(y)*W+int(x))*4;
    float alpha=0;V color{};
    auto tap=[&](int k,float weight){
     const uint8_t* c=photo.data()+offset+4*k;
     float m=weight*(c[3]/255.f);alpha+=m;
     color=color+V{float(c[0]),float(c[1]),float(c[2])}*m;
    };
    tap(0,(1-a)*(1-q));tap(1,a*(1-q));tap(W,(1-a)*q);tap(W+1,a*q);
    if(alpha<.003f)continue;
    float shade=1-.31f*soft((v-.65f)/.24f)-.15f*(1-lean)-.18f*soft((.073f-clearance)/.073f);
    float warmEdge=soft((.33f-u)/.31f)*(.4f+.6f*soft((.78f-v)*2));
    color=color*V{1.045f,1.008f,.955f}*shade+V{24,16,6}*(warmEdge*alpha);
    float feather=soft(min(min(u,1-u)*50,min(v,1-v)*64))*soft(clearance/.008f);
    dst.c=color*feather+dst.c*(1-alpha*feather);
    if(alpha*feather>.47f)dst.d=depth;
   }
  }
 }
};
