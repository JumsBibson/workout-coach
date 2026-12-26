import numpy as np,ctypes,json,sys,cv2
from headart import stamp
from PIL import Image
lib=ctypes.CDLL('./rm.so');FP=ctypes.POINTER(ctypes.c_float);f32=lambda a:np.ascontiguousarray(a,dtype=np.float32);ptr=lambda a:a.ctypes.data_as(FP)
POSES=json.load(open('poses_all.json'));V=lambda *a:np.array(a,float);nz=lambda v:v/(np.linalg.norm(v)+1e-9);hx=lambda s:tuple(int(s[i:i+2],16) for i in(1,3,5))
RAMP={k:[hx(c) for c in v.split()] for k,v in dict(
 iris='#201050 #2838a0 #3858d0 #3858d0 #3858d0 #3858d0',skin='#58081c #a02c38 #d45c48 #f09050 #fcc058 #fff098',tank='#2c0830 #681050 #a81850 #e02c40 #f85c44 #ffa060',jean='#180834 #341858 #45206c #4640b4 #5068d8 #58c8ec',hair='#2c0c20 #54182c #803024 #b0541f #dc8c30 #fcc85c',wrap='#281448 #64448c #a080bc #c8c0e0 #f8f8ff #ffffff',shoe='#100820 #4c2878 #a080bc #c8c0e0 #f8f8ff #ffffff',sole='#28002c #800838 #c81048 #f82030 #f86848 #f86848',belt='#180420 #481830 #803010 #b06010 #d89830 #f8e060',gold='#201004 #704008 #b07010 #e8a820 #f8d850 #fffcb0',
 steel='#0c0830 #2c2c60 #4c5c90 #7890bc #b0ccdc #f0ffff',iron='#080420 #201c48 #383c6c #586490 #8098b4 #b8d4dc',pad='#100408 #3c1014 #681c1c #983028 #c85838 #e88858',eyew='#c8c0b8 #d8d0c8 #f0ece4 #ffffff #ffffff #ffffff',ink='#080408 #100808 #180c0c #180c0c #201010 #201010',lip='#58081c #902838 #a83c40 #a83c40 #a83c40 #a83c40',
 pink='#380850 #781c80 #b82c94 #ec4ca0 #ff8cc0 #ffd0dc',mohk='#480848 #901880 #d02c98 #fc58b0 #ff9cc8 #ffe4e8',cargo='#1c0c30 #402850 #68504c #908050 #bcb060 #e8e498',boot='#180420 #481830 #743018 #a85c20 #d89848 #f8d880',suit='#0c0828 #20185c #343c80 #4c60a8 #6c90cc #a4d0ec',shirt='#24283c #707890 #a8b0c4 #dce0ec #ffffff #ffffff',grey='#1c1440 #483c78 #7470a8 #a4a8d0 #d4dcf0 #ffffff',glove='#1c0408 #5c0c18 #a01c20 #d83828 #f86840 #ffb080',teal='#02080c #0a2834 #164c58 #2c7878 #58a898 #a0e0c8').items()}
MATS=list(RAMP);MI={k:i for i,k in enumerate(MATS)};PAL=np.array([RAMP[m] for m in MATS],np.uint8)
for _n in('wood','ball','blue','green','lime','lens','purple','white','dark','rope','print','print2','yellow'): RAMP[_n]=RAMP['gold']
MATS=list(RAMP);MI={k:i for i,k in enumerate(MATS)};PAL=np.array([RAMP[m] for m in MATS],np.uint8)
HERO=dict(m=1.3,top='tank',legs='jean',shoe='shoe',hair='hair',style='short');THUG=dict(m=1.42,top='vest',legs='cargo',shoe='boot',hair='mohk',style='mohawk');SUIT=dict(m=1.02,top='suit',legs='suit',shoe='boot',hair='grey',style='slick')
HMAP=dict(up=((1,0),(0,1)),back=((0,-1),(1,0)),prone=((0,1),(1,0)),curl=((0,1),(-1,0)),over=((1,0),(0,-1)))
class Scene:
    def __init__(s): s.p=[];s.meta=[];s.g=[]
    def group(s,c=None,r=1,k=0): s.g.append([*(c if c is not None else (0,0,0)),r,k,0]); return len(s.g)-1
    def add(s,t,g,k,a,b,ra=0,rb=0,R=None,amp=0,mat=None): s.p.append([t,g,k,*a,*b,ra,rb,*(np.eye(3) if R is None else np.asarray(R)).ravel(),amp]);s.meta.append(mat);return len(s.p)-1
    def cone(s,g,a,b,ra,rb=None,k=.4,**o): return s.add(0,g,k,a,b,ra,ra if rb is None else rb,**o)
    def ell(s,g,c,r,R=None,k=.4,**o): return s.add(1,g,k,c,r,0,0,R,**o)
    def box(s,g,c,h,rd=.12,R=None,k=0,**o): return s.add(2,g,k,c,h,rd,0,R,**o)
    def cyl(s,g,c,axis,r,h,k=0,**o):
        z=nz(axis);x=nz(np.cross(z,V(.31,.9,.2)));return s.add(3,g,k,c,(0,0,0),r,h,np.array([x,np.cross(z,x),z]),**o)
