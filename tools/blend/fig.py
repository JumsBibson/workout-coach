# The blend style: chibi people halfway between 8-bit and 16-bit. Shapes are cut from polygons, given flat tones, then tidied.
import numpy as np,cv2
from PIL import Image
import sys
Q=8
K_=.75 # size of the drawing on the pixel grid: smaller means chunkier pixels
rgb=lambda h:tuple(int(h[i:i+2],16) for i in(1,3,5))
# five tones each: line, deep, shade, base, light, shine
M={k:np.array([rgb(c) for c in v.split()]) for k,v in dict(
 skin='#14080c #b46c4c #cc8660 #f4bc94 #ffdcb8 #ffdcb8',hair='#14080c #341a18 #3c201a #6c3e28 #9c6238 #9c6238',
 red='#14080c #a02038 #ac2438 #f04450 #ff8070 #ff8070',blue='#14080c #30408c #344898 #5474cc #88a8f0 #88a8f0',
 white='#14080c #8c8cb0 #a0a0c0 #f4f4e8 #ffffff #ffffff',leather='#14080c #5c3420 #6c3c20 #a8703c #d8a860 #d8a860',
 gold='#14080c #b07014 #c08018 #ffcb3d #fff0a0 #fff0a0',iron='#14080c #3c4468 #4c5478 #8c98b4 #d0d8e8 #d0d8e8',
 purple='#14080c #4c2880 #54308c #8c58cc #bc94f0 #bc94f0',wine='#14080c #641830 #741c34 #b03048 #d85868 #d85868',khair='#14080c #341a14 #40201a #70442c #a07040 #a07040').items()}
