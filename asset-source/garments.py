import bpy, bmesh, math, random, sys
import numpy as np
from mathutils import Vector, noise
from mathutils.geometry import delaunay_2d_cdt

def reset():
    bpy.ops.wm.read_factory_settings(use_empty=True)

# ---------- 2D pattern helpers (x, z) metres, z=0 at shoulder top ----------
def resample(pts, step):
    out=[]
    for i in range(len(pts)):
        a=Vector(pts[i]); b=Vector(pts[(i+1)%len(pts)])
        n=max(1,round((b-a).length/step))
        for k in range(n): out.append(a.lerp(b,k/n))
    return out

def inside(p, poly):
    x,y=p; c=False
    for i in range(len(poly)):
        a=poly[i]; b=poly[(i+1)%len(poly)]
        if (a[1]>y)!=(b[1]>y) and x < (b[0]-a[0])*(y-a[1])/(b[1]-a[1])+a[0]: c=not c
    return c

def segdist(p,a,b):
    p=Vector(p);a=Vector(a);b=Vector(b); ab=b-a
    t=max(0,min(1,(p-a).dot(ab)/max(ab.length_squared,1e-12)))
    return (p-(a+ab*t)).length

def mirror(right):
    # right: points from centre-top to centre-bottom, clockwise on +x side
    left=[(-x,z) for x,z in reversed(right) if abs(x)>1e-6]
    return right+left

def isopen(a,b,open_edges):
    A=Vector(a);B=Vector(b)
    return any((A-Vector(c)).length<1e-6 and (B-Vector(d)).length<1e-6 or (A-Vector(d)).length<1e-6 and (B-Vector(c)).length<1e-6 for c,d in open_edges)

def panel(outline, open_edges, step, depth, seed):
    """two layers sharing the seam boundary; open boundary stays split"""
    bpts=resample(outline,step)
    nb=len(bpts)
    xs=[p[0] for p in outline]; zs=[p[1] for p in outline]
    random.seed(seed)
    inner=[]
    row=0; z=min(zs)
    while z<max(zs):
        x=min(xs)+(step/2 if row%2 else 0)
        while x<max(xs):
            if inside((x,z),outline) and min(segdist((x,z),outline[k],outline[(k+1)%len(outline)]) for k in range(len(outline)))>step*1.15:
                inner.append(Vector((x+random.uniform(-.1,.1)*step,z+random.uniform(-.1,.1)*step)))
            x+=step
        z+=step*0.866; row+=1
    ring=[]
    for i,b in enumerate(bpts):
        t=(bpts[(i+1)%nb]-bpts[i-1]).normalized(); nrm=Vector((-t.y,t.x))
        if not inside(b+nrm*0.002,outline): nrm=-nrm
        q=b+nrm*step*0.62
        if inside(q,outline) and min(segdist(q,outline[k],outline[(k+1)%len(outline)]) for k in range(len(outline)))>step*0.5 and all((q-r).length>step*0.55 for r in ring): ring.append(q)
    pts=bpts+ring+inner
    edges=[(i,(i+1)%nb) for i in range(nb)]
    V,E,F,_,_,_=delaunay_2d_cdt(pts,edges,[list(range(nb))],1,1e-6)
    isb=[False]*len(V); opn=[False]*len(V); dist=[0]*len(V)
    for i,v in enumerate(V):
        d=min(segdist(v,outline[k],outline[(k+1)%len(outline)]) for k in range(len(outline)))
        if d<1e-4:
            isb[i]=True
            on=[k for k in range(len(outline)) if segdist(v,outline[k],outline[(k+1)%len(outline)])<1e-4]
            opn[i]=all(isopen(outline[k],outline[(k+1)%len(outline)],open_edges) for k in on)
        # depth: distance to nearest SEAM (not openings)
        ds=1.0
        for k in range(len(outline)):
            a=outline[k]; b=outline[(k+1)%len(outline)]
            if any((Vector(a)-Vector(oa)).length<1e-6 and (Vector(b)-Vector(ob)).length<1e-6 or (Vector(a)-Vector(ob)).length<1e-6 and (Vector(b)-Vector(oa)).length<1e-6 for oa,ob in open_edges): continue
            ds=min(ds,segdist(v,a,b))
        dist[i]=ds
    verts=[];uv=[];front={};back={}
    for side,dic in ((-1,front),(1,back)):
        for i,v in enumerate(V):
            if side==1 and isb[i] and not opn[i]:
                back[i]=front[i]; continue
            t=min(1,dist[i]/0.11)
            d=depth*max(0,t*(2-t))**0.5
            if not opn[i]: d=max(d,0.004) if not isb[i] else d
            if opn[i]: d=max(d,0.012)
            n=noise.noise(Vector((v.x*7,v.y*3.5,side*3+seed)))
            dic[i]=len(verts)
            verts.append((v.x, side*(d+0.004*(0 if isb[i] and not opn[i] else 1)+n*0.022*t*t), v.y))
    faces=[];sides=[]
    for f in F:
        a,b,c=[V[i] for i in f]
        if (b-a).cross(c-a)<0: f=f[::-1]
        faces.append([front[i] for i in f]); sides.append((0,[V[i].copy() for i in f]))
        r=f[::-1]
        faces.append([back[i] for i in r]); sides.append((1,[V[i].copy() for i in r]))
    return verts,faces,sides

