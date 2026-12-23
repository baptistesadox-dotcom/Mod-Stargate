# Photographie des modèles du jeu : vue de trois quarts et silhouette de dessus, l'avant du vaisseau vers la droite.
# blender -b -P rendre.py -- travaux.json dossier_sortie
import bpy, json, math, os, sys, traceback
from mathutils import Vector, Matrix
ADDON=os.path.join(os.environ['APPDATA'],'Blender Foundation','Blender','5.2','scripts','addons','sins2-blender-extension-master')
sys.path.insert(0,ADDON)
from src.lib.binary_reader import BinaryReader
arg=sys.argv[sys.argv.index('--')+1:]; data=json.load(open(arg[0],encoding='utf8')); OUT=arg[1]; os.makedirs(OUT,exist_ok=True)
def image(p,couleur):
    if not p: return None
    try:
        im=bpy.data.images.load(p,check_existing=True)
        if im.size[0]==0: return None
        im.colorspace_settings.name='sRGB' if couleur else 'Non-Color'; im.alpha_mode='CHANNEL_PACKED'; return im
    except Exception as e: print('TEXTURE',p,e); return None
def materiau(nom):
    d=data['materiaux'].get(nom.lower()); m=bpy.data.materials.new(nom); m.use_nodes=True; nt=m.node_tree; bs=nt.nodes['Principled BSDF']
    m.use_backface_culling=False
    if not d: print('MATERIAU inconnu',nom); return m
    def t(p,c):
        i=image(p,c)
        if not i: return None
        n=nt.nodes.new('ShaderNodeTexImage'); n.image=i; return n
    c=t(d['clr'],True)
    base=None
    if c:
        # Teinte du matériau du jeu : sans elle l'or des Ori vire au jaune citron
        x=nt.nodes.new('ShaderNodeMix'); x.data_type='RGBA'; x.blend_type='MULTIPLY'; x.inputs[0].default_value=1; f=d.get('f') or [1,1,1,1]; x.inputs[7].default_value=(f[0],f[1],f[2],1)
        nt.links.new(c.outputs['Color'],x.inputs[6]); base=x.outputs[2]; nt.links.new(base,bs.inputs['Base Color'])
    o=t(d['orm'],False)
    if o:
        s=nt.nodes.new('ShaderNodeSeparateColor'); nt.links.new(o.outputs['Color'],s.inputs['Color']); nt.links.new(s.outputs['Green'],bs.inputs['Roughness'])
        k=nt.nodes.new('ShaderNodeMath'); k.operation='MULTIPLY'; k.inputs[1].default_value=.45*(d.get('m') if d.get('m') is not None else 1); nt.links.new(s.outputs['Blue'],k.inputs[0]); nt.links.new(k.outputs[0],bs.inputs['Metallic'])
    e=t(d['msk'],False)
    if e and c:
        s=nt.nodes.new('ShaderNodeSeparateColor'); nt.links.new(e.outputs['Color'],s.inputs['Color'])
        k=nt.nodes.new('ShaderNodeMath'); k.operation='MULTIPLY'; k.inputs[1].default_value=1.0*(d.get('emi') if d.get('emi') is not None else 1); nt.links.new(s.outputs['Blue'],k.inputs[0]) # masque du jeu : rouge et vert = couleurs de joueur, bleu = lueur
        nt.links.new(base,bs.inputs['Emission Color']); nt.links.new(k.outputs[0],bs.inputs['Emission Strength'])
    return m
def charger(j):
    r=BinaryReader.initialize_from(mesh_file=j['mesh']); d=r.mesh_data
    V=[(-v['p'][0],-v['p'][2],v['p'][1]) for v in d['vertices']]; N=[(-v['n'][0],-v['n'][2],v['n'][1]) for v in d['vertices']]
    I=d['indices']; faces=[]; src=[]
    for i in range(0,len(I)-2,3):
        a,b_,c=I[i:i+3]
        if a!=b_ and b_!=c and a!=c: faces.append((a,c,b_)); src.append(i)
    me=bpy.data.meshes.new(j['id']); me.from_pydata(V,[],faces); uv=me.uv_layers.new(name='uv0')
    for l in me.loops: q=d['vertices'][l.vertex_index]['uv0']; uv.data[l.index].uv=(q[0],1-q[1])
    noms=[(m if isinstance(m,str) else m.get('name',str(m))).replace('\x00','') for m in d['materials']]
    for n in noms: me.materials.append(materiau(n))
    pr=sorted(d['primitives'],key=lambda p:p['vertex_index_start']); k=0
    for f,i in zip(me.polygons,src):
        while k+1<len(pr) and i>=pr[k+1]['vertex_index_start']: k+=1
        f.material_index=min(pr[k]['material_index'],max(0,len(noms)-1)); f.use_smooth=True
    try: me.normals_split_custom_set_from_vertices(N)
    except Exception as e: print('NORMALES',e)
    me.update(); o=bpy.data.objects.new(j['id'],me); bpy.context.scene.collection.objects.link(o); return o,noms
