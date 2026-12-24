from paint import *
from props import O
from PIL import Image
BAY=np.array([[0,8,2,10],[12,4,14,6],[3,11,1,9],[15,7,13,5]])/16-.47
R=np.random.RandomState
class Sc:
    def __init__(s,w,h,bg='#101020'): s.w,s.h=w,h;s.im=np.zeros((h,w,3));s.im[:]=rgb(bg);s.r=R(7)
    def grad(s,st,y0,y1,x0=0,x1=None,steps=9):
        x1=x1 or s.w;K=[k for k,_ in st];V=np.array([rgb(c) for _,c in st])
        for y in range(y0,y1):
            for x in range(x0,x1): u=(y-y0)/max(1,y1-y0-1)+BAY[y%4,x%4]/steps;u=round(u*steps)/steps;s.im[y,x]=[np.interp(u,K,V[:,i]) for i in range(3)]
    def tex(s,m,cols,p):  # flat ground with speckle
        n=s.r.choice(len(cols),size=(s.h,s.w),p=p);V=np.array([rgb(c) for c in cols]);s.im[m]=V[n][m]
    def dr(s,f,out=1):
        c=C(s.w,s.h);f(c);im=c.rgba(out);k=im[...,3]>0;s.im[k]=im[k,:3]
    def put(s,im,x,y,cx=1):
        h,w=im.shape[:2];x=int(x-(w/2 if cx else 0));y=int(y-(h if cx else 0))
        for j in range(h):
            for i in range(w):
                if im[j,i,3] and 0<=y+j<s.h and 0<=x+i<s.w: s.im[y+j,x+i]=im[j,i,:3]
    def px(s,x,y,c,w=1,h=1):
        if x+w<=0 or y+h<=0: return
        s.im[max(0,int(y)):int(y+h),max(0,int(x)):int(x+w)]=rgb(c)
    def glow(s,x,y,r,c,a=.6):
        for j in range(max(0,int(y-r)),min(s.h,int(y+r))):
            for i in range(max(0,int(x-r)),min(s.w,int(x+r))):
                d=1-np.hypot(i-x,j-y)/r+BAY[j%4,i%4]*.22
                if d>0: s.im[j,i]+= (rgb(c)-s.im[j,i])*min(1,round(d*4)/4)*a
    def stars(s,n,y1,seed=1):
        r=R(seed)
        for _ in range(n): s.px(r.randint(s.w),r.randint(y1),['#ffffff','#a8b8f0','#f8d8a0'][r.randint(3)])
    def floor(s,y0,cols,joint,w=26,bend=1): # tiles running away from the viewer
        V=[rgb(c) for c in cols]
        for y in range(y0,s.h):
            z=(y-y0+5)/(s.h-y0+5);row=int(z**.55*7);nx=int(((y-y0+6)/(s.h-y0+5))**.55*7)
            for x in range(s.w):
                q=(x-s.w/2)/(.35+z*.65)/w+(row%2)*.5*bend;f=q-np.floor(q);h=(np.sin(np.floor(q)*12.9+row*78.2)*43758)%1
                s.im[y,x]=rgb(joint) if f<.05 or nx!=row else V[int(h*len(V))]*(1-.10*(BAY[y%4,x%4]>.1)*(f>.7))
    def ridge(s,pts,col,hi,y1,seed=0,snow=None):
        r=R(seed);X=np.arange(s.w);P=np.array(pts,float);H=np.interp(X,P[:,0],P[:,1])+r.randint(-1,2,s.w)*.8;G=np.gradient(np.interp(X,P[:,0],P[:,1]))
        for x in range(s.w):
            for y in range(int(H[x]),y1):
                d=y-H[x];lit=(G[x]<0)==(((d*.6+x*.35+4*np.sin(y*.25+x*.1))%16)<11)
                s.im[y,x]=rgb(hi if lit else col)
                if snow and d<11+4*np.sin(x*.9): s.im[y,x]=rgb('#f4f8ff' if lit else snow)
def st(f):B[f.__name__]=f;return f
B={}
def pine(c,x,y,h,col='leaf',snow=0):
    c.b(x-1.5,y-h*.18,3,h*.2,'bark')
    for i in range(3): w=h*(.34-.08*i);t=y-h*(.12+.27*i);c.p(f'{x-w},{t} {x},{t-h*.42} {x+w},{t}',col,puff=4);snow and c.p(f'{x-w*.62},{t-h*.12} {x},{t-h*.43} {x+w*.5},{t-h*.14} {x},{t-h*.2}','white',puff=2)
def torch(s,x,y):
    s.glow(x,y-4,34,'#ff9030',.55);s.dr(lambda c:(c.p(f'{x-3},{y} {x+3},{y} {x+1},{y+12} {x-1},{y+12}','iron',puff=2),c.p(f'{x-4},{y} {x-3},{y-7} {x},{y-13} {x+3},{y-7} {x+4},{y}','orange',smooth=1,tone=3),c.p(f'{x-2},{y} {x},{y-8} {x+2},{y}','gold',tone=4)))
