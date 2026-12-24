import numpy as np,cv2
S=4
def rgb(h): return np.array([int(h[i:i+2],16) for i in(1,3,5)],float)
def ramp(h):
    c=rgb(h);m=lambda b,t:c+(np.array(b,float)-c)*t
    return np.array([[18,6,16],m([30,0,50],.68),m([60,0,80],.36),c,m([130,225,255] if c[2]>c[0]+60 else [255,240,160],.42),m([255,255,255],.75)])
COL=dict(ink='#282838',white='#f0f0fa',cream='#fce8c8',grey='#a0a8bc',iron='#5c6480',red='#e42c38',wine='#a02040',green='#3cb850',leaf='#2c8c48',blue='#3478e8',navy='#28408c',gold='#f8c020',brass='#c88818',orange='#f08428',brown='#a8683c',bark='#6c4028',tan='#e0a868',skin='#f4b078',purple='#8848d0',plum='#5c3090',pink='#f880b8',teal='#30b8a8',lime='#b8e038',cyan='#60d0f0',ice='#a8d8f4',stone='#7c849c',rock='#5c5c74',sand='#e8c480',water='#2c80c8',night='#1c2048',bun='#e09038',meat='#784028',cheese='#fcc830',slate='#40486c',moss='#4c7c48')
NAMES=list(COL);RID={n:i for i,n in enumerate(NAMES)};PAL=np.vstack([ramp(COL[n]) for n in NAMES])
L=np.array([-.48,-.68,.56]);L=L/np.linalg.norm(L)
class C:
    def __init__(s,w,h): s.w,s.h=w,h;s.a=np.full((h*S,w*S),-1,int);s.yy,s.xx=(np.mgrid[0:h*S,0:w*S]+.5)/S
    def put(s,m,col,puff=6,tone=None,line=1,lift=0,flat=0):
        if not m.any(): return
        r=RID[col]*6
        if tone is not None: s.a[m]=r+tone;return
        d=cv2.distanceTransform(np.pad(m,1).astype(np.uint8),cv2.DIST_L2,5)[1:-1,1:-1]/S;p=min(puff,max(d.max(),.5));q=1-np.minimum(d/p,1);h=p*np.sqrt(np.maximum(0,1-q*q));h=cv2.GaussianBlur(h.astype(np.float32),(0,0),S*.8)
        gy,gx=np.gradient(h*S);n=1/np.sqrt(1+gx*gx+gy*gy);v=(-gx*L[0]-gy*L[1]+L[2])*n+lift
        t=2+(v>.34).astype(int)+(v>.80)+(v>.985)*(1-flat);t=np.minimum(t,5)
        if line: t[d<=.8]=np.minimum(t[d<=.8],1 if line==1 else 2)
        s.a[m]=(r+t)[m]
    def e(s,x,y,rx,ry,col,rot=0,m=0,**k):
        c,n=np.cos(np.radians(rot)),np.sin(np.radians(rot));X=s.xx-x;Y=s.yy-y;s.put(((X*c+Y*n)/rx)**2+((-X*n+Y*c)/ry)**2<=1,col,**k)
        if m: s.e(m-x,y,rx,ry,col,-rot,**k)
    def b(s,x,y,w,h,col,**k): m=k.pop('m',0);k.setdefault('puff',1.6);s.put((s.xx>=x)&(s.xx<x+w)&(s.yy>=y)&(s.yy<y+h),col,**k);m and s.b(m-x-w,y,w,h,col,**k)
    def p(s,pts,col,m=0,smooth=0,**k):
        P=np.array([list(map(float,q.split(','))) for q in pts.split()]) if isinstance(pts,str) else np.array(pts,float)
        Q=P
        for _ in range(smooth): Q=np.stack([Q*.75+np.roll(Q,-1,0)*.25,Q*.25+np.roll(Q,-1,0)*.75],1).reshape(-1,2)
        a=np.zeros(s.a.shape,np.uint8);cv2.fillPoly(a,[np.round(Q*S*16).astype(np.int32)],1,shift=4);s.put(a>0,col,**k)
        if m: P=P.copy();P[:,0]=m-P[:,0];s.p(P,col,0,smooth,**k)
    def px(s,x,y,col,t=3,w=1,h=1,m=0): s.a[int(y*S):int((y+h)*S),int(x*S):int((x+w)*S)]=RID[col]*6+t;m and s.px(m-x-w,y,col,t,w,h)
    def eye(s,x,y,m=0,w=3,h=4,col='ink',mad=0):
        x,y=round(x),round(y)
        if w>=5:
            for X in (x,)+((m-x-w,) if m else ()):
                s.px(X,y,'white',5,w,h);s.px(X,y,'ink',0,w,1);s.px(X+1,y+1,'ink',0,3,h-1);s.px(X+1,y+h-2,col if col!='ink' else 'navy',4,3,1);s.px(X+1,y+1,'white',5,1,2)
            return
        s.px(x,y,'ink',0,w,h);s.px(x,y,'white',5,1,2 if h>3 else 1)
        if h>3: s.px(x+1,y+h-1,col if col!='ink' else 'navy',4,w-1,1)
        if m: xx=m-x-w;s.px(xx,y,'ink',0,w,h);s.px(xx,y,'white',5,1,2 if h>3 else 1);h>3 and s.px(xx+1,y+h-1,col if col!='ink' else 'navy',4,w-1,1)
    def low(s):
        B=s.a.reshape(s.h,S,s.w,S).transpose(0,2,1,3).reshape(s.h,s.w,S*S);o=np.full((s.h,s.w),-1)
        full=(B>=0).sum(-1)>=S*S/2;best=np.zeros((s.h,s.w))
        for v in np.unique(B[B>=0]): c=(B==v).sum(-1)*(1.0+.25*(v%6<=1));w=c>best;o[w]=v;best=np.where(w,c,best)
        o[~full]=-1;return o
    def rgba(s,outline=1):
        o=s.low();im=np.zeros((s.h,s.w,4),np.uint8);k=o>=0;im[k,:3]=PAL[o[k]].clip(0,255);im[k,3]=255
        if outline:
            P=np.pad(k,1);n=(P[:-2,1:-1]|P[2:,1:-1]|P[1:-1,:-2]|P[1:-1,2:])&~k;im[n]=[18,6,16,255]
        return im
def trim(im): y,x=np.nonzero(im[...,3]);return im[y.min():y.max()+1,x.min():x.max()+1]
