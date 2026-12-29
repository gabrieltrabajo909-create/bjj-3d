"""Junta las poses resueltas en el laboratorio (un .txt por pose) en js/posturas.js.
Uso: python3 herramientas/armar_posturas.py CARPETA"""
import glob, os, re, sys
lineas = {}
for f in sorted(glob.glob(os.path.join(sys.argv[1], '*.txt'))):
    for l in open(f):
        m = re.match(r'\s*(\w+): \{ ([TA]): (\[.*?\]), B: (\[.*?\]) \},?\s*$', l)
        if m: lineas[m[1]] = (m[2], m[3], m[4])
        elif l.strip(): print('no entiendo', f, l[:80])
# la guillotina de pie/arriba es la de abajo con los papeles cambiados
if 'sub_guillotina_b' in lineas:
    _, t, b = lineas['sub_guillotina_b']; lineas['sub_guillotina'] = ('T', b, t)
with open('js/posturas.js', 'w') as s:
    s.write('// Generado por herramientas/armar_posturas.py: raiz (x,y,z,quat) + angulos en milirradianes. No editar a mano.\n')
    s.write('const POSTURAS = {\n' + ''.join(f'  {k}: {{ {r}: {t}, B: {b} }},\n' for k, (r, t, b) in sorted(lineas.items())) + '};\n')
print(len(lineas), 'poses')