def build(f,front,spec,ys):
    s=Scene();m=spec['m'];info={};ice=f.get('ice')
    G=(lambda p,z=0:V(p[0]-15.5,(31-p[1])*ys,z)) if front else (lambda p,z=0:V(p[0]-15.5,(31-p[1])*ys,z))
    X,Y,Z=V(1,0,0),V(0,1,0),V(0,0,1)
    if front:
        S2=f.get('S2',[31-f['S'][0],f['S'][1]]);H2=f.get('H2',f['H']);Sm=(G(f['S'])+G(S2))/2;Hm=(G(f['H'])+G(H2))/2;l=X
    else: Sm,Hm,l=G(f['S']),G(f['H']),Z
    Sm=Sm+V(0,.25,0);u=nz(Sm-Hm);l=nz(l-u*np.dot(l,u));fw=np.cross(l,u) if front else V(u[1],-u[0],0)
    if front and fw[2]<0: fw=-fw
    R=np.array([l,u,fw]);T=np.linalg.norm(Sm-Hm);w=1+(m-1)*.75
    # near side is +l for side views; in front views -l is the joint without a "2"
    sg=-1 if front else 1;fat_=spec['top']=='vest';su_=spec['top']=='suit'
    fem=spec.get('fem');bw=2.4 if fat_ else 2.35 if su_ else 1.95 if fem else 2.5;sh=[Sm+l*sg*bw*w-u*.35,Sm-l*sg*bw*w-u*.35+(0 if front else fw*.5)];hp=[Hm+l*sg*.98*w,Hm-l*sg*.98*w]
    info.update(Sm=Sm,Hm=Hm,R=R,T=T,w=w)
    kitg=s.group()
    mats=dict(plate='iron',plate2='iron',metal='steel',metal2='iron',pad='pad',mat='teal',shirt='glove',lime='teal',white='wrap',white2='wrap',water='teal',floor=None,bat='wood',bball='ball',couch='purple',couch2='purple',leaf='green',lens='lens',eye='dark',ink='dark',rope='rope',party='pink',santa='tank',witch='purple',glass='dark',shoe='white',shorts='jean',skin='skin')
    mats.update(white='white',white2='white',water='blue',lime='lime')
    def kit(lst,fr):
        for q in lst or []:
            t,a=q[0],q[1:]
            if t=='plate':
                c=G(a);s.cyl(kitg,c,Z,.24,5.6,mat='steel')
                for z in(-4.6,4.6): s.cyl(kitg,c+Z*z,Z,3.5,.32,mat='iron');s.cyl(kitg,c+Z*(z*1.09),Z,2.2,.2,mat='steel');s.cyl(kitg,c+Z*(z*1.16),Z,.65,.2,mat='gold')
            elif t=='db':
                c=G([a[0],a[1]-.4]);zs=[1.0] if front else [2.5*w,-2.5*w];ax=X if front else nz(X+Z*.25)
                for z in zs:
                    cc=c+Z*z;s.cyl(kitg,cc,ax,.24,1.9,mat='steel')
                    for e in(-1,1): s.cyl(kitg,cc+ax*e*1.75,ax,1.15,.42,mat='iron');s.cyl(kitg,cc+ax*e*2.4,ax,.85,.22,mat='iron')
            elif t=='line':
                c=a[4];r=.2*(a[5] if len(a)>5 else 1)+.06
                if mats.get(c)=='pad': 
                    p,q2=G(a[:2]),G(a[2:4]);d=nz(q2-p);s.box(kitg,(p+q2)/2,(np.linalg.norm(q2-p)/2,.35,1.5),.2,np.array([d,np.cross(Z,d),Z]),mat='pad')
                elif front: q_=f.get('reach',0)*fr;s.cone(kitg,G(a[:2],q_*1.15),G(a[2:4],q_*1.15),r,k=0,mat='yellow' if c=='plate' else mats.get(c,'steel'))
                else:
                    wide=abs(a[3]-a[1])<.6 and fr
                    s.cone(kitg,G(a[:2]),G(a[2:4]),r,k=0,mat='yellow' if c=='plate' else mats.get(c,'steel'))
                    if wide: cc=(G(a[:2])+G(a[2:4]))/2;s.cone(kitg,cc-Z*4,cc+Z*4,.28,k=0,mat='steel')
            elif t=='rect':
                x,y,W,H,c=a;mt=mats.get(c,'steel')
                if mt is None: continue
                if c=='plate' and not (front and H>=5) and W*H<=8: mt='yellow'
                c0=G([x+W/2-.5,y+H/2-.5])
                if front and not fr and mt=='pad': c0=c0-Z*(3.9 if H>4 else 1.6) # a back rest goes behind the person
                if front and W<=2 and H>=5 and c.startswith('plate'): s.cyl(kitg,c0+Z*1.1,X,H/2*ys,W/2-.1,mat='iron')
                elif front and W>=20 and H==1 and c=='metal': s.cone(kitg,c0-X*W/2+Z*1.1,c0+X*W/2+Z*1.1,.24,k=0,mat='steel')
                else: s.box(kitg,c0,(max(.2,W/2-.15),max(.2,H*ys/2-.15),1.5 if mt=='pad' else .3 if W<2 or H<2 else .7),.12,mat=mt)
            elif t=='disc': s.ell(kitg,G(a[:2])+(Z*2.2*w if a[2]<=2 and not front else 0),(a[2]+.45,)*3,k=0,mat=mats.get(a[3],'steel'))
            elif t in('arc','ring'):
                ry=a[3] if t=='arc' else a[2];n=22;pts=[G([a[0]+a[2]*np.cos(q3),a[1]+ry*np.sin(q3)])+Z*1 for q3 in np.linspace(0,np.pi*(1 if t=='arc' else 2),n+1)]
                for p,q2 in zip(pts,pts[1:]): s.cone(kitg,p,q2,.2,k=0,mat=mats.get(a[-1],'yellow') if a[-1]!='plate' else 'yellow')
    kit(f.get('behind'),0)
    # ---- torso
    g=s.group();info['torso']=g;E=lambda a,b,c:Sm+l*a*w+u*b+fw*c*w;fat=spec['top']=='vest';su=spec['top']=='suit'
    s.ell(g,E(0,-1.9,.1),((2.25 if fat or su else 1.85 if fem else 2.55)*w,2.8,(1.45 if su else 1.75)*w),R,k=.5)
    s.ell(g,Hm+u*(2.7 if fat else 2.3)+fw*(.42*w if fat else 0),((2.25 if fat else 1.55 if su else 1.12 if fem else 1.38)*w,3.3 if fat else 2.7,(1.72 if fat else 1.12)*w),R,k=2.0 if fat else 1.1)
    s.ell(g,Hm-u*.1,(1.6*w,1.7,1.25*w),R,k=1.2)
    if not su: s.cone(g,Hm+u*.45-l*.55*w,Hm+u*.45+l*.55*w,1.17*w if not fat else 1.5*w,k=.25)
    if not su: s.box(g,E(0,-1.35,.15),((1.75 if fat else 1.3 if fem else 1.95)*w,1.0,.95*w),.45,R,k=.5)
    for q in(-1,1):
        s.cone(g,E(q*1.75,-1.5,-.2),Hm+u*2.4+l*q*1.0*w,1.0*w,.75*w,k=.7)
        s.cone(g,E(q*.25,1.0,-.3),E(q*2.0,.05,-.1),.6*w,.62*w,k=.5)
        if not su:
            s.ell(g,E(q*1.02,-1.45,.95),(1.26*w,1.15,.95*w),R,k=.16)
            if 0:
                for j,b in enumerate((-3.3,-4.35,-5.4)): s.ell(g,E(q*.44,b,1.0-.06*j),(.42*w,.47,.38*w),R,k=.08)
        s.ell(g,Hm-u*.6+l*q*.8*w-fw*.65*w,(1.0*w,1.15,1.0*w),R,k=.5)
    if su:
        for q in(-1,1): s.cone(g,E(q*.95,-.3,1.15),E(q*.25,-4.6,1.3),.42,.35,k=.25)
        s.cone(g,E(0,-3,0),Hm-u*.8,2.0,1.95,k=.9)
    # ---- limbs
    info['arms']=[];info['legs']=[]
    def limb_arm(S,Ep,W,pole):
        g=s.group(S,2.6*w,.9);d=nz(Ep-S);d2=nz(W-Ep);fl=(W+S)/2-Ep;fl=fl-d*np.dot(fl,d);fl=fl if np.linalg.norm(fl)>.25 else -pole*1.0+V(0,.3,.2);fl=nz(fl-d*np.dot(fl,d));L=np.linalg.norm(Ep-S);q=w*(1.12 if su else 1 if fat else .86 if fem else 1.2)
        if np.dot(d,u)>-.2: S=S+u*(np.dot(d,u)+.2)*.7*w
        tg_=info['torso'];sd=np.sign(np.dot(S-Sm,l))
        s.cone(tg_,E(sd*1.0,-1.5,.55),S+d*L*.2+fw*.1,.95*w,.95*q,k=1.0);s.cone(tg_,E(sd*1.2,-2.9,-.35),S+d*L*.16-fw*.1,.9*w,.85*q,k=1.0)
        if su: s.box(g,S+d*L*.05,(.7*q,.5*q,.7*q),.2*q,np.array([np.cross(d,fl),d,fl]),k=.25)
        s.cone(g,S-d*.1,S+d*L*.45,1.0*q,.92*q,k=.4)
        if not su:
            Rb=np.array([np.cross(d,fl),d,fl]);s.box(g,S+d*L*.06,(.72*q,.62*q,.72*q),.26*q,Rb,k=.25);s.cone(g,S+d*L*.12,S+d*L*.40,1.0*q,1.2*q,k=.06);s.cone(g,S+d*L*.3,Ep,.9*q,.5*q,k=.35);s.box(g,Ep-fl*.12*q,(.22*q,.22*q,.22*q),.2*q,np.array([np.cross(d,fl),d,fl]),k=.3)
        if not su: s.ell(g,S+d*L*.52+fl*.3*q,(.72*q,L*.25,.72*q),np.array([np.cross(d,fl),d,fl]),k=.12);s.ell(g,S+d*L*.48-fl*.42*q,(.7*q,L*.3,.6*q),np.array([np.cross(d,fl),d,fl]),k=.12)
        s.cone(g,Ep,W,.7*q,(.62 if su else .47)*q,k=.4);s.ell(g,Ep+(W-Ep)*.28,(.88*q,np.linalg.norm(W-Ep)*.3,.84*q),np.array([nz(np.cross(d2,V(.3,.2,.9))),d2,nz(np.cross(d2,nz(np.cross(d2,V(.3,.2,.9)))))]),k=.14);sd2=nz(np.cross(d2,fl)+.01*Z);s.cone(g,S+d*L*.72+fl*.25*q,Ep+(W-Ep)*.45+fl*.3*q,.5*q,.4*q,k=.12)
        h=s.group(W,1.0,.5);side=nz(np.cross(d2,V(.2,.3,1)));b2=np.cross(d2,side);Rh=np.array([side,d2,b2]);fz=1.22 if not su else 1.0;c=W+d2*.6
        s.box(h,c,(.50*w*fz,.56*w*fz,.60*w*fz),.16*w*fz,Rh,k=.1)
        s.box(h,c+d2*.42*w*fz+side*.16*w,(.46*w*fz,.22*w*fz,.62*w*fz),.1*w*fz,Rh,k=.04)
        s.cone(h,c+side*.55*w-b2*.3*w,c+side*.62*w+b2*.35*w,.25*w,k=.1)
        if ice: # a loose padded sleeve and a big square glove
            s.cone(g,S+d*L*.1,Ep,1.12*w,1.05*w,k=.3);s.cone(g,Ep,W-d2*.9,1.05*w,.95*w,k=.3)
            s.box(kitg,c+d2*.25,(.72*w,.95*w,.85*w),.3*w,Rh,mat='dark');s.box(kitg,c+side*.75*w-d2*.1,(.3*w,.5*w,.34*w),.2*w,Rh,mat='dark');s.box(kitg,W-d2*.75,(.8*w,.34*w,.9*w),.2*w,Rh,mat='white')
        if f.get('gloves'): s.ell(kitg,c+d2*.55,(1.45,1.65,1.5),Rh,k=.05,mat='glove');s.ell(kitg,c+side*1.1+d2*.1,(.55,.95,.55),Rh,k=.05,mat='glove');s.cone(kitg,W-d2*1.0,W-d2*.1,1.0,1.15,k=.02,mat='white')
        info['arms'].append((g,h,S,Ep,W))
    def limb_leg(H,K,F,toe,out):
        g=s.group(H,3.4*w,1.8);d=nz(K-H);so=nz(H-Hm);d2=nz(F-K);L=np.linalg.norm(K-H);L2=np.linalg.norm(F-K);bk=-(fw-d2*np.dot(fw,d2));bk=bk if np.linalg.norm(bk)>.2 else V(.1,-1,.1);bk=nz(bk-d2*np.dot(bk,d2));a=.05
        fl=fw-d*np.dot(fw,d);fl=fl if np.linalg.norm(fl)>.2 else V(.1,1,.1);fl=nz(fl-d*np.dot(fl,d))
        cut=spec.get('cut') # None: loose, slim: narrow trousers, shorts: bare from just above the knee
        if not cut:
            s.cone(g,Hm+u*.35+so*.5*w,H+d*L*.3,1.1*w,1.24*w,k=1.2);s.cone(g,H+d*.3,K,1.5*w,1.22*w,k=.9,amp=a);s.ell(g,H+d*L*.45+fl*.35*w,(1.3*w,L*.42,1.2*w),np.array([np.cross(d,fl),d,fl]),k=.5,amp=a)
            bag=spec['legs']!='suit';s.cone(g,K,F-d2*(2.3 if bag else .3),1.25*w,(1.62 if bag else 1.12)*w,k=.45,amp=a);s.ell(g,K+d2*L2*.32+bk*.32*w,(1.0*w,L2*.33,1.0*w),np.array([np.cross(d2,bk),d2,bk]),k=.4,amp=a)
            s.box(g,K+fl*.42*w,(.38*w,.5*w,.3*w),.18*w,np.array([np.cross(d,fl),d,fl]),k=.3)
            if bag: s.cone(g,F-d2*2.3,F-d2*1.75,1.6*w,1.05*w,k=.3)
        else:
            Rt,Rs=np.array([np.cross(d,fl),d,fl]),np.array([np.cross(d2,bk),d2,bk]);bare=cut=='shorts';tw=.94 if fem else 1
            s.cone(g,Hm+u*.35+so*.5*w,H+d*L*.3,1.05*w,1.12*w*tw,k=1.1);s.cone(g,H+d*.3,K,1.2*w*tw,.84*w,k=.8);s.ell(g,H+d*L*.42+fl*.3*w,(1.08*w*tw,L*.4,1.04*w*tw),Rt,k=.45)
            s.cone(g,K,F-d2*.6,.84*w,(.62 if bare else .72)*w,k=.4);s.ell(g,K+d2*L2*.32+bk*.3*w,(.8*w,L2*.31,.82*w),Rs,k=.35);s.box(g,K+fl*.3*w,(.3*w,.42*w,.24*w),.16*w,Rt,k=.25)
            if bare: s.cone(g,H+d*L*.2,H+d*L*SHORT,1.24*w*tw,1.26*w*tw,k=.15)
        if ice: s.cone(g,H+d*.3,H+d*L*.95,1.42*w,1.5*w,k=.3);s.cone(g,K+d2*.5,F-d2*1.2,1.12*w,1.0*w,k=.3) # padded pants, and shin pads under the socks
        h=s.group();t=nz(toe);upv=nz(-d2+t*np.dot(d2,t));lat=np.cross(t,upv);Rf=np.array([lat,upv,t]);c=F
        s.cone(h,F-d2*(1.0 if cut else 2.1),F,(.74 if cut else .98)*w,.84*w,k=.2);s.ell(h,c-t*.15-upv*.35,(.78*w,.8,.95*w),Rf,k=.3);s.ell(h,c+t*1.35*w-upv*.62,(.8*w,.58,1.55*w),Rf,k=.45);s.box(h,c+t*.85*w-upv*1.08,(.5*w,.05,1.5*w),.22,Rf,k=.05)
        if ice: s.box(kitg,c+t*.75*w-upv*1.5,(.14*w,.34,1.9*w),.08,Rf,mat='steel')
        info['legs'].append((g,h,H,K,F,Rf))
    zz=2.35*w
    if front:
        o=[1.0,1.0];r_=f.get('reach',0);E1,W1=G(f['E'],.55+r_*.45),G(f['W'],1.0+r_);E2,W2=G(f.get('E2',[31-f['E'][0],f['E'][1]]),.55+r_*.45),G(f.get('W2',[31-f['W'][0],f['W'][1]]),1.0+r_) # reach: hands held out towards us
        K2,F2=f.get('K2',[31-f['K'][0],f['K'][1]]),f.get('F2',[31-f['F'][0],f['F'][1]])
        limb_arm(sh[0],E1,W1,-Z);limb_arm(sh[1],E2,W2,-Z)
        limb_leg(hp[0],G(f['K'],.35)-X*.3,G(f['F'],0)-X*.4,V(-.45,0,1),-1);limb_leg(hp[1],G(K2,.35)+X*.3,G(F2,0)+X*.4,V(.45,0,1),1)
    else:
        limb_arm(sh[0],G(f['E'],zz+.55),G(f['W'],f.get('wz',zz)),-X)
        if 'E2' in f: limb_arm(sh[1],G(f['E2'],-zz-.4),G(f['W2'],f.get('wz2',-zz*.75)),-X)
        else: limb_arm(sh[1],G(f['E'],-zz-.55)+(fw*.4),G(f['W'],-zz),-X)
        tx,ty=f.get('toe',[1,0]);toe=V(tx,-ty,0)
        limb_leg(hp[0],G(f['K'],1.35*w),G(f['F'],1.3*w),toe+Z*.12*abs(tx),1)
        if 'K2' in f: limb_leg(hp[1],G(f['K2'],-1.1*w),G(f['F2'],-1.2*w),toe-Z*.2*abs(tx),-1)
        else: limb_leg(hp[1],G(f['K'],-1.35*w)+X*.25,G(f['F'],-1.3*w)+X*.3,toe-Z*.12*abs(tx),-1)
    # ---- head
    D=G(f['D']);D=Sm+(D-Sm)*(.76 if fat else .75)+Y*(0 if front or f.get('face','up')!='up' else .1)+(Z*.5 if front else 0)
    if front: hf,hu=nz(Z+Y*-.05),Y
    else:
        a,b=HMAP.get(f.get('face','up'),HMAP['up']);hf,hu=V(a[0],-a[1],0),V(-b[0],b[1],0)
        if f.get('face','up')=='up': tlt=.10;hf,hu=nz(hf-Y*tlt),nz(hu+X*tlt)
    hl=np.cross(hu,hf);Rh=np.array([hl,hu,hf]);q=1.0*(1.1 if fat else 1);g=s.group(Sm+u*.6,1.7,.7);H=lambda a,b,c:D+(hl*a+hu*b+hf*c)*q;info.update(head=g,D=D,Rh=Rh,hq=q)
    s.cone(g,Sm+u*.2-fw*.15,D-hu*.6-hf*.35,1.0*w if fat else 1.02,.92*w if fat else .86,k=.35)
    info.update(hf=hf,hu=hu,face=f.get('face','up'));s.ell(g,H(0,-.5,0),(.8*q,.8*q,.8*q),Rh,k=.3)
    g2=s.group();info['hair']=g2;s.ell(g2,V(0,-500,0),(.1,.1,.1),k=0)
    kit(f.get('kit'),1);return s,info
