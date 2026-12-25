"""Items, pets, rooms and backdrops for the blend: the 16-bit pictures on a coarser grid with fewer colours."""
import json,io,base64,sys,os
import numpy as np
from PIL import Image
R='/home/user/workout-coach/hd/'
A=json.load(open(R+'art.json'))['props'];S=.64
def coarse(im,s,cols,cut=.5):
    a=np.array(im.convert('RGBA')).astype(int);h,w=a.shape[:2];W,H=max(1,round(w*s)),max(1,round(h*s))
    q=np.array(Image.fromarray(a[...,:3].astype(np.uint8)).quantize(cols,dither=0).convert('RGB')).astype(int) # fewer colours first, so each square can vote
    N=6;big=lambda z:np.repeat(np.repeat(z,N,0),N,1);y=((np.arange(H*N)+.5)*h/(H*N)).astype(int);x=((np.arange(W*N)+.5)*w/(W*N)).astype(int);q=q[y][:,x];al=a[...,3][y][:,x]>127
    out=np.zeros((H,W,4),np.uint8)
    for j in range(H):
        for i in range(W):
            m=al[j*N:j*N+N,i*N:i*N+N].ravel()
            if m.mean()<cut: continue
            c=q[j*N:j*N+N,i*N:i*N+N].reshape(-1,3)[m];k,n=np.unique(c,axis=0,return_counts=True);out[j,i]=(*k[n.argmax()],255)
    return Image.fromarray(out)
def edge(im):
    a=np.array(im);p=np.pad(a[...,3]>0,1);k=p[1:-1,1:-1];o=k&~(p[:-2,1:-1]&p[2:,1:-1]&p[1:-1,:-2]&p[1:-1,2:]);a[o]=(20,10,20,255);return Image.fromarray(a)
def png(im,c): b=io.BytesIO();im.quantize(c,method=Image.Quantize.FASTOCTREE,dither=0).save(b,'PNG',optimize=True);return b.getvalue()
out={}
for n,(w,h,d) in A.items():
    im=Image.open(io.BytesIO(base64.b64decode(d))).convert('RGBA');t=n.startswith(('fire','blaze','pow','home:show'));q=coarse(im,S,16 if not n.startswith('team') else 24,.5)
    if not t: q=edge(q)
    out[n]=[w,h,base64.b64encode(png(q,32)).decode()]
json.dump(out,open('props.json','w'),separators=(',',':'));print(sum(len(v[2]) for v in out.values())//1024,'KB props')
if len(sys.argv)<2:
    t=0
    for f in sorted(os.listdir(R)):
        if f.endswith('.png') and not f.startswith('mix-'):
            im=Image.open(R+f);s=.6 if not f.startswith('run') else .5;b=png(coarse(im.convert('RGBA'),s,40,.5),64);open(R+'mix-'+f,'wb').write(b);t+=len(b)
    print(t//1024,'KB scenes')
