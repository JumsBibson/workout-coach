# Second half of mail.cjs: scales the frames up without blurring them and joins them into one moving picture.
import sys, glob
from PIL import Image
d = sys.argv[1]
for n in ('logo', 'in', 'password'): Image.open(f'{d}/{n}.png').save(f'site/mail/{n}.png', optimize=True)
for name in ('gym', 'desk'):
    fs = [Image.open(f).convert('RGB') for f in sorted(glob.glob(f'{d}/{name}[0-9]*.png'))]
    sheet = Image.new('RGB', (fs[0].width, fs[0].height * len(fs)))
    for i, f in enumerate(fs): sheet.paste(f, (0, i * f.height))
    pal = sheet.quantize(128, dither=0)  # one set of colours for every frame, so nothing flickers
    fs = [f.quantize(palette=pal, dither=0).resize((f.width * 8, f.height * 8), 0) for f in fs]
    fs[0].save(f'site/mail/{name}.gif', save_all=True, append_images=fs[1:], duration=220, loop=0, optimize=False)