def wall(s,y0,y1,cols,joint,bw=16,bh=8):
    V=[rgb(c) for c in cols]
    for y in range(y0,y1):
        for x in range(s.w):
            row=(y-y0)//bh;q=(x+(row%2)*bw//2);k=int((np.sin((q//bw)*12.9+row*78.2)*43758)%1*len(V));j=(y-y0)%bh;i=q%bw
            s.im[y,x]=rgb(joint) if j==0 or i==0 else V[k]*(1.18 if j==1 or i==1 else .82 if j==bh-1 else 1)
@st
def temple():
    s=Sc(240,178);s.grad([(0,'#283868'),(.5,'#7080a8'),(1,'#d8b8b0')],0,92);s.glow(176,34,26,'#ffe8c0',.9);s.ridge([(0,60),(40,30),(80,58),(130,22),(180,60),(240,36)],'#50608c','#7888b0',112,1,'#b8c4e0');s.ridge([(0,84),(60,66),(120,88),(200,64),(240,80)],'#34446c','#465884',112,2)
    for y,a in((74,.5),(86,.6)): [s.glow(x,y+3*np.sin(x),16,'#d0d8ec',a*.6) for x in range(6,240,17)]
    def f(c):
        c.b(24,62,4,50,'red',m=240)if 0 else None
        for x in(20,72): c.b(x,50,7,62,'red')
        c.p('8,46 92,46 86,52 14,52','red',puff=2);c.p('2,36 50,41 98,36 94,46 6,46','slate',puff=3);c.b(18,60,64,4,'red');c.b(44,46,12,15,'gold');c.b(17,106,13,7,'stone');c.b(69,106,13,7,'stone')
        for x in(140,214): c.b(x,64,9,48,'red')
        c.p('122,64 134,46 230,46 242,64','slate',puff=5);c.p('140,46 152,30 212,30 224,46','slate',puff=5);c.b(150,64,64,48,'cream');c.b(158,72,48,40,'bark');[c.b(x,72,1.6,40,'brown') for x in(170,182,194)];c.b(148,64,68,5,'red')
        c.e(130,100,4,8,'stone');c.b(125,88,10,7,'stone');c.b(128,90,4,3,'gold',tone=4);pine(c,110,113,44)
    s.dr(f);s.glow(130,91,16,'#ffc860',.5);s.floor(112,['#747c94','#687088','#808aa0'],'#404864',30);return s
@st
def castle():
    s=Sc(240,178);wall(s,0,114,['#4c4868','#565074','#44405e'],'#24203c',20,10)
    def f(c):
        for x in(60,180): c.p(f'{x-16},86 {x-16},36 {x-10},22 {x},14 {x+10},22 {x+16},36 {x+16},86','ink',tone=1);c.p(f'{x-13},84 {x-13},38 {x-8},26 {x},19 {x+8},26 {x+13},38 {x+13},84','night',puff=1);c.e(x+3,40,5,5,'cream',tone=4);c.b(x-1,20,2,64,'iron');c.b(x-13,52,26,2,'iron')
        for x in(4,112,220): c.b(x,0,16,114,'rock',puff=5);c.b(x-3,104,22,10,'rock');c.b(x-3,0,22,8,'rock')
        c.p('105,14 135,14 135,74 120,64 105,74','red',puff=2);c.p('120,26 126,36 120,46 114,36','gold',puff=2);c.b(103,11,34,4,'gold')
        for x in(38,196): c.e(x+4,80,6.4,7,'grey');c.b(x-2,78,12,3,'ink',tone=0);c.p(f'{x-6},112 {x-4},90 {x+12},90 {x+14},112','grey',puff=5);c.b(x+15,58,2,55,'bark');c.p(f'{x+13},60 {x+16},46 {x+19},60','grey',puff=2)
    s.dr(f);[torch(s,x,54) for x in(28,92,148,212)];s.floor(114,['#4c4460','#554c6c','#443c56'],'#241e34',30)
    for y in range(116,178):
        z=(y-114)/64;w=26+z*44
        for x in range(int(120-w),int(120+w)): e=abs(x-120)/w;s.im[y,x]=rgb('#f0b828' if .84<e<.92 else '#a81c30' if (x*3+y)%7 else '#8c1428')
    return s
