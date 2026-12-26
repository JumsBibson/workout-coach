import sys,json,os,zlib,struct,base64
from sculpt8 import *
OUT='hb';os.makedirs(OUT,exist_ok=True);K_=2.7
def lp(a,b,t):
    if isinstance(a,(int,float)) and isinstance(b,(int,float)): return a+(b-a)*t
    if isinstance(a,list) and isinstance(b,list) and len(a)==len(b): return [lp(x,y,t) for x,y in zip(a,b)]
    if isinstance(a,dict) and isinstance(b,dict): return {k:lp(a[k],b[k],t) if k in b else a[k] for k in a}
    return a if t<.5 else b
def idat(a):
    h,w=a.shape;raw=b''.join(b'\0'+bytes(r) for r in a.astype(np.uint8));d=b'IDAT'+zlib.compress(raw,9);return base64.b64encode(struct.pack('>I',len(d)-4)+d+struct.pack('>I',zlib.crc32(d))).decode()
def bake(key,fs,front=False,spec=HERO,flip=False,pp=False,ys=1.14):
    fn=f'{OUT}/{key}.json'
    if os.path.exists(fn): return
    draw=lambda sp:[shoot(f,front=front,spec=sp,k=K_,flip=flip,ys=ys,box=(58,54)) for f in fs]
    R=draw(spec);R2=draw(dict(spec,cut='shorts')) if spec.get('cut') and not fs[0].get('ice') else R;U=np.zeros_like(R[0]['i'],bool)
    for r in R+R2:
        U|=r['i']>0;hx_,hy_=map(int,r['h']);U[max(0,hy_-(25 if r['face']=='up' else 12)):hy_+9,max(0,hx_-20):hx_+18]=True
    ys_,xs_=np.nonzero(U);x0,x1,y0,y1=xs_.min(),xs_.max()+1,ys_.min(),ys_.max()+1;s=max(x1-x0,y1-y0,86)+2;cx=(x0+x1)//2;X=cx-s//2;Y=y1+1-s
    pad=60;out=[]
    for r,r2 in zip(R,R2):
        cut=lambda a:np.pad(a,pad)[Y+pad:Y+pad+s,X+pad:X+pad+s]
        P=np.pad(r['i'],pad)[Y+pad:Y+pad+s,X+pad:X+pad+s];hx_,hy_=int(round(r['h'][0]))-X,int(round(r['h'][1]))-Y
        ov=np.pad(r['over'],pad)[Y+pad:Y+pad+s,X+pad:X+pad+s]&(P>0);yy,xx=np.mgrid[0:s,0:s];ov&=(abs(xx-hx_)<24)&(abs(yy-hy_)<24)
        f=dict(d=idat(P),h=[hx_,hy_],m=r['face'],r=r['head'] if r['head'] is not None else int(r['front']),S=[round(r['S'][0]-X),round(r['S'][1]-Y)],H=[round(r['H'][0]-X),round(r['H'][1]-Y)])
        if key.split('-')[1] in ('box','skipping','barbell','hoops'): f['W']=[[round(q[0]-X),round(q[1]-Y)] for q in r['W']]
        if r['hb']: f['b']=r['hb']
        if ov.any(): f['o']=idat(np.where(ov,P,0))
        if r2 is not r: # the same picture in shorts, and what passes in front of the head if that differs
            Q=cut(r2['i']);oq=cut(r2['over'])&(Q>0)&(abs(xx-hx_)<24)&(abs(yy-hy_)<24);f['s']=idat(Q);A_,B_=np.where(ov,P,0),np.where(oq,Q,0)
            if (A_!=B_).any(): f['so']=idat(B_)
        out.append(f)
    d=dict(w=s,h=s,f=out)
    if pp:d['pp']=1
    if flip:d['flip']=1
    open(fn,'w').write(json.dumps(d,default=int))
HUR['hb']=0
HERO=dict(HERO,cut='slim');WOM=dict(HERO,m=1.08,fem=True)
J=[('foe-thug',dict(fs=idle(THG,4,.9),spec=THUG,flip=True)),('foe-thughurt',dict(fs=[HUR],spec=THUG,flip=True)),('foe-suit',dict(fs=idle(SUT,4,.45),spec=SUIT,flip=True)),('foe-suithurt',dict(fs=[HUR],spec=SUIT,flip=True))]
for g,sp in(('man',HERO),('fem',WOM)):
    J+=[(f'{g}-guard',dict(fs=idle(G1,6),spec=sp)),(f'{g}-jab',dict(fs=jab(),spec=sp)),(f'{g}-upper',dict(fs=upper(),spec=sp)),(f'{g}-stroll',dict(fs=walk(),spec=sp))]
    from moves import BOX,SPRINT,SKIPPING,SKIP,SPIN,WIN,FLEX
    J+=[(f'{g}-box',dict(fs=BOX,spec=sp)),(f'{g}-sprint',dict(fs=SPRINT,spec=sp)),(f'{g}-spin',dict(fs=SPIN,spec=sp)),(f'{g}-win',dict(fs=WIN,spec=sp)),(f'{g}-icewin',dict(fs=[dict(q,ice=1) for q in WIN],spec=sp)),(f'{g}-flex',dict(fs=FLEX,front=True,spec=sp)),(f'{g}-skipping',dict(fs=SKIPPING,front=True,spec=sp)),(f'{g}-skip',dict(fs=SKIP,front=True,spec=sp))]
    for k,v in POSES.items():
        if k=='skip': continue
        F=v['f']
        if any(f.get('none') for f in F): continue
        J.append((f'{g}-{k}',dict(fs=[F[0],lp(F[0],F[1],.5),F[1]] if len(F)==2 and k!='handstand' else F,front=v['front'],spec=sp,pp=len(F)==2 and k!='handstand',ys=1.05 if k in('bench','cs-row','leg-press','crunch') else 1.14)))
if __name__=='__main__':
    only=sys.argv[3].split(',') if len(sys.argv)>3 else None
    for key,o in [j for j in J if not only or j[0] in only][int(sys.argv[1])::int(sys.argv[2])]:
        try: bake(key,**o)
        except Exception as e: print(key,repr(e))
