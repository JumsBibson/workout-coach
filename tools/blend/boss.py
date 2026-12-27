"""The eight bosses in the blend style, two figures each: breathing and hurt. Written to foes.json as finished pictures."""
import json,io,base64,sys
import numpy as np
from PIL import Image
import fig as B
from fig import *
hx=lambda s:np.array([rgb(c) for c in s.split()])
L_='#14080c '
def mat(n,deep,sh,base,li): M[n]=hx(f'{L_}{deep} {sh} {base} {li} {li}')
mat('goblin','#2c5c30','#38783c','#68b848','#a8e070');mat('steel','#4c587c','#5c6c94','#98a8c8','#e0e8f8');mat('dsteel','#30385c','#3c4870','#64749c','#98a8c8');mat('pink','#9c2c78','#b03c84','#f468a8','#ffa8cc');mat('cream','#b89060','#c8a070','#f8e0b0','#fff4d8');mat('navy','#202850','#28305c','#40509c','#6c84d0');mat('lilac','#58548c','#68649c','#9c98d0','#ccc8f0');mat('grey','#585c74','#686c88','#a8acc4','#dce0f0');mat('yellow','#b07014','#c4841c','#fcc830','#ffec90');mat('stone','#505468','#5c6078','#8c92a8','#c0c6d4');mat('orange','#a03c14','#b84c18','#f07c2c','#ffb468');mat('teal','#187870','#209084','#4cd0b4','#a4f4dc');mat('sky','#2c5ca8','#3870bc','#5ca4f0','#a8d8ff');mat('dark','#14080c','#201c30','#3c3a54','#64628c');mat('dteal','#105850','#14685c','#2ca08c','#4cd0b4')
G_=62;OX=12;OY=10
def eye(f,x,y,t,m='eye'): f.raw(int(round((x)*K)),int(round((y)*K)),m,t)
K=B.K_
def stride(p,A=7):
    """One leg p of the way round a walk: planted and going back under the body, then lifted and brought forward"""
    if p<.5: return 34+A*(1-4*p),52,0
    q=2*p-1;a=-.55*np.cos(np.pi*q/2)**2+.3*np.sin(np.pi*q/2)**4;return 34-A*np.cos(np.pi*q),52-3*np.sin(np.pi*q)-8*np.sin(max(0,-a)),a # up on the toes first
def knee(hx_,hy,ax,ay,l=6.6):
    d=np.hypot(ax-hx_,ay-hy);h=np.sqrt(max(0,l*l-d*d/4));return (hx_+ax)/2+h*(ay-hy)/d,(hy+ay)/2-h*(ax-hx_)/d
