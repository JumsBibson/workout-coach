"""Faces and all the hair styles in the blend style, written to heads.json. x and y are pixels from the middle of the face."""
import json,numpy as np,sys
import fig as B
from fig import *
from bake import MATS
CUTS=json.load(open('cuts.json'));CUTS.pop('LOCKS')
CAP=dict(side=[(2.6,10),(2,4),(5,.2),(11,-.8),(16,1.6),(17.8,5),(17,6.6),(14,5.4),(9.4,6),(8.4,10),(5,12.4)],front=[(3.4,10),(3.2,3),(7,-.6),(13,-.6),(16.8,3),(16.6,10),(15.4,9),(15,5.8),(10,5),(5,5.8),(4.6,9)])
CURLS=dict(side=[(-12,-4),(-11,1),(-9,5),(-12,-9),(-8,-13),(-3,-15),(2,-15),(7,-12),(9,-7),(-7,-8),(-1,-11),(4,-9),(-6,-3),(8,-4)],front=[(-11,3),(10,3),(-12,-2),(11,-2),(-12,-7),(11,-7),(-9,-12),(8,-12),(-4,-15),(3,-15),(-6,-8),(0,-11),(5,-8),(-2,-6),(3,-5)])

X0,Y0=30,24 # room round the head, in drawing units
EYE={0:('dark',0),1:('iris',2),2:('iris',3),3:('iris',4),4:('eyew',4)}
class Hd(Fig):
    def __init__(s): super().__init__(60,60)
    def px(s,*a): pass
def face(front,fem,skull=0):
    f=Hd();H=lambda P:off(P,X0,Y0)
    if front:
        for a in(0,1): f.lay([H([(20*a+(1-2*a)*p,q) for p,q in((1.4,9),(4,8.6),(4,13.4),(2.4,13))])],'skin',tone=3-a,light=0,shade=1)
        f.lay([H([(3.4,5),(16.6,5),(17,11.5),(15,15),(11.6,17.5),(8.4,17.5),(5,15),(3,11.5)] if not fem else [(3.4,5),(16.6,5),(16.8,11.5),(14.4,15),(11,17.6),(9,17.6),(5.6,15),(3.2,11.5)])],'skin',light=0,shade=1);f.tone(H([(8,12),(15.6,11.6),(14,14.6),(9,15)]),4,'skin')
        f.lay([H([(3.6,6),(3.6,3),(7,-.4),(13,-.4),(16.4,3),(16.4,6)] if skull else [(4,6),(5,3),(15,3),(16,6)])],'skin',light=0,shade=0,cast=0)
    else:
        f.lay([H([(2.6,9),(2,4),(5,.4),(11,-.6),(16,1.8),(17.6,5),(8,12),(6,15),(4,13)] if skull else [(4,9),(4,4),(16,4),(17.6,6),(8,12),(6,15),(5,13)])],'skin',tone=3,shade=1,light=0)
        f.lay([H([(5,5),(17,5),(18,9.5),(18,12.5),(16.4,15.5),(13.5,17.4),(10.5,17),(7,14.5),(5,11)])],'skin',light=0,shade=1,cast=0);f.tone(H([(12,12),(17.5,12),(16,14.6),(13,15)]),4,'skin')
        f.lay([H([(5,9.4),(8,9),(8.4,12),(7,14),(5.4,13)])],'skin',cast=0,tone=4,light=0)
    f.flat();return f
def eyes(front,fem):
    out=[];e=lambda a,b,t,m=None:out.append((a,b,*(EYE[t] if m is None else (m,t))))
    if front:
        for a,w,n in((4,4,5),(9,10,9)):
            e(a,7,0);e(a+1,7,0);e(w,8,4);e(n,8,0);e(w,9,4);e(n,9,2)
        for a in(7,8): e(a,11,2,'glove' if fem else 'skin')
        if fem: e(3,7,0);e(11,7,0);e(4,10,4,'skin') if 0 else None
    else:
        for a in(9,10,12): e(a,7,0)
        e(9,8,4);e(10,8,0);e(12,8,0);e(9,9,4);e(10,9,2);e(12,9,2)
        if fem: e(8,7,0);e(11,11,2,'glove')
    return out
