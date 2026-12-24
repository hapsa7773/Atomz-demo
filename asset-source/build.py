import sys, os, math, json, random, time
sys.path.insert(0,'.')
from garments import *
from PIL import Image, ImageDraw, ImageFont, ImageFilter
ROOT=os.environ.get('ATOMZ_ASSETS','.'); os.makedirs(ROOT+'/tex',exist_ok=True)
TS=2048

def M(r): return mirror(r)

TEE=[(0,-0.085),(0.045,-0.076),(0.078,-0.05),(0.095,0.0),(0.285,-0.06),(0.43,-0.28),(0.335,-0.33),(0.265,-0.245),(0.285,-0.72),(0,-0.73)]
TEE2=[(0,-0.08),(0.043,-0.07),(0.072,-0.046),(0.088,0.0),(0.235,-0.055),(0.37,-0.27),(0.29,-0.315),(0.22,-0.22),(0.235,-0.70),(0,-0.708)]
HOOD=[(0,-0.09),(0.055,-0.075),(0.09,-0.04),(0.11,0.0),(0.285,-0.07),(0.46,-0.62),(0.37,-0.65),(0.255,-0.27),(0.262,-0.70),(0,-0.71)]
SHIRT=[(0,-0.11),(0.03,-0.075),(0.06,-0.035),(0.08,0.0),(0.235,-0.06),(0.40,-0.61),(0.32,-0.64),(0.215,-0.26),(0.235,-0.73),(0.12,-0.76),(0,-0.765)]
JACKET=[(0,-0.075),(0.05,-0.06),(0.08,-0.035),(0.1,0.0),(0.265,-0.065),(0.45,-0.62),(0.355,-0.65),(0.25,-0.27),(0.27,-0.66),(0,-0.665)]
PANT=[(0,0.0),(0.19,0.0),(0.232,-0.2),(0.222,-0.55),(0.19,-0.99),(0.045,-0.995),(0.028,-0.55),(0,-0.29)]

def opens(half, idx):
    # idx: list of half-outline segment indices that are openings
    r=[(half[i],half[i+1]) for i in idx]
    l=[((-b[0],b[1]),(-a[0],a[1])) for a,b in r]
    return r+l

SPECS={
 'tee-graphic': dict(half=TEE, open=[0,1,2,5,8], depth=.052, fabric='jersey', bend=1.2, mass=.22, seed=3,
      arm=((0.285,-0.06),(0.265,-0.245)), colors={'carbon':'#1b1b1d','chalk':'#e4e1da','concrete':'#8b8a86'}),
 'tee-black': dict(half=TEE2, open=[0,1,2,5,8], depth=.05, fabric='jersey', bend=1.0, mass=.22, seed=11,
      arm=((0.235,-0.055),(0.22,-0.22)), colors={'carbon':'#161618','chalk':'#e8e5de','olive':'#575a43'}),
 'hoodie': dict(half=HOOD, open=[0,1,2,5,8], depth=.072, fabric='fleece', bend=7, mass=.42, seed=5,
      arm=((0.285,-0.07),(0.255,-0.27)), colors={'concrete':'#77767a','carbon':'#1a1a1c','sand':'#b9aa91'}),
 'shirt': dict(half=SHIRT, open=[0,1,2,5,8,9], depth=.048, fabric='oxford', bend=2.5, mass=.2, seed=7,
      arm=((0.235,-0.06),(0.215,-0.26)), colors={'chalk':'#e9e6df','carbon':'#202023','slate':'#58626d'}),
 'cargo': dict(half=PANT, open=[0,4], depth=.055, fabric='twill', bend=5, mass=.38, seed=9, pants=True,
      arm=None, colors={'olive':'#55563f','carbon':'#1c1c1d','sand':'#a8977a'}),
 'tee-minimal': dict(half=TEE2, open=[0,1,2,5,8], depth=.048, fabric='slub', bend=.9, mass=.2, seed=23,
      arm=((0.235,-0.055),(0.22,-0.22)), colors={'chalk':'#ebe8e1','concrete':'#9a9893','clay':'#8d6656'}),
 'jacket': dict(half=JACKET, open=[0,1,2,5,8], depth=.075, fabric='twill', bend=9, mass=.45, seed=13,
      arm=((0.265,-0.065),(0.25,-0.27)), colors={'carbon':'#19191b','olive':'#4b4d3b'}),
}

