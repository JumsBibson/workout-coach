import json,io,base64
from props import O
from PIL import Image
D='/home/user/workout-coach/hd/';A=json.load(open(D+'art.json'));A['props']={}
for n,im in O.items():
    i=Image.fromarray(im);q=i.convert('RGB').quantize(63,dither=0);a=np.array(q)+1 if 0 else None
    b=io.BytesIO();i.quantize(64,method=Image.Quantize.FASTOCTREE,dither=0).save(b,'PNG',optimize=True);A['props'][n]=[i.width,i.height,base64.b64encode(b.getvalue()).decode()]
s=json.dumps(A,separators=(',',':'));open(D+'art.json','w').write(s);print(len(s)//1024,'KB art')
tot=0
for k in ['temple','castle','desert','woods','ice','moon','city','kitchen',*[f'map{i}' for i in range(8)]]:
    b=io.BytesIO();Image.open(f'pr/{k}.png').quantize(128,dither=0).save(b,'PNG',optimize=True);open(D+k+'.png','wb').write(b.getvalue());tot+=b.tell()
print(tot//1024,'KB scenes')