class Fig:
    def __init__(s,w=72,h=60): s.w,s.h=w,h;s.m=np.full((h,w),'',object);s.t=np.zeros((h,w),int);s.d=np.zeros((h,w),bool)
    def ras(s,P):
        P=np.array(P,float)*K_;a=np.zeros((s.h*Q,s.w*Q),np.uint8);cv2.fillPoly(a,[np.round(P*Q).astype(np.int32)],1);return a.reshape(s.h,Q,s.w,Q).mean((1,3))>=.5
    def lay(s,polys,mat,tone=3,shade=2,cast=1,dark=0,light=1):
        """One shape from many polygons. It gets a soft shadow edge, not a line, and darkens whatever it sits on."""
        m=np.zeros((s.h,s.w),bool)
        for P in polys:m|=s.ras(P)
        p=np.pad(m,3);g=lambda dy,dx:p[3+dy:3+dy+s.h,3+dx:3+dx+s.w]
        if cast:
            e=(g(-1,0)|g(-1,-1)|g(0,-1)|g(0,1))&~m&(s.m!='');s.t[e]=np.where(g(-1,0)|g(0,1),np.minimum(s.t,1),np.maximum(s.t-1,1))[e]
        t=np.full(m.shape,tone);
        if shade: t[~g(1,0)|~g(1,-1)|~g(0,-1)]=tone-1;t[(~g(2,-1)&~g(1,0))|(~g(1,0)&~g(0,-1))]=tone-1
        if shade>1: t[~g(2,0)|~g(0,-2)]=tone-1;t[~g(1,0)|(~g(0,-1)&~g(1,-1))]=max(1,tone-2)
        if light: t[(~g(-1,0)|~g(0,1))&g(1,0)&g(0,-1)&g(1,-1)]=tone+1
        s.d[m]=dark>0;s.m[m]=mat;s.t[m]=np.clip(t[m]-dark,1,5);return m
    def tone(s,P,t,on=None,clip=None): # repaint a patch of tone
        m=s.ras(P)&(s.m!='');m=m&(s.m==on) if on else m;m=m&clip if clip is not None else m;s.t[m]=t
    def ln(s,pts,t,on=None,mat=None):
        if t in(1,2) and K_<.9 and len(pts)<3 and np.hypot(pts[1][0]-pts[0][0],pts[1][1]-pts[0][1])<3.4: return
        pts=[(a*K_,b*K_) for a,b in pts]
        for (a,b),(c,d) in zip(pts,pts[1:]):
            n=int(max(abs(c-a),abs(d-b)))or 1
            for i in range(n+1):
                x,y=int(round(a+(c-a)*i/n)),int(round(b+(d-b)*i/n))
                if 0<=x<s.w and 0<=y<s.h and s.m[y,x] and (not on or s.m[y,x]==on): s.t[y,x]=t;s.m[y,x]=mat or s.m[y,x]
    def raw(s,x,y,mat,t): s.m[int(y),int(x)]=mat;s.t[int(y),int(x)]=t
    def px(s,x,y,mat,t):
        if K_<.9 and mat!='wine': return
        x,y=int(round(x*K_)),int(round(y*K_));s.m[y,x]=mat;s.t[y,x]=t
    def flat(s):
        c=np.isin(s.m,['tank','jean','purple']);T=np.where(s.d,np.array([0,2,2,2,3,3])[s.t],np.where(c,np.array([0,2,3,3,4,4])[s.t],np.array([0,2,2,3,4,4])[s.t]));eye=s.m=='eye';T[eye]=s.t[eye]
        for _ in range(2):
            N=T.copy()
            for y in range(1,s.h-1):
                for x in range(1,s.w-1):
                    if not s.m[y,x] or eye[y,x]:continue
                    v=[T[b,a] for b,a in((y-1,x),(y+1,x),(y,x-1),(y,x+1)) if s.m[b,a]==s.m[y,x]]
                    if v and v.count(T[y,x])<(1 if K_<.9 else 2): N[y,x]=max(set(v),key=v.count)
            T=N
        s.t=T
    def im(s,dead=()):
        s.flat()
        a=np.zeros((s.h,s.w,4),np.uint8)
        for k,p in M.items(): q=s.m==k;a[q,:3]=p[s.t[q]];a[q,3]=255
        q=s.m=='eye';a[q,:3]=np.array([rgb(c) for c in('#0c0818','#1c2c78','#3c64d0','#8cb8ff','#ffffff','#ffffff')])[s.t[q]];a[q,3]=255
        k=a[...,3]>0;p=np.pad(k,1);n=(p[:-2,1:-1]|p[2:,1:-1]|p[1:-1,:-2]|p[1:-1,2:])&~k
        # the outline takes a dark version of the colour it goes round
        for y,x in zip(*np.nonzero(n)):
            for dy,dx in((1,0),(0,1),(0,-1),(-1,0)):
                v,u=y+dy,x+dx
                if 0<=v<s.h and 0<=u<s.w and k[v,u]: a[y,x,:3]=(20,10,20);break
            a[y,x,3]=255
        return Image.fromarray(a)
def limb(pts,ws):
    """A tapered limb with sharp corners, as one polygon"""
    P=[np.array(p,float) for p in pts];L=[];R=[]
    for i,p in enumerate(P):
        d=(P[min(i+1,len(P)-1)]-P[max(i-1,0)]);d/=np.linalg.norm(d)+1e-9;n=np.array([-d[1],d[0]]);L.append(p+n*ws[i]/2);R.append(p-n*ws[i]/2)
    return [np.array(L[i:i+2]+R[i:i+2][::-1]) for i in range(len(P)-1)]
off=lambda P,x,y:[(a+x,b+y) for a,b in P]
def small(f,x,y,front,eyes):
    X,Y=int(round(x*K_)),int(round(y*K_))
    e=lambda a,b,t:f.raw(X+a,Y+b,'eye',t)
    if front:
        for a,w,n in((4,4,5),(9,10,9)):
            if eyes:
                e(a,7,0);e(a+1,7,0);e(w,8,4);e(n,8,0);e(w,9,4);e(n,9,2)
            else:e(a,9,0);e(a+1,9,0)
        for a in(7,8):f.raw(X+a,Y+11,'skin',2)
    elif eyes:
        for a in(9,10,12):e(a,7,0)
        e(9,8,4);e(10,8,0);e(12,8,0);e(9,9,4);e(10,9,2);e(12,9,2)
    else:
        for a in(9,10,12):e(a,9,0)
