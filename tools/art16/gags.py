"""What the bosses throw about: a cushion, a doughnut, a rock and a blob of goo. Adds them to both picture files and leaves the rest alone"""
import json,io,base64
from props import *
from props import T
@T('cushion',44,38)
def _(c):
    c.p('3,2 12,5 32,5 41,2 39,12 39,26 41,36 32,33 12,33 3,36 5,26 5,12','red',puff=11);c.p('9,9 35,9 35,11 9,11','gold',line=0);c.p('9,27 35,27 35,29 9,29','gold',line=0)
    c.p('19,16 25,16 27,19 25,22 19,22 17,19','gold',puff=3)
    for x,y in((1,0),(38,0),(1,33),(38,33)): c.p(f'{x},{y} {x+5},{y} {x+5},{y+5} {x},{y+5}','gold',puff=2)
@T('treat',36,34)
def _(c):
    c.p('11,2 25,2 34,9 34,24 26,32 10,32 2,24 2,9','tan',puff=10);c.p('11,3 25,3 32,9 32,19 28,24 24,21 20,26 15,22 10,25 4,19 4,9','pink',puff=8,line=0)
    c.p('15,12 21,12 23,15 21,19 15,19 13,15','ink',tone=1)
    for x,y,k in((9,8,'gold'),(17,6,'cyan'),(26,8,'white'),(27,16,'gold'),(8,16,'white'),(13,21,'cyan'),(22,21,'gold')): c.b(x,y,2.6,1.6,k,tone=4)
@T('rock',36,32)
def _(c):
    c.p('9,3 22,1 33,9 34,22 26,30 9,30 2,22 3,10','iron',puff=8);c.p('11,5 21,3 25,9 16,13 8,11','grey',line=0,tone=4);c.p('18,14 21,17 19,20 24,26 22,26 16,20 18,17','ink',line=0,tone=1)
@T('goo',44,34)
def _(c):
    c.p('6,8 14,3 30,2 40,8 43,17 38,22 36,31 32,31 31,24 25,25 23,33 18,33 17,25 11,24 9,29 5,29 4,22 1,16','cyan',puff=8);c.p('11,8 19,6 19,9 12,12','white',line=0,tone=4);c.b(30,11,4,3,'white',tone=4)
if __name__=='__main__':
    R='/home/user/workout-coach/';A=json.load(open(R+'hd/art.json'));D=json.load(open(R+'hd/blend.json'));ns={};exec(open('../blend/props.py').read().split('out={}')[0],ns);s=Image.new('RGB',(560,260),(60,70,100));x=6
    for n in('cushion','treat','rock','goo'):
        im=Image.fromarray(O[n]);b=io.BytesIO();im.quantize(64,method=Image.Quantize.FASTOCTREE,dither=0).save(b,'PNG',optimize=True);A['props'][n]=[im.width,im.height,base64.b64encode(b.getvalue()).decode()]
        q=ns['edge'](ns['coarse'](im,ns['S'],16,.5));D['props'][n]=[im.width,im.height,base64.b64encode(ns['png'](q,32)).decode()]
        for y,z in((6,im),(130,q)): z=z.convert('RGBA').resize((im.width*3,im.height*3),0);s.paste(z,(x,y),z)
        x+=im.width*3+6
    for f,v in(('art',A),('blend',D)): open(R+f'hd/{f}.json','w').write(json.dumps(v,separators=(',',':')))
    s.save('/tmp/claude-0/s/164108777001/scratchpad/gags.png')
