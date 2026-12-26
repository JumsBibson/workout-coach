"""The ball, robots and plates for the later bonus games, added to both picture files without redrawing the rest"""
from props import *
from props import T
@T('ball',26,26)
def _(c):
    c.p('9,1 17,1 24,8 24,17 17,24 9,24 2,17 2,8','white',puff=9);c.p('10,9 16,9 18,14 13,18 8,14','ink',tone=1)
    for q in('10,1 16,1 14,4 12,4','23,9 24,15 21,14 21,11','2,9 5,11 5,14 2,16','8,23 9,20 12,22 12,24','18,23 17,20 14,22 14,24'): c.p(q,'ink',tone=1,line=0)
@T('bot',36,34)
def _(c):
    c.b(26,1,1.6,7,'iron');c.p('24,0 29,0 29,4 24,4','red',puff=2)
    c.p('2,24 6,20 30,20 34,24 34,30 30,33 6,33 2,30','iron',puff=4)
    for x in(7,15,23): c.p(f'{x},23 {x+5},23 {x+6},27 {x+5},31 {x},31 {x-1},27','grey',puff=2);c.b(x+1.4,26,2.4,2.4,'ink',tone=1)
    c.p('5,8 9,5 30,5 32,8 32,20 5,20','grey',puff=4);c.p('5,16 32,16 32,20 5,20','orange',puff=2)
    c.b(6,9,17,5,'ink',tone=1);c.px(8,10,'red',4,5,3);c.px(16,10,'red',4,4,3);c.px(9,10,'white',5,1,1)
    c.p('5,16 0,18 0,21 5,20','iron',puff=2)
@T('drone',40,30)
def _(c):
    for x in(2,22): c.b(x,2,16,2,'white',tone=4);c.b(x+7,3,2,6,'iron')
    c.p('4,12 10,8 30,8 37,12 34,20 27,24 12,24 5,20','grey',puff=5);c.p('10,8 30,8 28,12 12,12','gold',puff=2)
    c.p('6,13 21,13 19,20 9,20','ink',tone=1);c.px(9,15,'cyan',4,8,3);c.px(10,15,'white',5,2,1)
    c.p('14,24 18,24 17,29 13,29','iron',puff=2);c.p('26,23 30,22 30,28 27,28','iron',puff=2)
for n,col in enumerate(('red','blue','gold','green')):
    @T(f'disk:{n}',12,48)
    def _(c,col=col):
        c.p('3,1 8,1 10,4 10,43 8,46 3,46 1,43 1,4',col,puff=3);c.b(4,20,4,8,'grey',tone=4)
NEW=['ball','bot','drone']+[f'disk:{i}' for i in range(4)]
if __name__=='__main__':
    import json,io,base64,importlib.util,sys
    P='/home/user/workout-coach/hd/art.json';A=json.load(open(P));s=Image.new('RGB',(900,220),(60,70,100));x=4
    for n in NEW:
        i=Image.fromarray(O[n]);b=io.BytesIO();i.quantize(64,method=Image.Quantize.FASTOCTREE,dither=0).save(b,'PNG',optimize=True);A['props'][n]=[i.width,i.height,base64.b64encode(b.getvalue()).decode()]
    open(P,'w').write(json.dumps(A,separators=(',',':')))
    src=open('../sk/props.py').read().split('out={}')[0];ns={};exec(src,ns);M='/home/user/workout-coach/hd/blend.json';D=json.load(open(M))
    for n in NEW:
        w,h,d=A['props'][n];im=Image.open(io.BytesIO(base64.b64decode(d))).convert('RGBA');q=ns['edge'](ns['coarse'](im,ns['S'],16,.5));D['props'][n]=[w,h,base64.b64encode(ns['png'](q,32)).decode()]
        for j,z in enumerate((im,q)): z=z.resize((w*3,h*3),0);s.paste(z,(x,4+j*0 if j==0 else 4),z) if j==0 else None
        z=q.resize((w*3-6,h*3-6),0) if 0 else q.resize((w*2,h*2),0);s.paste(z,(x,150),z);x+=w*3+10
    open(M,'w').write(json.dumps(D,separators=(',',':')));s.save('../toys.png')