@st
def desert():
    s=Sc(240,178);s.grad([(0,'#3c1c60'),(.4,'#a83868'),(.75,'#f07840'),(1,'#ffd070')],0,100);s.stars(20,34);s.glow(62,80,38,'#fff0a0',.8);s.dr(lambda c:c.e(62,80,15,15,'gold',tone=4),0)
    s.ridge([(0,84),(20,60),(50,60),(56,86),(110,88),(120,54),(166,54),(174,82),(240,78)],'#80304c','#a84850',104,3);s.ridge([(0,98),(80,92),(160,100),(240,92)],'#b05c40','#c87048',114,4)
    def f(c):
        c.b(150,72,74,40,'teal');c.b(144,64,86,10,'cream');c.b(156,82,26,16,'gold',tone=4);c.b(190,80,16,32,'bark');[c.b(x,64,6,10,'red') for x in range(146,228,14)];c.b(168,82,1.6,16,'bark')
        c.b(104,22,4,90,'iron');c.b(86,18,40,24,'red');c.b(90,22,32,16,'cream');[c.b(x,26,6,8,'red',tone=2) for x in(93,103,113)];c.p('90,46 118,46 126,51 118,56 90,56','gold')
        for x,y,h in((22,112,40),(236,112,30)): c.b(x-4,y-h,8,h,'leaf',puff=4);c.b(x-13,y-h*.62,10,5,'leaf');c.b(x-13,y-h*.85,5,h*.28,'leaf');c.b(x+4,y-h*.45,9,5,'leaf');c.b(x+8,y-h*.7,5,h*.3,'leaf')
        c.b(122,94,12,18,'red');c.b(124,97,8,5,'white')
    s.dr(f);s.tex(np.arange(178)[:,None].repeat(240,1)>=112,['#c08048','#cc8c50','#b07040','#d89c60'],[.5,.25,.15,.1]);
    for y in(121,170): s.im[y:y+1]=rgb('#8c5030')
    s.tex((np.arange(178)[:,None].repeat(240,1)>=122)&(np.arange(178)[:,None].repeat(240,1)<170),['#4c4458','#544c62','#443c50'],[.6,.25,.15]);[s.px(x,145,'#f8c838',22,3) for x in range(8,240,44)];return s
@st
def woods():
    s=Sc(240,178);s.grad([(0,'#081828'),(.6,'#103c44'),(1,'#1c6458')],0,114);r=R(4)
    s.dr(lambda c:[c.b(x,0,w,114,'slate' if i%2 else 'night',puff=6,lift=-.35) for i,(x,w) in enumerate(((8,14),(40,9),(74,16),(118,10),(146,15),(188,10),(216,17)))],0)
    def m(c,x,y,h,w,q,k='cream'): c.p(f'{x-w*.16},{y} {x-w*.12},{y-h*.7} {x+w*.12},{y-h*.7} {x+w*.18},{y}',k,puff=4);c.p(f'{x-w*.5},{y-h*.58} {x-w*.42},{y-h*.85} {x},{y-h*1.08} {x+w*.42},{y-h*.85} {x+w*.5},{y-h*.58} {x},{y-h*.52}',q,smooth=2,puff=9);[c.e(x+w*a,y-h*b,w*.08,w*.055,'white',puff=2) for a,b in((-.26,.74),(-.04,.92),(.2,.8),(.05,.7))]
    for x,y,rr,q in((36,60,46,'#e858b0'),(120,44,42,'#40e8d8'),(206,54,50,'#a070ff')): s.glow(x,y,rr,q,.55)
    s.dr(lambda c:(m(c,36,114,72,58,'pink'),m(c,120,112,46,36,'teal'),m(c,206,114,82,64,'purple'),m(c,76,114,26,22,'gold'),m(c,160,114,30,26,'red'),[c.p(f'{x},115 {x+3},{104+x%5} {x+6},115','leaf',puff=2) for x in range(0,240,9)]))
    for _ in range(34): x,y=r.randint(240),r.randint(108);s.px(x,y,['#f8f880','#80f8e0'][_%2],1+_%2,1+_%2)
    Y=np.arange(178)[:,None].repeat(240,1);s.tex(Y>=114,['#245848','#2c6850','#1c4840','#3c7c58'],[.5,.25,.17,.08]);
    for i in range(40): x,y=r.randint(240),r.randint(118,176);s.px(x,y,'#48a070',1,3);s.px(x+2,y+1,'#48a070',1,2)
    return s
@st
def ice():
    s=Sc(240,178);s.grad([(0,'#081438'),(.6,'#284c88'),(1,'#90c0e0')],0,90);s.stars(60,60)
    for k,(q,b) in enumerate((('#40f0b0',22),('#60a0ff',36))):
        for x in range(240):
            y=b+8*np.sin(x*.035+k*2);
            for j in range(22):
                if (x*7+k)%5<3 and BAY[int(y+j)%4,x%4]+.5<1-j/22: s.im[int(y+j),x]+=(rgb(q)-s.im[int(y+j),x])*.5
    s.ridge([(0,76),(44,46),(84,78),(140,50),(190,80),(240,54)],'#5878a8','#80a0cc',112,5,'#c0d8f0')
    def f(c):
        for x,q in((14,46),(44,34),(222,50),(196,34)): pine(c,x,113,q,'leaf',1)
        c.p('84,112 80,98 152,98 146,112','bark',puff=3);c.b(114,42,3,56,'brown');c.p('112,48 112,92 88,92','cream',puff=4);c.p('119,52 119,92 142,92','cream',puff=4);c.p('117,42 128,45 117,48','red',puff=1);c.p('78,99 154,99 152,95 80,95','white',puff=2)
        c.b(162,86,22,27,'red');c.p('158,88 173,72 188,88','white',puff=4);c.b(168,96,7,17,'bark');c.b(178,94,4,5,'gold',tone=4)
    s.dr(f);s.grad([(0,'#c8e8f8'),(.4,'#90c4e8'),(1,'#5c94cc')],112,178);r=R(3)
    for _ in range(34):
        x,y,w=r.randint(240),r.randint(116,176),r.randint(6,26)
        for i in range(w): yy=int(y-i*.35);114<yy<178 and s.px(x+i,yy,'#e8f8ff')
    s.im[112:115]=rgb('#f4fcff');return s