SS=4;SHORT=.72 # how far down the thigh the shorts reach
def shoot(f,front=False,spec=HERO,k=3.4,ys=1.14,yaw=None,flip=False,box=(46,44)):
    yaw=f.get('yaw',yaw);s,I=build(f,front,spec,ys);yaw=np.radians((14 if front else 34) if yaw is None else yaw);pit=np.radians(7)
    # turn the body towards the viewer: forward(+x) swings to the camera (+z)
    c,sn=np.cos(yaw),np.sin(yaw);right=V(c,0,-sn);view0=V(-sn,0,-c);up=V(0,1,0)*np.cos(pit)+view0*np.sin(pit);view=view0*np.cos(pit)-V(0,1,0)*np.sin(pit)
    if front: right=V(c,0,sn);view0=V(sn,0,-c);up=V(0,1,0)*np.cos(pit)+view0*np.sin(pit);view=view0*np.cos(pit)-V(0,1,0)*np.sin(pit)
    W,H=int(box[0]*k),int(box[1]*k);n=SS*k;Lc=nz(V(.62 if flip else -.62,.78,.72));Lw=right*Lc[0]+up*Lc[1]-view*Lc[2]
    o=right*(-W*SS/2/n)+up*((H-3*k)*SS/n)-view*45;P=f32(s.p);g=f32(s.g);out=np.zeros((H*SS,W*SS,11),np.float32)
    lib.render(ptr(P),len(P),ptr(g),len(g),W*SS,H*SS,ptr(f32(o)),ptr(f32(right/n)),ptr(f32(-up/n)),ptr(f32(view)),ptr(f32(Lw)),ptr(out))
    hit=out[...,0]>=0;wp=out[...,0].astype(int);wg=out[...,1].astype(int);N=out[...,3:6];p=out[...,6:9].astype(float);ao,shd=out[...,9],out[...,10]
    mat=np.full(hit.shape,-1);tone=np.zeros(hit.shape);bias=np.zeros(hit.shape);INK=np.zeros(hit.shape)
    lit=np.clip(N@Lw,0,1);v=.80*lit*(.30+.70*np.clip(shd,0,1))+.2*(N@up*.5+.5)+.1*np.clip(-(N@view),0,1);v=v*(.28+.72*ao)-.02
    def setm(mask,m): mat[mask&hit]=MI[m]
    for i,m in enumerate(s.meta):
        if m: setm(wp==i,m)
    tg=wg==I['torso'];q=p-I['Sm'];lx,ly,lz=[(q@I['R'][i]) for i in range(3)];w=I['w'];hy=(p-I['Hm'])@I['R'][1];leg=np.isin(wg,[a[0] for a in I['legs']])
    ln=np.abs(lx)/w;top=spec['top']
    if top!='suit':
        cm='tank' if top=='tank' else 'pink';setm(tg,cm);fr=lz>0;nk=(ln<np.where(fr,.95,1.0))&((fr&(ly>-.35+.5*ln**2))|((~fr)&(ly>.75)));setm(tg&(nk|((ly>1.0)&(ln<1.1))),'skin')
        e_=tg&fr&(ln<1.0)&(np.abs(ly+.5-.5*ln**2)<.13);INK[e_]=1
    if top=='vest':
        INK[tg&(np.hypot(lx/w,(ly+3.7)/w)<1.4)]=0
        rr=np.hypot(lx/w,(ly+3.7)/w);setm(tg&fr&(rr<1.35)&(rr>.3),'print');setm(tg&fr&(rr<1.1)&(rr>.5),'print2')
    elif top=='suit':
        setm(tg,'suit');vy=(-4.4-ly)/-4.4;setm(tg&(lz>0)&(ln<np.clip(vy,0,1)*1.0),'shirt');setm(tg&(lz>0)&(ln<.16+np.clip(-ly,0,3)*.07)&(vy>0)&(ly<.6),'tank');e=np.abs(ln-np.clip(vy,0,1)*1.0);bias[tg&(lz>0)&(vy>0)&(e<.1)]=-.35;bias[tg&(lz>0)&(vy<=0)&(ln<.07)]=-.4
    up_=np.zeros(hit.shape,bool)
    for gi,h,Hj,K,F,Rf in I['legs']: up_|=(wg==gi)&((((p-Hj)@nz(K-Hj))<.9)|((nz(K-Hj)@I['R'][1]<-.7)&(hy>.2)))
    jl=(hy<.3);setm((tg&jl)|leg,spec['legs']);setm(up_&(hy>=.98),cm if top!='suit' else 'suit');bl=(tg|up_)&(hy>=.3)&(hy<.98)
    if top!='suit': setm(bl,'boot');bias[bl]-=.14;setm(bl&(lz>0)&(ln<.42),'gold')
    for gi,h,S,Ep,W_ in I['arms']:
        a=wg==gi;setm(a,'suit' if top=='suit' else 'skin');du=Ep-S;tu=((p-S)@du)/(du@du);jag=.44+.03*np.sin(p@V(5,3,4));
        if top!='suit': fa=np.linalg.norm(p-Ep,axis=-1)>1.0*w;setm(a&(tu<jag)&fa,cm);INK[a&fa&(tu>jag-.07)&(tu<jag)]=1;INK[a&fa&(tu>=jag)&(tu<jag+.07)]=1
        
        d=W_-Ep;L=np.linalg.norm(d)
        # painted muscle and cloth lines, following the arm
        for A_,B_,fore in((S,Ep,0),(Ep,W_,1)):
            ax_=nz(B_-A_);L_=np.linalg.norm(B_-A_);t_=((p-A_)@ax_)/L_;v0=-view-ax_*(-view@ax_);v0=nz(v0) if np.linalg.norm(v0)>.2 else nz(np.cross(ax_,V(.2,.3,.9)));v1=np.cross(ax_,v0);q_=p-A_-t_[...,None]*(B_-A_);x_=(q_@v1)/w;fz_=(q_@v0)>0;z_=a&(t_>0)&(t_<1)&fz_
            if top=='suit': INK[z_&(np.abs(((t_*L_*.9+x_*.55)%1.6)-.8)<.09)]=1;continue
            if fore:
                INK[z_&(t_>.04)&(t_<.62)&(np.abs(x_-.30+t_*.95)<.085)]=1;INK[z_&(t_>.1)&(t_<.5)&(np.abs(x_+.36+t_*.5)<.075)]=1;bias[z_&(t_>.10)&(t_<.42)&(np.abs(x_-.02+t_*.9)<.13)]=.13
            else:
                INK[z_&(t_>.5)&(t_<.92)&(np.abs(x_-.05+(t_-.5)*.5)<.085)]=1;bias[z_&(t_>.54)&(t_<.8)&(np.abs(x_+.36)<.12)]=.13
                INK[z_&(t_>.12)&(t_<.43)&((np.abs(x_-.55+t_*1.5)<.075)|((t_>.24)&(np.abs(x_+.75-t_*1.0)<.075)))]=1
        d2_=nz(d);sd_=nz(np.cross(d2_,V(.2,.3,1)));b2_=np.cross(d2_,sd_);hq_=(p-W_)/w;yb=hq_@b2_;INK[(wg==h)&((hq_@d2_)>.55)&((np.abs(yb)<.07)|(np.abs(np.abs(yb)-.55)<.07))]=1
        t=((p-Ep)@d)/L/L;t=np.where(np.linalg.norm(p-Ep-t[...,None]*d,axis=-1)<1.25*w,t,-1);setm(wg==h,'skin')
        if top=='tank': setm((a|(wg==h))&(t>.62)&(t<1.06),'wrap');bias[(a|(wg==h))&(np.abs((t*L*2.2)%1-.5)<.12)&(t>.62)&(t<1.06)]=-.18
        if top=='vest': setm(a&(t>.55),'belt')
        if top=='suit': setm(a&(t>.92),'shirt')
    if top!='suit':
        lo=tg|up_;INK[lo&(lz>0)&(hy<.1)&(hy>-1.9)&(ln<.09)]=1
        for q_ in(1.35,.75): INK[lo&(lz>.2)&(hy<.0)&(np.abs(hy+1.75*q_-1.15*q_*ln)<.12)&(ln<1.4)]=1
        INK[tg&(hy>=.95)&(hy<1.2)]=1
        sx=lx/w;T_=I['T'];cl=tg&(hy>1.0)
        for s_ in(-1,1):
            X_=sx*s_
            INK[cl&(lz>0)&(np.abs(ly+2.75-.22*(X_-1.0)**2)<.13)&(X_>.12)&(X_<1.75)]=1            # under the chest
            for a_,b_,c_1 in((1.7,-2.2,1.0),(1.75,-3.1,.75)): INK[cl&(np.abs((ly-b_)-(X_-a_)*c_1)<.10)&(X_<a_)&(X_>a_-.85)]=1 # pulled from the armpit
        bias[cl&(lz>0)&(ly<-.9)&(ly>-2.6)&(ln<.07)]=-.18
        ph_=np.arctan2(lx,lz);INK[cl&(hy<2.3)&(np.abs(((ph_*2.6+hy*.35)%1)-.5)<.06)]=1
    for gi,h,Hj,K,F,Rf in I['legs']:
        so=nz(Hj-I['Hm']);fo=nz(np.cross(so,nz(K-Hj)));fo=fo if fo@I['R'][2]>0 else -fo;lg=wg==gi
        for A_,B_ in((Hj,K),(K,F)): d_=B_-A_;t_=((p-A_)@d_)/(d_@d_);INK[lg&(t_>0)&(t_<1)&((p-A_)@so>.2)&(np.abs((p-A_)@fo+.25)<.13)]=1
        a=wg==h;y=(p-F)@Rf[1];z=(p-F)@Rf[2];setm(a,spec['shoe']);setm(a&(y<-1.0),'sole' if spec['shoe']=='shoe' else 'ink')
        if spec['shoe']=='shoe': setm(a&(np.abs(z-.35-y*.6)<.30)&(y>-.85)&(y<-.05),'sole');bias[a&(np.abs(y+.86)<.12)]=-.4;INK[a&(z>.9)&(z<1.7)&(np.abs(((z*2.2)%1)-.5)<.16)&(y>-.6)]=1
    if spec.get('cut')=='shorts':
        sg=lambda A_,B_:np.linalg.norm(p-A_-np.clip(((p-A_)@(B_-A_))/((B_-A_)@(B_-A_)),0,1)[...,None]*(B_-A_),axis=-1) # how far from a bone
        for gi,h,Hj,K,F,Rf in I['legs']:
            d_=nz(K-Hj);t_=((p-Hj)@d_)/np.linalg.norm(K-Hj);r_=np.linalg.norm(p-Hj-((p-Hj)@d_)[...,None]*d_,axis=-1);sk=(wg==gi)&(mat==MI[spec['legs']])&((t_>SHORT+.1)|(sg(K,F)<sg(Hj,K)-.1))
            setm(sk,'skin');INK[sk&(t_<SHORT+.16)]=1
            ax_=nz(F-K);tc=((p-K)@ax_)/np.linalg.norm(F-K);bias[sk&(tc>.7)]-=.06;setm((wg==gi)&(tc>.80),'wrap')
    if spec['legs']!='suit': # loose cloth: folds pulled from the hip and knee, bunched above the boot
        FOLD=np.zeros(hit.shape)
        for li,(gi,h,Hj,K,F,Rf) in enumerate(I['legs']):
            for A_,B_,sh in((Hj,K,0),(K,F,1)):
                ax_=nz(B_-A_);L_=np.linalg.norm(B_-A_);t_=((p-A_)@ax_)/L_;v1=nz(np.cross(ax_,-view)+1e-6);x_=((p-A_-t_[...,None]*(B_-A_))@v1)/w
                if v1@right<0: x_=-x_
                z_=(wg==gi)&(mat==MI[spec['legs']])
                if spec.get('cut'):
                    if sh==0 and spec['cut']=='slim': FOLD[z_&(np.abs(t_-.86+.14*x_)<.026)&(x_>-1.2)&(x_<.1)]=1
                elif sh:
                    for a_,b_,lo_,hi_ in((.10,.13,-1.7,.1),(.30,-.15,-.1,1.7),(.46,.12,-1.8,-.2),(.60,-.10,.1,1.8)): FOLD[z_&(np.abs(t_-a_-b_*x_-.05*x_*x_)<.034)&(x_>lo_)&(x_<hi_)]=1
                    bias[z_&(t_>.52+.05*np.cos(x_*5))]-=.24;bias[z_&(t_>.12)&(x_>.55)]-=.12
                else:
                    for a_,b_,lo_,hi_ in((.42,.24,-.2,1.6),(.80,-.16,-1.6,.2),(.62,.2,.3,1.7)): FOLD[z_&(np.abs(t_-a_-b_*x_)<.030)&(x_>lo_)&(x_<hi_)]=1
        INK[FOLD>0]=1
    else: FOLD=np.zeros(hit.shape)
    hg=wg==I['head'];r=(p-I['D'])/I['hq'];a,b,c_=[r@I['Rh'][i] for i in range(3)];aa=np.abs(a);setm(hg,'skin');st=spec['style'];hr=spec['hair'];face=c_>.45
    if not front:
        for S_ in(I['arms'][1],I['legs'][1]): bias[(wg==S_[0])|(wg==S_[1])]-=.17
    if f.get('ice'):
        J_=tg&(ly<.75)&(hy>-.7);INK[tg|up_]=0;bias[tg|up_]*=.3;setm(J_|(up_&(hy>-.7)),'tank');setm((tg|up_)&(hy>.15)&(hy<.85),'white')
        setm(tg&(lz<0)&(((np.abs(lx)<.36*w)&(np.abs(ly+2.5)<1.25*w))|((np.abs(ly+2.5)<.36*w)&(np.abs(lx)<1.25*w))),'white') # the plus on the back
        for gi,h_,S,Ep,W_ in I['arms']:
            a=(wg==gi);INK[a|(wg==h_)]=0;bias[a]*=.3;d=W_-Ep;t_=((p-Ep)@d)/(d@d);far_=((p-S)@nz(Ep-S))/np.linalg.norm(Ep-S);setm(a,'tank');setm(a&(far_>.62)&(far_<.86)&(np.linalg.norm(p-W_,axis=-1)>np.linalg.norm(Ep-W_)),'white')
        for gi,h_,Hj,K,F,Rf in I['legs']:
            a=(wg==gi)&(hy<=-.7)|((wg==gi)&~up_);d=K-Hj;t_=((p-Hj)@d)/(d@d);d3=F-K;t3=((p-K)@d3)/(d3@d3);so_=a&(t_>.97)&(t3>.12);INK[a]=0;setm(a,spec['legs']);setm(so_,'tank');setm(so_&(np.abs(t3-.5)<.13),'white');setm(wg==h_,'dark');INK[wg==h_]=0
            z=(p-F)@Rf[2];y=(p-F)@Rf[1];setm((wg==h_)&(np.abs(z-.5-y*.5)<.16)&(y<.1),'white')
    # valleys between muscles and folds become thin lines
    dz=np.where(hit,out[...,2],0).astype(float);wt=hit.astype(float)
    def blur(A,rr):
        for ax in(0,1):
            c=np.cumsum(np.pad(A,[(rr+1,rr) if i==ax else (0,0) for i in(0,1)]),ax);A=np.take(c,range(2*rr+1,c.shape[ax]),ax)-np.take(c,range(0,c.shape[ax]-2*rr-1),ax)
        return A
    rr=max(3,int(.95*k*SS/2));m_=blur(wt,rr);cv=dz-blur(dz,rr)/np.maximum(m_,1e-6);inn=hit&(m_>(2*rr+1)**2*.93)&(cv<.8)
    line=inn&(cv>.07*(1 if k>2.9 else 1.5));INK[line]=1;ridge=inn&(cv<-.10)&(lit>.5);pass
    # denim: bright strip down the front of the thigh to the knee, dark shins
    for gi,h,Hj,K,F,Rf in I['legs']:
        a=(wg==gi)&(mat==MI[spec['legs']])
        for A_,B_,hi in((Hj,K,1),(K,F,0)):
            d_=B_-A_;L_=np.linalg.norm(d_);d_=d_/L_;t_=((p-A_)@d_)/L_;hv=-view*.8+Lw*.75;hv=nz(hv-d_*(hv@d_));c2=N@hv;z_=a&(t_>(.0 if hi else .12))&(t_<=1.02)
            if hi: bias[z_&(c2>.93)&(t_>.2)]+=.08
    # cut into tones
    ed=np.array([.20,.40,.63,.865]);v=v+bias
    for m,o_ in dict(hair=.03,mohk=.04,ink=0,iron=.02,skin=.03).items(): v[mat==MI[m]]+=o_
    yy,xx=np.mgrid[0:H*SS,0:W*SS]//SS;v=v+np.where((xx+yy)%2,0,0);
    # cut every part and every patch of light into straight-edged shapes
    def facet(m,eps):
        o_=np.zeros(m.shape,np.uint8);cs,_=cv2.findContours(m.astype(np.uint8),cv2.RETR_CCOMP,cv2.CHAIN_APPROX_NONE);cs=[cv2.approxPolyDP(c,eps,True) for c in cs if cv2.contourArea(c)>SS*SS*1.6]
        if cs: cv2.fillPoly(o_,cs,1)
        return o_>0
    e1=SS*(1.15 if k>2.9 else .9 if k>1.7 else .5);tone=np.ones(hit.shape,int);v=cv2.GaussianBlur(np.where(hit,v,0).astype(np.float32),(0,0),SS*.55)/np.maximum(cv2.GaussianBlur(hit.astype(np.float32),(0,0),SS*.55),.2)
    body=[I['torso']]+[x for A_ in I['arms'] for x in A_[:2]]+[x for A_ in I['legs'] for x in A_[:2]]
    nm,ng_=mat.copy(),wg.copy();dd=np.where(hit,out[...,2],0)
    order=sorted([gi for gi in body if ((wg==gi)&hit).any()],key=lambda gi:-np.median(out[...,2][(wg==gi)&hit]))
    lab=np.where(hit,wg,-1)
    al=facet(hit,SS*(.95 if k>2.9 else .6));keep=~hit|al;grow=al&~hit
    for gi in order:
        for m_i in np.unique(mat[(wg==gi)&hit]):
            a_=(wg==gi)&(mat==m_i)&hit
            for lv,e_ in enumerate([0,.36,.68]):
                f_=facet(a_&(v>=e_),e1)&a_;tone[f_]=lv+2
    for gi in np.unique(wg[hit]):
        if gi not in body: a_=(wg==gi)&hit;tone[a_]=2+np.digitize(v[a_],[.36,.66,.92])
    # fill the slivers a straight edge adds, trim the ones it removes
    if grow.any():
        _,ix=cv2.distanceTransformWithLabels((~hit).astype(np.uint8),cv2.DIST_L2,5,labelType=cv2.DIST_LABEL_PIXEL)
        ys_,xs_=np.nonzero(hit);lut=np.zeros(ix.max()+1,int);lut[ix[ys_,xs_]]=np.arange(len(ys_));src=lut[ix[grow]];sy,sx_=ys_[src],xs_[src]
        mat[grow]=mat[sy,sx_];tone[grow]=tone[sy,sx_];out[...,2][grow]=out[...,2][sy,sx_]
    kitm=np.isin(wg,[g_ for g_ in np.unique(wg[hit]) if g_ not in body]);cutm=hit&~al&~kitm;mat[cutm]=-1;hit=(hit&~cutm)|grow
    # down to pixels: features win small ties, then the commonest tone
    pr=np.ones(len(MATS));pr[MI['ink']]=2.0;pr[MI['eyew']]=3.4 if front else 2.2;pr[MI['lip']]=1.9;pr[MI['gold']]=1.4
    B=lambda x:x.reshape(H,SS,W,SS).transpose(0,2,1,3).reshape(H,W,SS*SS)
    bm,bt,bd=B(mat),B(tone),B(np.where(hit,out[...,2],999));cnt=np.stack([(bm==i).sum(-1)*pr[i] for i in range(len(MATS))],-1);M=cnt.argmax(-1);full=(bm>=0).sum(-1)>=5
    same=bm==M[...,None];tn=np.array(np.round((bt*same).sum(-1)/np.maximum(1,same.sum(-1))),int);dep=np.where(bd<900,bd,0).sum(-1)/np.maximum(1,(bd<900).sum(-1));dep=np.where(full,dep,1e3)
    M=np.where(full,M,-1);sh_=lambda A,dy,dx,fill:np.pad(A,1,constant_values=fill)[1+dy:1+dy+H,1+dx:1+dx+W];nb=[(0,1),(0,-1),(1,0),(-1,0)]
    for _ in range(1): # tidy stray pixels
        T=[np.where(sh_(M,*d,-1)==M,sh_(tn,*d,0),-9) for d in nb];c=np.stack(T,-1);lone=((c==tn[...,None]).sum(-1)==0)&((c>0).sum(-1)>=3);md=np.sort(c,-1)[...,2];tn=np.where(lone,md,tn)
    lk=(B(INK).mean(-1)>=.30)&(M>=0);tn=np.where(lk&(tn>1),tn-1,tn);tn=np.where((B(FOLD).mean(-1)>=.3)&(M==MI[spec['legs']])&(tn>0),1,tn)
    # dark line only where one part passes in front of another
    for d in nb: j=(dep-sh_(dep,*d,1e3)>1.15)&(M>=0);tn=np.where(j,0,tn)
    ok=M>=0;IDX=np.zeros((H,W),int);IDX[ok]=1+6*M[ok]+np.clip(tn[ok],0,5);DP=np.where(ok,dep,1e3)
    for d in nb:
        q=sh_(M,*d,-1);e=(~ok)&(q>=0);IDX[e]=1;DP[e]=np.minimum(DP[e],sh_(dep,*d,1e3)[e])
    pt=lambda P_: [float(((P_-o)@right)*k),float(-((P_-o)@up)*k)]
    fc=I['face'];hc=I['D']+I['hu']*(.55 if fc=='up' else .3)+I['hf']*(0 if front else .45);hd=(hc-o)@view
    if flip: IDX=IDX[:,::-1];DP=DP[:,::-1]
    fx=lambda q_: [W-1-q_[0],q_[1]] if flip else q_
    return dict(i=IDX,over=DP<hd-(1.3 if fc=='up' else 1.6),h=fx(pt(hc)),face=fc,front=bool(front),S=fx(pt(I['Sm'])),H=fx(pt(I['Hm'])),hb=f.get('hb',0),flip=flip,head=f.get('head'),W=[fx(pt(a[4])) for a in I['arms']])
