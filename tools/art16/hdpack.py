import json,glob,os
from sculpt8 import MATS
A=dict(mats=MATS,man={},fem={},foe={})
for f in sorted(glob.glob('hb/*.json')): g,k=os.path.basename(f)[:-5].split('-',1);A[g][k]=json.load(open(f))
os.makedirs('/home/user/workout-coach/hd',exist_ok=True);s=json.dumps(A,separators=(',',':'));open('/home/user/workout-coach/hd/art.json','w').write(s);print(len(s)//1024,'KB',len(A['man']),len(A['fem']),len(A['foe']))