def body(c,b,hit,walk=None):
    """Facing right, heavier than the hero"""
    f=Fig(84,64);w=c.get('w',1.5);hx_,hy=36+OX,37+b+OY;sx,sy=35-hit*2+OX,27+b+OY;o=lambda x,y:(x+OX,y+OY);sk,top,pant,bm,gl=c['skin'],c['top'],c['pant'],c['boot'],c.get('glove',c['skin'])
    legs=[(o(30,43),o(28,47)),(o(42,43),o(43,47))];arms=[(o(36-hit*4,35+b),o(43-hit*6,33+b)),(o(45,32+b),o(50-hit*3,28+b))];flow=2+hit*3;feet=[(26,52,0),(41.6,52,0)]
    if walk is not None:
        b=.4+.8*np.cos(4*np.pi*walk);hy=37+b+OY;sy=27+b+OY;feet=[stride(walk),stride((walk+.5)%1)];legs=[];arms=[];flow=2+1.2*np.sin(2*np.pi*walk)
        for (x,y,a),h in zip(feet,(35.5,37.5)): an=(x+2-a*2,y-5+abs(a));legs.append((o(*knee(h,37+b,*an)),o(*an)))
        for s_,z in((-np.cos(2*np.pi*walk),34),(np.cos(2*np.pi*walk),39)): e=(z+s_*4.5,36.5+b-abs(s_));arms.append((o(*e),o(e[0]+5.5+s_*1.5,e[1]+1-s_*3.5)))
    if c.get('back'): c['back'](f,sx,sy,hx_,hy,flow)
    fe,fh=arms[1];sl=c.get('sleeve',.5);f.lay(limb([(sx+4,sy+2),fe,fh],[4.6+w,4+w,3.6+w]),top if sl>=1 else sk,dark=1);q=.5;f.lay(limb([(sx+4,sy+1),(sx+4+(fe[0]-sx-4)*q,sy+1+(fe[1]-sy-1)*q)],[6+w,6+w]),top,dark=1);fist(f,*fh,mat=gl,dark=1,big=.8)
    shoe(f,*o(*feet[1][:2]),1,feet[1][2],bm);kn,an=legs[1];f.lay(limb([(hx_+1.5,hy),kn,an],[7+w,6+w,6.4+w]),pant,dark=1)
    shoe(f,*o(*feet[0][:2]),0,feet[0][2],bm);kn,an=legs[0];f.lay(limb([(hx_-.5,hy),kn,an],[7.6+w,6.6+w,7+w])+[[(hx_-4-w,hy-3),(hx_+4.4+w,hy-3),(hx_+5+w,hy+2),(hx_,hy+4),(hx_-4.6-w,hy+2)]],pant)
    f.ln([(hx_+1.8,hy+1),(kn[0]+2,kn[1]-2)],5,pant);f.ln([(kn[0]-2,kn[1]),(kn[0]+1,kn[1])],1,pant)
    f.lay([[(sx-4.4-w,sy+.6),(sx-1,sy-1.6),(sx+4,sy-1.4),(sx+6+w,sy+1.4),(sx+5.4+w,sy+5),(hx_+4.4+w,hy-1),(hx_+4+w,hy+.6),(hx_-3-w,hy+1),(hx_-4-w-flow,hy+1.6+flow*.3),(hx_-4.4-w,hy-2)]],top)
    f.tone([(sx+1,sy+4),(sx+6+w,sy+3.6),(sx+5+w,sy+5.6),(sx,sy+6)],2,top);f.tone([(sx+2.6,sy),(sx+5.6+w,sy+1),(sx+5+w,sy+3.4),(sx+2,sy+3)],4,top);f.ln([(sx-3,sy+6),(hx_-3-flow,hy+1)],1,top)
    if c.get('front'): c['front'](f,sx,sy,hx_,hy,w)
    c['head'](f,25-hit*3+OX,8+b+OY,hit)
    e,h=arms[0];f.lay(limb([(sx-1,sy+2),e,h],[5+w,4.4+w,4+w]),top if sl>=1 else sk);m=((sx-1)*.4+e[0]*.6,(sy+2)*.4+e[1]*.6);f.lay(limb([(sx-1.4,sy+1),m],[7+w,7.4+w]),top);f.ln([(m[0]-3,m[1]-1),(m[0]+1,m[1])],1,top);f.ln([(sx-1,sy),(sx+.4,sy+2)],5,top)
    fist(f,*h,mat=gl,big=.8)
    if c.get('hold'): c['hold'](f,*h)
    return f
def faceb(f,x,y,sk,hit,angry=1,eyes=1):
    H=lambda P:off(P,x,y);f.lay([H([(8,14),(13,14),(13.5,20),(8,20)])],sk,tone=2,cast=0)
    f.lay([H([(3,8),(4,2),(9,-.6),(15,.6),(18,5),(18.6,9.5),(18,13),(16.4,16.5),(13,18),(9.4,17),(6,14.5),(4,11)])],sk,light=0,shade=1);f.tone(H([(11,12),(17.5,12),(16,15),(12,16)]),4,sk);f.tone(H([(6,2.6),(10,.8),(12,2),(8,5)]),4,sk)
    if eyes: look(f,x,y,hit,angry)
def look(f,x,y,hit,angry=1,m='eye',c=2):
    X,Y=int(round(x*K)),int(round(y*K));e=lambda a,b,t:f.raw(X+a,Y+b,m,t)
    if hit:
        for a,b in((9,7),(10,8),(9,9),(13,7),(12,8),(13,9)): e(a,b,0)
        return
    for a in(8,9): e(a,6,0)
    for a in(10,12,13): e(a,7,0)
    e(9,8,4);e(10,8,0);e(12,8,0);e(9,9,4);e(10,9,c);e(12,9,c);e(13,8,4);e(13,9,4)
    if not angry: e(8,6,4) if 0 else None
