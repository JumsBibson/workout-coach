from paint import *
from PIL import Image
import copy
O={}
def T(n,w=40,h=44):
    def d(f): c=C(w,h);f(c);O[n]=trim(c.rgba());return f
    return d
@T('pet:cat')
def _(c):
    c.p('31,30 36,26 37,19 34,15 32,17 34,20 32,25 28,28','orange',smooth=2,puff=3)
    c.e(20,31,9,9,'orange');c.e(20,34,5,6,'cream',line=2)
    c.p('9,11 8,1 16,7','orange',m=40);c.p('10.5,9 10,4 14,7','pink',m=40,line=0)
    c.e(20,14,12.5,9.5,'orange')
    for x in(16.6,19.4,22.2): c.b(x,5,1.3,4-abs(x-19.4)*.4,'brown',tone=2)
    c.e(16.8,18.6,4,3,'cream',m=40,line=0);c.eye(12,12,m=40,w=4,h=5,col='green');c.px(19,17,'pink',2,2,1);c.px(18,19,'bark',1,1,1,m=40);c.px(19,18,'bark',1,2,1)
    for y in(16.5,19): c.b(5,y,4,.8,'bark',tone=1,m=40)
    c.e(14.5,38.5,3.6,2.8,'cream',m=40);c.b(12,23.4,16,2.4,'red');c.e(20,26,2,2,'gold')
@T('pet:dog')
def _(c):
    c.p('30,31 36,25 37,21 34,21 28,27','brown',smooth=2,puff=3);c.e(20,31,9.5,9,'brown');c.e(20,34,5.5,6,'cream',line=2)
    c.e(20,14,11,10,'brown');c.p('10,6 4,8 2,17 6,22 11,17 13,9','bark',m=40,smooth=2,puff=4)
    c.p('20,4 23,10 23,16 17,16 17,10','cream',smooth=2,line=0,puff=4);c.e(20,18.5,6.5,5,'cream',line=2)
    c.eye(12.4,11,m=40,w=4,h=5);c.p('17,15 23,15 20,18.4','ink',smooth=1,tone=1);c.px(18,15,'white',4,1,1);c.b(19.6,18,1,2,'bark',tone=1);c.e(20,21.6,2,2.4,'pink',puff=2)
    c.b(12,24,16,2.6,'red');c.e(20,27.4,2.2,2.2,'gold');c.e(14,38.4,4,3,'cream',m=40)
@T('pet:duck')
def _(c):
    c.p('17,3 19,0 21,3 23,1 22,6 17,6','gold',smooth=1,puff=2);c.e(20,29,12,9.5,'gold');c.p('30,26 37,21 35,30 30,33','gold',smooth=2,puff=4);c.e(20,13,9,9,'gold')
    c.p('9,26 7,33 13,37 17,31 15,26','brass',m=40,smooth=2,puff=4);c.eye(13.4,9,m=40,w=3,h=5);c.p('13,16 20,13.6 27,16 24,20 16,20','orange',smooth=2,puff=3);c.b(15,17.4,10,.9,'meat',tone=1)
    c.px(12,15,'pink',3,2,1,m=40);c.e(15,39,4,2,'orange',m=40)
@T('pet:penguin')
def _(c):
    c.p('9,20 4,31 7,33 12,27','navy',m=40,smooth=1,puff=3);c.e(20,28,11,12,'navy');c.e(20,13,10.5,10,'navy');c.e(20,30,7.5,9.5,'white',line=0)
    c.e(16.4,14,4.6,5.4,'white',m=40,line=0);c.eye(14,11,m=40,w=3,h=5);c.p('16.4,16.4 23.6,16.4 20,21','orange',puff=2.4);c.e(14.4,39.4,4.6,2.4,'orange',m=40)
    c.b(10,21.6,20,3,'red');c.p('24,23 29,23 29,32 25,32','red',puff=2)
@T('pet:ghost')
def _(c):
    c.p('6,18 8,8 14,3 20,2 26,3 32,8 34,18 35,36 31,40 28,36 24,41 20,37 16,41 12,36 9,40 5,36','white',smooth=1,puff=11)
    c.p('6,22 2,25 3,29 8,28','white',m=40,smooth=2,puff=3);c.eye(12,14,m=40,w=4,h=6,col='purple');c.e(11,23,2.2,1.3,'pink',m=40,line=0,flat=1);c.e(20,24,2.6,3.2,'plum',tone=1);c.px(19,25,'pink',3,2,1)
@T('pet:robot')
def _(c):
    c.b(19,3,2,5,'iron');c.e(20,3,2.4,2.4,'red');c.b(4,12,4,7,'iron',m=40);c.p('9,7 31,7 33,10 33,22 31,24 9,24 7,22 7,10','grey',puff=3);c.b(10,11,20,9,'ink',tone=1)
    c.e(15,15.5,2.8,2.8,'cyan',m=40,tone=4);c.px(14,14,'white',5,1,1);c.px(24,14,'white',5,1,1);c.b(15,21.4,10,1.2,'ink',tone=1)
    c.b(18,24,4,3,'iron');c.p('10,27 30,27 28,37 12,37','grey',puff=3);c.b(4,27,5,8,'iron',m=40);c.e(6.5,36,2.8,2.8,'grey',m=40);c.b(16,29,8,5,'ink',tone=1);c.px(17,30,'lime',4,2,3);c.px(20,30,'gold',3,2,3);c.b(12,38,6,4,'iron',m=40)
def dragon(c,g,k):
    q={1:'leaf',2:'navy',3:'plum',4:'meat'}[k];dk={'green':'leaf','blue':'navy','pink':'wine','orange':'meat'}[g]
    return dk