def head(f,x,y,kind='you',eyes=1):
    k='hair' if kind=='you' else 'khair';H=lambda P:off(P,x,y)
    if kind=='king': f.lay([H([(3,7),(9,8),(8,15),(6,22),(4,25),(3,22),(1,26),(0,21),(-2,24),(0,14)])],k,tone=2)
    f.lay([H([(8,14),(13,14),(13.5,20),(8,20)])],'skin',tone=2,cast=0)
    f.lay([H([(5,5),(17,5),(18,9.5),(18,12.5),(16.4,15.5),(13.5,17.4),(10.5,17),(7,14.5),(5,11)])],'skin',light=0,shade=1)
    f.tone(H([(12,12),(17.5,12),(16,14.6),(13,15)]),4,'skin');f.tone(H([(7,6),(18,6),(18,8.9),(7,10)]),2,'skin')
    f.lay([H([(5,9.4),(8,9),(8.4,12),(7,14),(5.4,13)])],'skin',cast=0,tone=4,light=0);f.px(x+6,y+11,'skin',2)
    # eyes: heavy lash, colour below, a small glint. The far one is half hidden by the turn of the head.
    E=lambda a,b,t:f.px(x+a,y+b,'eye',t)
    if eyes:
        for a in(11,12,13):E(a,9,0)
        E(12,10,4);E(13,10,0);E(12,11,2);E(13,11,1);E(12,12,3);E(13,12,2);E(11,10,4);E(11,11,4);E(16,9,0);E(17,9,0);E(16,10,0);E(17,10,4);E(16,11,1);E(16,12,2)
    else:
        for a,b in((11,11),(12,12),(13,12),(16,12),(17,11)):E(a,b,0)
    for a,b in((10,7),(11,7),(12,8),(13,8),(16,8),(17,7)): f.px(x+a,y+b,k,1 if a in(12,13,16) else 2)
    f.px(x+15,y+12,'skin',5);f.px(x+15,y+13,'skin',2)
    for a in(14,15):f.px(x+a,y+15,'skin',1)
    if kind=='king':
        f.lay([H([(7,12.5),(10,14),(13,14),(17.5,13.6),(17,17),(15,20.5),(12,19),(9,17.5)])],k,tone=3);f.px(x+14,y+15,'skin',1);f.px(x+15,y+15,'skin',1);f.ln([(x+10,y+15),(x+13,y+18)],4);f.ln([(x+15,y+17),(x+15,y+19)],1)
    # short hair, in pointed clumps that lie towards the front
    f.lay([H([(6.4,12),(4.6,13.6),(4,11.4),(2.2,12.4),(2.8,9.4),(.4,9),(2,6.4),(.2,4.2),(3.2,3.6),(2.8,.8),(5.8,1.8),(7.4,-.8),(9.6,1),(12.8,-1),(13.4,1),(16.8,.4),(16.2,2.8),(18.6,3.6),(17.8,5.4),(19,6.6),(16.4,5.6),(15.6,8.4),(13.6,5.6),(11.2,8.8),(10.6,5.8),(8.4,9.4),(8,7.4),(7,11)])],k,tone=3,shade=1,light=0)
    for P,t in (([(1.5,5),(5,5),(6.5,11),(4,13),(2,9)],2),([(3,9),(5,8),(6,12),(4.5,13)],1),([(9,6.4),(11,5),(9.6,10),(8,8)],2),([(13.4,6),(15,5.2),(14.2,8)],2),([(16.5,4),(18,5),(18.4,7.6),(16.4,6.6)],2),([(4,4.6),(8,1.4),(10,1.6),(6,5.6),(5.4,8)],4),([(9.6,4.8),(13,1.6),(15.4,2),(12,5),(11.4,7.6)],4),([(6,3.6),(8.4,2),(6.4,4.6)],5),([(11.4,3.8),(13.6,2.2),(12.2,4.4)],5),([(8.2,4),(9.4,3),(8,7)],2),([(14.8,3.6),(16.4,3),(15.6,5.8)],2)): f.tone(H(P),t,k)
    if K_<.9: small(f,x,y,0,eyes)
    if kind=='king':
        f.lay([H([(2.5,4),(17.5,3.4),(19,-4),(15,-1),(12.6,-6.5),(9.6,-1),(5,-5.4),(4.6,-1),(.6,-3)])],'gold',tone=3);f.lay([H([(2.6,2.4),(17.8,1.8),(17.6,4.6),(3,5.4)])],'gold',tone=4,shade=1);f.px(x+11,y+1,'wine',4);f.px(x+12,y+1,'wine',3);f.px(x+11,y+2,'wine',3);f.px(x+12,y+2,'wine',2)