@st
def moon():
    s=Sc(240,178);s.grad([(0,'#04041c'),(1,'#201c50')],0,112);s.stars(110,110);s.glow(70,40,44,'#6040c0',.4)
    def f(c):
        c.e(64,40,23,23,'blue');c.p('46,30 58,24 66,30 62,42 50,44','green',smooth=2,puff=4);c.p('66,46 80,42 80,54 68,56','green',smooth=2,puff=4)
        c.e(196,26,8,8,'orange');c.p('180,30 212,20 212,23 180,33','cream',puff=1)
    s.dr(f,0);s.ridge([(0,96),(30,86),(70,100),(120,88),(180,100),(240,84)],'#585878','#7c7c9c',114,6)
    def f(c):
        c.e(186,112,40,38,'grey',puff=20);c.b(140,112,100,20,'rock');c.b(144,106,84,7,'iron')
        for x in(160,180,200): c.b(x,86,11,9,'cyan',tone=4);c.b(x,86,11,2,'white',tone=5)
        c.b(184,60,3,16,'grey');c.e(185,60,8,4,'white');c.p('104,112 108,70 116,56 124,70 128,112','white',puff=8);c.p('108,70 116,54 124,70','red',puff=4);c.e(116,82,4.4,4.4,'cyan');c.p('104,112 96,112 105,94','red',puff=2);c.p('128,112 136,112 127,94','red',puff=2)
    s.dr(f);Y=np.arange(178)[:,None].repeat(240,1);s.tex(Y>=112,['#8c8ca8','#9898b4','#7c7c98'],[.55,.27,.18]);s.dr(lambda c:[(c.e(x,y,q,q*.34,'rock',puff=30),c.e(x,y+q*.06,q*.8,q*.24,'slate',tone=2,line=0)) for x,y,q in((30,136,20),(110,160,28),(206,146,18),(76,122,10),(160,126,9),(236,170,16))],0);return s
@st
def kitchen():
    s=Sc(180,280);wall(s,0,64,['#c8b088','#c0a880','#d0b890'],'#8c7050',14,9);wall(s,64,130,['#2c7880','#30848c','#286c78'],'#184850',10,10);s.px(0,62,'#f0d8a0',180,3);s.px(0,65,'#603828',180,2)
    s.floor(130,['#e8dcc0','#983840'],'#502028',24,0);s.px(0,126,'#3c1c20',180,5)
    def f(c):
        for x in(6,142): c.b(x,34,32,96,'bark',puff=2);c.b(x+3,38,26,90,'brown');c.b(x+6,44,20,28,'blue',puff=30);c.p(f'{x+8},70 {x+20},45 {x+24},45 {x+12},70','white',tone=4);c.e(x+(26 if x<50 else 6),88,2.4,2.4,'gold')
        c.b(50,26,80,34,'iron',puff=2);c.b(53,29,74,28,'ink',puff=30)
        for i in range(4): c.b(58,34+i*6,[34,26,38,22][i],2,'cream',tone=3);c.b(110,34+i*6,10,2,'gold',tone=3)
        for x in(62,118): c.b(x-.7,0,1.4,12,'ink');c.p(f'{x-10},20 {x-5},11 {x+5},11 {x+10},20','red',puff=4);c.e(x,20.4,4,2.4,'gold',tone=4)
        c.b(48,84,84,4,'bark')
        for i,q in enumerate(('red','green','gold','blue','orange','cream')): c.b(54+i*13,72,8,12,q,puff=4);c.b(55+i*13,69,6,3,'iron')
        for i in range(5): c.b(56+i*16,88,1.4,8,'iron');c.e(57+i*16,101,6,5,'iron' if i%2 else 'orange',puff=6)
    s.dr(f)
    for x in(62,118): s.glow(x,26,34,'#ffd880',.4)
    return s
