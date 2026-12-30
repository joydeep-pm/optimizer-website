# Crops each render to the card and saves the full face and a small one for lists. Usage: pack.py <folder of PNGs> <public/metal>
import sys,glob,os
from PIL import Image
src,out=sys.argv[1:3]
os.makedirs(out+'/s',exist_ok=True)
for f in sorted(glob.glob(src+'/*.png')):
    im=Image.open(f).convert('RGBA'); im=im.crop(im.getchannel('A').point(lambda a:255 if a>127 else 0).getbbox())
    name=os.path.basename(f)[:-4]+'.webp'
    im.resize((820,517),Image.LANCZOS).save(f'{out}/{name}',quality=86,method=6)
    im.resize((122,77),Image.LANCZOS).save(f'{out}/s/{name}',quality=84,method=6)
