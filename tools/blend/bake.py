"""Draws every pose of the app in the blend style and writes one file per pose to bb/.
The stick poses are the ones the other two styles use, so the exercises stay the same. python3 bake.py <part> <parts> [only]"""
import json,sys,os,zlib,struct,base64
import numpy as np
import fig as B
from fig import *
B.M.update({})
LEG='slim';ICE=0;OUT='bb';os.makedirs(OUT,exist_ok=True)
MATS='skin hair tank jean sole iris eyew wrap shoe belt boot gold yellow steel iron pad teal wood ball blue green lime lens purple white dark rope glove pink suit shirt cargo grey mohk print print2'.split();MI={m:i for i,m in enumerate(MATS)}
KM=dict(plate='iron',plate2='yellow',metal='steel',metal2='iron',pad='pad',mat='teal',shirt='glove',lime='lime',white='white',white2='grey',water='blue',bat='wood',bball='ball',couch='purple',couch2='purple',leaf='green',lens='lens',eye='dark',ink='dark',rope='rope',party='pink',santa='tank',glove2='glove')
AX,AY=76,94;W_,H_=116,82 # where the middle of the floor sits, and the size of the sheet
V=lambda *a:np.array(a,float);nrm=lambda v:v/(np.hypot(*v)+1e-9)
def G(p): x,y=p[:2];return V(AX+(x-15.5)*1.35,AY-(31-y)*1.22 if y>=12 else AY-23.18-(12-y)*2.35)
def oct_(c,r,n=8): return [(c[0]+r*np.cos(np.pi/n+i*2*np.pi/n),c[1]+r*np.sin(np.pi/n+i*2*np.pi/n)) for i in range(n)]
class Fg(Fig):
    def __init__(s): super().__init__(W_,H_)
    def px(s,*a): pass
def kit(f,lst,front,move=lambda p:p):
    for q in lst or []:
        t,a=q[0],q[1:]
        if t=='plate':
            c=move(a);f.lay([oct_(c,8.4)],'iron',tone=3);f.lay([oct_(c,5.6)],'glove',cast=0,shade=1,light=0);f.lay([oct_(c,2.2)],'steel',tone=4,cast=0,shade=0,light=0)
        elif t=='db':
            c=move(a);x,y=c;f.lay([[(x-3,y-.8),(x+3,y-.8),(x+3,y+.8),(x-3,y+.8)]],'steel',shade=0,light=0)
            for d in(-1,1): f.lay([[(x+d*2.6,y-3.8),(x+d*6,y-3.8),(x+d*7,y-2.6),(x+d*7,y+2.6),(x+d*6,y+3.8),(x+d*2.6,y+3.8)]],'iron',tone=3,shade=1)
        elif t=='line':
            m=KM.get(a[4],'steel');w=(a[5] if len(a)>5 else 1)*1.2+(.5 if m!='pad' else 2);m='yellow' if a[4]=='plate' else m;p,r=move(a[:2]),move(a[2:4]);f.lay(limb([p,r],[w,w]),m,shade=1 if w>2.6 else 0,light=w>2.6,cast=m!='rope')
        elif t=='rect':
            x,y,w,h,c=a;m=KM.get(c)
            if not m: continue
            if front and w<=2 and h>=5 and c.startswith('plate'): m='iron' if c=='plate' else 'glove'
            elif c=='plate' and w*h<=8: m='yellow'
            p,r=G((x-.5,y-.5)),G((x+w-.5,y+h-.5))
            if w*h<=9: c_=(p+r)/2;d=move((x+w/2-.5,y+h/2-.5))-G((x+w/2-.5,y+h/2-.5));p,r=p+d,r+d
            if c=='metal' and h==1 and w>12: m_=(p[1]+r[1])/2;p[1],r[1]=m_-.75,m_+.75
            if r[0]-p[0]<1.4: r[0]=p[0]+1.4
            if r[1]-p[1]<1.4: r[1]=p[1]+1.4
            f.lay([[(p[0],p[1]),(r[0],p[1]),(r[0],r[1]),(p[0],r[1])]],m,shade=1 if min(w,h)>1 else 0,light=min(w,h)>1,cast=int(h>1))
            if c=='pad' and w>=8 and h>=2: f.tone([(p[0]+1,p[1]),(r[0]-1,p[1]),(r[0]-1,p[1]+1.4),(p[0]+1,p[1]+1.4)],4,m)
        elif t=='disc':
            c=move(a);f.lay([oct_(c,a[2]*1.35+1.1)],KM.get(a[3],'steel'),shade=1)
        elif t in('arc','ring'):
            rx,ry=(a[2]*1.35,a[3]*1.22) if t=='arc' else (a[2]*1.35,)*2;c=G(a);n=26;pts=[(c[0]+rx*np.cos(z),c[1]+ry*np.sin(z)) for z in np.linspace(0,np.pi*(1 if t=='arc' else 2),n+1)];m=KM.get(a[-1],'steel');m='yellow' if a[-1]=='plate' else m
            f.lay([limb([p,r],[1.7,1.7])[0] for p,r in zip(pts,pts[1:])],m,shade=0,light=0,cast=0)
