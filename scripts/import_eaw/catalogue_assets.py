from pathlib import Path
import sys, json, tempfile, traceback, math
sys.path.insert(0,str(Path(__file__).parent))
import convert_eaw_models as conv
import build_audio_and_trails as audio
import build_eaw_shields as shields

mod=Path(conv.MOD)
jobs={}
for kind in ['BattleDrone','BattleShip','Corvette','Cruiser','Fighter']:
    jobs['npc_aschen_'+kind.lower()+'_eaw']=('Aschen_Space_Unit_'+kind,'sgr_aschen_'+kind.lower(),None)
jobs.update({
    'asurans_heavy_transport':('Asuran_Space_Unit_Heavy_Transporter','sgr_asu_frigate_colony',None),
    'goauld_hatak_artillery':('Goauld_Space_Unit_ArtilleryHatak','goauld_cruiser_hatak',None),
    'derelict_loot_0':('Ancient_Space_Building_Fortess_Tech_1_D',None,1030),
    'derelict_loot_1':('Aschen_Space_Unit_Cruiser_D',None,615),
    'derelict_loot_2':('Asuran_Space_Unit_Aurora_Damaged',None,870),
    'aschen_harvester_field':('Aschen_Land_Unit_Harvester',None,180)
})
if 'shields' in sys.argv:
    shields.SHIELD_JOBS=[]
    for unit in jobs:
        if unit.startswith('derelict') or unit.endswith('field'):continue
        skin=json.loads((mod/'entities'/(unit+'.unit_skin')).read_text())
        if skin['skin_stages'][0]['effects'].get('shield_effect'):
            mesh='sgr_eaw_'+unit
            color='ffffbc56' if unit.startswith('goauld') else 'ff59eed0'
            shields.SHIELD_JOBS.append((unit,mesh,mesh+'_shield',color,'trader_normal_shield_impact',32,1.4,0.82))
    shields.main()
elif 'pbr' in sys.argv:
    for model in ['BomberMissile_00','BomberMissile_01','FighterMissile_00','FighterMissile_01','HeavyBomberMissile_00','Horizon','Stinger','X303_Missile']:
        jobs['tauri_'+model.lower()]=('Tauri_Projectile_'+model,None,16.5)
    with tempfile.TemporaryDirectory() as tmp:
        for unit,(alo,ref,size) in jobs.items():
            mesh_name='sgr_eaw_'+unit
            alo_path=str(Path(conv.EAW_MODELS)/(alo+'.ALO'))
            meshes,_,_=conv.alo_lib.parse_alo(alo_path)
            light_fallback=None
            for m in meshes:
                for sm in m['submeshes']:
                    if 'additive' in (sm['shader'] or '').lower():
                        for v in sm['tex_params'].values():
                            p=conv.alo_lib.resolve_texture(v)
                            if p:
                                light_fallback=p
                                break
            mat_key_to_slot={}
            mat_registry={}
            for m in meshes:
                for sm in m['submeshes']:
                    if not sm['verts'] or not sm['faces']: continue
                    if conv.alo_lib.should_skip_submesh(m['name'], sm['shader']): continue
                    sh=(sm['shader'] or '').lower()
                    if 'additive' in sh: continue
                    diff_path=None
                    nrm_path=None
                    for k,v in sm['tex_params'].items():
                        kl,vl=k.lower(),v.lower()
                        if 'normal' in kl or '_normal' in vl or '_nrm' in vl or 'bump' in kl:
                            p=conv.alo_lib.resolve_texture(v)
                            if p and not nrm_path: nrm_path=p
                            continue
                        if 'base' in kl or 'texturemap' in kl or 'diffuse' in vl or 'light' in vl:
                            p=conv.alo_lib.resolve_texture(v)
                            if p and not diff_path: diff_path=p
                    is_emissive=('stargate' in sh) or ('horizon' in m['name'].lower())
                    tex_key=(diff_path or '__default__', is_emissive)
                    if tex_key not in mat_key_to_slot:
                        slot_idx=len(mat_key_to_slot)
                        full_mat=f'{mesh_name}_m{slot_idx}'
                        mat_key_to_slot[tex_key]=full_mat
                        mat_registry[full_mat]=(diff_path, None if is_emissive else light_fallback, is_emissive, nrm_path)
            vr=conv.BinaryReader.initialize_from(str(mod/'meshes'/(mesh_name+'.mesh')))
            for bm_name in vr.mesh_data['materials']:
                dp,lp,fe,npth=mat_registry.get(bm_name, next(iter(mat_registry.values())))
                conv.ensure_pbr_material_and_textures(bm_name, dp, lp, fe, tmp_dir=tmp, normal_path=npth, overwrite=True)
            print(f'PBR REBUILT: {mesh_name} ({len(vr.mesh_data["materials"])} mats)')
        # Re-encode the 5 catalogue audio files with balanced loudness & attenuation matching build_audio_and_trails.py
        for i,k in enumerate(['Small','Light','Medium','Heavy','Deploy']):
            source='Effects/Ancient_Deploy' if i==4 else 'Weapon/Aschen_'+k+'_Laser'
            name='sgr_eaw_sfx_'+source.lower().replace('/','_')
            out=mod/'sounds'/name
            settings=dict(is_positionable=True,is_looping=False,is_streaming=False,min_attenuation_distance=[650,850,1300,1800,2200][i])
            if i<4:settings['sound_group']=['weapon_muzzle_light','weapon_muzzle_light','weapon_muzzle_medium','weapon_muzzle_heavy'][i]
            audio.normalize_and_encode_wav(audio.EAW_AUDIO/(source+'.wav'),out.with_suffix('.ogg'),out.with_suffix('.sound'),settings,[-16.5,-15.0,-13.5,-12.0,-12.5][i],10,Path(tmp))