G0=dict(S=[15.2,15.2],H=[13.4,21.2],K=[8.6,23.8],F=[5.4,29],K2=[20.2,23.4],F2=[21.6,28.9],D=[17.6,10.6],E=[12,19.4],W=[18.4,18.4],wz=3.0,E2=[21,19.2],W2=[25.2,14.8],yaw=44)
THG=dict(G0,S=[14.4,12.2],H=[14,19.6],K=[11.6,24.2],F=[9.2,29],K2=[19.6,23.8],F2=[20.4,28.9],D=[16.6,7.4],E=[11.4,17],W=[14.4,20],wz=4.2,E2=[19.4,16.6],W2=[23,18.4],yaw=46)
HUR=dict(G0,K=[12,24.2],F=[10.4,29],K2=[19.6,23.8],F2=[20.4,28.9],S=[12.2,12.6],H=[14,19.6],D=[10.6,8.8],E=[8.4,15.6],W=[7.4,11],E2=[16.4,16.4],W2=[20.4,18],yaw=46)
def two(S,E,W,flex=1,a=3.9,b=3.9): # keep both arm bones the same length: put the elbow where it must be
    S,W=np.array(S,float),np.array(W,float);d=W-S;L=max(.1,np.hypot(*d));L2=min(L,a+b-.05);d/=L;W=S+d*L2;x=(a*a-b*b+L2*L2)/(2*L2);h=max(0,a*a-x*x)**.5;n=np.array([-d[1],d[0]])*flex;return list(S+d*x+n*h),list(W)