TINT=['green','blue','pink','orange'];DK=dict(green='leaf',blue='navy',pink='wine',orange='meat')
for t,g in enumerate(TINT):
    d=DK[g]
    @T(f'buddy:0:{t}')
    def _(c):
        c.p('20,3 27,7 32,18 34,28 31,37 25,41 15,41 9,37 6,28 8,18 13,7','cream',smooth=2,puff=14)
        for x,y,r in((14,15,3.2),(26,22,4),(13,29,3.6),(22,34,2.6),(22,9,2),(30,31,2)): c.e(x,y,r,r*.9,g,line=2,puff=20)
    @T(f'buddy:1:{t}')
    def _(c):
        c.e(20,17,12,11,g);c.p('10,9 7,3 13,6','cream',m=40);c.e(20,21.6,7,4.6,'cream',line=0);c.eye(11.6,13,m=40,w=5,h=6,col=g);c.px(17,20,d,1,1,1,m=40);c.b(17.4,23,5.2,.9,d,tone=1);c.e(10.6,21,1.6,1,'pink',m=40,line=0)
        c.p('19,6 21,1 23,6','gold',puff=2)
        c.p('5,26 9,29 13,25 17,29 20,25 23,29 27,25 31,29 35,26 34,35 29,41 11,41 6,35','cream',puff=9);c.e(13,35,2.6,2.2,g,line=2,puff=20);c.e(27,37,2.4,1.8,g,line=2,puff=20);c.e(12,27,3,2.4,g,m=40)
    @T(f'buddy:2:{t}')
    def _(c):
        c.p('28,34 36,35 39,29 37,28 34,31 29,29',g,smooth=2,puff=3);c.p('11,24 3,18 4,27 10,30',d,m=40,puff=3);c.e(20,31,9,9.6,g);c.e(20,32,5.4,7.4,'cream',line=2)
        for y in(28,31.5,35): c.b(16,y,8,.8,'brass',tone=2)
        c.p('11,8 7,1 15,5','cream',m=40);c.p('18,5 20,0 22,5','gold',puff=2);c.e(20,14,12.4,10.6,g);c.e(20,18.6,7.6,5,'cream',line=0);c.eye(11.4,10,m=40,w=5,h=6,col=g);c.px(17,17,d,1,1,1,m=40);c.b(16,21,8,.9,d,tone=1);c.px(17,22,'white',5,1,1,m=40)
        c.e(14,39.4,4.4,2.8,g,m=40);c.e(11.4,28,2.6,4,g,rot=30,m=40)
    @T(f'buddy:3:{t}',52,50)
    def _(c):
        c.p('36,40 46,41 51,33 47,31 44,35 37,33',g,smooth=2,puff=4);c.p('14,24 1,8 1,26 6,24 7,31 12,29 15,33',d,m=52,puff=4);c.p('14,24 1,8 4,20',g,m=52,puff=2);c.e(26,34,12,12.6,g);c.e(26,36,7.4,9.6,'cream',line=2)
        for y in(30,34,38,42): c.b(20,y,12,.9,'brass',tone=2)
        c.p('15,10 9,1 20,6','cream',m=52);c.p('23,6 26,0 29,6','gold',puff=2);c.p('13,10 20,4 32,4 39,10 39,20 33,26 19,26 13,20',g,smooth=2,puff=9);c.e(26,21,9,5.4,'cream',line=0);c.eye(16.6,11,m=52,w=5,h=6,col=g);c.b(15.6,9.4,7,1.6,d,tone=1,m=52);c.px(23,19,d,1,1,1,m=52);c.b(19,24,14,1,d,tone=1);c.px(20,25,'white',5,1,2,m=52);c.px(23,25,'white',5,1,1,m=52)
        c.e(18,46,5.4,3.2,g,m=52);c.e(14.4,32,3.2,5.4,g,rot=24,m=52);c.px(12,36,'cream',4,1,2,m=52)
    @T(f'buddy:4:{t}',72,62)
    def _(c):
        c.p('50,52 63,53 70,43 66,40 61,45 52,42',g,smooth=2,puff=5);c.p('66,42 71,36 71,46','gold',puff=2)
        c.p('20,30 1,4 0,30 6,27 7,38 13,34 15,43 21,40',d,m=72,puff=5);c.p('20,30 1,4 7,22',g,m=72,puff=2);c.p('19,33 6,27 12,31',g,m=72,puff=1.4)
        c.e(36,43,16,16.4,g);c.e(36,45,10,12.6,'gold',line=2)
        for y in(36,40.5,45,49.5,54): c.b(28,y,16,1,'brass',tone=2)
        c.p('22,13 11,0 14,13 22,20','cream',m=72,puff=3);c.p('32,7 36,0 40,7','gold',puff=2);c.p('27,8 29,3 32,8','gold',m=72,puff=2)
        c.p('18,12 27,5 45,5 54,12 53,25 45,33 27,33 19,25',g,smooth=2,puff=11);c.p('24,22 48,22 47,31 41,34 31,34 25,31','cream',smooth=2,line=2,puff=6);c.eye(23,13,m=72,w=6,h=6,col='gold');c.p('20,9 31,14 30,16 20,12.6',d,m=72,tone=1)
        c.px(32,23,d,1,2,2,m=72);c.b(26,28.4,20,1.2,d,tone=1)
        for x in(27,31): c.p(f'{x},29.4 {x+3},29.4 {x+1.5},33','white',m=72,tone=5)
        c.e(24,57,7.4,4,g,m=72);c.e(19,42,4.6,8,g,rot=22,m=72)
        for x in(20,24,28): c.px(x,58,'cream',4,2,2,m=72)
@T('pet:dragon')
def _(c):
    c.p('28,33 36,34 39,26 36,24 33,29 29,28','red',smooth=2,puff=3);c.p('12,25 1,13 2,27 6,25 7,31 12,30','gold',m=40,puff=3);c.e(20,31,9,9.4,'red');c.e(20,32.4,5.6,7,'cream',line=2)
    for y in(28.6,32,35.4): c.b(16,y,8,.8,'brass',tone=2)
    c.p('11,8 5,0 15,4','gold',m=40);c.p('17,5 20,0 23,5','orange',puff=2);c.e(20,14,12.4,10.4,'red');c.e(20,18.6,7.8,5,'cream',line=0);c.eye(11,10,m=40,w=5,h=6,col='gold');c.px(17,17,'wine',1,1,1,m=40);c.b(16,21,8,.9,'wine',tone=1);c.px(17,22,'white',5,1,2,m=40)
    c.e(14,39.4,4.4,2.8,'red',m=40);c.e(11.4,28,2.6,4,'red',rot=30,m=40)
