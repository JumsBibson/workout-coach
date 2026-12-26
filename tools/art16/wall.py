"""The climbing wall behind the wall climb: a tile that repeats both ways. Run after scenery.py"""
import io,numpy as np
from PIL import Image
D='/home/user/workout-coach/hd/';N=120;r=np.random.RandomState(5);BAY=np.array([[0,8,2,10],[12,4,14,6],[3,11,1,9],[15,7,13,5]])/16-.47
rgb=lambda h:np.array([int(h[i:i+2],16) for i in(1,3,5)]);RAMP=[rgb(c) for c in('#33284c','#40345c','#50426c','#62527c','#78668c','#9080a0')]
# Angled panels: each cell of a wobbly grid is split into two flat faces that catch the light differently
G=4;S=N//G;P={(i,j):(i*S+r.randint(-7,8),j*S+r.randint(-7,8)) for i in range(G) for j in range(G)};pt=lambda i,j:(P[i%G,j%G][0]+i//G*N,P[i%G,j%G][1]+j//G*N)
im=np.zeros((N,N,3));yy,xx=np.mgrid[0:N,0:N]
def tri(a,b,c,t):
    for ox in(-N,0,N):
        for oy in(-N,0,N):
            X,Y=xx+ox,yy+oy;s=lambda p,q:(q[0]-p[0])*(Y-p[1])-(q[1]-p[1])*(X-p[0]);u,v,w=s(a,b),s(b,c),s(c,a);m=((u>=0)&(v>=0)&(w>=0))|((u<=0)&(v<=0)&(w<=0))
            if m.any(): k=np.clip(np.floor(t+BAY[yy%4,xx%4]*.55+.5),0,5).astype(int);im[m]=np.array(RAMP)[k][m]
for i in range(G):
    for j in range(G):
        a,b,c,d=pt(i,j),pt(i+1,j),pt(i+1,j+1),pt(i,j+1);t=r.uniform(.8,3.4);tri(a,b,c,t);tri(a,c,d,t+r.choice([-1.1,1.1]))
for x in range(15,N,30):
    for y in range(15,N,30): im[y:y+2,x:x+2]=RAMP[0];im[y+2,x:x+2]=RAMP[4]
im=Image.fromarray(im.astype(np.uint8))
for n,i in(('wall',im),('mix-wall',im.resize((60,60),Image.BOX).quantize(8,dither=0).convert('RGB'))): i.quantize(16,dither=0).save(D+n+'.png','PNG',optimize=True)