def tall(f): return dict(f,**{j:[f[j][0],f[j][1]-d] for j,d in dict(S=1.5,H=1.5,D=1.6,E=1.5,W=1.5,E2=1.5,W2=1.5,K=.7,K2=.7).items() if j in f})
def fr_(b,**o): return dict(b,**o)
sn,cs=np.sin,np.cos
def idle(b,n=8,amp=1):
    out=[]
    for i in range(n):
        t=2*np.pi*i/n;d=amp*(.5-.5*cs(t));e=amp*(.5-.5*cs(t-.8));x=.22*amp*sn(t);q=lambda k,dx,dy:[b[k][0]+dx,b[k][1]+dy]
        out.append(dict(b,hb=int(round(sn(t-1.2)*.8)),S=q('S',x,d*.95),H=q('H',x*.6,d*.7),D=q('D',x*1.2,e*1.0),K=q('K',.5*d,.18*d),K2=q('K2',.55*d,.18*d),E=q('E',x-.2*e,e*.9),W=q('W',x+.3*e,e*1.25),E2=q('E2',x+.1*e,e*.95),W2=q('W2',x*1.4,e*1.15)))
    return out
def walk(n=8):
    out=[]
    for i in range(n):
        def leg(p):
            p%=1
            if p<.55: s=p/.55;return [18.4-8.2*s,29.0-(.5*max(0,(s-.8)/.2))],s
            s=(p-.55)/.45;return [10.2+8.2*s,28.5-2.9*np.sin(np.pi*min(1,s*1.02))**1],s
        p=i/n;F,_=leg(p);F2,_=leg(p+.5);bob=.35*cs(4*np.pi*p+.4);H=[14.4,19.4+bob];S=[14.8,12.1+bob];sw=cs(2*np.pi*(p-.02))
        def knee(H,F): return two(H,None,[F[0]-.1,F[1]],-1,4.95,4.95)[0]
        def arm(s): E=[S[0]-.6+1.9*s-.3,S[1]+4.6];W=[E[0]+1.2+1.9*s,E[1]+4.1-.8*max(0,s)];return E,W
        E,W=arm(-sw);E2,W2=arm(sw)
        out.append(dict(hb=int(round(-sn(4*np.pi*p)*.7)),S=S,H=H,K=knee(H,F),F=F,K2=knee(H,F2),F2=F2,D=[17,7.7+bob*.8],E=E,W=W,wz=4.0,E2=E2,W2=W2,yaw=42))
    return out
