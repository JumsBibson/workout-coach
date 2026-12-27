"""A boss walking to the right, for the website's street: python3 walk.py "Doughnut Dragon" out.svg"""
import sys,io,base64
from PIL import Image
from boss import body,C
def frames(n,N=8):
    fs=[body(C[n],0,0,i/N).im() for i in range(N)];bb=[f.getbbox() for f in fs];x0,x1=min(b[0] for b in bb),max(b[2] for b in bb);y0,y1=min(b[1] for b in bb),max(b[3] for b in bb);return [f.crop((x0,y0,x1,y1)) for f in fs]
if __name__=='__main__':
    fs=frames(sys.argv[1]);w,h=fs[0].size;n=len(fs);t=.92;g=''
    for i,f in enumerate(fs):
        o=io.BytesIO();f.quantize(48,method=Image.Quantize.FASTOCTREE,dither=0).save(o,'PNG',optimize=True);g+=f'<image class="f{" first" if not i else ""}" style="--i:{i}" width="{w}" height="{h}" href="data:image/png;base64,{base64.b64encode(o.getvalue()).decode()}"/>'
    open(sys.argv[2],'w').write(f'<svg xmlns="http://www.w3.org/2000/svg" width="{w*4}" height="{h*4}" viewBox="0 0 {w} {h}"><style>image{{image-rendering:pixelated}}.f{{visibility:hidden;animation:f {t}s step-end infinite;animation-delay:calc({t}s*(var(--i)/{n} - 1))}}@keyframes f{{0%{{visibility:visible}}{100/n}%,100%{{visibility:hidden}}}}@media(prefers-reduced-motion:reduce){{.f{{animation:none}}.first{{visibility:visible}}}}</style>{g}</svg>');print(w,h)
