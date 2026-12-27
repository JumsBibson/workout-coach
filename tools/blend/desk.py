"""Someone typing at a computer, for the password email only, so it isn't in the app's own art. Writes fem-desk.json and man-desk.json here for tools/site/desk.mjs"""
import json
from bake import *
KM.update(cream='white',wood='wood')
R=lambda *a:['rect',*a]
back=[['line',4.5,12,5,22,'pad',2],R(5,23,8,2,'pad'),R(8,25,1.6,4,'metal2'),R(5,29,8,1.4,'metal2'),R(16,20,16,2,'wood'),R(29,22,2,8.4,'wood'),R(25.5,9,6,9,'white2'),R(24,8,2.4,11,'cream'),R(23.4,9.4,1,8,'lens'),R(26.5,18,4,2,'white2')]
base=dict(S=[9.5,15.6],H=[9.5,22],K=[16,22.6],F=[16,29],D=[11.4,11],bare=1,behind=back,kit=[R(17,19,4.6,1,'metal')])
f=[dict(base,E=[12,19.4],W=w,E2=[12.6,19.2],W2=v) for w,v in(([17.4,17.4],[20,18.8]),([17.6,18.8],[20,17]),([18.6,17.2],[19.4,18.8]),([17.4,18.8],[20.4,17.2]))]
for g in('fem','man'): json.dump(bake('desk',f,0,0,g=='fem'),open(f'{g}-desk.json','w'),separators=(',',':'),default=float)