def fhead(f,x,y,eyes=1):
    H=lambda P:off(P,x,y);k='hair'
    f.lay([H([(7,14),(13,14),(13,20),(7,20)])],'skin',tone=2,cast=0)
    for a in(0,1): f.lay([H([(20*a+(1-2*a)*p,q) for p,q in((1.4,9),(4,8.6),(4,13.4),(2.4,13))])],'skin',tone=3-a,light=0,shade=1)
    f.lay([H([(3.4,5),(16.6,5),(17,11.5),(15,15),(11.6,17.5),(8.4,17.5),(5,15),(3,11.5)])],'skin',light=0,shade=1);f.tone(H([(8,12),(15.6,11.6),(14,14.6),(9,15)]),4,'skin');f.tone(H([(3,6),(17,6),(17,8.8),(3,9)]),2,'skin')
    E=lambda a,b,t:f.px(x+a,y+b,'eye',t)
    if eyes:
        for d,c in((1,0),(-1,19)):
            for a in(5,6,7):E(c+d*a,9,0)
            E(c+d*5,10,4);E(c+d*6,10,4 if d>0 else 0);E(c+d*7,10,0 if d>0 else 4);E(c+d*6,11,2);E(c+d*7,11,1);E(c+d*6,12,3);E(c+d*7,12,2);E(c+d*5,11,4)
    else:
        for d,c in((1,0),(-1,19)):
            for a,b in((5,11),(6,12),(7,12)):E(c+d*a,b,0)
    for a,b in((4,7),(5,7),(6,7),(7,8),(15,7),(14,7),(13,7),(12,8)): f.px(x+a,y+b,k,1)
    f.px(x+10,y+13,'skin',2)
    for a in(9,10):f.px(x+a,y+15,'skin',1)
    f.lay([H([(3.6,11.6),(2,10.6),(2,7),(.4,5.4),(2.6,4),(2,1),(5.4,1.8),(6.6,-.8),(9.4,1),(12.4,-1),(13.4,1.2),(17.4,.4),(17.2,3),(19.8,4.8),(18,6.8),(18,10.4),(16.4,11.4),(16,6.6),(14.6,8.6),(13,5.4),(10.6,8.8),(9.6,5.6),(7,8.6),(6.4,6),(4.4,9.6)])],k,shade=1,light=0)
    for P,t in (([(1.4,5),(4,5),(4,11),(2,10.6)],2),([(16.4,3),(19,4.4),(17.8,10.6),(16,8)],2),([(17,6),(18,6),(18,10.6),(17,10.6)],1),([(7,5.8),(9,5),(8,9),(7,7.4)],2),([(12.6,5.6),(14.4,5),(14.4,9),(13,7)],2),([(3.6,5),(7,1.4),(9,1.8),(6,5.4),(5,8.4)],4),([(9,5),(12,1),(14,1.6),(11.4,5),(11,7.8)],4),([(5.4,3.8),(7.6,2),(6,4.6)],5),([(10.8,3.6),(12.6,1.8),(11.6,4.2)],5)): f.tone(H(P),t,k)
    if K_<.9: small(f,x,y,1,eyes)