@T('room:plant',36,38)
def _(c):
    for x,y,r in((6,12,-62),(30,12,62),(10,6,-32),(26,6,32),(18,5,0),(13,16,-45),(23,16,45)): c.e(18+(x-18)*.62,y+6,3.4,9.5,'green' if (x+y)%4 else 'leaf',rot=r,puff=3)
    c.p('8,22 28,22 25,36 11,36','orange',puff=5);c.b(6.6,20,22.8,4,'orange')
@T('room:bells',40,30)
def _(c):
    for x,y,r,q in((28,20,8.4,'iron'),(13,17,10.6,'slate')):
        a=C(40,30);c.e(x,y-r*.95,r*.72,r*.62,'grey');c.e(x,y-r*.9,r*.40,r*.34,'ink',tone=1);c.e(x,y+r*.1,r,r*.92,q);c.e(x,y+r*.1,r*.46,r*.42,'red',line=2,puff=20);c.px(x-1,y-1,'white',5,2,3)
@T('room:tank',60,42)
def _(c):
    c.b(8,34,5,7,'bark',m=60);c.b(2,3,56,32,'iron');c.b(5,6,50,26,'water',puff=1,line=2);c.b(5,6,50,3,'cyan',tone=4);c.p('5,28 14,26 26,28.6 40,26 55,28.4 55,32 5,32','sand',puff=2)
    for x,h in((12,14),(15,10),(44,16),(48,11)): c.p(f'{x},29 {x-2},{29-h*.5} {x+1},{29-h} {x+3},{29-h*.45} {x+2},29','green',smooth=1,puff=2)
    for x,y,q,f in((24,14,'orange',1),(36,20,'gold',-1)): c.p(f'{x-4*f},{y} {x-9*f},{y-3} {x-9*f},{y+3}',q,puff=2);c.e(x,y,5,3.2,q);c.b(x-.5,y-3,1.4,6,'white',tone=4);c.px(x+2*f,y-1,'ink',0,1,1)
    for x,y in((30,10),(32,13),(19,20)): c.px(x,y,'white',5,1,1)
    c.p('9,8 13,8 8,16 7,14','white',tone=5);c.b(1,1,58,4,'iron');c.b(26,24,7,5,'stone')
@T('room:lamp',36,60)
def _(c):
    c.b(16.6,22,3,32,'brass');c.e(18,55,9,3.4,'brass');c.p('11,3 25,3 34,23 2,23','gold',puff=9);c.b(2,21,32,3,'brass');c.b(10.4,2,15.2,2.4,'brass');c.b(12,24.5,12,1.6,'cream',tone=5);c.e(26,30,1.4,1.4,'gold');c.b(25.4,24,1,5,'brass',tone=2)
@T('room:arcade',44,66)
def _(c):
    c.p('5,2 39,2 41,12 38,30 41,38 41,64 3,64 3,38 6,30 3,12','purple',puff=3);c.b(7,4,30,7,'gold');
    for i,x in enumerate((10,15,20,25,30)): c.px(x,6,'red',2,3,3)
    c.b(8,13,28,18,'ink',tone=1);c.b(10,15,24,14,'night',tone=2)
    for x,y,q in((13,17,'lime'),(17,17,'lime'),(21,17,'lime'),(25,17,'pink'),(29,17,'pink'),(15,21,'cyan'),(23,21,'cyan')): c.px(x,y,q,4,2,2)
    c.px(20,26,'white',5,4,2);c.px(21,23,'gold',4,1,2);c.p('5,33 39,33 42,40 2,40','plum',puff=2);c.b(12,31,1.6,5,'grey');c.e(12.8,31,2.4,2.4,'red');c.e(24,36,1.8,1.6,'gold');c.e(29,36,1.8,1.6,'cyan');c.e(34,36,1.8,1.6,'lime');c.b(9,44,26,15,'plum');c.b(15,48,5,6,'ink');c.b(24,48,5,6,'ink');c.px(17,49,'gold',4,1,3);c.px(26,49,'gold',4,1,3)
@T('room:poster',44,40)
def _(c):
    c.b(1,1,42,38,'brass');c.b(4,4,36,32,'blue',puff=1);
    for i in range(7): c.p([[22,20],[22+40*np.cos(i*.9),20+40*np.sin(i*.9)],[22+40*np.cos(i*.9+.4),20+40*np.sin(i*.9+.4)]],'cyan',tone=3) if 0 else None
    c.e(22,20,13,13,'gold',tone=4);c.p('9,33 11,24 17,21 27,21 33,24 35,33','skin',puff=5);c.p('15,33 16,24 28,24 29,33','red',puff=5);c.e(12,21,4.4,4.8,'skin',m=44);c.e(10,14,3.6,5,'skin',rot=20,m=44);c.e(22,14.6,5.4,6.2,'skin');c.p('15,13 14,6 19,8 22,4 25,8 30,6 29,13 25,11 19,11','bark',puff=3);c.px(19,15,'ink',0,2,1);c.px(23,15,'ink',0,2,1);c.b(4,32,36,4,'red',tone=2)
    for x in range(8,36,4): c.px(x,33,'white',5,3,2)
    c.b(4,3,36,1,'cream',tone=5)
@T('room:trophy',46,46)
def _(c):
    c.b(1,39,44,5,'brown');c.b(5,44,4,2,'bark',m=46)
    c.e(12,13,6,7,'gold',m=46,puff=2);c.e(12,13,3,4,'ink',m=46,tone=1);c.p('12,3 34,3 33,15 28,23 18,23 13,15','gold',smooth=1,puff=8);c.b(11,2,24,3,'gold');c.b(20.6,23,5,7,'brass');c.p('15,30 31,30 33,38 13,38','brown',puff=2);c.b(18,32,10,4,'gold');c.p('23,7 25,11 29,11.4 26,14 27,18 23,16 19,18 20,14 17,11.4 21,11','cream',puff=2);c.b(15,6,1.6,8,'white',tone=5)
