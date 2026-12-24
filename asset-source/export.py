import sys, os, json
sys.path.insert(0,'.')
from build import *
OUT=ROOT+'/web'; os.makedirs(OUT,exist_ok=True)
def join(objs,name):
    if not objs: return None
    bpy.ops.object.select_all(action='DESELECT')
    for o in objs: o.select_set(True)
    bpy.context.view_layer.objects.active=objs[0]
    if len(objs)>1: bpy.ops.object.join()
    o=bpy.context.view_layer.objects.active; o.name=name; o.data.name=name
    return o
def bake(o):
    me=o.data
    ca=me.color_attributes.new('Col','BYTE_COLOR','POINT'); me.color_attributes.active_color=ca
    bpy.ops.object.select_all(action='DESELECT'); o.select_set(True); bpy.context.view_layer.objects.active=o
    bpy.ops.object.bake(type='AO',target='VERTEX_COLORS')
def export(objs,path):
    bpy.ops.object.select_all(action='DESELECT')
    for o in objs: o.select_set(True)
    bpy.ops.export_scene.gltf(filepath=path,use_selection=True,export_format='GLB',export_materials='PLACEHOLDER',
        export_vertex_color='ACTIVE',export_all_vertex_colors=False,export_active_vertex_color_when_no_material=True,export_yup=True,export_normals=True,export_texcoords=True)
def prep():
    sc=bpy.context.scene; sc.render.engine='CYCLES'; sc.cycles.samples=24
    w=bpy.data.worlds.new('w'); sc.world=w; w.light_settings.distance=.18
for name in [n for n in sys.argv[1].split(',') if n]:
    g=build(name); prep()
    cname,col=list(g['sp']['colors'].items())[0]
    smooth=[]
    for kind,pts,r in g['trims']['rib']:
        n=len(pts)
        for it in range(4):
            pts=[(pts[i-1]+pts[i]*2+pts[(i+1)%n])/4 if kind=='ring' or 0<i<n-1 else pts[i] for i in range(n)]
        smooth.append((kind,pts,r*.68))
    g['trims']['rib']=smooth
    objs=assemble(name,g,col,cname,thick=False)
    ob=g['ob']; ob.name='cloth'
    groups={'cloth':[ob],'hood':[],'rib':[],'metal':[],'button':[]}
    for o in objs:
        mn=o.data.materials[0].name
        k='hood' if o.name.startswith('hood') else 'metal' if mn.startswith('metal') else 'button' if mn.startswith('btn') else 'rib'
        groups[k].append(o)
    final=[]
    for k,v in groups.items():
        o=join(v,k)
        if o: bake(o); final.append(o)
    export(final,f'{OUT}/{name}.glb'); print('exported',name,os.path.getsize(f'{OUT}/{name}.glb'),flush=True)
for nm,p in (('hanger',False),('hanger-clip',True)):
    reset(); h=hanger(p); o=join(h,'metal'); export([o],f'{OUT}/{nm}.glb')
