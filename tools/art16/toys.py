"""The ball, robots, plates, fruit, holds, hoop and hockey kit for the later bonus games, added to both picture files without redrawing the rest"""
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
@T('fruit:0',30,32)
def _(c):
    c.b(14,1,2.4,7,'bark',tone=2);c.p('16,5 22,1 25,4 20,8','green',puff=2);c.p('5,9 11,7 15,9 19,7 25,9 28,15 26,24 20,30 10,30 4,24 2,15','red',puff=9)
@T('fruit:1',36,28)
def _(c):
    c.p('2,3 6,2 10,12 18,18 28,17 33,13 34,17 30,24 20,27 10,24 4,15','gold',puff=6);c.p('1,2 5,0 7,3 3,5','bark',puff=1);c.p('32,12 35,12 35,17 33,17','bark',puff=1)
@T('fruit:2',30,30)
def _(c):
    c.p('9,3 21,3 27,9 27,21 21,27 9,27 3,21 3,9','orange',puff=10);c.p('14,3 20,0 23,3 17,6','green',puff=2)
    for x,y in((9,12),(14,20),(20,14),(21,21),(10,22)): c.b(x,y,1.2,1.2,'meat',tone=2)
@T('fruit:3',40,26)
def _(c):
    c.p('1,3 39,3 36,14 29,22 20,25 11,22 4,14','green',puff=3);c.p('4,3 36,3 33,12 27,18 20,21 13,18 7,12','white',line=0);c.p('6,2 34,2 31,11 26,16 20,18 14,16 9,11','red',line=0)
    for x,y in((13,6),(20,9),(27,6),(17,13),(24,13)): c.b(x,y,1.6,2.4,'ink',tone=1)
@T('fruit:4',28,42)
def _(c):
    c.p('14,14 4,8 9,8 6,1 12,6 14,0 16,6 22,1 19,8 24,8','green',puff=3);c.p('7,13 21,13 25,20 25,32 20,40 8,40 3,32 3,20','gold',puff=8)
    for a in range(-1,4): c.p(f'{3+a*7},36 {4+a*7},36 {14+a*7},15 {13+a*7},15','brown',line=0,tone=2) if 0<=a<2 else None;c.p(f'{25-a*7},36 {24-a*7},36 {14-a*7},15 {15-a*7},15','brown',line=0,tone=2) if 0<=a<2 else None
@T('clock',34,36)
def _(c):
    c.p('3,8 8,2 13,5 7,12','gold',puff=3);c.p('31,8 26,2 21,5 27,12','gold',puff=3);c.b(16,1,2.4,6,'iron');c.p('7,31 11,29 9,35 6,35','iron');c.p('27,31 23,29 25,35 28,35','iron')
    c.p('11,6 23,6 30,13 30,24 23,31 11,31 4,24 4,13','red',puff=5);c.p('12,9 22,9 27,14 27,23 22,28 12,28 7,23 7,14','white',tone=4,line=2);c.b(16,12,2,8,'ink',tone=1);c.b(16,18,6,2,'ink',tone=1)
@T('bball',26,26)
def _(c):
    c.p('9,1 17,1 24,8 24,17 17,24 9,24 2,17 2,8','orange',puff=9);c.b(12.4,2,1.4,22,'ink',tone=1);c.b(2,12.4,22,1.4,'ink',tone=1)
    c.p('6,4 7.6,4 10,12 7.6,22 6,22 8.4,12','ink',tone=1,line=0);c.p('20,4 18.4,4 16,12 18.4,22 20,22 17.6,12','ink',tone=1,line=0)
@T('board',30,66)
def _(c):
    c.b(24,1,4,64,'iron');c.p('19,1 24,3 24,37 19,35','white',puff=1);c.p('20,16 23,17 23,28 20,27','red',line=0,tone=3)
@T('hoop',46,34)
def _(c):
    for i in range(6): c.p(f'{4+i*7},5 {5.6+i*7},5 {10+i*4.6},31 {8.6+i*4.6},31','white',line=0,tone=4)
    for i in range(6): c.p(f'{39-i*7},5 {40.6-i*7},5 {15.4+4.6*(5-i)-5},31 {14+4.6*(5-i)-5},31','white',line=0,tone=3)
    c.b(1,1,44,4.4,'orange',puff=2)