def shoe_(f,x,y,toe,dark):
    a=np.arctan2(-toe[1],toe[0]);c,s=np.cos(-a),np.sin(-a);m=-1 if toe[0]<-.3 else 1
    if m<0: c,s=np.cos(np.pi-a),np.sin(np.pi-a)
    R=lambda P:[(x+m*(u*c)-v*s,y+m*(u*s)+v*c) for u,v in P] if m<0 else [(x+u*c-v*s,y+u*s+v*c) for u,v in P]
    if m<0: R=lambda P,A=np.arctan2(-toe[1],-toe[0]):[(x-(u*np.cos(A)+v*np.sin(A)),y-u*np.sin(A)+v*np.cos(A)) for u,v in P]
    f.lay([R([(-2.8,-4.4),(2,-4.4),(3.6,-2.8),(6.6,-1.8),(7,0),(-3.2,0)])],'dark' if ICE else 'shoe',dark=dark,tone=3 if ICE else 4,shade=1);f.lay([R([(-3.2,-1.1),(7,-1.1),(7,.1),(-3.2,.1)])],'steel' if ICE else 'sole',dark=dark,shade=0,light=0,cast=0)
def arm(f,S,E,W,dark,glove,thin,over=None,sleeve=.52,q=1):
    g=over or f;k=.76 if thin else 1;glv=glove
    if ICE: k=.92 if thin else 1.05;f.lay(limb([S,E,W],[6.2*k,6*k,5.2*k]),'tank',dark=dark);v=nrm(E-S);return f.lay(limb([E-v*3,E-v*.8],[6*k,6*k]),'white',shade=1,light=0,cast=0,dark=dark) # a padded sleeve with a band
    f.lay(limb([S,E,W],[5*k,4.5*k,4*k]),'skin',dark=dark);v=nrm(W-E)
    if np.hypot(*(W-E))>4 and not glv: f.lay(limb([W-v*4,W-v*.8],[4.8*k,4.8*k]),'wrap',shade=1,cast=0,dark=dark)
def slv(f,S,E,dark,thin,q=.52):
    if ICE: return
    if thin: return f.lay(limb([S-nrm(E-S)*.6,S*.86+E*.14],[4.4,4.2]),'tank',dark=dark) # just a strap: no sleeve
    k=1;m=S*(1-q)+E*q;f.lay(limb([S-nrm(E-S)*.8,m],[6.8*k,7.2*k]),'tank',dark=dark)
def hand(f,W,E,dark,glv,thin):
    x,y=W
    if ICE:
        v=nrm(W-E);n=V(-v[1],v[0]);c=W-v*3;f.lay([[(x-3.4,y-2.8),(x+2.6,y-3.2),(x+3.8,y-1),(x+3.6,y+2.8),(x-2,y+3.4),(x-3.8,y+1.2)]],'dark',tone=3,shade=1);return f.lay([[tuple(c+n*3-v*.9),tuple(c+n*3+v*.9),tuple(c-n*3+v*.9),tuple(c-n*3-v*.9)]],'white',tone=4,shade=0,light=0,cast=0)
    b=(1 if glv else 0)-(.6 if thin else 0);m='glove' if glv else 'skin'
    f.lay([[(x-2.6-b,y-2.4-b),(x+1.8+b,y-2.8-b),(x+3+b,y-1),(x+2.8+b,y+2+b),(x-1.4,y+2.8+b),(x-3-b,y+1)]],m,dark=dark,tone=3 if glv else 4,shade=1)
    if glv: v=nrm(W-E);n=V(-v[1],v[0]);c=W-v*3.6;f.lay([[tuple(c+n*2.6-v),tuple(c+n*2.6+v),tuple(c-n*2.6+v),tuple(c-n*2.6-v)]],'white',tone=4,dark=dark,shade=0,light=0,cast=0)
