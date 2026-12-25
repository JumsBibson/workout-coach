# Poses for the bonus games: boxing, running with both hands up to catch, and skipping.
from sculpt8 import G1,G0,mid,two,sn,cs,fr_
import numpy as np
g=lambda b,**o: dict(b,gloves=1,**{**o})
B0=dict(G1,S=[15,14.2],H=[13.6,20.6],D=[17.4,9.6],K=[9.2,24.2],K2=[20,23.8],E=[13.6,19],W=[18.6,14.6],wz=2.2,E2=[20.4,18],W2=[24,13.4],yaw=44,gloves=1)
B1=dict(B0,S=[15.1,14.9],H=[13.6,21.1],D=[17.5,10.4],E=[13.8,19.7],W=[18.7,15.4],E2=[20.5,18.7],W2=[24.1,14.2],K=[9.4,24.4],K2=[20.3,24])
LW=dict(B0,S=[14,14.6],D=[16.2,10.2],E2=[18.6,18.8],W2=[21.4,14.8]);L=dict(B0,S=[17,14.4],H=[14.8,20.8],D=[19,10.2],E2=[22.6,14.6],W2=[28.6,13.6],wz2=-1.2,E=[14.4,18.8],W=[19,14.8],K2=[21.4,23.6])
RW=dict(B0,S=[14,14.8],D=[16.6,10.2],E=[10.4,18],W=[14.4,15.4],wz=3.6);RT=dict(B0,S=[17.8,14.2],H=[15.4,20.6],D=[19.6,10],E=[21.6,15],W=[28,13.4],wz=1.2,E2=[20.6,18.4],W2=[23.6,14.6],K=[11.4,24.4],F=[8,28.8],K2=[21.6,23.6],yaw=34)
HW=dict(B0,S=[14.2,14.6],D=[16.4,10],E=[9.8,15.6],W=[12.6,12.2],wz=6);HK=dict(B0,S=[17.4,14],H=[15,20.6],D=[18.6,9.8],E=[20.8,12.6],W=[26.8,11.6],wz=3.4,E2=[20.2,18.2],W2=[22.8,14],K=[11,24.4],yaw=28)
UW=dict(B0,S=[16.2,17.4],H=[13.4,22.6],D=[19.2,13.2],K=[8.8,25],K2=[20.4,24.6],E=[14.4,21.8],W=[19,24],wz=2.4,E2=[20.6,21],W2=[24.2,16.8]);UP=dict(B0,S=[16.8,13],H=[15,19.8],D=[17.4,8.2],E=[21.4,15.4],W=[24.6,9.4],wz=1.6,E2=[19,17.4],W2=[21.6,13.6],K=[11.4,24],F=[8,28.6],K2=[20.6,23.4])
DM=dict(B0,S=[15.6,17.4],H=[12.8,22.8],D=[18.2,13],K=[8.6,25],K2=[19.8,24.8],E=[14.4,22],W=[19.2,17.8],E2=[20.6,21.2],W2=[24,17]);DL=dict(B0,S=[16.2,20.8],H=[12,25],D=[19,16.8],K=[9.4,26.4],K2=[18.6,25.6],F=[4.8,29],F2=[22,28.9],E=[15.4,25],W=[20,20.6],E2=[21,24],W2=[24,19.8])
BOX=[B0,B1,LW,L,RW,RT,HW,HK,UW,UP,DM,DL]
def catch(n=8):
    out=[]
    for i in range(n):
        p=i/n;bob=.7*cs(4*np.pi*p+.5);H=[14.2,19+bob];S=[15.8,12+bob]
        def leg(q):
            q%=1
            if q<.38: s=q/.38;return [20-11.6*s,29-1.4*max(0,s-.75)*4*.25]
            s=(q-.38)/.62
            return [8.4+(-3.2*np.sin(np.pi*min(1,s*1.9))*(s<.53))+11.6*s**1.15,28.6-7.4*np.sin(np.pi*min(1,s*1.02))**1.1]
        F,F2=leg(p),leg(p+.5);knee=lambda F:two(H,None,F,-1,5.1,5.1)[0];w=.5*sn(4*np.pi*p)
        out.append(dict(S=S,H=H,D=[17.8,7.2+bob],K=knee(F),F=F,K2=knee(F2),F2=F2,E=[17.4+w*.3,8.2+bob],W=[20.6+w*.4,3.6+bob],wz=2.6,E2=[20.4+w*.3,8+bob],W2=[24+w*.4,3.8+bob],wz2=-1.6,yaw=38,hb=int(round(-sn(4*np.pi*p)*.9))))
    return out