def mouth(f,x,y,hit,m='white'):
    H=lambda P:off(P,x,y);X,Y=int(round(x*K)),int(round(y*K))
    for a in(9,10,11,12): f.raw(X+a,Y+11,'eye',0 if hit or a in() else 4)
    for a in(9,10,11,12): f.raw(X+a,Y+12,'eye',0)
def king(f,x,y,hit): head(f,x,y,'king',1-hit)
def kcape(f,sx,sy,hx_,hy,flow):
    f.lay([[(sx-3,sy-1),(sx+3,sy),(hx_,hy+4),(hx_-8-flow,51+OY),(hx_-12-flow*1.5,48+OY),(hx_-13-flow*2,51+OY),(hx_-11-flow,40+OY)]],'wine',tone=2);f.ln([(sx-4,sy+5),(hx_-10-flow,46+OY)],1,'wine');f.ln([(sx-2,sy+8),(hx_-6-flow,48+OY)],3,'wine')
def belt(m): return lambda f,sx,sy,hx_,hy,w: f.lay([[(hx_-5.6,hy-1.4),(hx_+6,hy-1.8),(hx_+6,hy+1),(hx_-5.6,hy+1.4)]],m,shade=1)
def goblin(f,x,y,hit):
    H=lambda P:off(P,x,y);f.lay([H([(3,2),(-3,-2),(-8,4),(-9,10),(-6,11),(-4,5),(2,7)])],'sky',tone=2);f.lay([H([(-10,9),(-5,9),(-4,13),(-7,15),(-11,13)])],'white',tone=4,shade=1)
    faceb(f,x,y,'goblin',hit);f.lay([H([(7,8.4),(-4,4.6),(-1,10),(2,12.6),(7,13.4)])],'goblin',tone=3,shade=1);f.tone(H([(5,9.6),(0,7.4),(2,10.6),(5.6,12)]),2,'goblin');f.lay([H([(16.4,9.6),(23,12.4),(22.4,14.6),(16,14)])],'goblin',tone=4,shade=1,light=0)
    f.lay([H([(2,4),(1,-1),(6,-6),(12,-7),(17,-3),(18.6,4.4)])],'sky');f.tone(H([(6,-4),(11,-6),(13,-3),(7,0)]),4,'sky');f.lay([H([(1,3),(18.4,2),(19.4,6),(1.6,7)])],'white',tone=4,shade=1);look(f,x,y,hit)
    X,Y=int(round(x*K)),int(round(y*K))
    for a in(10,11,12): f.raw(X+a,Y+12,'eye',0)
    f.raw(X+11,Y+12,'white',4)
def buttons_(f,sx,sy,hx_,hy,w):
    f.lay([[(sx+1,sy-1.6),(sx+6,sy-1.4),(sx+5,sy+2)]],'white',tone=4,shade=0)
    for i in(1,3): f.lay([[(sx+4.4,sy+i*1.6+1),(sx+6,sy+i*1.6+1),(sx+6,sy+i*1.6+2.6),(sx+4.4,sy+i*1.6+2.6)]],'yellow',shade=0,light=0)
def knight(f,x,y,hit):
    H=lambda P:off(P,x,y);f.lay([H([(9,1),(6,-7),(-1,-10),(-8,-5),(-10,4),(-7,9),(-5,3),(-1,-1),(3,3)])],'red');f.tone(H([(5,-6),(-1,-8),(-6,-3),(-2,-3),(4,-1)]),4,'red')
    f.lay([H([(8,14),(13,14),(13.5,20),(8,20)])],'dsteel',tone=2);f.lay([H([(3,14),(2,5),(5,-.6),(11,-2.4),(16.4,0),(19,5),(19.4,12),(17,18.4),(10,18.6),(4,17)])],'steel');f.tone(H([(5,2),(10,-1),(12,1),(7,7)]),4,'steel')
    f.lay([H([(9,6.6),(19.6,6.6),(20,10.6),(9.4,11)])],'dark',tone=1,shade=0,light=0);f.lay([H([(8,5),(20,5),(20,7),(8,7)])],'gold',shade=0)
    X,Y=int(round(x*K)),int(round(y*K))
    for a in((10,13) if not hit else ()): f.raw(X+a,Y+7,'yellow',4)
    for i in(0,1,2): f.ln([(x+12+i*2.6,y+12.6),(x+12+i*2.6,y+16)],1,'steel')
