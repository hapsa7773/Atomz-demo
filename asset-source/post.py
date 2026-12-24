import os, glob
from PIL import Image
R='.'; P='../public'
for d in ('img/p','img/scene','textures'): os.makedirs(f'{P}/{d}',exist_ok=True)
for f in glob.glob(R+'/out/*/*/*.png'):
    n,c,v=f.split('/')[-3:]
    im=Image.open(f)
    if v=='back.png':
        r,g,b,a=im.split(); r,g,b=[x.point(lambda p:int(p*.86)) for x in (r,g,b)]; im=Image.merge('RGBA',(r,g,b,a))
    im.save(f'{P}/img/p/{n}-{c}-{v[:-4]}.webp',quality=86,method=4)
for f in glob.glob(R+'/scene/*.png'):
    Image.open(f).convert('RGB').save(f'{P}/img/scene/{os.path.basename(f)[:-4]}.webp',quality=86)
for f in glob.glob(R+'/tex/*.png'):
    n=os.path.basename(f)[:-4]
    im=Image.open(f).resize((1024,1024),Image.LANCZOS)
    if n.startswith('print'): im.save(f'{P}/textures/{n}.png')
    else: im.convert('RGB').save(f'{P}/textures/{n}.jpg',quality=88)
Image.new('RGBA',(2,2),(0,0,0,0)).save(P+'/textures/blank.png')
os.system(f'cp {R}/web/*.glb {P}/models/')