def bbox2(outline):
    xs=[p[0] for p in outline]; zs=[p[1] for p in outline]
    return min(xs),min(zs),max(xs),max(zs)

def uvmap(x,z,side,bb):
    # square-ish atlas: front left half, back right half; same metres-per-pixel on both axes
    x0,z0,x1,z1=bb
    S=max((x1-x0)*2,(z1-z0))
    u=(x-x0)/S if side==0 else (x1-x)/S+(x1-x0)/S
    return (u,(z-z0)/S)

def make_obj(name,verts,faces,sides,bb):
    me=bpy.data.meshes.new(name); me.from_pydata(verts,[],faces); me.update()
    uvl=me.uv_layers.new(name="UVMap")
    for p,(side,pts) in zip(me.polygons,sides):
        for li,pt in zip(p.loop_indices,pts):
            uvl.data[li].uv=uvmap(pt.x,pt.y,side,bb)
    ob=bpy.data.objects.new(name,me); bpy.context.collection.objects.link(ob)
    return ob

def simulate(ob, pinfn, frames=45, bend=1.5, mass=0.25, press=0.0, shrink=0.0):
    g=ob.vertex_groups.new(name="pin")
    for v in ob.data.vertices:
        w=pinfn(v.co)
        if w>0: g.add([v.index],w,'REPLACE')
    m=ob.modifiers.new("c",'CLOTH'); s=m.settings
    s.quality=6; s.mass=mass; s.air_damping=3
    s.tension_stiffness=s.compression_stiffness=35; s.shear_stiffness=8
    s.bending_stiffness=bend*1.6; s.bending_damping=1
    s.tension_damping=s.compression_damping=12
    s.vertex_group_mass="pin"; s.pin_stiffness=1
    s.shrink_min=shrink
    if press:
        s.use_pressure=True; s.uniform_pressure_force=press
    c=m.collision_settings
    c.use_self_collision=True; c.self_distance_min=0.0017; c.self_friction=5; c.collision_quality=2
    sc=bpy.context.scene; sc.frame_start=1; sc.frame_end=frames
    m.point_cache.frame_end=frames
    for f in range(1,frames+1): sc.frame_set(f)
    dg=bpy.context.evaluated_depsgraph_get()
    me=bpy.data.meshes.new_from_object(ob.evaluated_get(dg))
    ob.modifiers.clear(); ob.data=me
    sc.frame_set(1)
    return ob