def plates_(f,sx,sy,hx_,hy,w): f.lay([[(sx+1,sy-1),(sx+7.4,sy+.6),(sx+7,sy+6),(sx+2,sy+6)]],'steel',tone=4,shade=1);belt('gold')(f,sx,sy,hx_,hy,w)
def dragon(f,x,y,hit):
    H=lambda P:off(P,x,y);f.lay([H([(6,3),(1,-6),(-3,-7),(-1,1),(3,7)])],'cream');f.lay([H([(8,14),(13,14),(13.5,20),(8,20)])],'pink',tone=2,cast=0)
    f.lay([H([(3,10),(3,3),(8,-1),(15,0),(18,5),(23.6,8.6),(24,14),(19,17.4),(11,18),(5,15)])],'pink',shade=1);f.lay([H([(11,14),(23.8,12.4),(23,16),(18,18.6),(11,18.4)])],'cream',shade=1,cast=0);f.tone(H([(6,2.6),(10,.8),(13,2),(8,6)]),4,'pink');look(f,x-.6,y-.6,hit)
    X,Y=int(round(x*K)),int(round(y*K));f.raw(X+16,Y+8,'pink',1)
    for a in(12,14,16): f.raw(X+a,Y+11,'white',4)
    f.lay([H([(11,1),(8,-7),(12.6,-5),(15,1.6)])],'cream')
    for a,b,c in((5,4,'yellow'),(7,2,'sky'),(4,7,'white'),(9,1,'white')): f.raw(X+a,Y+b,c,4)
def dring(f,sx,sy,hx_,hy,w): # a doughnut worn round the middle
    f.lay([[(sx+3,sy-1),(sx+7,sy+1),(hx_+6,hy-2),(hx_+1,hy-2)]],'cream',shade=1);f.lay([[(hx_-9,hy-4),(hx_-6,hy-7),(hx_+7,hy-7),(hx_+10,hy-4),(hx_+10,hy),(hx_+6,hy+3),(hx_-6,hy+3),(hx_-9,hy)]],'leather');f.lay([[(hx_-9,hy-4),(hx_-6,hy-7),(hx_+7,hy-7),(hx_+10,hy-4),(hx_+9,hy-1),(hx_+5,hy-2),(hx_+2,hy),(hx_-2,hy-2),(hx_-5,hy),(hx_-8,hy-2)]],'pink',tone=4,shade=1)
    for a,b,c in((-5,-4.4,'yellow'),(-1,-5,'white'),(3,-4,'sky'),(6.4,-5,'yellow')): f.lay([[(hx_+a,hy+b),(hx_+a+1.5,hy+b),(hx_+a+1.5,hy+b+1.5),(hx_+a,hy+b+1.5)]],c,shade=0,light=0,cast=0)
def dback(f,sx,sy,hx_,hy,flow):
    f.lay([[(sx-3,sy+3),(sx-12-flow,sy-7),(sx-19-flow,sy-4),(sx-16,sy),(sx-19-flow,sy+4),(sx-13,sy+4),(sx-14,sy+8),(sx-4,sy+8)]],'purple');f.ln([(sx-4,sy+4),(sx-17,sy-3)],1,'purple')
    f.lay([[(hx_-2,hy+3),(hx_-11,hy+8),(hx_-18-flow,hy+5),(hx_-20-flow,hy-1),(hx_-16,hy+1),(hx_-10,hy+2),(hx_-3,hy-3)]],'pink',tone=2)