for n,(col,pts) in enumerate((('red','6,8 14,3 26,4 33,11 31,21 21,26 9,24 3,16'),('gold','3,14 10,5 28,3 34,10 30,17 17,19 8,23'),('green','8,4 24,3 33,9 33,20 25,25 17,20 8,25 3,15'),('purple','4,9 17,3 32,8 34,16 24,24 12,23 5,18'))):
    @T(f'hold:{n}',37,29)
    def _(c,col=col,pts=pts):
        c.p(pts,col,puff=7);c.b(17,11,3,3,'ink',tone=1)
@T('puck',26,18)
def _(c):
    c.p('3,5 8,2 18,2 23,5 23,12 18,16 8,16 3,12','ink',tone=2,puff=2);c.p('4,5 8,3 18,3 22,5 18,8 8,8','iron',line=0)
@T('pads',66,44)
def _(c):
    c.p('6,2 16,0 21,6 20,15 13,19 5,16 2,9','brown',puff=6);c.p('9,5 15,4 17,9 13,13 8,11','bark',line=0,tone=2)
    c.p('58,12 62,12 56,40 38,42 38,38 53,36','tan',puff=2);c.p('46,3 62,3 63,17 46,17','white',puff=3);c.b(49,7,10,3,'red',line=0);c.b(49,11.5,10,2,'blue',line=0)
    for x in(13,33):
        c.p(f'{x+2},10 {x+17},10 {x+19},15 {x+18},40 {x+15},43 {x+3},43 {x},40 {x},15','white',puff=5);c.b(x+3,17,13,3,'blue',line=0);c.b(x+3,25,13,3,'red',line=0);c.b(x+3,33,13,3,'blue',line=0)
@T('target',30,30)
def _(c):
    c.p('9,1 21,1 29,9 29,21 21,29 9,29 1,21 1,9','red',puff=3);c.p('10,5 20,5 25,10 25,20 20,25 10,25 5,20 5,10','white',line=0,tone=4);c.p('15,6 17.6,12 24,12.4 19,16.4 20.6,23 15,19.4 9.4,23 11,16.4 6,12.4 12.4,12','gold',puff=2)
NEW=['ball','bot','drone']+[f'disk:{i}' for i in range(4)]+[f'fruit:{i}' for i in range(5)]+['clock','bball','board','hoop','puck','pads','target']+[f'hold:{i}' for i in range(4)]
if __name__=='__main__':
    import json,io,base64,importlib.util,sys
    P='/home/user/workout-coach/hd/art.json';A=json.load(open(P));s=Image.new('RGB',(2300,360),(60,70,100));x=4
    for n in NEW:
        i=Image.fromarray(O[n]);b=io.BytesIO();i.quantize(64,method=Image.Quantize.FASTOCTREE,dither=0).save(b,'PNG',optimize=True);A['props'][n]=[i.width,i.height,base64.b64encode(b.getvalue()).decode()]
    open(P,'w').write(json.dumps(A,separators=(',',':')))
    src=open('../sk/props.py').read().split('out={}')[0];ns={};exec(src,ns);M='/home/user/workout-coach/hd/blend.json';D=json.load(open(M))
    for n in NEW:
        w,h,d=A['props'][n];im=Image.open(io.BytesIO(base64.b64decode(d))).convert('RGBA');q=ns['edge'](ns['coarse'](im,ns['S'],16,.5));D['props'][n]=[w,h,base64.b64encode(ns['png'](q,32)).decode()]
        for j,z in enumerate((im,q)): z=z.resize((w*3,h*3),0);s.paste(z,(x,4+j*0 if j==0 else 4),z) if j==0 else None
        z=q.resize((w*3-6,h*3-6),0) if 0 else q.resize((w*2,h*2),0);s.paste(z,(x,220),z);x+=w*3+10
    open(M,'w').write(json.dumps(D,separators=(',',':')));s.save('../toys.png')