@st
def city():
    s=Sc(240,178);s.grad([(0,'#0c0c34'),(.6,'#482468'),(1,'#d05878')],0,112);s.stars(40,50);s.dr(lambda c:c.e(190,30,13,13,'cream',puff=30),0);r=R(9)
    for col,ed,n,b in(('#30204c','#4c3468',14,40),('#181838','#2c2c58',11,62)):
        x=0
        while x<240:
            w=r.randint(13,26);y=b+r.randint(-22,26);s.px(x,y,col,w,130-y);s.px(x,y,ed,1,130-y);s.px(x,y,ed,w,1)
            for j in range(y+4,112,5):
                for i in range(x+3,min(239,x+w-3),4): r.rand()>.5 and s.px(i,j,['#ffd860','#f8a040','#80d8f8'][r.randint(3)],2,2)
            x+=w
    def f(c): c.b(0,104,240,9,'rock');[c.b(x,96,5,10,'iron') for x in range(4,240,33)];c.b(0,94,240,3,'iron');c.b(22,72,30,34,'slate');[c.b(25,y,24,2,'ink',tone=1) for y in(78,84,90)];c.p('186,86 190,64 214,64 218,86','brown',puff=6);c.p('184,64 202,50 220,64','red',puff=4);[c.b(x,86,3,18,'bark') for x in(190,212)]
    s.dr(f);s.floor(113,['#3c3c60','#343456','#44446a'],'#20203c',34);return s

# ---- maps ----
STOPS=[(13,66),(37,36),(62,68),(86,38)];W,H=240,144
YY,XX=np.mgrid[0:H,0:W]
P0=[(-14,60)]+STOPS+[(114,52)]
def road():
    P=np.array(P0,float)*[W/100,H/100];o=[]
    for i in range(len(P)-1):
        a=P[max(0,i-1)];b=P[i];c=P[i+1];d=P[min(len(P)-1,i+2)]
        for t in np.linspace(0,1,40): o.append(.5*((2*b)+(c-a)*t+(2*a-5*b+4*c-d)*t*t+(3*b-a-3*c+d)*t**3))
    return np.array(o)
RD=road();DD=np.min(np.hypot(XX[...,None]-RD[:,0],YY[...,None]-RD[:,1]),-1)
def base(cols,p,path,edge,hi,w=8,seed=3):
    s=Sc(W,H);s.r=R(seed);j=(np.sin(XX*.9)+np.cos(YY*1.1))*.5;s.tex(np.ones((H,W),bool),cols,p);m=DD+j;s.im[(m<w+2)]=rgb(edge);s.tex(m<w,path,[.6,.25,.15]);k=(m<w)&(np.roll(m,1,0)>=w);s.im[np.roll(k,1,0)]=rgb(hi);return s
def tuft(s,cols,n,seed=5):
    r=R(seed)
    for _ in range(n):
        x,y=r.randint(2,W-4),r.randint(3,H-3)
        if DD[y,x]>13: c=cols[_%len(cols)];s.px(x,y,c,1,3);s.px(x+2,y+1,c,1,2);s.px(x-2,y+1,c,1,2)
def shadow(s,items):
    for x,y,w in items:
        m=((XX-x)/w)**2+((YY-y)/(w*.36))**2<1;s.im[m]*=.62
def bld(c,x,y,w,h,q,roof='slate',lit=1,sign=None):
    c.b(x-w/2,y-h,w,h,q);c.b(x-w/2-1.5,y-h-7,w+3,8,roof,puff=3)
    for j in range(int(y-h+4),int(y-8),8):
        for i in range(int(x-w/2+3),int(x+w/2-5),8): c.b(i,j,4,5,'gold' if (i*7+j)%3 else 'ink',tone=4 if (i*7+j)%3 else 1)
    c.b(x-3,y-8,6,8,'bark')
    if sign: c.b(x-9,y-h-3,18,7,sign);[c.px(int(x)-7+k*4,int(y-h)-1,'white',5,2,3) for k in range(4)]
def tree(c,x,y,h=22,q='green'): c.b(x-1.6,y-h*.3,3.2,h*.3,'bark');c.e(x,y-h*.62,h*.4,h*.4,q,puff=6);c.e(x-h*.2,y-h*.45,h*.24,h*.22,q,puff=4);c.e(x+h*.2,y-h*.45,h*.24,h*.22,q,puff=4)
def rockp(c,x,y,w=9,q='stone'): c.p(f'{x-w},{y} {x-w*.7},{y-w*.7} {x-w*.1},{y-w} {x+w*.6},{y-w*.6} {x+w},{y}',q,puff=5)
M_=[]
def mp(f): M_.append(f);return f
@mp
def town():
    s=base(['#2c5c48','#346850','#285040'],[.6,.25,.15],['#585c78','#626684','#50546e'],'#24283c','#8488a4');tuft(s,['#4c8c60'],46);
    for i in range(6,len(RD)-6,14): x,y=RD[i];s.px(x-2,y,'#f0d060',5,1)
    s.dr(lambda c:(bld(c,28,42,30,26,'brown','red'),bld(c,60,32,20,18,'slate'),bld(c,130,46,44,32,'wine','iron',1,'red'),bld(c,176,34,24,20,'plum','slate'),bld(c,220,34,28,18,'brown','slate'),bld(c,60,134,28,24,'navy','red'),bld(c,98,140,24,18,'brown','iron'),bld(c,196,132,40,28,'slate','gold',1,'blue'),[tree(c,*q) for q in((88,34,24),(104,38,18),(154,40,20),(200,36,18),(18,138,22),(34,140,18),(80,136,18),(124,138,24),(160,136,22),(230,136,22))],[(c.b(x,y-16,1.6,16,'iron'),c.e(x+.8,y-17,2.6,2.6,'gold',tone=4)) for x,y in((48,76),(112,68),(168,102),(214,82))]))
    for x,y in((48,58),(112,50),(168,84),(214,64)): s.glow(x+1,y,15,'#ffd070',.35)
    return s
