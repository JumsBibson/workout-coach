#include <math.h>
#include <stdlib.h>
#include <string.h>
typedef struct{float type,grp,k,a[3],b[3],ra,rb,R[9],amp;}P; // 21 floats
typedef struct{float c[3],r,k,parent;}Gp;
static inline float smin(float a,float b,float k){if(k<1e-4f)return a<b?a:b;float h=k-fabsf(a-b);if(h<0)h=0;return (a<b?a:b)-h*h/(4*k);}
static float prim(const P*q,const float*p){float d0=p[0]-q->a[0],d1=p[1]-q->a[1],d2=p[2]-q->a[2];int t=(int)q->type;
 if(t==0){float bx=q->b[0]-q->a[0],by=q->b[1]-q->a[1],bz=q->b[2]-q->a[2],L=bx*bx+by*by+bz*bz+1e-6f,h=(d0*bx+d1*by+d2*bz)/L;h=h<0?0:h>1?1:h;float x=d0-bx*h,y=d1-by*h,z=d2-bz*h;return sqrtf(x*x+y*y+z*z)-(q->ra+(q->rb-q->ra)*h);}
 const float*R=q->R;float x=R[0]*d0+R[1]*d1+R[2]*d2,y=R[3]*d0+R[4]*d1+R[5]*d2,z=R[6]*d0+R[7]*d1+R[8]*d2;
 if(t==1){float a=x/q->b[0],b=y/q->b[1],c=z/q->b[2],k0=sqrtf(a*a+b*b+c*c)+1e-6f;a/=q->b[0];b/=q->b[1];c/=q->b[2];float k1=sqrtf(a*a+b*b+c*c)+1e-6f;return k0*(k0-1)/k1;}
 if(t==2){float ax=fabsf(x)-q->b[0],ay=fabsf(y)-q->b[1],az=fabsf(z)-q->b[2],m=fmaxf(ax,fmaxf(ay,az));ax=ax>0?ax:0;ay=ay>0?ay:0;az=az>0?az:0;return sqrtf(ax*ax+ay*ay+az*az)+(m<0?m:0)-q->ra;}
 {float r=sqrtf(x*x+y*y)-q->ra,h=fabsf(z)-q->rb,m=fmaxf(r,h);r=r>0?r:0;h=h>0?h:0;return sqrtf(r*r+h*h)+(m<0?m:0)-.08f;}}
static float map(const P*pr,int n,const Gp*g,int ng,const float*p,int*wp,int*wg){float D[32];for(int i=0;i<ng;i++)D[i]=1e3f;float bd=1e9f;for(int i=0;i<n;i++){int gi=(int)pr[i].grp;float d=prim(pr+i,p);if(pr[i].amp>0&&d<.8f){float s=sinf(p[0]*2.7f+p[1]*.75f+p[2]*2.1f+1.5f*sinf(p[1]*.8f+gi)),s2=sinf(p[1]*1.7f+p[0]*1.2f-p[2]*1.4f+gi*2);d-=pr[i].amp*(s*s*s+.5f*s2);}if(wp&&d<bd){bd=d;*wp=i;}D[gi]=smin(D[gi],d,pr[i].k);}
 float d=1e3f,best=1e9f;for(int i=0;i<ng;i++){float k=0;if(g[i].k>0){float x=p[0]-g[i].c[0],y=p[1]-g[i].c[1],z=p[2]-g[i].c[2],q=(x*x+y*y+z*z)/(g[i].r*g[i].r);k=g[i].k*expf(-q*q);}if(wg&&D[i]<best){best=D[i];*wg=i;}d=smin(d,D[i],k);}return d;}
// o: camera origin of pixel(0,0) ; r,u per-pixel vectors; v view dir
void render(const P*pr,int n,const Gp*g,int ng,int W,int H,const float*o,const float*r,const float*u,const float*v,const float*L,float*out){
#pragma omp parallel for schedule(dynamic,8)
 for(int y=0;y<H;y++)for(int x=0;x<W;x++){float*q=out+(y*W+x)*11;q[0]=-1;float p[3],t=0;for(int i=0;i<3;i++)p[i]=o[i]+r[i]*x+u[i]*y;int hit=0;for(int s=0;s<110&&t<90;s++){float c[3]={p[0]+v[0]*t,p[1]+v[1]*t,p[2]+v[2]*t},d=map(pr,n,g,ng,c,0,0);if(d<.012f){hit=1;break;}t+=d*.8f;}
  if(!hit)continue;float c[3]={p[0]+v[0]*t,p[1]+v[1]*t,p[2]+v[2]*t};int wp=0,wg=0;map(pr,n,g,ng,c,&wp,&wg);float N[3],e=.05f;for(int i=0;i<3;i++){float a=c[i];c[i]=a+e;float d1=map(pr,n,g,ng,c,0,0);c[i]=a-e;float d2=map(pr,n,g,ng,c,0,0);c[i]=a;N[i]=d1-d2;}float l=sqrtf(N[0]*N[0]+N[1]*N[1]+N[2]*N[2])+1e-9f;for(int i=0;i<3;i++)N[i]/=l;
  float ao=0,w=1;for(int i=1;i<=4;i++){float h=.28f*i,z[3]={c[0]+N[0]*h,c[1]+N[1]*h,c[2]+N[2]*h};ao+=(h-map(pr,n,g,ng,z,0,0))*w;w*=.65f;}ao=1-ao*.85f;ao=ao<0?0:ao>1?1:ao;
  float sh=1,ts=.25f;for(int i=0;i<36&&ts<14;i++){float z[3]={c[0]+N[0]*.06f+L[0]*ts,c[1]+N[1]*.06f+L[1]*ts,c[2]+N[2]*.06f+L[2]*ts},d=map(pr,n,g,ng,z,0,0);if(d<.01f){sh=0;break;}sh=fminf(sh,7*d/ts);ts+=d<.12f?.12f:d;}
  q[0]=wp;q[1]=wg;q[2]=t;for(int i=0;i<3;i++){q[3+i]=N[i];q[6+i]=c[i];}q[9]=ao;q[10]=sh;}}