else:
    stats={}
    for model in ['BomberMissile_00','BomberMissile_01','FighterMissile_00','FighterMissile_01','HeavyBomberMissile_00','Horizon','Stinger','X303_Missile']:
        jobs['tauri_'+model.lower()]=('Tauri_Projectile_'+model,None,16.5)
    for unit,(alo,ref,size) in jobs.items():
        mesh='sgr_eaw_'+unit
        fp=mod/'meshes'/(mesh+'.mesh')
        try:
            if not fp.exists():
                missile=unit.startswith('tauri_')
                conv.convert_one(dict(id=unit,alo=alo+'.ALO',mesh_name=mesh,ref_mesh=ref,target_size=size,icon_units=[unit if ref else mesh],max_tris=650 if missile else 21000),render_icons=not missile)
            data=conv.BinaryReader.initialize_from(str(fp)).mesh_data
            vs=[v['p'] for v in data['vertices']]
            stats[unit]=dict(extents=[round(max(abs(p[i]) for p in vs),2) for i in range(3)],radius=round(max(math.dist(p,(0,0,0)) for p in vs),2),materials=data['materials'],points=[p['name'] for p in data['meshpoints']])
        except Exception:
            traceback.print_exc()
    (Path(__file__).parent/'catalogue_meshes.json').write_text(json.dumps(stats,indent=2))
    with tempfile.TemporaryDirectory() as tmp:
        for i,k in enumerate(['Small','Light','Medium','Heavy','Deploy']):
            source='Effects/Ancient_Deploy' if i==4 else 'Weapon/Aschen_'+k+'_Laser'
            name='sgr_eaw_sfx_'+source.lower().replace('/','_')
            out=mod/'sounds'/name
            settings=dict(is_positionable=True,is_looping=False,is_streaming=False,min_attenuation_distance=[650,850,1300,1800,2200][i])
            if i<4:settings['sound_group']=['weapon_muzzle_light','weapon_muzzle_light','weapon_muzzle_medium','weapon_muzzle_heavy'][i]
            audio.normalize_and_encode_wav(audio.EAW_AUDIO/(source+'.wav'),out.with_suffix('.ogg'),out.with_suffix('.sound'),settings,[-16.5,-15.0,-13.5,-12.0,-12.5][i],10,Path(tmp))
    for f in (mod/'textures').glob('sgr_eaw_*.dds'):
        if f.suffix=='.DDS':f.rename(f.with_suffix('.dds'))