@T('room:disco',40,58)
def _(c):
    c.b(19.2,0,1.6,20,'grey');c.b(16.6,17,6.8,4,'iron');c.e(20,38,17,17,'grey')
    for i in range(-4,5):
        y=38+i*4; 
        w=np.sqrt(max(0,16.6**2-(y-38)**2));c.b(20-w,y,2*w,.7,'slate',tone=1)
    for j in np.linspace(-1.2,1.2,9): c.p([[20+17*np.sin(j)*np.cos(q)+(.5 if s else 0),38+17*np.sin(q)] for s,qs in((0,np.linspace(-1.5,1.5,14)),(1,np.linspace(1.5,-1.5,14))) for q in qs],'slate',tone=1)
    for x,y,q in((11,30,'pink'),(15,34,'white'),(19,26,'cyan'),(27,34,'gold'),(23,42,'purple'),(31,42,'cyan'),(15,46,'lime'),(11,38,'white'),(27,46,'pink'),(19,30,'white')): c.px(x,y,q,5 if q=='white' else 4,3,3)
@T('chest:0',64,52)
def _(c):
    c.b(4,22,56,28,'brown',puff=4);c.p('4,23 5,10 12,3 52,3 59,10 60,23','brown',puff=9)
    for y in(30,37,44): c.b(6,y,52,.9,'bark',tone=1)
    for y in(9,15): c.b(6,y,52,.9,'bark',tone=2)
    for x in(9,48): c.b(x,3,7,47,'gold',puff=2);[c.px(x+3,y,'brass',1,1,1) for y in(7,16,29,38,46)]
    c.b(2.6,20.6,58.8,5,'gold');c.b(3,46.6,58,4,'gold');c.p('25,17 39,17 39,31 32,36 25,31','gold',puff=4);c.e(32,24,2.6,2.6,'ink',tone=0);c.p('31,25 33,25 34,31 30,31','ink',tone=0);c.b(27,19,1.4,6,'white',tone=5)
@T('chest:1',64,60)
def _(c):
    c.p('5,24 6,7 13,1 51,1 58,7 59,24','brown',puff=6);c.p('9,24 10,10 15,6 49,6 54,10 55,24','bark',puff=3);c.b(4,26,56,32,'brown',puff=4);c.b(6,22,52,8,'ink',tone=0)
    for x,y in((12,25),(19,22),(26,24),(33,21),(40,24),(47,22),(53,25),(16,27),(23,27),(30,26),(37,27),(44,27),(50,27)): c.e(x,y,4.4,3.2,'gold',puff=2)
    c.p('28,18 32,14 36,18 32,23','cyan',puff=3);c.p('43,19 46,16 49,19 46,23','red',puff=3);c.e(17,20,3,2.6,'white')
    for y in(38,45,52): c.b(6,y,52,.9,'bark',tone=1)
    for x in(9,48): c.b(x,30,7,28,'gold',puff=2)
    c.b(2.6,29,58.8,5,'gold');c.b(3,54.6,58,4,'gold');c.p('26,29 38,29 38,40 32,44 26,40','gold',puff=4);c.e(32,36,2.4,2.4,'ink',tone=0)
@T('coin',24,24)
def _(c): c.e(12,12,10.6,10.6,'gold',puff=2.6);c.e(12,12,7.4,7.4,'brass',puff=20,line=2);c.b(10.6,7,3,10,'gold',tone=4);c.b(7.4,10.6,9.2,3,'gold',tone=4);c.px(7,5,'white',5,3,2)
for q in('red','blue','orange','green','purple','iron'):
    for tick in(0,1):
        @T(f'{"tick" if tick else "plate"}:{q}',34,34)
        def _(c):
            c.e(17,17,15.6,15.6,q,puff=4);c.e(17,17,11,11,q,puff=30,line=2,lift=-.2)
            if tick: c.p('8,17 12,13 15.4,17 23,9 26.6,13 15.4,25','ink',tone=0);c.p('9.4,17 12,14.6 15.4,18.4 23,10.6 25.2,13 15.4,23','white',tone=5)
            else: c.e(17,17,5.4,5.4,'grey',puff=2);c.e(17,17,2.4,2.4,'ink',tone=0);[c.b(x,16,2.4,2,'white',tone=4) for x in(8.4,23.2)]
for on in(0,1):
    @T(f'medal:{on}',30,40)
    def _(c):
        c.p('4,1 12,1 18,16 11,18','red' if on else 'grey',puff=2);c.p('26,1 18,1 12,16 19,18','blue' if on else 'grey',puff=2);c.e(15,26,11.4,11.4,'gold' if on else 'grey',puff=3);c.e(15,26,7.6,7.6,'brass' if on else 'stone',puff=30,line=2);c.p('15,20 17,24 21,24.4 18,27 19,31 15,29 11,31 12,27 9,24.4 13,24','cream' if on else 'grey',puff=2);c.b(8,19,3,2,'white',tone=5)
for i in range(3): # punch bag: at rest, dented where a straight lands, dented low by an uppercut
    @T(f'bag:{i}',40,104)
    def _(c):
        for x in(10,28): c.p(f'19,0 21,0 {x+2},16 {x},16','iron',puff=1)
        side=[(4,14),(4,40),(4,70),(4,96)] if not i else [(4,14),(4,24),(9,30),(13,36),(9,43),(4,50),(3,74),(4,96)] if i==1 else [(4,14),(4,58),(8,68),(15,78),(14,86),(9,93),(7,99)]
        L=' '.join(f'{x},{y}' for x,y in side);r=36 if not i else 38
        c.p(f'{L} 8,101 33,101 {r},96 {r+(i==1)},{40} 36,14','blue',puff=16)
        c.b(5,14,31,7,'ink',puff=3);c.b(8,16,25,1.4,'grey',tone=4)
        if i!=2: c.b(5,86,33,6,'ink',puff=3);c.b(8,88,26,1.4,'grey',tone=4)
        else: c.p('14,84 37,84 37,90 12,90','ink',puff=3)
        x=22+(2 if i else 0);c.p(' '.join(f'{x+(8.4 if k%2==0 else 3.7)*np.sin(k*np.pi/5)},{58-(8.4 if k%2==0 else 3.7)*np.cos(k*np.pi/5)}' for k in range(10)),'gold',puff=3)
        c.b(29,26,2.2,20,'white',tone=3)
