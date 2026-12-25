# The night street for Street run: three strips that repeat sideways and slide past at different speeds.
import sys,io
from scenery import *
from PIL import Image
D=sys.argv[1] if len(sys.argv)>1 else '/home/user/workout-coach/hd/'
def save(im,n,cols=64): b=io.BytesIO();Image.fromarray(im).quantize(cols,method=Image.Quantize.FASTOCTREE,dither=0).save(D+n,'PNG',optimize=True)
def far():
    s=Sc(320,240);s.grad([(0,'#0c0a2c'),(.45,'#2c1c5c'),(.8,'#7c3478'),(1,'#d8586c')],0,240);s.stars(60,110,4);s.glow(236,48,40,'#f8e0a8',.35);s.dr(lambda c:(c.e(236,48,17,17,'cream',puff=17),c.e(230,43,3,2.4,'brass',line=0,tone=4),c.e(241,53,4,3,'brass',line=0,tone=4)))
    r=R(3)
    for col,win,y0,seed,W0 in(('#2a1a50','#5c4080',96,3,30),('#1a1238','#f0b850',130,8,40)):
        r=R(seed);x=0
        while x<320:
            w=min(320-x,r.randint(W0-10,W0+8));w=w if 320-x-w>16 or 320-x-w==0 else 320-x;h=y0+r.randint(-26,30);s.px(x,h,col,w,240-h);s.px(x,h,'#48307c' if y0<100 else '#33225c',w,1);s.px(x+w-1,h,'#0c0820',1,240-h)
            if r.rand()<.5: s.px(x+w//2,h-12,col,1,12);s.px(x+w//2,h-13,'#f04858',1,2)
            elif r.rand()<.6: s.px(x+5,h-7,col,9,7)
            for yy in range(h+6,236,8):
                for xx in range(x+4,x+w-5,6):
                    if r.rand()<(.3 if y0<100 else .34): s.px(xx,yy,win if r.rand()<.8 else '#88c8f0',2,4)
            x+=w
    return s.im.clip(0,255).astype(np.uint8)
def near():
    w,h=480,130;c=C(w,h);T=[]
    def shop(x,wd,top,col,sign,txt):
        c.b(x,top,wd,h-top,col,puff=2);c.b(x,top,wd,5,'iron');c.b(x+6,78,wd-30,40,'night',puff=1,tone=2);c.b(x+6,78,wd-30,40,'night',puff=1);c.b(x+8,80,wd-34,36,'gold',tone=2);c.b(x+8,104,wd-34,12,'brass',tone=2)
        for q in range(x+12,x+wd-32,11): c.b(q,92,6,24,'ink',tone=1);c.e(q+3,90,3,3,'ink',tone=1)
        c.p(f'{x+10},80 {x+22},80 {x+10},100','cream',tone=4);c.b(x+wd-20,82,14,48,'bark',puff=2);c.b(x+wd-17,86,8,14,'gold',tone=3);c.e(x+wd-9,108,1.3,1.3,'gold')
        for k in range((wd-24)//8): c.p(f'{x+3+k*8},68 {x+11+k*8},68 {x+11+k*8},79 {x+3+k*8},79',sign if k%2 else 'white',puff=2)
        for yy in range(top+12,60,18):
            for xx in range(x+8,x+wd-14,20): c.b(xx,yy,10,12,'night',puff=1);c.b(xx+1,yy+1,8,10,'gold' if (xx*7+yy)%3 else 'navy',tone=3 if (xx*7+yy)%3 else 2)
    shop(0,92,22,'wine','red','');shop(92,76,34,'navy','blue','');shop(214,98,14,'plum','pink','');shop(312,72,30,'leaf','green','');shop(384,60,40,'wine','orange','')
    # a gap with a fence between the shops, and lamps on the pavement
    for x in range(168,214,6): c.b(x,84,1.4,46,'iron')
    c.b(168,88,46,2,'iron');c.b(168,118,46,2,'iron')
    for x in range(444,480,6): c.b(x,84,1.4,46,'iron')
    c.b(444,88,36,2,'iron');c.b(444,118,36,2,'iron')
    for x in(190,462): c.b(x-1.6,26,3.2,104,'iron');c.b(x-12,24,24,3,'iron');c.e(x-10,31,4.6,5,'gold',puff=9);c.e(x+10,31,4.6,5,'gold',puff=9);c.b(x-4,122,8,8,'iron')
    for x,y,wd,q in((18,50,40,'cyan'),(232,46,52,'pink'),(326,54,34,'lime')):
        c.b(x,y,wd,14,'ink',tone=1);c.b(x+1,y+1,wd-2,1.2,q,tone=4);c.b(x+1,y+11.8,wd-2,1.2,q,tone=4)
        for k in range(int((wd-8)//7)): c.b(x+5+k*7,y+4,4.4,1.4,q,tone=4);c.b(x+5+k*7,y+4,1.4,6,q,tone=4);k%2 and c.b(x+5+k*7,y+8.6,4.4,1.4,q,tone=4)
    im=c.rgba(0);k=im[...,3]>0;im[k,:3]=(im[k,:3]*[.72,.68,.86]).astype(np.uint8);return im
def ground():
    s=Sc(96,60,'#2c2840')
    for y in range(0,20):
        for x in range(96): s.im[y,x]=rgb('#5c5478' if (x//24+y//10)%2 else '#544c70')
    for x in range(0,96,24): s.px(x,0,'#38304c',1,20)
    s.px(0,0,'#8c80ac',96,1);s.px(0,10,'#38304c',96,1);s.px(0,18,'#a498c4',96,2);s.px(0,20,'#181428',96,2)
    r=R(2)
    for _ in range(90): s.px(r.randint(96),r.randint(23,60),['#38344e','#221e34'][r.randint(2)],2,1)
    s.px(10,40,'#f8c838',44,3);s.px(10,43,'#a87818',44,1);return s.im.astype(np.uint8)
save(far(),'run-far.png');save(near(),'run-near.png',96);save(ground(),'run-road.png',32)