WD=dict(slim=(6.4,4.6,3.6),shorts=(5.8,4.8,4.2)) # how wide the leg is at the hip, knee and ankle
def leg(h,k,t,z,far): return limb([h,k,t],[(w-.3*far)*z for w in WD[LEG]])
def legs(f,L,seat,z,dark=0):
    '''L: hip, knee, ankle of each leg drawn as one shape with the seat'''
    if ICE: # socks over shin pads, with a band, and padded pants to the knee
        for h,k,t in L: f.lay(limb([k,t],[6*z,5.4*z]),'tank',dark=dark);m=k*.45+t*.55;v=nrm(t-k);f.lay(limb([m-v,m+v],[5.8*z,5.8*z]),'white',shade=1,light=0,cast=0,dark=dark)
        return f.lay(sum([limb([h,h+(k-h)*.5,k],[7.4*z,7.8*z,7.4*z]) for h,k,t in L],[])+seat,'jean',dark=dark)
    P=sum([leg(*q,z,dark) for q in L],[])
    if LEG!='shorts': return f.lay(P+seat,'jean',dark=dark)
    f.lay(P,'skin',dark=dark)
    if len(L)==2 and abs(L[0][2][0]-L[1][2][0])<7: m=(L[0][2]+L[1][2])/2;f.ln([(m[0],L[0][1][1]),(m[0],m[1])],0,'skin')
    f.lay(sum([limb([h,h+(k-h)*.4,h+(k-h)*.94],[7*z,6.8*z,7*z]) for h,k,t in L],[])+seat,'jean',dark=dark)
