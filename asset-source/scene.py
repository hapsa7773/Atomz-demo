import sys, math
sys.path.insert(0,'.')
from render import *
reset()
def keep_build(name,cname):
    # build() resets the file, so build each garment on its own and stash it in a .blend
    g=build(name); col=g['sp']['colors'][cname]
    objs=assemble(name,g,col,cname,thick=False)+[g['ob']]+hanger(g['sp'].get('pants',False))
    e=bpy.data.objects.new(f'root_{name}',None); bpy.context.collection.objects.link(e)
    for o in objs: o.parent=e
    for i in bpy.data.images:
        if i.filepath: i.pack()
    path=f'/tmp/g_{name}.blend'; bpy.data.libraries.write(path,set(objs+[e]),fake_user=True); return path
items=[('cargo','sand'),('jacket','olive'),('hoodie','carbon'),('tee-graphic','chalk'),('shirt','slate'),('tee-minimal','clay'),('tee-black','chalk')]
paths=[f'/tmp/g_{n}.blend' for n,c in items]
for (n,c),p in zip(items,paths):
    if not os.path.exists(p): keep_build(n,c)
reset()
sc=bpy.context.scene
print('loading',flush=True)
for p in paths:
    with bpy.data.libraries.load(p) as (src,dst): dst.objects=src.objects
    for o in dst.objects: sc.collection.objects.link(o)
roots={o.name[5:].split('.')[0]:o for o in sc.objects if o.name.startswith('root_')}
cam=studio(48,1600,1000)
for o in list(sc.objects):
    if o.type=='LIGHT': bpy.data.objects.remove(o)
sc.render.film_transparent=False
sc.world.node_tree.nodes['Background'].inputs[1].default_value=.12
def concrete(name,col,rough):
    m=bpy.data.materials.new(name); m.use_nodes=True; nt=m.node_tree; N=nt.nodes; L=nt.links
    b=N['Principled BSDF']; b.inputs['Roughness'].default_value=rough
    tc=N.new('ShaderNodeTexCoord')
    n=N.new('ShaderNodeTexNoise'); n.inputs['Scale'].default_value=1.6; n.inputs['Detail'].default_value=12; n.inputs['Roughness'].default_value=.68
    L.new(tc.outputs['Object'],n.inputs['Vector'])
    r=N.new('ShaderNodeValToRGB'); r.color_ramp.elements[0].position=.3; r.color_ramp.elements[1].position=.75
    c=lin(col); r.color_ramp.elements[0].color=(*[x*.7 for x in c],1); r.color_ramp.elements[1].color=(*[x*1.25 for x in c],1)
    L.new(n.outputs['Fac'],r.inputs['Fac']); L.new(r.outputs['Color'],b.inputs['Base Color'])
    bp=N.new('ShaderNodeBump'); bp.inputs['Strength'].default_value=.25; bp.inputs['Distance'].default_value=.02
    L.new(n.outputs['Fac'],bp.inputs['Height']); L.new(bp.outputs['Normal'],b.inputs['Normal'])
    return m
def plane(vs,m): return mesh_obj('p',vs,[(0,1,2,3)],m)
w=plane([(-7,.7,-1.4),(7,.7,-1.4),(7,.7,3),(-7,.7,3)],concrete('wall','#86837e',.9))
f=plane([(-7,-6,-1.25),(7,-6,-1.25),(7,.7,-1.25),(-7,.7,-1.25)],concrete('floor','#4d4b48',.45))
for q in (w,f):
    for p in q.data.polygons: p.use_smooth=False
steel=nodes_mat('steel2',None,'#b7babd',rough=.3,sheen=0,metal=1)
tube('rail',[(-2.3,0,.17),(2.3,0,.17)],.012,mat=steel)
for x in (-2.0,2.0): tube('cord',[(x,0,.17),(x,0,2.6)],.004,mat=steel)
xs=[-1.55,-1.02,-.5,.05,.6,1.1,1.6]
yaws=[48,42,30,-8,-34,-42,-46]
for (n,c),x,a in zip(items,xs,yaws):
    r=roots[n]; top=(.195 if n=='cargo' else .167)
    r.location=(x,0,.17-top+.012); r.rotation_euler=(0,0,math.radians(a))
def area(loc,e,size,col,tgt):
    l=bpy.data.lights.new('a','AREA'); l.energy=e; l.size=size; l.color=col
    o=bpy.data.objects.new('a',l); sc.collection.objects.link(o); o.location=loc
    o.rotation_euler=(Vector(tgt)-Vector(loc)).to_track_quat('-Z','Y').to_euler()
def spot(loc,e,tgt,ang=55):
    l=bpy.data.lights.new('s','SPOT'); l.energy=e; l.spot_size=math.radians(ang); l.spot_blend=.8; l.color=(1,.93,.84); l.shadow_soft_size=.12
    o=bpy.data.objects.new('s',l); sc.collection.objects.link(o); o.location=loc
    o.rotation_euler=(Vector(tgt)-Vector(loc)).to_track_quat('-Z','Y').to_euler()
spot((-1.4,-1.3,1.7),95,(-.9,.1,-.4)); spot((.2,-1.3,1.7),95,(.1,.1,-.4)); spot((1.7,-1.1,1.7),75,(1.3,.2,-.4))
area((-3,-2.5,.4),30,1.5,(.88,.91,1),(0,0,-.3)); area((2.5,-2.6,0),18,2,(1,1,1),(0,0,-.3))
import resource
print('built room',resource.getrusage(0).ru_maxrss//1024,'MB',flush=True)
def shoot(path,loc,tgt,lens,w_,h_):
    sc.render.resolution_x=w_; sc.render.resolution_y=h_; aim(cam,loc,tgt,lens)
    sc.render.image_settings.color_mode='RGB'; sc.render.filepath=path; sc.render.use_persistent_data=False; bpy.ops.render.render(write_still=True); print('scene',path,flush=True)
os.makedirs(ROOT+'/scene',exist_ok=True)
shoot(ROOT+'/scene/showroom.png',(-.45,-4.1,.02),(.02,0,-.3),50,1600,1000)
shoot(ROOT+'/scene/pair.png',(.95,-2.0,-.08),(.33,0,-.24),62,1200,900)
shoot(ROOT+'/scene/fabric.png',(-.72,-.95,.02),(-.47,-.05,-.13),70,800,900)
