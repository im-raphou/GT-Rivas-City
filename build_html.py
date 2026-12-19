from pathlib import Path
from base64 import b64encode
import gzip,sys
base=Path(__file__).resolve().parent
def read(n):return (base/n).read_text(encoding='utf-8')
def zip64(n):return b64encode(gzip.compress((base/n).read_bytes(),compresslevel=9,mtime=0)).decode('ascii')
mobile='--movil' in sys.argv
ortho='pnoa-mobile.jpg' if mobile else 'pnoa.jpg'
p=read('shell.html')
game=read('game.js')
if mobile:
 p=p.replace('</style>',read('mobile_hud.css')+'\n</style>',1)
 p=p.replace('<title>Rivas · Sector 01</title>','<title>GT: Rivas City · Móvil</title>',1)
 game=game.replace('window.rivasPk19Audit=',read('mobile_hud.js')+'\nwindow.rivasPk19Audit=',1)

for token,value in [
 ('/*THREE*/',read('three.min.js')),('/*DATA*/',zip64('sector.json')),('/*EXPANSION_DATA*/',zip64('expansion.json')),('/*ELEVATION_DATA*/',zip64('elevation.json')),('/*RELIEF*/',zip64('relief.json')),('/*CITY_DATA*/',zip64('citywide.json')),('/*URBAN_DATA*/',zip64('urban_cover.json')),
 ('/*COMMERCE_DATA*/',read('mapped_shops.json')),('/*TRAFFIC_DATA*/',read('traffic.json')),('/*ORTHO*/',b64encode((base/ortho).read_bytes()).decode('ascii')),
 ('/*GAME*/',game.replace('/*CITY_MAP*/',read('citywide_map.js')).replace('/*GARAGE*/',read('taller.js')).replace('/*AUDIO*/',read('vehicle_audio.js')).replace('/*WAYPOINTS*/',read('waypoints.js'))
   .replace('/*TERRAIN*/',read('terrain.js').replace('/*URBAN_COVER*/',read('paint_urban_cover.js')).replace('/*EXPANSION_TERRAIN*/',read('expanded_terrain.js')).replace('/*CRISTO_RELIEF*/',read('cristo_relief.js').replace('/*CRISTO_MDT05*/',read('cristo_mdt05.json'))).replace('/*LEVELS*/',read('levels.js')).replace('/*METRO_BRIDGES*/',read('metro_bridges.js')).replace('/*OUTER_BRIDGES*/',read('outer_bridges.js')).replace('/*FUTURA_VIADUCT*/',read('futura_viaduct.js')).replace('/*PUEBLO_ACCESS*/',read('pueblo_access.js')).replace('/*ENTRY17*/',read('entry17.js')).replace('/*PARKING_PROFILE*/',read('parking_profile.js')).replace('/*RAIL_CLEARANCE*/',read('rail_clearance.js')).replace('/*RELIEF_STEPS*/',read('relief_steps.js')).replace('/*ZIGURAT_SCALE*/',read('zigurat_scale.js')).replace('/*CURB_PROFILE*/',read('curb_profile.js')).replace('/*CORE_TERRAIN*/',read('core_terrain.js')).replace('/*MALL_COURTYARD*/',read('rc_courtyard.js')))
   .replace('/*FACADES*/',read('facades.js').replace('/*LORCA_SITE*/',read('lorca_site.js')).replace('/*MUNICIPAL*/',read('ayto_refinement.js')+'\n'+read('town_hall_mall.js')+'\n'+read('ecopolis.js')).replace('/*MALL_APPLE*/',read('mall_apple.js') if (base/'mall_apple.js').exists() else 'const mallApple=null;').replace('/*METRO_SITE*/',read('metro_site.js')).replace('/*SANTA_MONICA*/',read('santa_monica_site.js')).replace('/*FUTURA_SITE*/',read('futura_site.js')).replace('/*METRO_SURFACE*/',read('metro_surface_data.js')+'\n'+read('metro_surface.js')).replace('/*SPORTS_SITE*/',read('sports_site.js')).replace('/*PILAR_BARDEM*/',read('pilar_bardem.js')).replace('/*COMMERCIAL_FACES*/',read('commercial_faces.js')).replace('/*RIVAS_COMMERCIAL*/',read('rivas_commercial_upgrade.js')).replace('/*SCHOOL_SITE*/',read('school_site.js') if (base/'school_site.js').exists() else 'const schoolSite=null;').replace('/*MCD_STREET*/',read('mcd_street.js')).replace('/*BELLAVISTA_SITE*/',read('bellavista_site.js') if (base/'bellavista_site.js').exists() else 'const bellavistaSite=null;').replace('/*PARKING_MESH*/',read('parking_mesh.js')).replace('/*MALL_PATIO_MESH*/',read('rc_courtyard_mesh.js')))
   .replace('/*INTERCHANGE*/',read('interchange.js').replace('/*CITY_ROUNDABOUTS*/',read('roundabouts.js')).replace('/*URBAN_ROADS*/',read('urban_roads.js')).replace('/*OESTE_SURFACE*/',read('oeste_surface.js')).replace('/*OESTE_DETALLES*/',read('oeste_detalles.js')).replace('/*PIRULI_ISLAND*/',read('piruli_island.js')).replace('/*PIRULI_LANDMARK*/',read('piruli_landmark.js') if (base/'piruli_landmark.js').exists() else 'const piruliLandmark=null;')).replace('/*PHOTO_MODE*/',read('photo_mode.js')).replace('/*INTERIOR*/',read('interiors.js').replace('/*LOCAL_INTERIORS*/',read('local_interiors.js'))).replace('/*CORE_STREET*/',read('core_street.js')).replace('/*EXPANSION_BUILDINGS*/',read('expanded_buildings.js')).replace('/*MIGUEL_RIOS*/',read('miguel_site.js')).replace('/*COMMERCE_UI*/',read('commerce_ui.js')).replace('/*CORE_TREES*/',read('core_trees.js')).replace('/*AMBIENT*/',read('ambient_traffic.js').replace('/*A3_TRAFFIC*/',read('traffic_a3.js'))).replace('/*VEHICLE*/',read('vehicle.js').replace('/*TIRES*/',read('tire_physics.js'))))
]:
 p=p.replace(token,value.replace('</script','<\\/script'))
(base/('Rivas_Sector01_v36_Movil.html' if mobile else 'Rivas_Sector01_v36.html')).write_text(p,encoding='utf-8')