def fist(f,x,y,mat='skin',dark=0,big=0,d=1):
    b=big;f.lay([[(x-2.6-b,y-2.4-b),(x+1.8+b,y-2.8-b),(x+3+b,y-1),(x+2.8+b,y+2+b),(x-1.4,y+2.8+b),(x-3-b,y+1)]],mat,dark=dark,tone=4 if mat=='skin' else 3,shade=1)
    if mat=='skin':
        for a in(-1,1): f.px(x+a,y-1,'skin',3-dark);f.px(x+a,y,'skin',2-dark)
        f.ln([(x-1,y+2),(x+2,y+2)],2-dark,'skin')
    else: f.tone([(x-3.4,y+.6),(x+4,y+.6),(x+3,y+4),(x-3,y+4)],2-dark,mat);f.ln([(x-1,y-2),(x+1,y-2)],5-dark*2,mat);f.ln([(x-1,y+1),(x+2,y)],1,mat);f.lay([[(x-4.4,y-1.8),(x-2.6,y-2.2),(x-2.4,y+2),(x-4,y+2.2)]],'white',tone=4,dark=dark,shade=0,light=0,cast=0)
def shoe(f,x,y,dark=0,a=0,mat='white'):
    """x,y is the heel on the ground; a tips the toe up (+) or down (-)"""
    c,s=np.cos(-a),np.sin(-a);R=lambda P:[(x+u*c-v*s,y+u*s+v*c) for u,v in P]
    f.lay([R([(-1.4,-4.4),(3.4,-4.4),(5,-2.8),(8,-1.8),(8.4,0),(-1.8,0)])],mat,dark=dark,tone=4 if mat=='white' else 3,shade=1)
    if mat=='white': f.lay([R([(-1.8,-1.1),(8.4,-1.1),(8.4,.1),(-1.8,.1)])],'red',dark=dark,shade=0,light=0,cast=0)