for i in range(4): # fireball flying right, with a tail that licks up and down
    @T(f'fire:{i}',64,38)
    def _(c):
        w=[0,2.6,0,-2.6][i];v=[2.2,0,-2.2,0][i];y=19
        c.p(f'{4-v},{y+w} 16,{y-5+v} 8,{y-11-w} 24,{y-10+v*.6} 21,{y-17+abs(w)} 38,{y-14} 52,{y-12} 60,{y-4} 60,{y+5} 52,{y+12} 38,{y+14} 20,{y+16-abs(w)} 25,{y+10+v*.6} 7,{y+11-w} 17,{y+5+v}','red',smooth=1,tone=3)
        c.p(f'{12+v},{y-w} 23,{y-4} 18,{y-9+v} 31,{y-8} 42,{y-11} 53,{y-8} 57,{y} 53,{y+8} 42,{y+11} 29,{y+9} 17,{y+8+v} 24,{y+4}','orange',smooth=1,tone=3)
        c.p(f'{22-v},{y+w*.6} 32,{y-5} 43,{y-8} 52,{y-5} 54,{y} 52,{y+5} 43,{y+8} 32,{y+6}','gold',smooth=1,tone=4)
        c.e(44+v*.5,y,6.6,5,'white',tone=5)
        for x,q in((2+i*2,-9),(9-i,12),(1+i*3,3)): c.b(x,y+q,2.4,2.4,'orange',tone=4)
for i in range(4): # the flame that follows the fist round in the final blow
    @T(f'blaze:{i}',44,60)
    def _(c):
        w=[0,2,0,-2][i];v=[2,0,-2,0][i]
        c.p(f'8,7 {15+w},2 26,3 {35+v},9 {41+w},19 {42+v},31 {38+w},43 {31+v},51 {20+w},58 {25+v},47 {21+w},45 {29+v},37 30,27 27,18 19,13 {11+v},14','red',smooth=1,tone=3)
        c.p(f'12,8 21,5 30,9 {36+w*.5},19 {37+v*.5},30 {33+w},41 {27+v},48 {31+w*.5},36 33,27 29,16 21,11','orange',smooth=1,tone=3)
        c.p(f'15,8 23,8 31,15 {34+w*.4},26 {32+v*.5},36 32,25 27,15 20,11','gold',smooth=1,tone=4)
        for x,q in((14+i*2,50-i*3),(38-i,52+w),(6+i,20-i)): c.b(x,q,2.4,2.4,'orange',tone=4)
@T('pow',44,44)
def _(c):
    pts=lambda R,r,n=9:' '.join(f'{22+(R if k%2==0 else r)*np.sin(k*np.pi/n+.2)},{22-(R if k%2==0 else r)*np.cos(k*np.pi/n+.2)}' for k in range(2*n))
    c.p(pts(21,12),'orange',tone=3);c.p(pts(16.5,9.4),'gold',tone=4);c.p(pts(10,5.6),'white',tone=5)
@T('glove',36,34)
def _(c):
    c.p('6,16 8,7 15,3 25,4 31,9 32,17 28,24 18,26 10,25','red',smooth=2,puff=9);c.p('9,18 15,15 21,17 22,22 16,25 10,24','red',smooth=2,puff=4);c.b(1,12,7,14,'white',puff=3);c.b(3,12,1.6,14,'red',tone=2);c.p('17,7 24,7 27,10 25,11 18,10','white',tone=5)
@T('food:0',40,36)
def _(c):
    c.p('4,27 36,27 34,34 6,34','bun',smooth=1,puff=4);c.b(3,22,34,6,'meat',puff=3);c.p('4,20 36,20 36,22 31,22 28,26 25,22 4,22','cheese',puff=1.4);c.b(4,17.4,32,3.4,'red');c.p('2,17 6,14 11,17 16,14 21,17 26,14 31,17 36,14 38,17 34,20 27,18 20,20 13,18 6,20','green',puff=2)
    c.p('3,15 5,7 12,2 28,2 35,7 37,15','bun',smooth=1,puff=9)
    for x,y in((12,6),(18,4.4),(24,6),(29,9),(15,10),(21,9)): c.px(x,y,'cream',5,2,1)
@T('food:3',42,40)
def _(c):
    for x in(14,21,28): c.p(f'{x},9 {x-2},6 {x},3 {x+1.4},3 {x-.4},6 {x+1.6},9','white',tone=4)
    c.b(29,2,1.6,18,'brown',tone=3);c.b(33,3,1.6,18,'brown',tone=2);c.e(20,20,17,6.6,'white');c.e(20,20,14,4.8,'orange',puff=2);c.e(14,19.4,4,2.6,'cream');c.e(14,19.4,1.8,1.4,'orange',tone=3);c.e(25,18.6,4.4,2,'pink');c.b(18,20,5,1.4,'green',tone=4);c.p('3,20 37,20 32,34 27,38 13,38 8,34','red',puff=8);c.b(5,25,30,2,'white',tone=4)
@T('food:2',40,42)
def _(c):
    c.e(20,16,15,9,'green');
    for x,y,r in((10,13,5),(17,9,5.4),(25,9,5.4),(31,14,5),(20,15,5)): c.e(x,y,r,r*.85,'green',puff=4)
    c.e(12,16,3.4,3.4,'red');c.e(28,15,3.4,3.4,'red');c.e(21,11,3,2.4,'gold');c.p('4,19 36,19 32,33 26,38 14,38 8,33','white',puff=8);c.b(7,24,26,2,'blue',tone=3)