def monday(f,x,y,hit):
    H=lambda P:off(P,x,y);faceb(f,x,y,'lilac',hit,eyes=0)
    f.lay([H([(5,12),(2,11),(1,5),(3,0),(9,-3.4),(15,-3),(18.6,1),(17,4),(11,3.4),(8,6),(7,10)])],'grey');f.tone(H([(4,3),(9,-1.6),(15,-1.4),(9,1),(6,5)]),4,'grey')
    f.lay([H([(8,-1),(6,-7),(11,-3)])],'cream');f.lay([H([(14,-1),(16,-8),(18,-1)])],'cream')
    f.lay([H([(4,7),(20,7),(20,8.6),(4,8.6)])],'dark',tone=1,shade=0,light=0);f.lay([H([(9.6,7.6),(15,7.6),(14.6,12),(10.4,12)]),H([(16,7.6),(20,7.6),(19.6,12),(16.4,12)])],'dark',tone=2,shade=0,light=0);X,Y=int(round(x*K)),int(round(y*K));f.raw(X+8,Y+7,'sky',4);f.raw(X+13,Y+7,'sky',4);mouth(f,x,y,hit)
def suit(f,sx,sy,hx_,hy,w):
    f.lay([[(sx+.6,sy-1.6),(sx+7,sy-.6),(sx+5.4,sy+7)]],'white',tone=4,shade=1);f.lay([[(sx+3.4,sy-1),(sx+5.4,sy-1),(sx+6.4,sy+5),(sx+5,sy+7),(sx+3.8,sy+5)]],'red',shade=0,light=0)
def case(f,x,y): f.lay([[(x-6,y+4),(x+8,y+4),(x+8,y+14),(x-6,y+14)]],'leather');f.lay([[(x-6,y+8),(x+8,y+8),(x+8,y+9.4),(x-6,y+9.4)]],'leather',tone=2,shade=0,light=0);f.lay([[(x,y+7.4),(x+2,y+7.4),(x+2,y+10),(x,y+10)]],'gold',shade=0)
def captain(f,x,y,hit):
    H=lambda P:off(P,x,y);faceb(f,x,y,'skin',hit,eyes=0);f.lay([H([(5,8.6),(8,9.4),(10,13.4),(18.4,13),(19,17),(16,22.4),(12,24),(8,21),(5,15)])],'white',tone=3,shade=2);f.tone(H([(10,14),(17,13.6),(14,18),(11,18)]),4,'white')
    look(f,x,y,hit);X,Y=int(round(x*K)),int(round(y*K))
    for a in(12,13): f.raw(X+a,Y+12,'eye',0)
    f.lay([H([(1,1),(-1,-5),(4,-9),(13,-10),(20,-6),(19,1)])],'white',tone=4,shade=1);f.lay([H([(1.4,.4),(18.6,-.4),(19,3),(1.8,4)])],'navy',tone=2);f.lay([H([(9,3),(20,2),(23,5.4),(12,5.6)])],'dark',tone=2);f.lay([H([(12,-5),(15.6,-5),(15.6,-1.4),(12,-1.4)])],'gold',shade=1)
def golem(f,x,y,hit):
    H=lambda P:off(P,x,y);f.lay([H([(7,14),(14,14),(15,20),(6,20)])],'stone',tone=2);f.lay([H([(2,15),(0,6),(3,-1),(9,-4),(12,-1),(17,-3),(20.4,2),(20,13),(17,18),(6,18.6)])],'stone');f.tone(H([(3,2),(8,-2),(10,2),(5,7)]),4,'stone');f.lay([H([(8,4.6),(20.6,5.4),(20.4,8.4),(8,8)])],'stone',tone=2,shade=0);look(f,x,y,hit,m='eye');X,Y=int(round(x*K)),int(round(y*K))
    if not hit:
        for a in(9,10,12,13):
            for b in(8,9): f.raw(X+a,Y+b,'orange',4 if a in(10,12) else 3)
    f.ln([(x+4,y+9),(x+6,y+12),(x+5,y+15)],1,'stone');f.ln([(x+13,y-1),(x+12,y+3)],1,'stone')
    for a in(9,10,11,12,13): f.raw(X+a,Y+12,'eye',0)
def gfront(f,sx,sy,hx_,hy,w):
    f.ln([(sx+1,sy+2),(sx+4,sy+5),(sx+2,sy+8)],1,'stone');f.lay([[(sx-5,sy+6),(sx+8,sy+3),(sx+8,sy+6),(sx-5,sy+9)]],'orange',shade=1)