def draw(p,front,fem=False,cape=False):
    """Returns the body, the parts in front of the head, and where the head goes"""
    global ICE
    ICE=p.get('ice',0);f,o=Fg(),Fg();thin=fem;face=p.get('face') or 'up';S,H=G(p['S']),G(p['H']);D=G(p['D']);glv=p.get('gloves')
    if front:
        S2=G(p.get('S2',[31-p['S'][0],p['S'][1]]));H2=G(p.get('H2',[31-p['H'][0],p['H'][1]]));sm,hm=(S+S2)/2,(H+H2)/2;c=sm+V((D[0]-sm[0])*.6,-7.4)
        if p['D'][1]>p['S'][1]-4: c[1]+=2
        K,F=G(p['K']),G(p['F']);K2=G(p.get('K2',[31-p['K'][0],p['K'][1]]));F2=G(p.get('F2',[31-p['F'][0],p['F'][1]]))
        E,W=G(p['E']),G(p['W']);E2=G(p.get('E2',[31-p['E'][0],p['E'][1]]));W2=G(p.get('W2',[31-p['W'][0],p['W'][1]]))
        # a big head needs the hands further out when they are up beside it
        def out(P):
            dx=P[0]-c[0];return P+V(np.sign(dx or 1)*max(0,14-abs(dx)),0) if -13<P[1]-c[1]<5 and P[1]<sm[1]-1 else P
        n={};pairs=[(W,out(W)),(W2,out(W2))]
        def move(a):
            q=G(a);b=min(pairs,key=lambda z:np.hypot(*(z[0]-q)));return q+(b[1]-b[0] if np.hypot(*(b[0]-q))<5 else 0)
        W,W2=pairs[0][1],pairs[1][1];up=lambda w:w[1]<sm[1]-3
        if up(W): E=E+V(-1.5 if E[0]<c[0] else 1.5,0)
        if up(W2): E2=E2+V(-1.5 if E2[0]<c[0] else 1.5,0)
        kit(f,p.get('behind'),1,move)
        hw=3 if not thin else 2.6;L=[(hm+V(-hw,0),K,F),(hm+V(hw,0),K2,F2)]
        for h,k,t in L:
            t=t+V(0,2.4);side=np.sign(t[0]-hm[0]) or 1;f.lay([[(t[0]-3,t[1]-3),(t[0]+3,t[1]-3),(t[0]+3.8,t[1]),(t[0]-3.8,t[1])]],'dark' if ICE else 'shoe',tone=3 if ICE else 4,shade=1);f.lay([[(t[0]-3.8,t[1]-1),(t[0]+3.8,t[1]-1),(t[0]+3.8,t[1]+.1),(t[0]-3.8,t[1]+.1)]],'steel' if ICE else 'sole',shade=0,light=0,cast=0)
        z=.9 if thin else 1;legs(f,[(h,k,t+V(0,-.6)) for h,k,t in L],[[tuple(hm+V(*q)) for q in(((-4,-2.8),(4,-2.8),(6,.4),(5.6,2.6),(0,3.6),(-5.6,2.6),(-6,.4)) if thin else ((-5,-2.4),(5,-2.4),(5.4,2.4),(0,3.6),(-5.4,2.4)))]],z)
        f.ln([hm+V(0,1),hm+V(0,4)],1,'jean')
        for i,(h,k,t) in enumerate(L): f.ln([h+V(0,1),k+V(0,-1)],5 if i<1 else 4,'jean')
        x,y=sm;hx,hy=hm;w=0 if not thin else 2
        kitlay=[]
        for i,(s,e,h) in enumerate(((V(x-6+w*.8,y+1.6),E,W),(V(x+6-w*.8,y+1.6),E2,W2))):
            if not up(h) and h[1]>y+3 and 0: pass
        if thin: f.lay([[(x-4.8,y+.6),(x-2,y-1),(x+2,y-1),(x+4.8,y+.6),(x+4.6,y+4),(hx+2.9,hy-3.2),(hx+4.2,hy-1),(hx-4.2,hy-1),(hx-2.9,hy-3.2),(x-4.6,y+4)]],'tank')
        else: f.lay([[(x-6.6+w,y+.4),(x-2,y-1.4),(x+2,y-1.4),(x+6.6-w,y+.4),(x+5.6-w*1.4,y+5),(hx+4.6,hy),(hx+5,hy+1.4),(hx+1,hy+.4),(hx-2,hy+1.6),(hx-5,hy+.8),(x-5.4+w*1.4,y+5)]],'tank')
        f.tone([(x-5,y+4),(x-.6,y+4),(x-1,y+5.6),(x-5,y+5.4)],2,'tank');f.tone([(x+.6,y+4),(x+5,y+4),(x+5,y+5.4),(x+1,y+5.6)],2,'tank');f.tone([(x-5,y+1),(x-1,y+1),(x-1.4,y+3),(x-5,y+3)],4,'tank')
        if ICE: # a loose jersey: wide shoulders, a band round the hem and the plus on the back
            a=5.4 if thin else 6.8;f.lay([[(x-a,y+.2),(x-2,y-1.4),(x+2,y-1.4),(x+a,y+.2),(hx+5.8,hy+2),(hx-5.8,hy+2)]],'tank');f.lay([[(hx-5.7,hy-1),(hx+5.7,hy-1),(hx+5.8,hy+.8),(hx-5.8,hy+.8)]],'white',shade=0,light=0,cast=0)
            for q,r in((1,2.9),(2.9,1)): f.lay([[(x-q,y+3.6-r),(x+q,y+3.6-r),(x+q,y+3.6+r),(x-q,y+3.6+r)]],'white',tone=4,shade=0,light=0,cast=0)
        if not p.get('back'): f.lay([[(x-2.6,y-1.6),(x+2.6,y-1.6),(x,y+1.6)]],'skin',tone=2,cast=0,shade=0,light=0)
        for i,(s,e,h) in enumerate(((V(x-6+w*.8,y+1.6),E,W),(V(x+6-w*.8,y+1.6),E2,W2))):
            arm(f,s,e,h,i,glv,thin);slv(f,s,e,i,thin,.42 if up(h) else .52);hand(f,h,e,0,glv,thin)
        for g in(f,o):
            kit(g,p.get('kit'),1,move)
            for i,(h,e) in enumerate(((W,E),(W2,E2))): hand(g,h,e,0,glv,thin)
        return f,o,c,sm,hm,[W,W2],face
    d=nrm(H-S);fw=V(d[1],-d[0]);fw=-fw if face=='prone' else fw
    if face=='curl' and fw[0]<0 and 0: fw=-fw
    n=nrm(D-S);turn={'up':V(1.3,0),'back':V(0,-1),'prone':V(0,1),'curl':V(0,0),'over':V(0,0)}[face];c=S+n*7.7+turn
    if face=='up': c[1]=min(c[1],AY-7.6)
    elif face=='back': c=S+V(-8.6 if n[0]<0 else 8.6,min(0,n[1]*7));c[1]=min(c[1]-5,AY-11.6)
    elif face=='prone': c=S+V(-8.4 if n[0]<0 else 8.4,-2.4+n[1]*5);c[1]=min(c[1],AY-7.6)
    elif face=='curl': c[1]=min(c[1],AY-7.6)
    else: c[1]=min(c[1],AY-11.8)
    t=.9 if thin else 1;K,F=G(p['K']),G(p['F']);tv=V(*p.get('toe',[1,0]))
    T=lambda a,b:tuple(S+fw*a+d*b);U=lambda a,b:tuple(H+fw*a+d*b);off=fw*2.2 if abs(d[1])>.6 else V(1.6,-1)
    sh,sf=S-fw*.8+d*1.6,S+fw*3.6+d*1.6;E,W=G(p['E']),G(p['W']);e2=(G(p['E2']),G(p['W2'])) if 'E2' in p else (E+off*1.1,W+off*1.1)
    kit(f,p.get('behind'),0,G)
    if 'K2' in p: k2,f2=G(p['K2']),G(p['F2'])
    else: k2,f2=K+V(2.2,-.2),F+V(2.4,-.4)
    def foot(P,dk): shoe_(f,*(P+(V(0,2.4) if tv[1]<=.6 and tv[1]>-.6 and abs(tv[0])>.4 else V(0,0))+V(1.4,0)*(abs(tv[0])>.5)),tv,dk)
    arm(f,sf,*e2,1,glv,thin);slv(f,sf,e2[0],1,thin);hand(f,e2[1],e2[0],1,glv,thin)
    f.lay(limb([S,c],[5.4,5.6]),'skin',tone=2,cast=0)
    foot(f2,1);legs(f,[(H+fw*1.4,k2,f2)],[],t,1)
    foot(F,0);legs(f,[(H-fw*.5,K,F)],([[U(-2.8,-3.4),U(3,-3.4),U(4.2,1.2),U(0,3),U(-5,1.6),U(-4.8,-.8)]] if thin else [[U(-3.8,-3),U(4.2,-3),U(4.4,1.6),U(0,3),U(-4.2,1.6)]]),t)
    u=nrm(K-H);v=nrm(F-K);m=V(-u[1],u[0]);m=m if m[1]<0 or (abs(m[1])<.2 and m[0]>0) else -m;f.ln([H+u*2+m*1.6,K-u*2+m*1.6],5,'jean');m=V(-v[1],v[0]);m=m if m[0]>0 else -m;f.ln([K+v*1.4+m*1.6,F-v*3+m*1.6],4,'jean')
    if np.dot(u,v)<.8: f.ln([K-u*1+V(-2,1),K+V(1,0)],1,'jean')
    flow=p.get('flow',1.2);b=0 if not thin else .8
    if thin: f.lay([[T(-3,.8),T(-.6,-1.2),T(3.4,-1),T(4.8,1.4),T(5.2,4),T(3.6,6),U(2.6,-3),U(3.6,-.6),U(-3.6,-.4),U(-2.4,-3.2),T(-3,4)]],'tank')
    else: f.lay([[T(-4.4+b,.6),T(-1,-1.6),T(4,-1.4),T(6-b*.4,1.4),T(5.4-b,5),U(4.4-b,-1),U(4,.6),U(-3,1),U(-4-flow,1.6),U(-4.4+b,-2)]],'tank')
    f.tone([T(1,4),T(6,3.6),T(5,5.6),T(0,6)],2,'tank');f.tone([T(2.6,0),T(5.6,1),T(5,3.4),T(2,3)],4,'tank');f.ln([U(-2,-3),U(2,-1)],2,'tank')
    if ICE: f.lay([[T(-4.4,.6),T(-1,-1.6),T(4,-1.4),T(6,1.4),T(5.6,5),U(5.4,-1),U(5.4,2),U(-5.2,2.4),U(-5,-2)]],'tank');f.lay([[U(5.4,-1),U(5.4,.8),U(-5.2,1),U(-5.1,-.8)]],'white',shade=0,light=0,cast=0)
    if face=='up' and not ICE: f.lay([[T(1,-1.6),T(5,-1.6),T(3.6,1.4)]],'skin',tone=2,cast=0,shade=0,light=0)
    for g in(f,o): arm(g,sh,E,W,0,glv,thin);slv(g,sh,E,0,thin)
    kit(f,p.get('kit'),0,G);kit(o,p.get('kit'),0,G)
    for g in(f,o): hand(g,W,E,0,glv,thin)
    return f,o,c,S,H,[W,e2[1]],face