@mp
def beach():
    s=base(['#e8c888','#f0d498','#dcb878'],[.6,.25,.15],['#b07848','#bc8450','#a46c40'],'#6c4028','#dca870')
    sh=30+5*np.sin(XX*.05)+2*np.sin(XX*.17);m=YY<sh
    s.tex(m,['#2c98c8','#38a8d4','#2488bc'],[.6,.25,.15]);s.im[(YY>=sh)&(YY<sh+2)]=rgb('#ffffff');s.im[(YY>=sh+2)&(YY<sh+5)]=rgb('#c09c60');s.im[(YY<sh-5)&(YY>sh-7)&(XX%23<15)]=rgb('#90e0f0')
    for i in range(0,len(RD),3): x,y=RD[i];a=RD[min(i+1,len(RD)-1)]-RD[max(0,i-1)];n=np.array([-a[1],a[0]])/max(1e-6,np.hypot(*a));[s.px(x+n[0]*k,y+n[1]*k,'#7c5030') for k in np.arange(-7,8,.7)]
    def palm(c,x,y,h):
        for i in range(9): c.e(x+np.sin(i*.16)*6,y-i*h/9,2.4-i*.08,h/14,'brown',puff=2)
        X=x+6;Y=y-h
        for a in(-165,-130,-60,-20,20,165): c.e(X+9*np.cos(np.radians(a)),Y+7*np.sin(np.radians(a))+2,9,2.8,'green',rot=a if abs(a)<90 else a+180,puff=2)
        c.e(X-2,Y+3,2,2,'bark');c.e(X+2,Y+3,2,2,'bark')
    def umb(c,x,y,q): c.b(x-.8,y-14,1.6,14,'white');c.p(f'{x-13},{y-12} {x-9},{y-19} {x},{y-23} {x+9},{y-19} {x+13},{y-12}',q,puff=6);c.p(f'{x-4},{y-12} {x-3},{y-20} {x},{y-23} {x+3},{y-20} {x+4},{y-12}','white',puff=6);c.b(x+4,y-3,14,3,'teal')
    s.dr(lambda c:(palm(c,18,70,34),palm(c,136,68,36),palm(c,104,138,32),palm(c,222,136,36),umb(c,54,130,'red'),umb(c,176,132,'blue'),c.p('168,12 196,12 190,19 172,19','red',puff=2),c.b(180,-2,1.6,14,'bark'),c.p('183,0 183,10 194,10','white'),c.b(28,118,2,8,'red') if 0 else None,rockp(c,30,136,9),c.e(150,130,3.4,3.4,'orange'),c.p('74,132 76,127 78,132 83,132 79,135 81,140 76,137 71,140 73,135 69,132','orange',puff=2)));return s
@mp
def mountain():
    s=base(['#5c7058','#687c62','#50644e'],[.6,.25,.15],['#a09080','#ac9c8a','#948474'],'#484038','#d0c0ac');tuft(s,['#8ca07c'],50)
    def pk(c,x,y,w,h): c.p(f'{x-w},{y} {x-w*.45},{y-h*.6} {x},{y-h} {x+w*.4},{y-h*.62} {x+w},{y}','stone',puff=16);c.p(f'{x-w*.42},{y-h*.62} {x},{y-h} {x+w*.38},{y-h*.64} {x+w*.2},{y-h*.56} {x+w*.06},{y-h*.66} {x-w*.12},{y-h*.52} {x-w*.24},{y-h*.64}','white',puff=6)
    s.dr(lambda c:(pk(c,126,46,34,46),pk(c,34,48,30,42),pk(c,160,44,22,30),pk(c,226,34,22,30),pk(c,96,142,30,42),pk(c,60,142,20,26),pk(c,200,142,32,46),[pine(c,x,y,22) for x,y in((66,40),(98,46),(188,40),(18,136),(34,140),(128,140),(158,138),(172,142),(234,138))],c.b(196-14,96-1,0.1,.1,'red')))
    for x,y in((20,40),(70,30),(140,44),(220,30),(60,128),(200,120),(110,126)): s.glow(x,y+5,15,'#e0e8f4',.4);s.glow(x+18,y+7,12,'#e0e8f4',.35)
    return s
