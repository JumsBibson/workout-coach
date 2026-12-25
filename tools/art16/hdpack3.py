"""Puts freshly drawn people into hd/art.json and leaves the bosses and props as they are"""
import json,glob,os
P='/home/user/workout-coach/hd/art.json';A=json.load(open(P))
for f in sorted(glob.glob('hb/*.json')):
    g,k=os.path.basename(f)[:-5].split('-',1)
    if g!='foe': assert k in A[g],k;A[g][k]=json.load(open(f))
s=json.dumps(A,separators=(',',':'));open(P,'w').write(s);print(len(s)//1024,'KB',all('s' in f for g in('man','fem') for p in A[g].values() for f in p['f']))