def idx(f):
    f.flat();a=np.zeros((f.h,f.w),int)
    for m in np.unique(f.m[f.m!='']): q=f.m==m;a[q]=1+6*MI[m]+np.clip(f.t[q],0,5)
    return a
def edge(a):
    k=a>0;p=np.pad(k,1);return (p[:-2,1:-1]|p[2:,1:-1]|p[1:-1,:-2]|p[1:-1,2:])&~k
def idat(a):
    h,w=a.shape;raw=b''.join(b'\0'+bytes(r) for r in a.astype(np.uint8));d=b'IDAT'+zlib.compress(raw,9);return base64.b64encode(struct.pack('>I',len(d)-4)+d+struct.pack('>I',zlib.crc32(d))).decode()
def shoot(p,front,fem):
    f,o,c,S,H,W,face=draw(p,front,fem);a,b=idx(f),idx(o);k=B.K_;h=c*k;e=edge(a);a[e]=1;yy,xx=np.mgrid[0:H_,0:W_]
    near=(abs(xx-h[0])<13)&(abs(yy-h[1])<13);eb=edge(b)&((a==0)|(a==1));b[eb]=1;b=np.where(near,b,0)
    return dict(a=a,b=b,h=h,S=S*k,H=H*k,W=[w*k for w in W],m=face,r=p.get('head',front),hb=p.get('hb',0))
