import sys, os, math, time
sys.path.insert(0,'.')
from build import *

def studio(samples,w,h):
    sc=bpy.context.scene
    sc.render.engine='CYCLES'; sc.cycles.samples=samples; sc.cycles.use_denoising=True
    sc.cycles.use_adaptive_sampling=True; sc.cycles.adaptive_threshold=.03; sc.cycles.max_bounces=4
    sc.render.resolution_x=w; sc.render.resolution_y=h; sc.render.film_transparent=True
    sc.view_settings.view_transform='Standard'
    sc.render.image_settings.file_format='PNG'; sc.render.image_settings.color_mode='RGBA'
    sc.render.use_persistent_data=True
    wd=bpy.data.worlds.new('w'); sc.world=wd; wd.use_nodes=True
    bg=wd.node_tree.nodes['Background']; bg.inputs[0].default_value=(.8,.8,.82,1); bg.inputs[1].default_value=.32
    def area(loc,e,size,col=(1,1,1),tgt=(0,0,-.35)):
        l=bpy.data.lights.new('a','AREA'); l.energy=e; l.size=size; l.color=col
        o=bpy.data.objects.new('a',l); sc.collection.objects.link(o); o.location=loc
        o.rotation_euler=(Vector(tgt)-Vector(loc)).to_track_quat('-Z','Y').to_euler()
    area((-1.5,-1.3,.6),27,.8,(1,.96,.9))
    area((1.8,-1.2,-.3),7,1.6,(.92,.95,1))
    area((1.2,1.1,.5),30,.5)
    area((-1.3,1.0,-.2),14,.6,(.9,.93,1))
    cam=bpy.data.cameras.new('c'); o=bpy.data.objects.new('c',cam); sc.collection.objects.link(o); sc.camera=o
    return o

def aim(cam,loc,tgt,lens):
    cam.data.lens=lens; cam.location=loc
    cam.rotation_euler=(Vector(tgt)-Vector(loc)).to_track_quat('-Z','Y').to_euler()

def bounds(objs):
    dg=bpy.context.evaluated_depsgraph_get(); zs=[];xs=[]
    for o in objs:
        e=o.evaluated_get(dg)
        for c in e.bound_box:
            p=o.matrix_world@Vector(c); zs.append(p.z); xs.append(p.x)
    return min(xs),max(xs),min(zs),max(zs)

def views(name,g,objs,cam,outdir,which):
    x0,x1,z0,z1=bounds(objs)
    cz=(z0+z1)/2; H=z1-z0; W=x1-x0
    fit=max(H*1.1, W*1.14*1.25)
    lens=85; dist=fit*lens/36
    det={'tee-graphic':(.0,-.26),'hoodie':(.0,-.15),'shirt':(.03,-.2),'cargo':(.13,-.48),'jacket':(.07,-.22)}.get(name,(.04,-.08))
    for v in which:
        if v=='front': aim(cam,(0,-dist,cz),(0,0,cz),lens)
        if v=='side':
            a=math.radians(38); aim(cam,(math.sin(a)*dist,-math.cos(a)*dist,cz+.08),(0,0,cz),lens)
        if v=='back': aim(cam,(0,dist,cz),(0,0,cz),lens)
        if v=='detail': aim(cam,(det[0]-.22,-.95,det[1]+.08),(det[0],-.04,det[1]),90)
        bpy.context.scene.render.filepath=f'{outdir}/{v}.png'
        t=time.time(); bpy.ops.render.render(write_still=True); print(name,v,round(time.time()-t,1),flush=True)

if __name__=='__main__':
    names=sys.argv[1].split(',')
    test='--test' in sys.argv
    for name in names:
        g=build(name)
        cam=studio(16 if test else 28, *( (560,700) if test else (800,1000)))
        cols=list(g['sp']['colors'].items())
        if test: cols=cols[:1]
        hg=hanger(g['sp'].get('pants',False))
        for cname,col in cols:
            objs=assemble(name,g,col,cname)
            d=f'{ROOT}/out/{name}/{cname}'; os.makedirs(d,exist_ok=True)
            views(name,g,[g['ob']]+hg,cam,d,['front'] if test else (['front','side','back','detail'] if name!='jacket' else ['front','side','detail']))
            for o in objs: bpy.data.objects.remove(o)
