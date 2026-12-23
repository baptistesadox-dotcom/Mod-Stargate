# Vues comparees : blender -b -P vue.py -- travaux.json sortie   (jobs : id, mesh, az, el, zoom, cx, cy, w, h)
import sys, os, math, json
src=open(os.path.join(os.path.dirname(os.path.abspath(__file__)),'..','audit_fixes','rendus','rendre.py'),encoding='utf8').read().split('\nrap={}')[0]; exec(compile(src,'rendre','exec'))
for j in data['jobs']:
    s=scene(); s.render.film_transparent=False; s.view_settings.exposure=j.get('expo',-.4); s.world.node_tree.nodes['Background'].inputs[1].default_value=.25
    o,n=charger(j); c=bpy.data.cameras.new('c'); cam=bpy.data.objects.new('c',c); s.collection.objects.link(cam); s.camera=cam
    az,el=math.radians(j.get('az',38)),math.radians(j.get('el',24)); q=Vector((math.cos(el)*math.cos(az),-math.cos(el)*math.sin(az),math.sin(el))).to_track_quat('Z','Y').to_matrix()
    P=[q.transposed()@v.co for v in o.data.vertices]; x0,x1=min(p.x for p in P),max(p.x for p in P); y0,y1=min(p.y for p in P),max(p.y for p in P); z0,z1=min(p.z for p in P),max(p.z for p in P); W,H=j.get('w',1200),j.get('h',800)
    c.type='ORTHO'; c.sensor_fit='HORIZONTAL'; c.ortho_scale=max(x1-x0,(y1-y0)*W/H)/.92/j.get('zoom',1); c.clip_start=.01; c.clip_end=1e6
    cam.location=q@Vector((x0+(x1-x0)*j.get('cx',.5),y0+(y1-y0)*j.get('cy',.5),z1+100)); cam.rotation_euler=q.to_euler()
    # fond bleu nuit
    s.render.film_transparent=True; s.render.resolution_x=W; s.render.resolution_y=H; s.render.filepath=os.path.join(OUT,j['id']+'.png'); bpy.ops.render.render(write_still=True); print('RENDU',j['id'],n)