@mp
def keep():
    s=base(['#443c60','#4c446c','#3c3454'],[.6,.25,.15],['#807890','#8c849c','#746c84'],'#28203c','#b4acc4')
    lav=np.abs(YY-(128+5*np.sin(XX*.07)))<5;s.tex(lav&(DD>11),['#f07828','#f8a838','#e05020'],[.6,.25,.15]);tuft(s,['#645c84'],40)
    def tw(c,x,y,w,h,q='stone'): c.b(x-w/2,y-h,w,h,q,puff=w*.4);[c.b(x-w/2-1+i*(w+2)/3.3,y-h-5,(w+2)/5,6,q) for i in range(4)];c.b(x-1.6,y-h*.66,3.2,6,'gold',tone=4);c.p(f'{x},{y-h-4} {x},{y-h-18} {x+10},{y-h-14} {x+1},{y-h-10}','red',puff=1)
    s.dr(lambda c:(c.b(108,20,54,26,'stone'),tw(c,108,48,15,34),tw(c,162,48,15,34),tw(c,135,46,20,34),c.p('129,46 129,36 135,31 141,36 141,46','bark',puff=2),tw(c,28,46,16,24),tw(c,222,34,14,14),tw(c,58,136,16,22),tw(c,196,120,16,20) if 0 else None,rockp(c,62,34,10,'rock'),rockp(c,190,34,9,'rock'),rockp(c,96,116,8,'rock'),rockp(c,180,116,9,'rock'),rockp(c,224,114,8,'rock'),rockp(c,18,116,7,'rock')))
    for x in(98,120,150,172): s.glow(x,40,9,'#ff9838',.5)
    return s
@mp
def dunes():
    s=base(['#d89858','#e4a868','#cc8c4c'],[.6,.25,.15],['#5c5064','#64586c','#544858'],'#a06038','#7c7084')
    for k in range(5):
        for x in range(W):
            y=int(18+k*28+5*np.sin(x*.05+k*1.7)); 
            if y<H-1 and DD[y,x]>12: s.px(x,y,'#f8c888');s.px(x,y+1,'#b87440')
    for i in range(4,len(RD)-4,12): x,y=RD[i];s.px(x-3,y,'#f8c838',6,1)
    def cac(c,x,y,h): c.b(x-3,y-h,6,h,'leaf',puff=3);c.b(x-9,y-h*.55,7,3.4,'leaf');c.b(x-9,y-h*.8,3.4,h*.28,'leaf');c.b(x+3,y-h*.42,6,3.4,'leaf');c.b(x+6,y-h*.68,3.4,h*.3,'leaf')
    s.dr(lambda c:(c.p('106,42 114,16 122,10 146,10 152,18 160,42','orange',puff=12),c.b(112,26,42,1.4,'meat',tone=2),c.p('176,34 182,16 198,16 204,34','orange',puff=8),cac(c,20,46,24),cac(c,66,36,20),cac(c,220,38,20),cac(c,112,138,26),cac(c,168,136,22),bld(c,54,136,40,16,'teal','cream',1,'red'),c.b(78,112,2,26,'iron'),c.b(72,106,15,9,'gold'),rockp(c,20,136,9,'orange'),rockp(c,146,134,8,'orange'),c.p('196,132 196,122 214,122 220,127 228,128 228,134 196,134','red',puff=3),c.b(214,123,5,4,'cyan',tone=4),c.e(203,134,3.4,3.4,'ink'),c.e(221,134,3.4,3.4,'ink')));return s
@mp
def shrooms():
    s=base(['#1c4c44','#24584c','#18403c'],[.6,.25,.15],['#6c5868','#786474','#604c5c'],'#142c30','#a08c98');tuft(s,['#38846c','#50a880'],80)
    def m(c,x,y,h,w,q): c.p(f'{x-w*.16},{y} {x-w*.12},{y-h*.7} {x+w*.12},{y-h*.7} {x+w*.18},{y}','cream',puff=3);c.p(f'{x-w*.5},{y-h*.52} {x-w*.42},{y-h*.85} {x},{y-h*1.08} {x+w*.42},{y-h*.85} {x+w*.5},{y-h*.52} {x},{y-h*.46}',q,smooth=2,puff=7);[c.e(x+w*a,y-h*b,w*.085,w*.06,'white',puff=2) for a,b in((-.24,.72),(-.02,.92),(.2,.78))]
    L_=[(26,46,30,28,'pink','#f060b0'),(132,48,40,38,'purple','#a070ff'),(60,30,18,18,'teal','#40e8d8'),(172,36,24,24,'gold','#ffd060'),(222,34,26,24,'red','#ff5060'),(56,138,34,32,'teal','#40e8d8'),(98,140,20,20,'red','#ff5060'),(190,136,40,38,'pink','#f060b0'),(228,138,22,20,'purple','#a070ff'),(16,138,18,18,'gold','#ffd060'),(138,140,20,20,'teal','#40e8d8')]
    for x,y,h,w,q,g in L_: s.glow(x,y-h*.4,w*.95,g,.45)
    s.dr(lambda c:([m(c,*l[:5]) for l in L_],[tree(c,x,y,24,'leaf') for x,y in((92,44),(196,40),(160,140))]));r=R(8)
    for _ in range(40): s.px(r.randint(W),r.randint(H),['#f8f880','#80f8e0'][_%2])
    return s