@T('food:1',42,40)
def _(c):
    c.e(21,23,19,13,'blue',puff=5);c.e(21,22,15.4,10,'grey',puff=20,line=2)
    c.p('6,20 11,12 20,13 24,10 33,12 36,20 32,28 23,27 18,31 9,28','white',smooth=2,puff=5);c.e(15,20,5,4.4,'gold',puff=9);c.e(27,19,5,4.4,'gold',puff=9);c.px(12,17,'white',5,2,1);c.px(24,16,'white',5,2,1)
@T('food:4',40,42)
def _(c):
    c.p('3,8 20,3 37,8 21,40 19,40','cheese',puff=6);c.p('1,9 6,3 20,0.6 34,3 39,9 34,12 20,8 6,12','bun',smooth=2,puff=4)
    for x,y in((13,17),(26,16),(20,27)): c.e(x,y,3.8,3.4,'red',puff=2)
    c.p('30,20 32,20 32,29 30,29','cheese',puff=2);c.px(19,15,'green',4,3,1);c.px(24,24,'green',4,2,1);c.px(15,23,'green',4,2,1)
def mad(c,x,y,w,m,col='red',b='ink',s=5):
    c.e(x+w/2,y+3,w*.62,s,'white',m=m,flat=1);c.e(x+w*.66,y+4,w*.26,s*.56,col,m=m,puff=9);c.e(x+w*.7,y+4,w*.12,s*.3,'ink',m=m,tone=0);c.p(f'{x-w*.3},{y-4} {x+w*1.15},{y+1} {x+w*1.15},{y+3.6} {x-w*.3},{y-.6}',b,m=m,tone=1)
@T('team:Burgerzilla',96,96)
def _(c):
    c.e(28,90,13,6,'bun',m=96);c.p('14,52 2,58 1,72 9,76 14,66','bun',m=96,smooth=2,puff=6);[c.p(f'{x},73 {x+3},73 {x+1},80','cream',m=96,puff=2) for x in(1,5,9)]
    c.p('8,66 88,66 84,86 72,91 24,91 12,86','bun',smooth=1,puff=9);c.p('8,55 88,55 86,68 10,68','ink',tone=0);c.b(16,60,64,8,'wine',puff=3);c.e(48,68,16,6,'pink')
    for x in range(12,84,8): c.p(f'{x},55 {x+8},55 {x+4},63','white',puff=2,line=2)
    for x in range(16,80,8): c.p(f'{x},69 {x+8},69 {x+4},62','white',puff=2,line=2)
    c.b(5,47,86,9,'meat',puff=4);c.p('6,43 90,43 90,46 80,46 74,56 68,46 34,46 28,53 22,46 6,46','cheese',puff=2);c.b(8,39,80,5,'red');c.p([[4+i*8,(36 if i%2 else 41)] for i in range(12)]+[[4+i*8,(41 if i%2 else 45)] for i in range(11,-1,-1)],'green',smooth=1,puff=3)
    c.p('6,38 9,18 24,5 72,5 87,18 90,38','bun',smooth=2,puff=20);[c.e(x,y,2.4,1.4,'cream',rot=x,puff=1) for x,y in((30,12),(42,8),(56,9),(67,13),(76,21),(20,20),(48,14))];mad(c,27,24,13,96,s=6.4)
    c.p('8,14 2,2 20,9','cream',m=96,puff=4)
@T('team:The Procrastinator',90,96)
def _(c):
    c.p('26,82 20,95 30,95 34,86','brown',m=90,puff=4);c.p('8,48 -2,56 2,66 12,62','brass',m=90,smooth=2,puff=5);c.e(24,11,13,10,'brass',rot=-28,m=90);c.b(42,2,6,10,'brass');c.e(45,52,38,38,'brown');c.e(45,52,33,33,'cream',puff=5,line=2)
    for i in range(12): a=i*np.pi/6;c.e(45+29*np.sin(a),52-29*np.cos(a),2.2 if i%3 else 3.2,2.2 if i%3 else 3.2,'bark',tone=1)
    c.p('44,52 46,52 47,29 45,24 43,29','ink',puff=2);c.p('45,51 45,54 64,58 68,55 64,52','red',puff=2);mad(c,25,41,12,90,'purple',s=5);c.e(30.6,42,7.6,3,'brown',m=90,puff=3);c.e(45,53,3,3,'brass');c.p('30,64 60,64 57,73 50,76 40,76 33,73','ink',tone=0,smooth=1);[c.p(f'{x},64.6 {x+6},64.6 {x+3},70','white',puff=2,line=2) for x in(32,39,46,53)]
    c.p('72,20 84,20 74,30 84,30','cyan',tone=4);c.p('72,8 80,8 73,15 80,15','cyan',tone=4)
@T('team:Kraken of Cramps',104,96)
def _(c):
    for x1,x2,x3,y in((30,6,1,70),(34,14,20,92),(42,32,36,95)):
        for s_ in(0,1):
            q=[(x1,50),(x2,64),(x3,y)];P=[];
            for t in np.linspace(0,1,13): P.append([sum(v[i]*w for v,w in zip(q,((1-t)**2,2*t*(1-t),t*t))) for i in(0,1)])
            for i,(a,b) in enumerate(P): c.e((104-a) if s_ else a,b,8.4-i*.45,8.4-i*.45,'purple',puff=9,line=0 if i else 1,flat=1,lift=-.02)
            for i in range(3,13,3): a,b=P[i];c.e((104-a) if s_ else a,b,2.4,2,'pink',puff=1.4)
    c.p('52,1 72,6 83,22 84,42 76,58 62,64 42,64 28,58 20,42 21,22 32,6','purple',smooth=2,puff=22);c.e(36,16,4,3,'plum',tone=2);c.e(66,12,5,3,'plum',tone=2);c.e(72,24,3,2.4,'plum',tone=2);mad(c,30,30,15,104,'gold',s=7.4);c.p('36,48 68,48 64,59 40,59','ink',tone=0,smooth=1)
    for x in(39,46,53,60): c.p(f'{x},48.6 {x+6},48.6 {x+3},55','white',puff=2,line=2)
