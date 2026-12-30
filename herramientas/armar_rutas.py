"""Junta las rutas encontradas con ?rutas=... (lineas "RUTA id nota nota_antes pruebas [..]") en js/rutas_datos.js, una carpeta por vuelta de busqueda:
dentro de una vuelta gana la mejor nota, y una vuelta posterior reemplaza a las anteriores.
Uso: python3 herramientas/armar_rutas.py CARPETA [CARPETA...]"""
import glob, json, sys
mejor = {}
for c in sys.argv[1:]:
  vuelta = {}
  for f in sorted(glob.glob(c + '/*.txt')):
    for l in open(f):
        if not l.startswith('RUTA '): continue
        _, k, n, n0, h, r = l.split(None, 5); n = float(n); r = json.loads(r.replace("'", '"'))
        if k not in vuelta or n < vuelta[k][0]: vuelta[k] = (n, r)
  mejor.update(vuelta)
with open('js/rutas_datos.js', 'w') as s:
    s.write('// Generado por herramientas/armar_rutas.py: como rodear al otro cuerpo en cada movimiento (ver rutas.js). No editar a mano.\nconst RUTAS = {\n')
    s.write(''.join(f"  '{k}': {json.dumps(r, separators=(',', ':'))},\n" for k, (n, r) in sorted(mejor.items()) if r)); s.write('};\n')
print(len(mejor), 'movimientos,', sum(1 for n, r in mejor.values() if r), 'con ruta, quedan con nota > 18:', sum(n > 18 for n, r in mejor.values()), '> 40:', sum(n > 40 for n, r in mejor.values()))