def lin(c):
    c=c.lstrip('#'); v=[int(c[i:i+2],16)/255 for i in (0,2,4)]
    return [x/12.92 if x<=.04045 else ((x+.055)/1.055)**2.4 for x in v]

# ---------- textures ----------
def fabric_tex(kind):
    rng=np.random.default_rng(4)
    yy,xx=np.mgrid[0:TS,0:TS].astype(np.float32)
    def blur(a,s): 
        import cv2; return cv2.GaussianBlur(a,(0,0),s)
    n=rng.standard_normal((TS,TS)).astype(np.float32)
    t=np.full((TS,TS),0.93,np.float32)
    if kind=='jersey': t+=0.035*np.sin(xx*2*np.pi/5)+0.03*blur(n,.8)+0.12*blur(n,12)
    if kind=='slub':
        s=rng.standard_normal((TS//2,TS//64)).astype(np.float32)
        import cv2; s=cv2.resize(s,(TS,TS)); t+=0.045*s+0.03*n*.5
    if kind=='fleece': t+=0.09*blur(n,1.1)+0.25*blur(n,3)
    if kind=='oxford': t+=0.04*(np.sin(xx*2*np.pi/6)*np.sin(yy*2*np.pi/6))+0.03*blur(n,.7)
    if kind=='twill': t+=0.045*np.sin((xx+yy*1.3)*2*np.pi/7)+0.03*blur(n,.8)+0.15*blur(n,10)
    return np.clip(t,0,1)

class Painter:
    def __init__(s,bb,arr):
        s.bb=bb; s.S=max((bb[2]-bb[0])*2,bb[3]-bb[1])
        s.img=Image.fromarray((arr*255).astype(np.uint8),'L')
        s.ov=Image.new('L',(TS,TS),128)  # >128 lighten (thread), <128 darken (groove)
        s.d=ImageDraw.Draw(s.ov)
    def px(s,p,side):
        u,v=uvmap(p[0],p[1],side,s.bb); return (u*TS,(1-v)*TS)
    def seam(s,pts,side,off=None,stitch=True,mirror_=True):
        lines=[pts]+([[(-x,z) for x,z in pts]] if mirror_ else [])
        for L in lines:
            P=[s.px(p,side) for p in L]
            s.d.line(P,fill=70,width=5,joint='curve')
            if stitch:
                for off_ in (-9,9):
                    for a,b in zip(P,P[1:]):
                        a=np.array(a);b=np.array(b);d=b-a;l=np.linalg.norm(d)
                        if l<1: continue
                        d/=l; nn=np.array([-d[1],d[0]])*off_
                        k=0
                        while k<l:
                            s.d.line([tuple(a+d*k+nn),tuple(a+d*min(k+8,l)+nn)],fill=178,width=2); k+=13
    def rib(s,pts,side,width):
        P=[s.px(p,side) for p in pts]
        a=np.array(P[0]);b=np.array(P[-1])
        for a,b in zip(P,P[1:]):
            a=np.array(a);b=np.array(b);d=b-a;l=np.linalg.norm(d);d/=max(l,1e-6);nn=np.array([-d[1],d[0]])
            W=width/s.S*TS
            for k in np.arange(0,l,7):
                s.d.line([tuple(a+d*k-nn*W),tuple(a+d*k+nn*W)],fill=88,width=3)
    def save(s,path):
        a=np.asarray(s.img,np.float32); o=np.asarray(s.ov.filter(ImageFilter.GaussianBlur(.7)),np.float32)-128
        Image.fromarray(np.clip(a+o*0.75,0,255).astype(np.uint8)).save(path)

def font(sz,w,wd):
    f=ImageFont.truetype(ROOT+'/Archivo.ttf',sz); f.set_variation_by_axes([w,wd]); return f

def print_layer(bb,color,path):
    im=Image.new('RGBA',(TS,TS),(0,0,0,0)); S=max((bb[2]-bb[0])*2,bb[3]-bb[1]); ppm=TS/S
    W,H=int(.265*ppm),int(.34*ppm)
    g=Image.new('RGBA',(int(W*1.4),H),(0,0,0,0)); d=ImageDraw.Draw(g); CX=g.width/2
    ink=(232,229,222,255) if color!='chalk' else (22,22,24,255)
    def fit(txt,y,w,wd,width):
        sz=10
        while (lambda b:b[2]-b[0])(font(sz+2,w,wd).getbbox(txt))<width: sz+=2
        d.text((CX,y),txt,font=font(sz,w,wd),fill=ink,anchor='ma'); return sz
    a=fit('ATOMZ',0,900,125,W*.96)
    y=a*1.08
    d.rectangle([CX-W*.48,y,CX+W*.48,y+4],fill=ink); y+=18
    b=fit('WEAR YOUR OWN ELEMENT',y,600,110,W*.95); y+=b*2
    cx,cy,r=CX,y+H*.2,H*.19
    for k in range(9):
        rr=r*(1-k*.1); d.ellipse([cx-rr,cy-rr*(1-k*.085),cx+rr,cy+rr*(1-k*.085)],outline=ink,width=3)
    # cracked screen-print wear
    al=np.asarray(g)[:,:,3].astype(np.float32)
    al*=np.clip(0.9+0.18*np.random.default_rng(1).standard_normal(al.shape),0,1)
    g.putalpha(Image.fromarray(al.astype(np.uint8)))
    u,v=uvmap(0,-0.2,0,bb)
    im.alpha_composite(g,(int(u*TS-g.width/2),int((1-v)*TS)))
    im.save(path)

def paint(name,sp,bb,outline):
    P=Painter(bb,fabric_tex(sp['fabric'])); h=sp['half']
    if sp.get('pants'):
        for side in (0,1):
            P.seam([(0.005,-0.045),(0.192,-0.045)],side)
            P.seam([(0.19,-0.99+.035),(0.045,-0.995+.035)],side)
            P.seam([(0.195,-0.05),(0.21,-0.5),(0.165,-0.99)],side)
            for x in (0.04,0.11,0.17): P.seam([(x,0.0),(x,-0.055)],side)
        P.seam([(0,0),(0,-0.29)],0,mirror_=False)
        P.seam([(0.0,-0.05),(0.038,-0.06),(0.038,-0.19),(0.0,-0.23)],0,mirror_=False)
        P.seam([(0.075,-0.05),(0.13,-0.11),(0.195,-0.13)],0)
        # cargo pocket + flap
        P.seam([(0.09,-0.43),(0.21,-0.425),(0.212,-0.61),(0.092,-0.615),(0.09,-0.43)],0)
        P.seam([(0.085,-0.385),(0.215,-0.38),(0.213,-0.445),(0.152,-0.46),(0.087,-0.447),(0.085,-0.385)],0)
        P.seam([(0.07,-0.09),(0.16,-0.09),(0.16,-0.2),(0.115,-0.22),(0.07,-0.2),(0.07,-0.09)],1)
    else:
        arm=list(sp['arm']); mid=((arm[0][0]+arm[1][0])/2-.012,(arm[0][1]+arm[1][1])/2)
        hemL=[h[-2],h[-1]] if name!='shirt' else h[8:]
        cuff=[h[5],h[6]]
        for side in (0,1):
            P.seam([arm[0],mid,arm[1]],side)
            P.seam([h[3],h[4]],side)
            if name in('hoodie','jacket'):
                for seg,w in ((cuff,.028),([(h[8][0],h[8][1]+.032),(0,h[9][1]+.032)],.03)):
                    if name=='hoodie':
                        a,b=seg
                        if seg is cuff:
                            dirv=(Vector(h[4])-Vector(h[5])).normalized()*.03
                            a=tuple(Vector(h[5])+dirv); b=tuple(Vector(h[6])+dirv)
                            P.seam([a,b],side,stitch=False); P.rib([tuple((Vector(h[5])+Vector(a))/2),tuple((Vector(h[6])+Vector(b))/2)],side,.015)
                            P.rib([(-(h[5][0]+a[0])/2,(h[5][1]+a[1])/2),(-(h[6][0]+b[0])/2,(h[6][1]+b[1])/2)],side,.015)
                        else:
                            P.seam([(h[8][0],h[9][1]+.06),(0,h[9][1]+.06)],side,stitch=False)
                            P.rib([(-h[8][0],h[9][1]+.03),(h[8][0],h[9][1]+.03)],side,.028)
                    else: P.seam(seg,side)
            else:
                dirv=(Vector(h[4])-Vector(h[5])).normalized()*.028
                P.seam([tuple(Vector(h[5])+dirv),tuple(Vector(h[6])+dirv)],side)
                P.seam([(x,z+.028) for x,z in hemL],side)
        if name=='hoodie':
            P.seam([(0,-0.45),(0.1,-0.45),(0.185,-0.55),(0.19,-0.64),(0,-0.645)],0)
        if name=='shirt':
            P.seam([(0.018,-0.1),(0.018,-0.765)],0)
            P.seam([(0.07,-0.21),(0.165,-0.21),(0.165,-0.315),(0.118,-0.34),(0.07,-0.315),(0.07,-0.21)],0,mirror_=False)
            P.seam([(0,-0.09),(0.215,-0.13)],1)
        if name=='jacket':
            P.seam([(0.026,-0.08),(0.026,-0.66)],0)
            for q in ([(0.075,-0.2),(0.19,-0.2),(0.19,-0.265),(0.132,-0.285),(0.075,-0.265),(0.075,-0.2)],
                      [(0.08,-0.44),(0.21,-0.43),(0.215,-0.475),(0.082,-0.485),(0.08,-0.44)]):
                P.seam(q,0)
    P.save(f'{ROOT}/tex/{name}.png')
    if name=='tee-graphic':
        for c in sp['colors']: print_layer(bb,c,f'{ROOT}/tex/print-{c}.png')

def relief_regions(name):
    def rect(a,b,c,d): return [(a,d),(c,d),(c,b),(a,b)]
    R=[]
    if name=='cargo':
        for sg in (1,-1):
            R+=[([(sg*x,z) for x,z in rect(.09,-.615,.212,-.43)],.011,0),([(sg*x,z) for x,z in rect(.085,-.455,.215,-.382)],.015,0),
                ([(sg*x,z) for x,z in rect(.07,-.215,.16,-.09)],.004,1)]
        R+=[(rect(-.2,-.045,.2,.01),.005,0),(rect(-.2,-.045,.2,.01),.005,1)]
    if name=='hoodie': R+=[([(-.1,-.45),(.1,-.45),(.185,-.55),(.19,-.645),(-.19,-.645),(-.185,-.55)],.009,0)]
    if name=='shirt': R+=[(rect(-.018,-.765,.018,-.1),.005,0),(rect(.07,-.34,.165,-.21),.004,0)]
    if name=='jacket':
        for sg in (1,-1):
            R+=[([(sg*x,z) for x,z in rect(.075,-.28,.19,-.2)],.009,0),([(sg*x,z) for x,z in rect(.08,-.485,.215,-.435)],.008,0)]
    return R

# ---------- materials ----------
def nodes_mat(name,tex,color,rough=.9,sheen=.25,printp=None,metal=0.0,bump=.0006,uv=True):
    m=bpy.data.materials.new(name); m.use_nodes=True; nt=m.node_tree; N=nt.nodes; L=nt.links
    b=N['Principled BSDF']; b.inputs['Roughness'].default_value=rough; b.inputs['Metallic'].default_value=metal
    col=(*lin(color),1)
    if tex:
        t=N.new('ShaderNodeTexImage'); t.image=bpy.data.images.load(tex); t.image.colorspace_settings.name='Non-Color'
        mx=N.new('ShaderNodeMix'); mx.data_type='RGBA'; mx.blend_type='MULTIPLY'; mx.inputs[0].default_value=1
        mx.inputs[6].default_value=col; L.new(t.outputs['Color'],mx.inputs[7]); out=mx.outputs[2]
        if printp:
            p=N.new('ShaderNodeTexImage'); p.image=bpy.data.images.load(printp)
            m2=N.new('ShaderNodeMix'); m2.data_type='RGBA'; L.new(p.outputs['Alpha'],m2.inputs[0]); L.new(out,m2.inputs[6]); L.new(p.outputs['Color'],m2.inputs[7]); out=m2.outputs[2]
        L.new(out,b.inputs['Base Color'])
        bp=N.new('ShaderNodeBump'); bp.inputs['Distance'].default_value=bump*3; bp.inputs['Strength'].default_value=.6
        L.new(t.outputs['Color'],bp.inputs['Height']); L.new(bp.outputs['Normal'],b.inputs['Normal'])
    else:
        b.inputs['Base Color'].default_value=col
    if sheen:
        b.inputs['Sheen Weight'].default_value=sheen; b.inputs['Sheen Roughness'].default_value=.45
        lc=lin(color); b.inputs['Sheen Tint'].default_value=(*[min(1,x*1.6+.04) for x in lc],1)
    return m

# ---------- trims ----------
def tube(name,pts,r,flat=1.0,mat=None,cyc=False,res=5):
    cu=bpy.data.curves.new(name,'CURVE'); cu.dimensions='3D'; cu.bevel_depth=r; cu.bevel_resolution=res; cu.use_fill_caps=True
    sp=cu.splines.new('BEZIER'); sp.bezier_points.add(len(pts)-1)
    for bp,p in zip(sp.bezier_points,pts): bp.co=p; bp.handle_left_type=bp.handle_right_type='AUTO'
    sp.use_cyclic_u=cyc
    ob=bpy.data.objects.new(name,cu); bpy.context.collection.objects.link(ob)
    if mat: cu.materials.append(mat)
    dg=bpy.context.evaluated_depsgraph_get()
    me=bpy.data.meshes.new_from_object(ob.evaluated_get(dg))
    o2=bpy.data.objects.new(name,me); bpy.context.collection.objects.link(o2); bpy.data.objects.remove(ob)
    for p in me.polygons: p.use_smooth=True
    return o2

def mesh_obj(name,V,F,mat):
    me=bpy.data.meshes.new(name); me.from_pydata(V,[],F); me.update()
    for p in me.polygons: p.use_smooth=True
    me.materials.append(mat)
    o=bpy.data.objects.new(name,me); bpy.context.collection.objects.link(o); return o

def build(name):
    reset(); t0=time.time()
    sp=SPECS[name]; half=sp['half']; outline=M(half)
    step=0.0135
    verts,faces,sides=panel(outline,opens(half,sp['open']),step,sp['depth'],sp['seed'])
    bb=bbox2(outline)
    # back neckline sits higher than the front
    backset=set(); frontset=set()
    for f,(s,_) in zip(faces,sides): (backset if s else frontset).update(f)
    if not sp.get('pants'):
        nx=half[3][0]; nz=half[0][1]
        verts=[list(v) for v in verts]
        for i in backset-frontset:
            x,y,z=verts[i]
            if abs(x)<nx:
                hn=half[:4]
                top=next((a[1]+(c[1]-a[1])*(abs(x)-a[0])/(c[0]-a[0]) for a,c in zip(hn,hn[1:]) if a[0]<=abs(x)<=c[0]),0)
                lo=nz-0.11
                if z>lo: verts[i][2]=z+(-nz-0.012)*(1-(x/nx)**2)*min(1,(z-lo)/(top-lo))
    rest=[Vector(v) for v in verts]
    ob=make_obj(name,verts,faces,sides,bb)
    if sp.get('pants'):
        def pin(c):
            if c.z>-0.012 and abs(c.x)>0.12: return 1.0
            if c.z>-0.012: return 0.85
            return 0
    else:
        sa=Vector(half[3]); sb=Vector(half[4])
        def pin(c):
            x=abs(c.x)
            if x>0.205: return 0
            top=(sa.y+(sb.y-sa.y)*max(0,(x-sa.x)/(sb.x-sa.x))) if x>sa.x else -1
            if x>sa.x and c.z>top-0.016: return 1.0 if x<0.18 else 0.7
            if x<=sa.x+0.012 and c.z>-0.035: return 1.0
            return 0
    simulate(ob,pin,frames=48,bend=sp['bend'],mass=sp['mass'],press=.6 if not sp.get('pants') else .4)
    me=ob.data
    ec={}
    for p in me.polygons:
        for k in p.edge_keys: ec[k]=ec.get(k,0)+1
    bound=set()
    for k,c in ec.items():
        if c==1: bound.update(k)
    bm=bmesh.new(); bm.from_mesh(me)
    for it in range(3):
        bmesh.ops.smooth_vert(bm,verts=[v for v in bm.verts if not v.is_boundary],factor=.45,use_axis_x=True,use_axis_y=True,use_axis_z=True)
    bm.to_mesh(me); bm.free()
    print('sim',name,len(me.vertices),round(time.time()-t0,1),flush=True)
    # relief
    me.update()
    vn=[v.normal.copy() for v in me.vertices]
    for poly,amt,side in relief_regions(name):
        S=backset if side else frontset
        for i in S:
            r=rest[i]
            d=min(segdist((r.x,r.z),poly[k],poly[(k+1)%len(poly)]) for k in range(len(poly)))
            if inside((r.x,r.z),poly):
                me.vertices[i].co+=vn[i]*amt*min(1,0.35+d/0.012)
    for p in me.polygons: p.use_smooth=True
    paint(name,sp,bb,outline)
    co=[v.co.copy() for v in me.vertices]
    # ordered opening loops
    def seg_verts(a,b,S):
        a=Vector(a);b=Vector(b); out=[]
        for i in S:
            r=rest[i]; p=Vector((r.x,r.z))
            if segdist(p,a,b)<0.0015: out.append(((p-a).dot(b-a),i))
        return [i for _,i in sorted(out)]
    def surf(x,z,side=0,lift=0.006):
        S=frontset if side==0 else backset
        ds=sorted((( (rest[i].x-x)**2+(rest[i].z-z)**2, i) for i in S))[:3]
        w=[1/(d+1e-6) for d,_ in ds]
        p=sum((co[i]*wi for (d,i),wi in zip(ds,w)),Vector())/sum(w)
        return p+Vector((0,-lift if side==0 else lift,0))
    trims={'rib':[], 'collar':[], 'metal':[], 'button':[]}
    if not sp.get('pants'):
        rn=[(x,z) for x,z in half[:4]]
        def neck(S,back):
            pts=[]
            chain=[(-x,z) for x,z in rn[::-1]]+rn[1:]
            seq=[]
            if not back:
                for a,b in zip(chain,chain[1:]): seq+=seg_verts(a,b,S)
            if back:
                nx=half[3][0]
                seq=sorted([i for i in bound if i in S and i not in frontset and abs(rest[i].x)<=nx+1e-3 and rest[i].z>half[0][1]-0.02], key=lambda i:rest[i].x)
            out=[]
            for i in seq:
                if not out or (co[i]-out[-1]).length>0.014: out.append(co[i].copy())
            return out
        fr=neck(frontset,False); bk=neck(backset,True)
        ring=fr+bk[::-1][1:-1]
        if name in('tee-graphic','tee-black','tee-minimal'): trims['rib'].append(('ring',ring,.0095))
        if name=='hoodie':
            trims['rib'].append(('ring',ring,.008))
        if name=='jacket': trims['rib'].append(('ring',[p+Vector((0,0,.012)) for p in ring],.017))
        # cuffs and hem bands for heavy garments
        if name in('hoodie','jacket'):
            a,b=half[-2],half[-1]
            for side,S in ((0,frontset),(1,backset)):
                pts=[co[i].copy() for i in seg_verts((-a[0],a[1]),(a[0],a[1]),S)]
                if not pts: pts=[surf(x,a[1],side,0) for x in np.linspace(-a[0],a[0],18)]
                pts=[surf(x,a[1]+0.004,side,0) for x in np.linspace(-a[0]+.004,a[0]-.004,16)]
                trims['rib'].append(('open',pts,.008))
    ob.data.materials.clear()
    extra=[]
    if name=='hoodie':
        # hood resting behind the shoulders
        nu,nv=48,20; V=[];F=[]
        for j in range(nv+1):
            t=j/nv
            for i in range(nu+1):
                a=math.pi*(i/nu)           # left -> right over the top
                w=0.11+0.055*math.sin(math.pi*t*.9)
                hx=-math.cos(a)*w*(1-0.55*t*t)
                top=0.11*math.sin(a)**0.7 if math.sin(a)>0 else 0
                hz=-0.01+top*(1-t)-0.2*t*t+0.035*t
                hy=0.045+0.07*math.sin(math.pi*min(1,t*1.1))*(0.4+0.6*math.sin(a))
                n=noise.noise(Vector((hx*14,t*5,a*2)))*0.012
                V.append((hx,hy+n,hz+n*.6))
        for j in range(nv):
            for i in range(nu):
                k=j*(nu+1)+i; F.append((k,k+1,k+nu+2,k+nu+1))
        extra.append(('hood',V,F))
    if name=='shirt' or name=='jacket':
        # fold-down collar wings built on the front neckline
        nz=half[0][1]
        for sg in (-1,1):
            inner=[(0.012,nz+.008,.013),(0.035,-0.062,.016),(0.064,-0.028,.018),(0.085,0.004,.014)]
            outer=[(0.048,nz-.052,.024),(0.098,-0.1,.022),(0.108,-0.045,.02),(0.11,0.012,.012)]
            V=[];F=[];n=10
            for row,(pa,pb) in enumerate(zip(inner,outer)):
                for k in range(n+1):
                    t=k/n
                    x=pa[0]*(1-t)+pb[0]*t; z=pa[1]*(1-t)+pb[1]*t
                    base=surf(sg*min(x,.075),min(z,nz-.0 if x<.03 else -.02),0,0)
                    y=min(base.y,-0.012)-(pa[2]*(1-t)+pb[2]*t)+0.012*(1-t)
                    V.append((sg*x,y,z+0.006*(1-t)))
            for r in range(3):
                for k in range(n):
                    a=r*(n+1)+k; q=(a,a+1,a+n+2,a+n+1); F.append(q if sg<0 else q[::-1])
            extra.append((f'collar{sg}',V,F))
        # back collar stand
        pts=[Vector((x, 0.02, -0.004+0.022*(1-(x/0.085)**2))) for x in np.linspace(-.085,.085,9)]
        trims['collar'].append(('open',pts,.012))
    if name=='shirt':
        for z in np.linspace(-0.155,-0.69,7): trims['button'].append((surf(0,z,0,.0085),.0072))
        trims['button'].append((surf(0.118,-0.225,0,.008),.0055))
    if name=='jacket':
        z=np.linspace(-0.082,-0.652,26)
        trims['metal'].append(('open',[surf(0,a,0,.006) for a in z],.0034))
        trims['metal'].append(('open',[surf(0,-0.14,0,.012),surf(0,-0.18,0,.016)],.004))
        for sg in (-1,1):
            trims['button'].append((surf(sg*0.132,-0.255,0,.016),.008))
    if name=='hoodie':
        for sg in (-1,1):
            p=[surf(sg*0.028,-0.098,0,.012),surf(sg*0.038,-0.16,0,.016),surf(sg*0.033,-0.23,0,.014),surf(sg*0.045,-0.29-0.015*sg,0,.013)]
            trims['button'].append((p[0],.006))
            trims['collar'].append(('open',p,.0042))
            trims['metal'].append(('open',[p[-1],p[-1]+Vector((0,0,-.028))],.0046))
    if name=='cargo':
        trims['button'].append((surf(0,-0.022,0,.008),.01))
        for sg in (-1,1): trims['button'].append((surf(sg*.15,-0.44,0,.02),.0075))
    return dict(ob=ob,trims=trims,extra=extra,bb=bb,sp=sp,half=half,rest=rest)

def assemble(name,g,color,cname,thick=True):
    """materials + trim objects for a colourway; returns list of new objects"""
    sp=g['sp']
    tex=f'{ROOT}/tex/{name}.png'
    pr=f'{ROOT}/tex/print-{cname}.png' if name=='tee-graphic' else None
    bump={'fleece':.0012,'twill':.0007}.get(sp['fabric'],.0006)
    main=nodes_mat('main',tex,color,printp=pr,bump=bump)
    ob=g['ob']; ob.data.materials.clear(); ob.data.materials.append(main)
    for mod in list(ob.modifiers): ob.modifiers.remove(mod)
    if thick:
        sm=ob.modifiers.new('sm','SUBSURF'); sm.levels=sm.render_levels=1
        so=ob.modifiers.new('so','SOLIDIFY'); so.thickness=.0028 if sp['fabric'] not in('fleece','twill') else .005; so.offset=0
    lc=[int(color[i:i+2],16) for i in (1,3,5)]
    trimcol='#%02x%02x%02x'%tuple(int(c*.93) for c in lc)
    rib=nodes_mat('rib',None,trimcol)
    objs=[]
    for kind,pts,r in g['trims']['rib']:
        objs.append(tube('rib',pts,r,mat=rib,cyc=kind=='ring',res=3))
    for kind,pts,r in g['trims']['collar']:
        objs.append(tube('col',pts,r,mat=rib,res=3))
    metal=nodes_mat('metal',None,'#b9bbbd',rough=.32,sheen=0,metal=1.0)
    for kind,pts,r in g['trims']['metal']: objs.append(tube('met',pts,r,mat=metal,res=3))
    bm_=nodes_mat('btn',None,'#2a2927' if cname!='chalk' else '#d9d4c8',rough=.35,sheen=0)
    for p,r in g['trims']['button']:
        bm=bmesh.new(); bmesh.ops.create_icosphere(bm,subdivisions=3,radius=r)
        for v in bm.verts: v.co.y*=.42
        me=bpy.data.meshes.new('b'); bm.to_mesh(me); bm.free(); me.materials.append(bm_ if name!='cargo' else metal)
        o=bpy.data.objects.new('b',me); o.location=p; bpy.context.collection.objects.link(o); objs.append(o)
        for q in me.polygons: q.use_smooth=True
    for nm,V,F in g['extra']:
        o=mesh_obj(nm,V,F,rib if nm!='hood' else nodes_mat('hoodm',None,color))
        if thick:
            so=o.modifiers.new('so','SOLIDIFY'); so.thickness=.006; so.offset=0
            sm=o.modifiers.new('sm','SUBSURF'); sm.levels=sm.render_levels=1
        objs.append(o)
    return objs

# ---------- hanger ----------
def hanger(pants=False):
    wood=nodes_mat('steel',None,'#c9cbce',rough=.22,sheen=0,metal=1.0)
    out=[]
    if pants:
        out.append(tube('bar',[(-.21,0,.045),(0,0,.05),(.21,0,.045)],.0065,mat=wood))
        for s in (-1,1):
            out.append(tube('clipa',[(s*.15,0,.046),(s*.15,0,-.002)],.004,mat=wood))
            out.append(tube('clip',[(s*.128,-.014,-.008),(s*.172,-.014,-.008)],.009,mat=wood))
        base=.05
    else:
        out.append(tube('bar',[(-.168,0,-.066),(-.095,0,-.026),(0,0,.01),(.095,0,-.026),(.168,0,-.066)],.0068,mat=wood))
        base=.01
    out.append(tube('neck',[(0,0,base),(0,0,base+.055)],.004,mat=wood))
    hook=[(0,0,base+.05),(.0,0,base+.075),(.022,0,base+.095),(.03,0,base+.122),(.012,0,base+.142),(-.014,0,base+.138),(-.026,0,base+.118)]
    out.append(tube('hook',hook,.0036,mat=wood))
    return out
