"""Resumir las marcas de inicio de Rivas sin confundirlas con FPS."""
import argparse
import collections
import json
import statistics
from pathlib import Path

PHASES = dict(
    atlas_a_coches=('atlas-start', 'vehicle-start'),
    montaje_aceras_y_mobiliario=('iife-coreStreet', 'iife-pi02Passage'),
    encolar_marcas_eje=('road-dashes-start', 'road-dashes-end'),
    inicializacion_neumaticos=('iife-RivasTires', 'vehicle-start'),
    modelo_inicial=('player-model-start', 'player-model-end'),
    encolar_copia=('contact-draw-start', 'contact-read-start'),
    lectura_contacto=('contact-read-start', 'contact-read-end'),
)
p = argparse.ArgumentParser(description=__doc__)
p.add_argument('perfiles', type=Path, nargs='+')
values = collections.defaultdict(list)
for filename in p.parse_args().perfiles:
    for line in filename.read_text().splitlines():
        sample = json.loads(line)
        if 'marks' not in sample:
            continue
        entry = {'hasta_listo': sample['readyMS']}
        marks = sample['marks']
        for name, (start, end) in PHASES.items():
            a, b = [marks.get('rivas-profile-' + pos) for pos in (start, end)]
            if a is not None and b is not None:
                entry[name] = b-a
        values[filename.name, sample['edition'], sample['game']].append(entry)
for label, samples in values.items():
    print(' / '.join(label), f'(n={len(samples)}), ms')
    for name in samples[0]:
        nums = [s[name] for s in samples]
        print(' ', name, f'{statistics.median(nums):.2f}', [round(n,2) for n in nums])