@mp
def frost():
    s=base(['#e0ecf8','#f0f8ff','#ccdcf0'],[.6,.25,.15],['#a89c98','#b4a8a4','#988c88'],'#90a4c0','#d8ccc4');k=((XX-120)/88)**2+((YY-118)/30)**2;ic=(k<1)&(DD>11);s.im[(k<1.1)&(DD>11)]=rgb('#ffffff');s.tex(ic,['#80bce4','#8cc8ec','#74b0dc'],[.6,.25,.15]);r=R(2)
    for _ in range(26):
        x,y=r.randint(40,200),r.randint(96,142)
        for i in range(r.randint(5,14)): yy=int(y-i*.4);0<=yy<H and x+i<W and ic[yy,x+i] and s.px(x+i,yy,'#d8f4ff')
    s.dr(lambda c:([pine(c,x,y,h,'leaf',1) for x,y,h in((16,46,32),(34,42,26),(60,34,22),(104,44,30),(122,40,24),(172,38,28),(228,34,26),(16,138,28),(34,142,24),(222,138,32),(204,142,22))],bld(c,146,48,26,14,'brown','white'),c.p('106,128 136,128 131,136 110,136','red',puff=3),c.b(119,108,1.8,20,'bark'),c.p('122,109 122,126 133,126','white'),c.e(196,40,6,6,'white'),c.e(196,31,4.4,4.4,'white'),c.p('196,31 202,32 196,33','orange',tone=3),c.px(194,29,'ink',0,1,2),c.px(197,29,'ink',0,1,2),c.b(191,35,10,2,'red')))
    for _ in range(50): s.px(r.randint(W),r.randint(H),'#ffffff',1,1)
    return s
@mp
def space():
    s=Sc(W,H,'#080824')
    for x,y,q,c in((50,30,60,'#402080'),(180,110,70,'#183878'),(130,50,40,'#602060')): s.glow(x,y,q,c,.6)
    s.stars(170,H,3);m=DD;s.im[m<10]=rgb('#282c50');s.tex(m<8,['#6874a4','#7480b0','#5c6898'],[.6,.25,.15]);s.im[(m<8)&(m>6.6)]=rgb('#60e0f8')
    for i in range(6,len(RD)-6,12): x,y=RD[i];s.px(x-1,y,'#f8f8ff',3,1)
    def ring(c,x,y,q,a,b): c.e(x,y,q,q,a,puff=q);c.p([[x+q*1.8*np.cos(t),y+q*.5*np.sin(t)-q*.35*np.cos(t)] for t in np.linspace(.05,np.pi-.05,16)]+[[x+q*1.4*np.cos(t),y+q*.3*np.sin(t)-q*.28*np.cos(t)] for t in np.linspace(np.pi-.05,.05,16)],b,puff=2)
    s.dr(lambda c:(ring(c,130,26,14,'orange','cream'),c.e(26,28,12,12,'stone',puff=12),[c.e(x,y,q,q*.8,'rock',puff=20,line=2) for x,y,q in((22,24,3),(30,32,2.4),(28,22,1.6))],c.e(222,24,9,9,'pink',puff=9),c.e(56,122,16,16,'blue',puff=16),c.p('46,114 56,110 62,118 54,126 48,122','green',smooth=2,puff=4),c.p('192,136 195,112 201,102 207,112 210,136','white',puff=6),c.p('195,112 201,101 207,112','red',puff=3),c.e(201,118,2.6,2.6,'cyan'),c.p('192,136 186,138 193,124','red',puff=2),c.p('210,136 216,138 209,124','red',puff=2),c.p('197,137 205,137 201,146','gold',tone=4),rockp(c,102,132,8,'rock'),rockp(c,152,128,6,'rock'),rockp(c,176,30,7,'rock'),rockp(c,86,26,6,'rock'),c.e(130,126,6,2.6,'grey'),c.e(130,123.6,3.4,3,'cyan',tone=4)));return s
if __name__=='__main__':
    import sys
    from concurrent.futures import ProcessPoolExecutor
def go(k):
    s=(B[k]() if k in B else M_[int(k[3:])]());im=Image.fromarray(s.im.clip(0,255).astype(np.uint8));im.save(f'pr/{k}.png');return k
if __name__=='__main__':
    K=sys.argv[1:] or [*B,*[f'map{i}' for i in range(len(M_))]]
    with ProcessPoolExecutor(4) as e: print(list(e.map(go,K)))
    o=Image.new('RGB',(4*370,2*270+2*225))
    for i,k in enumerate(B): o.paste(Image.open(f'pr/{k}.png').resize((360,267)),((i%4)*370,i//4*270))
    for i in range(8): o.paste(Image.open(f'pr/map{i}.png').resize((360,216),0),((i%4)*370,540+i//4*225))
    o.save('scen.png')