def scene():
    bpy.ops.wm.read_factory_settings(use_empty=True); s=bpy.context.scene
    for e in ('BLENDER_EEVEE','BLENDER_EEVEE_NEXT'):
        try: s.render.engine=e; break
        except Exception: pass
    s.render.film_transparent=True; s.view_settings.view_transform='Standard'; s.view_settings.exposure=-1.1; # marge contre les blancs brûlés, l'exposition finale est faite par composer.mjs
    s.render.image_settings.file_format='PNG'; s.render.image_settings.color_mode='RGBA'
    w=bpy.data.worlds.new('w'); s.world=w; w.use_nodes=True; w.node_tree.nodes['Background'].inputs[0].default_value=(.74,.8,.9,1); w.node_tree.nodes['Background'].inputs[1].default_value=.42
    for (rx,ry,rz),e,c in (((48,0,62),6.2,(1,.975,.94)),((70,0,-65),1.5,(.72,.84,1)),((-60,0,20),1.3,(.65,.8,1))):
        l=bpy.data.lights.new('s','SUN'); l.energy=e; l.color=c; l.angle=.1; o=bpy.data.objects.new('s',l); o.rotation_euler=[math.radians(a) for a in (rx,ry,rz)]; s.collection.objects.link(o)
    return s
def viser(s,cam,obj,rot,w,h,marge,chemin):
    R=rot.to_3x3(); inv=R.transposed(); P=[inv@v.co for v in obj.data.vertices]
    x0,x1=min(p.x for p in P),max(p.x for p in P); y0,y1=min(p.y for p in P),max(p.y for p in P); z1=max(p.z for p in P); z0=min(p.z for p in P)
    cam.data.type='ORTHO'; cam.data.sensor_fit='HORIZONTAL'; cam.data.ortho_scale=max((x1-x0),(y1-y0)*w/h)/marge
    d=(z1-z0)+10; cam.location=R@Vector(((x0+x1)/2,(y0+y1)/2,z1+d)); cam.rotation_euler=rot.to_euler(); cam.data.clip_start=.01; cam.data.clip_end=(z1-z0)*3+d*3+1000
    s.render.resolution_x=w; s.render.resolution_y=h; s.render.resolution_percentage=100; s.render.filepath=chemin; bpy.ops.render.render(write_still=True)
rap={}
for j in data['jobs']:
    try:
        s=scene(); o,noms=charger(j); c=bpy.data.cameras.new('c'); cam=bpy.data.objects.new('c',c); s.collection.objects.link(cam); s.camera=cam
        az,el=math.radians(j.get('az',38)),math.radians(j.get('el',24)); oeil=Vector((math.cos(el)*math.cos(az),-math.cos(el)*math.sin(az),math.sin(el)))
        viser(s,cam,o,oeil.to_track_quat('Z','Y').to_matrix(),1836,864,.86,os.path.join(OUT,j['id']+'_vue.png'))
        dz=max(v.co.y for v in o.data.vertices)-min(v.co.y for v in o.data.vertices); dx=max(v.co.x for v in o.data.vertices)-min(v.co.x for v in o.data.vertices)
        # Anneau dressé : la vue de dessus n'est qu'un trait, on le prend de face
        rot=Vector((0,-1,0)).to_track_quat('Z','Y').to_matrix() if dz<dx*.2 else Matrix.Rotation(-math.pi/2,3,'Z')
        viser(s,cam,o,rot,640,416,.94,os.path.join(OUT,j['id']+'_dessus.png'))
        rap[j['id']]={'sommets':len(o.data.vertices),'materiaux':noms}
    except Exception as e: traceback.print_exc(); rap[j['id']]={'erreur':str(e)}
json.dump(rap,open(os.path.join(OUT,'rapport.json'),'w'),indent=1)