@T('team:Count Slackula',96,96)
def _(c):
    c.p('20,34 8,20 6,46 2,72 6,94 90,94 94,72 90,46 88,20 76,34','wine',puff=6);c.p('24,40 14,30 14,92 82,92 82,30 72,40','red',puff=8);c.p('28,52 68,52 72,92 24,92','ink',puff=8);c.p('38,52 58,52 52,82 44,82','white',puff=4);c.p('48,55 41,51 41,60','red',puff=3);c.p('48,55 55,51 55,60','red',puff=3);c.e(48,72,4,4,'gold')
    c.p('28,20 14,10 19,31 28,34','skin',m=96,puff=4);c.p('26,12 36,6 60,6 70,12 71,36 62,50 48,56 34,50 25,36','ice',smooth=1,puff=16);c.p('24,28 24,8 36,1 60,1 72,8 72,28 66,14 58,14 48,24 38,14 30,14','ink',puff=6);mad(c,31,29,12,96,'red',s=4.6);c.p('38,43 58,43 55,49 41,49','wine',tone=1);c.p('40,43.4 44,43.4 42,51','white',m=96,tone=5);c.p('46,34 50,34 51,40 45,40','ice',tone=2)
    c.e(22,66,7,8,'ice',m=96);[c.p(f'{x},70 {x+3},70 {x+1},78','cream',m=96,puff=2) for x in(16,20,24)]
# Catch the shakes: a kettlebell to dodge, a plate to jump over and a balloon to reach for
@T('bell',36,38)
def _(c):
    c.p('8,16 9,5 13,1 23,1 27,5 28,16 23,16 22,7 14,7 13,16','iron',smooth=1,puff=3);c.e(18,24,13,12,'iron');c.e(18,25,6.4,6,'red',line=2);c.b(15,24,6,1.8,'white',tone=5);c.b(9,34,18,2.4,'iron')
@T('disc',38,38)
def _(c):
    c.e(19,19,18,18,'iron');c.e(19,19,14.4,14.4,'red',line=2);c.e(19,19,9,9,'iron');c.e(19,19,3.4,3.4,'grey')
    for x,y in((19,7),(19,31),(7,19),(31,19)): c.e(x,y,1.8,1.8,'white',line=0)
    c.b(28,8,3,3,'gold',tone=4)
# Street run: things to jump, slide under and smash
@T('bin',40,46)
def _(c):
    c.p('6,12 34,12 31,44 9,44','grey',puff=7)
    for x in(12,17,22,27): c.b(x,15,1.4,27,'iron',tone=2)
    c.b(4,8,32,5,'grey');c.b(8,5,24,4,'iron');c.b(16,2,8,3.6,'iron');c.p('9,8 15,4 19,8','green',puff=2);c.b(2,18,4,8,'iron',m=40)
@T('hydrant',34,46)
def _(c):
    c.b(9,14,16,28,'red',puff=6);c.p('8,15 10,7 17,3 24,7 26,15','red',smooth=1,puff=6);c.b(15,0,4,4,'gold');c.b(6,14,22,3.4,'wine');c.e(17,25,5,5,'gold');c.e(17,25,2,2,'brass');c.b(2,21,7,8,'gold');c.b(25,21,7,8,'gold');c.b(5,40,24,5,'wine')
@T('crate',52,64)
def _(c):
    for y in(0,32):
        c.b(1,y+1,50,31,'brown',puff=2)
        for k in(8,16,24): c.b(4,y+k,44,1.2,'bark',tone=1)
        c.b(1,y+1,50,5,'brown');c.b(1,y+27,50,5,'brown');c.b(1,y+1,6,31,'brown');c.b(45,y+1,6,31,'brown')
        c.p(f'7,{y+8} 11,{y+6} 45,{y+24} 41,{y+27}','brown',puff=2)
        for x in(3,47): c.px(x,y+3,'gold',4,2,2);c.px(x,y+28,'gold',4,2,2)
@T('sign',92,44)
def _(c):
    c.b(1,2,90,40,'iron',puff=3);c.b(5,6,82,32,'night' if 'night' in COL else 'ink',tone=1);c.b(6,7,80,1.4,'pink',tone=4);c.b(6,35.6,80,1.4,'pink',tone=4);c.b(6,7,1.4,30,'pink',tone=4);c.b(84.6,7,1.4,30,'pink',tone=4)
    for x0,L_ in((13,('111','100','101','101','111')),(35,('101','101','010','010','010')),(57,('10001','11011','10101','10001','10001'))):
        for r,l in enumerate(L_):
            for k,v in enumerate(l):
                if v=='1': c.px(x0+k*4,12+r*4,'cyan',4,4,4)

@T('shoe',44,30)
def _(c):
    c.p('3,3 15,3 19,10 32,14 41,18 41,24 3,24','red',smooth=1,puff=6);c.p('3,3 15,3 16,6 3,6','white');c.b(2,23,40,5,'white',puff=2)
    for x in(20,24.5,29): c.p(f'{x},10 {x+2},10.6 {x},15 {x-2},14','white',tone=5)
    c.p('5,18 14,12 16,14 7,21','white',tone=4)

@T('shield',36,40)
def _(c):
    c.p('3,4 18,1 33,4 33,20 28,31 18,38 8,31 3,20','grey',puff=4);c.p('6,7 18,4 30,7 30,20 25,29 18,34.6 11,29 6,20','blue',puff=7)
    c.b(16.4,5,3.2,29,'grey');c.b(6,14,24,3.2,'grey');c.e(18,15.6,3.6,3.6,'gold');c.p('8,8 13,7 9,13 8,13','white',tone=5)
@T('crossed',44,34)
def _(c):
    for m in(0,44):
        for i in range(11):
            x,y=9+i*2.6,5+i*2.4;x=m-x if m else x;c.e(x,y,2.4,2.4,'red' if i%2 else 'cream')
        for x,y in((4,1),): c.p('2,2 6,0 11,6 8,9','blue',m=0,puff=2) if not m else c.p('42,2 38,0 33,6 36,9','blue',puff=2)