def side(hip,sh,legs,arms,hd,shoes,flow=2,gloves=0,eyes=1,who='you'):
    """Facing right. legs/arms: near, far = [elbow or knee, hand or ankle]; shoes: (heel x,y,tilt)"""
    f=Fig();K=who=='king';hx,hy=hip;sx,sy=sh;w=1.5 if K else 0;pant='purple' if K else 'blue';top='purple' if K else 'red';bm='leather' if K else 'white'
    if K: f.lay([[(sx-3,sy-1),(sx+3,sy),(hx,hy+4),(hx-8-flow,51),(hx-12-flow*1.5,48),(hx-13-flow*2,51),(hx-11-flow,40)]],'wine',tone=2);f.ln([(sx-4,sy+5),(hx-10-flow,46)],1,'wine');f.ln([(sx-2,sy+8),(hx-6-flow,48)],3,'wine')
    # far arm, then both legs and the hips as one pair of trousers
    fe,fh=arms[1];f.lay(limb([(sx+4,sy+2),fe,fh],[4.6+w,4+w,3.6+w]),'skin',dark=1);f.lay(limb([(sx+4,sy+1),((sx+4+fe[0])/2,(sy+1+fe[1])/2)],[6+w,6+w]),top,dark=1);fist(f,*fh,mat='red' if gloves else 'skin',dark=1,big=gloves+(.8 if K else 0))
    shoe(f,*shoes[1][:2],1,shoes[1][2],bm);kn,an=legs[1];far=limb([(hx+1.5,hy),kn,an],[7+w,6+w,6.4+w]);f.lay(far,pant,dark=1)
    f.ln([(an[0]-3,an[1]-2),(an[0]+2,an[1]-1)],1,pant)
    shoe(f,*shoes[0][:2],0,shoes[0][2],bm);kn,an=legs[0]
    f.lay(limb([(hx-.5,hy),kn,an],[7.6+w,6.6+w,7+w])+[[(hx-4-w,hy-3),(hx+4.4+w,hy-3),(hx+5+w,hy+2),(hx,hy+4),(hx-4.6-w,hy+2)]],pant)
    a,b=np.array(kn,float),np.array(an,float);d=(b-a)/(np.linalg.norm(b-a)+.01);u=(a-np.array([hx,hy]))/(np.linalg.norm(a-np.array([hx,hy]))+.01)
    f.ln([a+(-2.6,1),a+(1,0)],1,pant);f.ln([b-d*2+(-3,0),b-d*1.4+(1,0)],1,pant);f.ln([a+d*2+(-1,0),a+d*4+(.4,0)],2,pant);f.ln([(hx+1.8,hy+1),a-u*2+(1.4,-.6)],5,pant);f.ln([a+d*1.4+(1.6,0),b-d*3+(1.6,0)],4,pant);f.ln([(hx-3,hy+2),(hx,hy+3)],1,pant)
    # shirt with its sleeve, loose at the back
    tor=[[(sx-4.4-w,sy+.6),(sx-1,sy-1.6),(sx+4,sy-1.4),(sx+6+w,sy+1.4),(sx+5.4+w,sy+5),(hx+4.4+w,hy-1),(hx+4+w,hy+.6),(hx-3-w,hy+1),(hx-4-w-flow,hy+1.6+flow*.3),(hx-4.4-w,hy-2)]]
    f.lay(tor,top);f.tone([(sx+1,sy+4),(sx+6+w,sy+3.6),(sx+5+w,sy+5.6),(sx,sy+6)],2,top);f.tone([(sx+2.6,sy),(sx+5.6+w,sy+1),(sx+5+w,sy+3.4),(sx+2,sy+3)],4,top);f.ln([(hx-2,hy-3),(hx+2,hy-1)],2,top);f.ln([(sx-3,sy+6),(hx-3-flow,hy+1)],1,top)
    if K: f.lay([[(hx-5.6,hy-1.4),(hx+6,hy-1.8),(hx+6,hy+1),(hx-5.6,hy+1.4)]],'gold',shade=1);f.px(hx+3,hy,'white',5)
    f.lay([[(sx+1,sy-1.6),(sx+5,sy-1.6),(sx+3.6,sy+1.4)]],'skin',tone=2,cast=0,shade=0,light=0)
    head(f,hd[0],hd[1],who,eyes)
    e,h=arms[0];f.lay(limb([(sx-1,sy+2),e,h],[5+w,4.4+w,4+w]),'skin');E=np.array(e,float);G=np.array(h,float);d=(G-E)/(np.linalg.norm(G-E)+.01)
    if not K and not gloves: f.lay(limb([G-d*4,G-d*1],[4.8,4.8]),'white',shade=1,cast=0)
    m=((sx-1)*.4+e[0]*.6,(sy+2)*.4+e[1]*.6);f.lay(limb([(sx-1.4,sy+1),m],[7+w,7.4+w]),top);f.ln([(m[0]-3,m[1]-1),(m[0]+1,m[1])],1,top);f.ln([(sx-1,sy),(sx+.4,sy+2)],5,top);fist(f,*h,mat='red' if gloves else 'skin',big=gloves+(.8 if K else 0))
    return f