C={'The Couch King':dict(skin='skin',top='purple',pant='purple',boot='leather',back=kcape,front=belt('gold'),head=king),
 'Snooze Goblin':dict(skin='goblin',top='sky',pant='sky',boot='white',front=buttons_,head=goblin,w=1,sleeve=1),
 'Sir Skips-a-Lot':dict(skin='dsteel',top='steel',pant='dsteel',boot='dsteel',glove='steel',front=plates_,head=knight),
 'Doughnut Dragon':dict(skin='pink',top='pink',pant='pink',boot='pink',front=dring,back=dback,head=dragon),
 'Monday Monster':dict(skin='lilac',top='navy',pant='navy',boot='dark',front=suit,head=monday,w=1.2,sleeve=1,hold=case),
 'Captain Excuse':dict(skin='skin',top='yellow',pant='navy',boot='dark',front=belt('leather'),head=captain,sleeve=1),
 'Soreness Golem':dict(skin='stone',top='stone',pant='orange',boot='stone',front=gfront,head=golem,w=3.2)}
def slime(b,hit):
    f=Fig(84,64);y=OY;x=OX;b=b*2.4;H=lambda P:[(p+x-hit*3*(52-q)/40,q+y+(b*(52-q)/40)) for p,q in P]
    f.lay([H([(16,52),(14,46),(18,42),(20,34),(24,24),(29,17),(33,8),(38,3),(39,9),(44,17),(50,24),(54,34),(56,42),(60,46),(58,52)])],'teal');f.tone(H([(25,28),(30,19),(35,10),(37,12),(33,22),(29,32)]),4,'teal');f.tone(H([(46,38),(54,38),(57,46),(56,52),(42,52)]),2,'teal');f.tone(H([(18,49),(58,49),(58,52),(16,52)]),2,'teal')
    f.lay([H([(50,32),(59,28-hit*4),(63,31-hit*4),(61,35-hit*4),(54,38)])],'teal',tone=4,shade=1);f.lay([H([(24,35),(17,33),(14,37),(18,40),(25,40)])],'teal',shade=1)
    for a,c in((30,46),(24,45),(52,45)): f.lay([H([(a,c),(a+3,c),(a+3,c+3),(a,c+3)])],'white',tone=4,shade=1)
    f.lay([H([(35,36),(53,36),(51,43),(45,45),(38,43)])],'dteal',tone=1,shade=0,light=0);f.lay([H([(37,36),(40,36),(38.6,39)]),H([(42,36),(45,36),(43.6,39)]),H([(47,36),(50,36),(48.6,39)])],'white',tone=4,shade=0,light=0,cast=0)
    look(f,29+x-hit*2,17+y+b*.6,hit);X=int(round((29+x-hit*2)*K));Y=int(round((17+y+b*.6)*K))
    return f
def im(n,b,hit): return (slime(b,hit) if n=='Sugar Slime' else body(C[n],b,hit)).im().transpose(Image.FLIP_LEFT_RIGHT)
if __name__=='__main__':
    out={};sheet=[]
    for n in [*C,'Sugar Slime']:
        fs=[im(n,b,0) for b in(0,.5,1,.5)]+[im(n,0,1)];bb=[f.getbbox() for f in fs];x0,y0,x1,y1=min(b[0] for b in bb),min(b[1] for b in bb),max(b[2] for b in bb),max(b[3] for b in bb);s=max(x1-x0,y1-y0)+2;X=(x0+x1)//2-s//2;Y=y1+1-s;r=[]
        for f in fs:
            q=Image.new('RGBA',(s,s));q.alpha_composite(f.crop((max(0,X),max(0,Y),X+s,Y+s)),(max(0,-X),max(0,-Y)));o=io.BytesIO();q.quantize(48,method=Image.Quantize.FASTOCTREE,dither=0).save(o,'PNG',optimize=True);r.append(base64.b64encode(o.getvalue()).decode());sheet.append(q)
        out[n]=dict(w=s,f=r[:4],hurt=r[4])
    json.dump(out,open('foes.json','w'),separators=(',',':'));print({k:v['w'] for k,v in out.items()})
    W=Image.new('RGB',(8*64,2*64),(70,85,127))
    for i in range(8):
        for j,k in enumerate((0,4)): q=sheet[i*5+k];W.paste(q,(i*64+(64-q.width)//2,j*64+64-q.height),q)
    W.resize((W.width*4,W.height*4),0).save('foes.png')
