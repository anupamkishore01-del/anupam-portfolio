"""Rebuild with Blender's bpy module from the project directory."""
import bpy, math, os
from math import sin,cos,pi,exp
bpy.ops.wm.read_factory_settings(use_empty=True)
def finish(name,rgb,metal=0,rough=.4):
    m=bpy.data.materials.new(name)
    m.diffuse_color=(*rgb,1)
    m.metallic=metal
    m.roughness=rough
    m.use_nodes=True
    bsdf=m.node_tree.nodes.get("Principled BSDF")
    bsdf.inputs["Base Color"].default_value=(*rgb,1)
    bsdf.inputs["Metallic"].default_value=metal
    bsdf.inputs["Roughness"].default_value=rough
    return m
graphite=finish('Anodized',(.027,.028,.033),.75,.29)
steel=finish('Machined',(.48,.43,.39),.92,.27)
gold=finish('Copper',(.67,.194,.05),.8,.24)
light=finish('Signal',(1,.14,.012))
stone=finish('Relief',(.094,.072,.057),.2,.7)
def shape(name,verts,faces,m):
    mesh=bpy.data.meshes.new(name)
    mesh.from_pydata(verts,[],faces)
    ob=bpy.data.objects.new(name,mesh)
    bpy.context.collection.objects.link(ob)
    mesh.materials.append(m)
    return ob
def turn(name,profile,mat,n=112):
    v=[];f=[]
    for r,z in profile:
        for i in range(n):
            a=i*pi*2/n
            v.append((r*cos(a),r*sin(a),z))
    for j in range(len(profile)-1):
        for i in range(n):
            a=j*n+i;b=j*n+(i+1)%n
            f.append((a,b,b+n,a+n))
    return shape(name,v,f,mat)
def band(name,r,z,r2,h,m):
    return turn(name,[(r,z),(r2,z),(r2,z+h),(r,z+h),(r,z)],m)
turn('Base',[(0,-.4),(1.84,-.4),(1.92,-.32),(1.92,-.22),(2,-.17),(2,.08),(1.96,.12),(1.66,.12),(1.63,.04),(0,.04)],graphite)
band('Band',1.93,-.102,2.008,.035,gold)
band('Horizon',1.92,-.21,1.97,.03,light)
band('Rim',1.938,.115,1.966,.019,steel)
band('Bezel',1.642,.093,1.689,.04,gold)
band('Emitter',1.637,.129,1.653,.014,light)
for name,m,indices in [('Scale',steel,[i for i in range(144) if i%12]),('Hours',light,range(0,144,12)),('Grip',steel,range(112))]:
    vs=[];fs=[]
    for i in indices:
        grip=name=='Grip'
        a=2*pi*i/(112 if grip else 144)
        k=len(vs)
        w=.009 if i%12 else .018
        for z in ((-.059,.04) if grip else (.121,.13)):
            for r,s in [(0,-w),(1,-w),(1,w),(0,w)]:
                R=1.997+r*.01 if grip else 1.914-(1-r)*(.133 if i%6==0 else .068)
                vs.append((R*cos(a)-s*sin(a),R*sin(a)+s*cos(a),z))
        for face in [(4,5,6,7),(0,1,5,4),(1,2,6,5),(2,3,7,6),(3,0,4,7)]:
            fs.append(tuple(k+i for i in face))
    shape(name,vs,fs,m)
v=[(0,0,1.45)];f=[]
n=112
for j in range(1,46):
    r=j*1.63/45
    for i in range(n):
        a=i*2*pi/n
        x=r*cos(a);y=r*sin(a)
        z=.06+(1-r/1.63)**1.52*(1.39+.26*sin(7*a+r*4)*min(1,5*r)+.19*cos(5*a)*sin(6*r)+.22*sin(14*x)*sin(9*y)+.09*cos(31*x)*sin(23*y))
        v.append((x,y,z))
        u=1+(j-1)*n+i;b=1+(j-1)*n+(i+1)%n
        f.append((0,u,b) if j==1 else (u-n,u,b,b-n))
shape('Summit',v,f,stone)
turn('Transmitter',[(.028,1.36),(.028,1.79),(.009,1.83),(0,1.83)],light,16)
for r in [.125,.255]:band('Pulse',r,1.735,r+.009,.009,light)
os.makedirs('public/models',exist_ok=True)
bpy.ops.export_scene.gltf(filepath=os.path.abspath('public/models/ridge.glb'),export_format='GLB',export_texcoords=False,export_animations=False,export_cameras=False)
print('DONE',bpy.app.version_string)