# The living room, for the couch at the start and the run to the gym. Not trimmed: the sofa lines up with the seated character's 88 x 88 picture.
def S88(n):
    def d(f): c=C(88,88);f(c);O[n]=c.rgba();return f
    return d
@S88('home:sofa')
def _(c):
    for x in(7,48): c.b(x,78,5,6,'bark')
    c.p('5,33 9,29 26,29 30,33 30,66 5,66','purple',smooth=1,puff=6);c.p('9,34 25,34 27,38 27,60 9,60','lilac' if 'lilac' in COL else 'purple',smooth=1,puff=7,lift=.12)
    c.e(17,42,1.2,1.2,'plum',tone=1);c.e(17,52,1.2,1.2,'plum',tone=1)
    c.b(4,64,54,15,'purple',puff=5);c.p('10,57 55,57 58,60 58,66 55,68 10,68','purple',smooth=1,puff=5,lift=.15);c.b(6,76,50,1,'plum',tone=1)
    c.p('1,50 4,46 11,46 14,50 14,79 1,79','purple',smooth=1,puff=5);c.e(7.5,51,4,3.4,'plum',line=2);c.p('19,44 29,41 32,52 22,55','gold',puff=5);c.p('23,46 27,45 28,50 24,51','orange',puff=2,line=0)
@S88('home:tv')
def _(c):
    c.p('38,20 25,5 27,4 41,19','grey',puff=1);c.p('46,20 59,3 61,4 49,20','grey',puff=1);c.e(26,4,2,2,'red');c.e(60,3.4,2,2,'red');c.e(43.5,20,8,4,'iron')
    c.b(14,79,5,6,'bark');c.b(69,79,5,6,'bark')
    c.p('10,65 78,65 78,80 10,80','brown',puff=3);c.b(8,63,72,4,'brown');c.b(14,69,28,9,'bark',puff=1);c.b(46,69,28,9,'bark',puff=1);c.b(17,72,22,4,'ink');c.px(19,74,'lime',4,3,1);c.px(33,73,'grey',4,4,1);c.e(60,73.5,2,2,'gold')
    c.p('15,20 73,20 77,23 77,58 73,62 15,62 11,58 11,23','iron',puff=5);c.b(15,24,48,34,'ink',puff=2,tone=1)
    c.e(70,30,3.4,3.4,'grey');c.px(70,28,'ink',1,1,2);c.e(70,40,3.4,3.4,'grey');c.px(68,40,'ink',1,2,1)
    for y in(47,50,53): c.b(66,y,8,1.2,'ink',tone=1)
    c.b(18,62,8,2,'ink');c.b(62,62,8,2,'ink')
def show(k):
    c=C(44,30)
    if k<3:
        c.b(0,0,44,30,'cyan',tone=3);c.b(0,0,44,7,'blue',tone=4);c.e(35,6,3.6,3.6,'gold',tone=4)
        for x,y in((8-k*2,6),(25-k*2,9)): c.e(x+3,y,5,2,'white',tone=4)
        c.p('0,20 8,12 17,18 28,11 44,20','leaf',tone=3);c.b(0,19,44,11,'green',tone=3);c.b(0,23,44,4,'orange',tone=3);c.b(0,23,44,1,'white',tone=4)
        x=(8,19,31)[k];s=k%2
        c.e(x+1,9.4,2.6,2.8,'cream');c.b(x-2,6.6,5.4,2,'bark',tone=1);c.b(x-2,8.6,1.4,2,'bark',tone=1);c.p(f'{x-2},12.4 {x+3},12.4 {x+2},18 {x-2},18','red',puff=2)
        if s: c.p(f'{x-2},17 {x+2},17 {x+2},24 {x-1},24','navy',puff=2);c.b(x+2,13.4,3,1.8,'cream',line=2)
        else: c.p(f'{x},17 {x+3},17 {x+6},21 {x+4},24 {x+2},20','navy',puff=2);c.p(f'{x-2},17 {x+1},18 {x-3},21 {x-7},21 {x-7},19 {x-3},19','navy',puff=2);c.p(f'{x+2},13 {x+6},15 {x+6},11 {x+7.6},11 {x+7.6},17 {x+5},17 {x+2},15','cream',line=2,puff=1)
    else:
        c.b(0,0,44,30,'orange',tone=3);c.b(0,21,44,9,'brown',tone=3);c.e(22,21,16,6,'white');c.e(22,20,11.5,3.8,'grey',tone=4)
        c.e(18,17,7,4.6,'meat' if 'meat' in COL else 'brown');c.px(15,15,'orange',4,4,1)
        for x,y in((27,17),(30,18.4),(28.6,14.6)): c.e(x,y,2.6,2.4,'green')
        for x in(14,20,26): c.p(f'{x},9 {x+1.6},6 {x},3 {x+1},3 {x+2.8},6 {x+1.2},9','white',tone=5)
    for y in range(1,30,3): c.b(0,y,1,1,'ink',tone=1)
    a=c.low();im=np.zeros((30,44,4),np.uint8);k=a>=0;im[k,:3]=PAL[a[k]].clip(0,255);im[k,3]=255;im[0,[0,-1],3]=im[-1,[0,-1],3]=0
    im[1::3,:,:3]=(im[1::3,:,:3]*.88).astype(np.uint8);return im
for k in range(4): O[f'home:show{k}']=show(k)

if __name__=='__main__':
    X=Y=R=0;o=Image.new('RGB',(1500,1500),(60,70,100))
    for n,im in O.items():
        if n.startswith('buddy') and n[-1] in '23': continue
        k=2.6 if im.shape[0]>70 else 3;w,h=int(im.shape[1]*k),int(im.shape[0]*k)
        if X+w>1490: X=0;Y+=R+10;R=0
        i=Image.fromarray(im).resize((w,h),0);o.paste(i,(X,Y),i);X+=w+14;R=max(R,h)
    o.crop((0,0,1500,min(1500,Y+R+10))).save('props.png');print(len(O),Y+R)