def front(hy,feet,knee,hands,elbow,bar=None,over=0,eyes=1,hd=0):
    f=Fig();cx=36;sy=hy-9
    def plates(y):
        f.lay([[(6,y-.6),(66,y-.6),(66,y+.8),(6,y+.8)]],'iron',shade=0)
        for d in(-1,1):
            X=lambda a:cx+d*a
            f.lay([[(X(23),y-6),(X(26),y-6),(X(26),y+6),(X(23),y+6)]],'iron',tone=2);f.ln([(X(24),y-5),(X(24),y+4)],4);f.lay([[(X(20),y-4),(X(22),y-4),(X(22),y+4),(X(20),y+4)]],'red',tone=3)
    if bar and not over:plates(bar)
    for d in(-1,1):
        X=lambda a:cx+d*a;fx=X(feet);f.lay([[(fx-3,49),(fx+3,49),(fx+3.8,52),(fx-3.8,52)]],'white',tone=4,shade=1);f.lay([[(fx-3.8,51),(fx+3.8,51),(fx+3.8,52.1),(fx-3.8,52.1)]],'red',shade=0,light=0,cast=0)
    f.lay(sum([limb([(cx+d*2.6,hy),(cx+d*knee[0],knee[1]),(cx+d*feet,48.6)],[7.4,6.8,7]) for d in(-1,1)],[])+[[(cx-5,hy-3),(cx+5,hy-3),(cx+5.4,hy+2.4),(cx,hy+3.6),(cx-5.4,hy+2.4)]],'blue')
    for d in(-1,1):
        k=cx+d*knee[0];f.ln([(k-2,knee[1]+2),(k+1,knee[1]+1)],1,'blue');f.ln([(cx+d*feet-2,47),(cx+d*feet+2,47)],1,'blue');f.ln([(cx+d*3,hy+1),(k-d*1,knee[1]-1)],5 if d<0 else 4,'blue')
    f.ln([(cx,hy+1),(cx,hy+4)],1,'blue')
    f.lay([[(cx-6.6,sy+.4),(cx-2,sy-1.4),(cx+2,sy-1.4),(cx+6.6,sy+.4),(cx+5.6,sy+5),(cx+4.6,hy),(cx+5,hy+1.4),(cx+1,hy+.4),(cx-2,hy+1.6),(cx-5,hy+.8),(cx-5.4,sy+5)]],'red');f.tone([(cx-5,sy+4),(cx-.6,sy+4),(cx-1,sy+5.6),(cx-5,sy+5.4)],2,'red');f.tone([(cx+.6,sy+4),(cx+5,sy+4),(cx+5,sy+5.4),(cx+1,sy+5.6)],2,'red');f.tone([(cx-5,sy+1),(cx-1,sy+1),(cx-1.4,sy+3),(cx-5,sy+3)],4,'red');f.ln([(cx-3,hy-2),(cx+1,hy-1)],2,'red')
    f.lay([[(cx-2.6,sy-1.6),(cx+2.6,sy-1.6),(cx,sy+1.6)]],'skin',tone=2,cast=0,shade=0,light=0)
    if bar and over:plates(bar)
    up=hands[1]<sy
    if not up: fhead(f,cx-10,sy-18+hd,eyes)
    for d in(-1,1):
        S=(cx+d*6,sy+1.6);e=(cx+d*elbow[0],elbow[1]);h=(cx+d*hands[0],hands[1]);dk=int(d>0);f.lay(limb([S,e,h],[5,4.8,4]),'skin',dark=dk);E,G=np.array(e,float),np.array(h,float);v=(G-E)/(np.linalg.norm(G-E)+.01);f.lay(limb([G-v*4.4,G-v*1],[4.8,4.8]),'white',shade=1,cast=0);q=.36 if up else .55;m=(S[0]*(1-q)+e[0]*q,S[1]*(1-q)+e[1]*q);N=np.array(m)-np.array(S);N/=np.linalg.norm(N);T=np.array([-N[1],N[0]])*(1 if (N[0]*-1*0+N[0]*0+(-N[1]*0-1))*1<0 else 1);T=T if T[1]<0 else -T;f.lay([[(S[0]-d*3.4,sy-1),(S[0]+d*.4,sy-.4),tuple(np.array(m)+T*2.6),tuple(np.array(m)+N*1.2-T*3.2),(S[0]-d*1.6,S[1]+3.4)]],'red',dark=dk);f.ln([tuple(np.array(m)+T*1.4-N),tuple(np.array(m)-T*2.2)],2-dk,'red');fist(f,*h,dark=0)
    if up: fhead(f,cx-10,sy-18+hd,eyes)
    return f