SMALL=40
def bake(key,fs,front=0,pp=0,fem=False):
    global LEG
    LEG='shorts';R2=[shoot(p,front,fem) for p in fs];LEG='slim';R=[shoot(p,front,fem) for p in fs];R2=R if fs[0].get('ice') else R2;U=np.zeros((H_,W_),bool)
    for r in R+R2: U|=(r['a']>0)|(r['b']>0);x,y=map(int,r['h']);U[max(0,y-11):y+7,max(0,x-10):x+10]=True
    ys,xs=np.nonzero(U);x0,x1,y0,y1=xs.min(),xs.max()+1,ys.min(),ys.max()+1;s=max(x1-x0,y1-y0,SMALL)+2;X=(x0+x1)//2-s//2;Y=y1+1-s;P=60
    cut=lambda a:np.pad(a,P)[Y+P:Y+P+s,X+P:X+P+s];r1=lambda q:[int(round(q[0]))-X,int(round(q[1]))-Y];out=[]
    for r,r2 in zip(R,R2):
        g=dict(d=idat(cut(r['a'])),s=idat(cut(r2['a'])),h=r1(r['h']),m=r['m'],r=int(r['r']),S=r1(r['S']),H=r1(r['H']))
        if key in('box','skipping','barbell','hoops'): g['W']=[r1(q) for q in r['W']]
        if r2 is r: del g['s']
        if r['hb']: g['b']=r['hb']
        if r['b'].any(): g['o']=idat(cut(r['b']))
        if (r['b']!=r2['b']).any(): g['so']=idat(cut(r2['b']))
        out.append(g)
    d=dict(w=int(s),h=int(s),f=out)
    if pp: d['pp']=1
    return d