CATCH=catch()
A=lambda s:dict(E=[8.8,16.8-.5*s],W=[6.2+.5*s,19.6-1.5*s],E2=[22.2,16.8-.5*s],W2=[24.8-.5*s,19.6-1.5*s])
def st(d,s,**o): return dict(dict(S=[12,13+d],S2=[19,13+d],H=[14,20+d],H2=[17,20+d],D=[15.5,8+d],K=[13.2,24.8+d*.6],K2=[17.8,24.8+d*.6],F=[13.8,29],F2=[17.2,29]),**{k:[v[0],v[1]+d] for k,v in A(s).items()},**o)
UPP=lambda s:dict(st(0,s),K=[12.8,24.2],K2=[18.2,24.2],F=[14,27.4],F2=[17,27.4],hb=1)
SKIPPING=[st(0,0),st(.4,1),st(1.9,.5,K=None,K2=None),UPP(0),UPP(1)]
SKIPPING[2].update(K=[11.6,25.6],K2=[19.4,25.6])
def skip(n=8):
    out=[]
    for i in range(n):
        t=i/n;a=2*np.pi*t;r=round(19*cs(a),2);up=max(0,cs(a-np.pi))**.7*2.6;near=sn(a)>0 # overhead at 0, underfoot halfway round, in front on the way down
        d=-up if up>.5 else .9*max(0,sn(a*1.0+.6))*.5;f=UPP(.5+.5*cs(a)) if up>.5 else st(d,.5+.5*cs(a))
        if up>.5: f={k:[v[0],v[1]-up] if isinstance(v,list) else v for k,v in f.items()}
        arc=['arc',15.5,(f['W'][1]),9.4,-r if r>0 else -r*.62+0,'rope'];f=dict(f);f['kit' if (near and r<17) or r<-1 else 'behind']=[arc];out.append(f)
    return out
SKIP=skip()

# The final blow: coil right down, launch, then turn all the way round on the way up. head says which way it looks: 0 right, 1 at us, 2 away, 3 left.
C0=dict(G1,S=[15.4,20],H=[12.2,24.6],D=[18.2,16],K=[9.2,26.2],K2=[18.8,25.2],F=[4.8,29],F2=[21.8,28.9],E=[10.6,22.6],W=[9.4,26.4],wz=4.4,E2=[20,22.6],W2=[22.6,18.6],yaw=44)
C1=dict(G1,S=[16,15.4],H=[13.6,21.4],D=[18.4,11],K=[10,24.8],K2=[19.6,24],F=[7,29],F2=[20.6,28.9],E=[17.6,19.4],W=[22,16.4],wz=1.8,E2=[17.8,20],W2=[20.4,17],yaw=40)
AIR=dict(S=[15,13],H=[14.6,20],D=[16.6,8.6],K=[14,25],F=[12.4,29.4],K2=[18.6,21.6],F2=[16.2,25.6],E=[18.6,9.4],W=[18.9,3.2],wz=1.8,E2=[13.6,17.4],W2=[16.8,19],wz2=-2.4,hb=-1)
SPIN=[C0,C1]+[dict(AIR,yaw=y,head=h) for y,h in((44,0),(92,1),(140,3),(196,3),(268,2),(338,0))]+[dict(AIR,K=[11.4,23.6],F=[9.6,27.6],K2=[18.4,22.6],F2=[18,27.4],E=[12.4,16.8],W=[15.4,13.4],wz=3,E2=[20,16.4],W2=[23,12.8],yaw=44)]
# Winning: stand tall, then throw one fist in the air and hold it there. The last frame is a breath.
V=dict(G1,S=[15,13],H=[15,20],D=[15.8,8.6],K=[11.4,24.4],F=[8.6,29],K2=[19.4,24.4],F2=[21.8,28.9],E2=[20.4,16.8],W2=[19.4,20.8],yaw=52,head=1)
WIN=[dict(V,E=[10.6,17],W=[10,21.4],wz=3),dict(V,S=[15,13.6],D=[15.8,9.2],E=[9.6,15.8],W=[12,11.4],wz=5),dict(V,E=[11.6,8.6],W=[11.6,2.6],wz=3),dict(V,S=[15,13.3],D=[15.8,8.9],E=[11.6,9],W=[11.6,3],wz=3)]

# Standing and flexing both arms: open, curl in, squeeze.
def fx(w,h,b,wz): return dict(st(b,0),E=[7.2,13.4-h],W=w,E2=[23.8,13.4-h],W2=[31-w[0],w[1]],wz=wz,wz2=wz)
FLEX=[fx([4.6,8.6],0,.3,1),fx([8.6,7.8],.5,0,1.4),fx([9.6,8.2],1.1,-.2,1.8),fx([8.6,7.8],.5,0,1.4)]

# After the run: two for standing ready with both hands up, one in the air, and one for a bonk on the head.
RD=lambda d:dict(S=[15.6,12+d],H=[14.4,19.2+d],D=[17.6,7.2+d],K=[17,24.2+d*.5],F=[18.6,29],K2=[12.2,24.4+d*.5],F2=[10,29],E=[17.4,8.2+d],W=[20.4,3.6+d],wz=2.6,E2=[20.4,8+d],W2=[23.8,3.8+d],wz2=-1.6,yaw=38)
CATCH+=[RD(0),RD(.6),dict(RD(0),K=[19,21.8],F=[16.6,26.4],K2=[12.4,23.4],F2=[8,25.4],E=[17.6,7],W=[20,2],E2=[20.6,7],W2=[23.6,2.2],hb=1),
  dict(RD(2),D=[17.4,10],E=[20,14],W=[19.6,8.6],wz=2.8,E2=[13.4,13],W2=[15.4,8.2],wz2=-2,hb=-1)]
# Skipping tricks: a hop on each foot, and arms crossed in front.
SKIPPING+=[dict(UPP(0),K2=[19.6,22.4],F2=[18.6,26.2]),dict(UPP(0),K=[11.4,22.4],F=[12.4,26.2]),dict(UPP(.5),E=[10.4,17.6],W=[18.6,20.4],wz=4,E2=[20.6,17.6],W2=[12.4,20.4],wz2=3)]