def mid(a,b,t): return {k:(a[k] if k not in b or k=='hb' else a[k]+(b[k]-a[k])*t if not isinstance(a[k],list) else [x+(y-x)*t for x,y in zip(a[k],b[k])]) for k in a}
JAB=dict(G0,S=[16.8,14.8],H=[14.6,21],D=[19,10.4],E2=[22,15.4],W2=[28,14.6],wz2=-1.2,E=[13.4,19.2],W=[17.6,16.6],K=[9.6,24],K2=[21.4,23.6])
JBK=dict(G0,S=[14.4,15.6],D=[16.8,11],E2=[19.4,19.6],W2=[22.8,16],wz2=-1.6,H=[13,21.4])
G1=dict(G0,wz2=-1.6)
def jab(): return [JBK,mid(JBK,JAB,.75),JAB,JAB,mid(JAB,G1,.5),G1]
UP0=dict(G1,S=[16.8,18],H=[13.2,22.8],D=[20,14],K=[8.8,25],K2=[20.4,24.6],E=[14.2,22.4],W=[18.8,24.6],wz=2.4,E2=[20.4,21.6],W2=[24,18])
UP1=dict(G1,S=[15.8,14.2],H=[14.2,20.6],D=[17.8,9.6],E=[18,18],W=[22.4,14.2],wz=1.4,E2=[17.8,18.8],W2=[21,15.8],K=[10.4,24.6],K2=[19.8,23.8],F2=[20.6,28.9])
UP2=dict(G1,hb=-1,S=[15.2,11.4],H=[14.8,18.4],D=[16.6,6.8],K=[12,23.4],K2=[19,22.8],F=[9.2,28.2],F2=[20,28],E=[19,8.2],W=[19.8,2.2],wz=1.6,E2=[16.4,16.4],W2=[19.6,13.8],yaw=40)
UP3=dict(G1,S=[15,13.4],H=[14.2,20.2],D=[17,9],E=[19.4,14.8],W=[23.6,10.6],wz=2.6,E2=[17.6,18],W2=[21,15.2])
def upper(): return [mid(G1,UP0,.6),UP0,UP0,UP1,UP2,mid(UP2,G1,.05),UP3,mid(UP3,G1,.7)]
SUT=dict(wz=2.2,S=[14,11.6],H=[14,19],K=[13,24],F=[12.6,29],K2=[16.2,24],F2=[17.4,28.9],D=[15.2,6.8],E=[13,16.4],W=[15.6,19.4],E2=[17.4,16.6],W2=[19,13.6])