SHORT=dict(side=([(6.4,12),(4.6,13.6),(4,11.4),(2.2,12.4),(2.8,9.4),(.4,9),(2,6.4),(.2,4.2),(3.2,3.6),(2.8,.8),(5.8,1.8),(7.4,-.8),(9.6,1),(12.8,-1),(13.4,1),(16.8,.4),(16.2,2.8),(18.6,3.6),(17.8,5.4),(19,6.6),(16.4,5.6),(15.6,8.4),(13.6,5.6),(11.2,8.8),(10.6,5.8),(8.4,9.4),(8,7.4),(7,11)],(([(1.5,5),(5,5),(6.5,11),(4,13),(2,9)],2),([(3,9),(5,8),(6,12),(4.5,13)],1),([(9,6.4),(11,5),(9.6,10),(8,8)],2),([(13.4,6),(15,5.2),(14.2,8)],2),([(16.5,4),(18,5),(18.4,7.6),(16.4,6.6)],2),([(4,4.6),(8,1.4),(10,1.6),(6,5.6),(5.4,8)],4),([(9.6,4.8),(13,1.6),(15.4,2),(12,5),(11.4,7.6)],4),([(8.2,4),(9.4,3),(8,7)],2),([(14.8,3.6),(16.4,3),(15.6,5.8)],2))),
 front=([(3.6,11.6),(2,10.6),(2,7),(.4,5.4),(2.6,4),(2,1),(5.4,1.8),(6.6,-.8),(9.4,1),(12.4,-1),(13.4,1.2),(17.4,.4),(17.2,3),(19.8,4.8),(18,6.8),(18,10.4),(16.4,11.4),(16,6.6),(14.6,8.6),(13,5.4),(10.6,8.8),(9.6,5.6),(7,8.6),(6.4,6),(4.4,9.6)],(([(1.4,5),(4,5),(4,11),(2,10.6)],2),([(16.4,3),(19,4.4),(17.8,10.6),(16,8)],2),([(17,6),(18,6),(18,10.6),(17,10.6)],1),([(7,5.8),(9,5),(8,9),(7,7.4)],2),([(12.6,5.6),(14.4,5),(14.4,9),(13,7)],2),([(3.6,5),(7,1.4),(9,1.8),(6,5.4),(5,8.4)],4),([(9,5),(12,1),(14,1.6),(11.4,5),(11,7.8)],4))))
def hair(style,front,fem):
    f=face(front,fem,style in('bald','buzz','hawk'));base=(f.m.copy(),f.t.copy());H=lambda P:off(P,X0,Y0);v='front' if front else 'side'
    U=(lambda p:(10+(p[0]+.5)*1.0,10.6+p[1]*.9)) if front else (lambda p:(11.7+(p[0]+.5)*.98,10.6+p[1]*.9));C=lambda P:H([U(p) for p in P])
    if style=='short':
        P,L=SHORT[v];f.lay([H(P)],'hair',shade=1,light=0)
        for q,t in L: f.tone(H(q),t,'hair')
    else:
        c=CUTS[style][v]
        if style=='bald': return {}
        if CUTS[style].get('under') or style=='buzz': f.lay([H(CAP[v])],'hair',tone=2,shade=0,light=0)
        for m in c['more']: f.lay([C(m)],'hair',tone=2,shade=1,light=0)
        flat=style=='buzz'
        if style=='curly': c=dict(c,balls=[(x,y,3.1) for x,y in CURLS[v]],lights=[])
        if c['shape'] and not flat: f.lay([C(c['shape'])],'hair',tone=2 if flat else 3,shade=0 if flat else 2,light=0)
        for q in c['lights']: f.tone(C(q),4,'hair')
        for x,y,r,tie in ((*b,0)[:4] for b in c['balls']):
            cx,cy=C([(x,y)])[0];r=r*1.02;n=8;P=[(cx+r*np.cos(np.pi/8+i*np.pi/4),cy+r*np.sin(np.pi/8+i*np.pi/4)) for i in range(n)]
            f.lay([P],tie or 'hair',shade=1,light=0)
            if r>3 and not tie: f.tone([(cx-r*.6,cy-r*.7),(cx+r*.3,cy-r*.8),(cx,cy),(cx-r*.6,cy+r*.1)],4,'hair')
    f.flat();d=(f.m!=base[0])|(f.t!=base[1]);ys,xs=np.nonzero(d);return {(x,y):(f.m[y,x],int(f.t[y,x])) for y,x in zip(ys,xs)}
def pack(cells,front): # rows of letters: two per pixel, for the material and the tone
    cx,cy=int(round((X0+(10 if front else 11.7))*.75)),int(round((Y0+10.6)*.75));k=[(int(x)-cx,int(y)-cy,m,t) for (x,y),(m,t) in cells.items() if m]
    if not k: return None
    x0,y0=min(q[0] for q in k),min(q[1] for q in k);w,h=max(q[0] for q in k)-x0+1,max(q[1] for q in k)-y0+1;g=[['..']*w for _ in range(h)]
    for x,y,m,t in k: g[y-y0][x-x0]=chr(65+MATS.index(m))+str(max(0,t))
    return [x0,y0,w,''.join(map(''.join,g))]
out=dict(face={},hair={})
for front in(0,1):
    v='front' if front else 'side';ex,ey=int(round(X0*.75)),int(round(Y0*.75))
    for fem in(0,1):
        f=face(front,fem);c={(x,y):(f.m[y,x],int(f.t[y,x])) for y,x in zip(*np.nonzero(f.m!=''))};out['face'][('fem ' if fem else '')+v]=pack(c,front);f=face(front,fem,1);out['face'][('fem ' if fem else '')+v+' bald']=pack({(x,y):(f.m[y,x],int(f.t[y,x])) for y,x in zip(*np.nonzero(f.m!=''))},front);out['face'][('fem ' if fem else '')+v+' eyes']=pack({(ex+a,ey+b):(m,t) for a,b,m,t in eyes(front,fem)},front)
    for s in ['short',*[k for k in CUTS if k!='short']]: out['hair'].setdefault(s,{})[v]=pack(hair(s,front,0),front)
json.dump(out,open('heads.json','w'),separators=(',',':'));print({k:v['side'] and v['side'][:3] for k,v in out['hair'].items()})