def inv(x,y): y+=AY-52;return [15.5+x/1.35,31-(AY-y)/1.22 if y>=AY-23.18 else 12-(AY-23.18-y)/2.35]
def fr(hy,feet,knee,hands,elbow,bar=None,back=0): # a front view in the numbers of the first drawings: sideways from the middle, and down the sheet
    q=lambda n,x,y:{n:inv(-x,y),n+'2':inv(x,y)};d=dict(q('H',2.6,hy),**q('S',6,hy-9),**q('K',*knee),**q('F',feet,49.6),**q('E',*elbow),**q('W',*hands),D=[15.5,inv(0,hy-9)[1]-4.4])
    if bar:
        y=inv(0,bar)[1];b=[['rect',.5,y,30,1,'metal'],['rect',2.5,y-2,1,5,'plate2x'],['rect',27.5,y-2,1,5,'plate2x'],['rect',0,y-3.4,1.6,8,'platex'],['rect',29.4,y-3.4,1.6,8,'platex']];d['behind' if back else 'kit']=b
    return d
KM.update(plate2x='glove',platex='iron')
OWN=dict(squat=dict(f=[fr(38,6,(5.4,43),(15,27.6),(13.4,33.6),26.6,1),fr(41,7,(10,43.4),(15,30.6),(13.4,36.6),29.6,1),fr(44.6,7,(13,43.6),(15,34.2),(13.4,40),33.2,1)],front=1,pp=1),
 flex=dict(f=[fr(38,5.4,(5,43),(18,24),(15.6,31)),fr(38,5.4,(5,43),(15.4,23),(15.8,30.4)),fr(38.6,5.4,(5.2,43),(14.6,21.4),(16.4,29.4)),fr(38,5.4,(5,43),(15.4,23),(15.8,30.4))],front=1,pp=0))
OWN['trap-bar']=dict(f=[fr(43.6,6,(9,44),(11,46),(10,40),46),fr(40.6,6,(7.4,43.6),(11,43),(10.4,37),43),fr(38,5.4,(5,43),(10.4,40.6),(10.6,35),40.6)],front=1,pp=1)
# Winning: feet apart, facing you, one fist on the hip and the other thrown straight up
def win(hy,up,elbow): d=fr(hy,6.4,(5.8,43.4),(6.4,hy-1.4),(13.4,hy-3.6));d.update(W=inv(-up[0],up[1]),E=inv(-elbow[0],elbow[1]));return d
OWN['win']=dict(f=[win(38,(12,38.4),(11.8,32.8)),win(38.8,(13.4,28.4),(15,34.6)),win(37.6,(10.4,3.4),(11.6,17)),win(38.2,(10.4,4.6),(11.8,18))],front=1,pp=0)
OWN['icewin']=dict(f=[dict(q,ice=1) for q in OWN['win']['f']],front=1,pp=0)
# Hooray: fists clenched low, then a leap with both of them straight up and one heel kicked back. The arm raise for warm-ups keeps its feet on the floor.
def up(hy,legs,hands,elbow):
    q=lambda n,x,y:{n:inv(-x,y),n+'2':inv(x,y)};(k,t),(k2,t2)=legs
    return dict(q('H',2.6,hy),**q('S',6,hy-9),**q('E',*elbow),**q('W',*hands),D=[15.5,inv(0,hy-9)[1]-4.4],K=inv(-k[0],k[1]),F=inv(-t[0],t[1]),K2=inv(*k2),F2=inv(*t2))
stood=lambda x,y:(((x,y),(x+.4,49.6)),)*2
OWN['hooray']=dict(f=[up(40.4,stood(5.6,44),(11,33),(13,38)),up(38,stood(4.4,43),(15,24.6),(13.4,31.6)),up(36,(((3.6,42),(4,47.4)),((6.6,40.8),(8.6,45.2))),(11,8),(12,18.8))],front=1,pp=1)
OWN['raise']=dict(f=[up(38,stood(4.4,43),(11.4,40.4),(11,34.6)),up(38,stood(4.4,43),(17,24.6),(14.4,27)),up(38,stood(4.4,43),(11,9.4),(12.4,20))],front=1,pp=1)
if __name__=='__main__':
    J=dict(json.load(open('moves.json')),**OWN);only=sys.argv[3].split(',') if len(sys.argv)>3 else None;jobs=[(g,k) for g in('man','fem') for k in J if not only or k in only]
    for g,k in jobs[int(sys.argv[1])::int(sys.argv[2])]:
        fn=f'{OUT}/{g}-{k}.json'
        if os.path.exists(fn) and not only: continue
        j=J[k];json.dump(bake(k,j['f'],j['front'],j['pp'],g=='fem'),open(fn,'w'),separators=(',',':'),default=float)
