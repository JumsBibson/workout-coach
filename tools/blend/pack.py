"""Joins the poses, heads, bosses and props into hd/blend.json"""
import json,glob,os,sys
from bake import MATS
R=sys.argv[1] if len(sys.argv)>1 else '/home/user/workout-coach/hd/'
A=dict(mats=MATS,man={},fem={},foe={},heads=json.load(open('heads.json')),props={})
for f in sorted(glob.glob('bb/*.json')): g,k=os.path.basename(f)[:-5].split('-',1);A[g][k]=json.load(open(f))
A['foe']=json.load(open('foes.json'))
if os.path.exists('props.json'): A['props']=json.load(open('props.json'))
s=json.dumps(A,separators=(',',':'));open(R+'blend.json','w').write(s);print(len(s)//1024,'KB',len(A['man']),len(A['fem']),len(A['foe']),len(A['props']))
