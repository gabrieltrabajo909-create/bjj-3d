// More positions and techniques. Every text is 'English|Español'.
// Rates marked GC are the average of the yearly completion rates published by The Grappling Conjecture (2023, 2024 and 2025);
// EST = estimate, kept close to the measured average of its category.
Object.assign(FUENTES, {
  GC: { corto: 'No-Gi 2023-2025', largo: 'The Grappling Conjecture, "The Year in Nogi Grappling" 2023, 2024 and 2025 (part 2). Average completion rates over those years. Takedowns 32-37%: mat return 47-71%, body lock 39-56%, duck under 48%, knee tap 40-44%, throw-by 35-47%, ankle pick 36%. Sweeps 35-36%: sweep from a submission 57-70%, body lock 56%, double leg 54%, 50/50 44%, berimbolo 43%, X-guard 42%, roll-over 39%, slide-by 38%, tripod 36%. Passes 23-27%: float 37-58%, high step 47%, 3/4 mount 44-46%, cradle 45%, smash 32-41%, body lock 33-37%, hip switch 33%, leg drag 31%, knee circle 31%. Submissions 15-18%: rear naked choke 26-42%, Aoki lock 34%, kimura 29%, kneebar 27%, inside heel hook 21-28%, D\'Arce 22%, anaconda 20-23%, outside heel hook 16%.' },
  POS: { corto: 'No-Gi 2023-2025 (positions)', largo: 'The Grappling Conjecture 2023-2025: how often each position ended in a submission. Back control 35-42%, saddle 16-20%, 50/50 14-18%, mount 8-11%, side control 3-6%, knee on belly 0%.' },
  M24: { corto: 'Lamas et al. 2024', largo: 'Lamas et al. (2024). "No-gi Brazilian jiu-jitsu: A Markovian analysis of elite-level combat dynamics". International Journal of Sports Science & Coaching. Probability of going from one action to the next in elite matches: the back take leads directly to a submission attempt with probability 0.45, the highest of all; a guard pass attempt is most often followed by another one (0.30).' },
  FAT: { corto: 'Fatigue studies', largo: 'Andreato et al. (2013), Asian Journal of Sports Medicine: in competition, blood lactate rose from about 4.4 to 10.1 mmol/L and grip strength dropped after the fight. Diaz-Lara and Del Coso, analysis of an international competition: 14.8 mmol/L on average at the end of a fight, with fatigue in arms and legs. They show THAT fighters tire; the exact energy numbers in this game are game rules.' },
});

const ES_POS = {   // Spanish names and texts of the first 11 positions: [name, top, bottom, description]
  pie: ['De pie', '', '', 'Los dos parados, peleando agarres. Desde acá se derriba, se llama a la guardia o se busca la espalda.'],
  gc: ['Guardia cerrada', 'dentro de la guardia', 'con la guardia cerrada', 'El de abajo cruza los tobillos detrás de la espalda del rival. Muy buena para raspar y atacar brazos y cuello; el de arriba tiene que abrirla antes de pasar.'],
  ga: ['Guardia abierta', 'pasando la guardia', 'jugando guardia abierta', 'El de abajo controla con los pies en la cadera y agarres en las mangas. El de arriba está parado y quiere pasar.'],
  media: ['Media guardia', 'arriba en media guardia', 'jugando media guardia', 'El de abajo atrapa una pierna del rival. Arriba quiere liberar la pierna; abajo quiere meter el brazo por debajo de la axila para raspar o ir a la espalda.'],
  cien: ['Cien kilos', 'controlando en cien kilos', 'debajo de cien kilos', 'Pecho contra pecho, cruzado sobre el cuerpo (side control). Posición dominante: arriba presiona y ataca los brazos; abajo hace marcos y saca la cadera.'],
  rodilla: ['Rodilla en la panza', 'con la rodilla en la panza', 'con la rodilla encima', 'La rodilla en el estómago y la otra pierna apoyada afuera. Mucha presión y movilidad; abre la armbar y la montada.'],
  montada: ['Montada', 'montado', 'con el rival montado', 'Sentado sobre el torso del rival. Vale 4 puntos y abre armbars y estrangulaciones. Desde abajo: upa o codo-rodilla.'],
  espalda: ['Control de espalda', 'en la espalda, con ganchos', 'con la espalda tomada', 'Pecho contra espalda, ganchos con los pies y agarre de cinturón de seguridad. Es la posición con más finalizaciones en competencia.'],
  tortuga: ['Tortuga', 'atacando la tortuga', 'en tortuga', 'El de abajo está sobre rodillas y codos protegiendo el cuello. Arriba quiere meter los ganchos y tomar la espalda.'],
  frente: ['Control frontal', 'con el control frontal', 'con la cabeza abajo', 'La cabeza del rival queda bajo tu axila. Abre guillotina, anaconda, D\'Arce y la vuelta a la espalda.'],
  ashi: ['Ashi garami', 'con la pierna atrapada', 'atacando la pierna', 'Un enredo de piernas que aísla una pierna del rival. Abre llaves de talón, rectas al tobillo y llaves de rodilla.'],
};
for (const k in ES_POS) POSICIONES[k].es = ES_POS[k];

const P2 = (id, en, es) => { POSICIONES[id] = { nombre: en[0], top: en[1], bot: en[2], desc: en[3], es }; };
P2('clinch', ['Body lock clinch', 'with the body lock', 'caught in the body lock', 'Standing chest to chest, one fighter has both hands locked around the waist. The best place to finish takedowns; the other one needs an overhook and hip distance.'],
  ['Clinch con candado', 'con el candado en la cintura', 'atrapado en el candado', 'Parados pecho contra pecho; uno tiene las manos cerradas alrededor de la cintura. Es el mejor lugar para derribar; el otro necesita un brazo por encima y alejar la cadera.']);
P2('mariposa', ['Butterfly guard', 'passing butterfly guard', 'playing butterfly guard', 'The bottom player sits up with both feet hooked inside the thighs. Lifts the opponent for sweeps and leg entanglements; lying flat kills it.'],
  ['Guardia mariposa', 'pasando la mariposa', 'jugando mariposa', 'El de abajo está sentado con los dos pies enganchados por dentro de los muslos. Levanta al rival para raspar o enredar las piernas; quedar acostado la mata.']);
P2('dlr', ['De la Riva guard', 'passing De la Riva', 'playing De la Riva', 'One leg hooks the opponent\'s front leg from the outside and the hand holds that ankle. Breaks balance and opens the back.'],
  ['Guardia De la Riva', 'pasando la De la Riva', 'jugando De la Riva', 'Una pierna engancha por afuera la pierna adelantada del rival y la mano agarra ese tobillo. Rompe el equilibrio y abre la espalda.']);
P2('ns', ['North-south', 'holding north-south', 'under north-south', 'Chest to chest, heads pointing opposite ways. Very heavy control; opens the north-south choke and the kimura.'],
  ['Norte-sur', 'controlando en norte-sur', 'debajo de norte-sur', 'Pecho contra pecho con las cabezas en sentidos opuestos. Control muy pesado; abre la estrangulación norte-sur y la kimura.']);
P2('silla', ['Saddle (inside sankaku)', 'caught in the saddle', 'attacking from the saddle', 'The legs are triangled around the opponent\'s thigh from the inside. The strongest leg lock position: the knee cannot escape easily.'],
  ['Saddle (sankaku interno)', 'atrapado en el saddle', 'atacando desde el saddle', 'Las piernas hacen un triángulo por dentro sobre el muslo del rival. Es la posición más fuerte de llaves de pierna: cuesta mucho sacar la rodilla.']);
P2('cincuenta', ['50/50', 'on top in 50/50', 'on the bottom in 50/50', 'Both fighters have the same leg entanglement, so both can attack the same leg lock. Whoever reacts first wins.'],
  ['50/50', 'arriba en 50/50', 'abajo en 50/50', 'Los dos tienen el mismo enredo de piernas, así que los dos pueden atacar la misma llave. Gana el que reacciona primero.']);

const NUEVAS = [];
function N(id, en, es, desde, rol, a, up, pts, p, tipo, m, fallo, anim, src, d, t, f, extra) {
  const [de, dE] = d.split('|'), [ti, tE] = t.split('|'), [df, fE] = f.split('|');
  const o = T(id, en, desde, rol, a, up, pts, p, tipo, m, fallo, anim, src, de, ti, df);
  o.es = [es, dE, tE, fE]; Object.assign(o, extra); TECNICAS.push(o); NUEVAS.push(o); return o;
}
const YO = a => ({ a, up: 'yo' }), RIV = a => ({ a, up: 'rival' }), SUB = 'Submission';

// ---------- Standing ----------
N('clinch_bl', 'Body lock entry', 'Entrar al candado de cintura', 'pie', 'n', 'clinch', 'yo', 0, .45, 'Control', { f: .2 }, null, null, 'EST',
  'Win an underhook, step in and lock your hands behind the waist, head tight to the chest.|Ganá un brazo por debajo de la axila, entrá y cerrá las manos detrás de la cintura con la cabeza pegada al pecho.',
  'No points yet, but the body lock is the best measured takedown position.|Todavía no da puntos, pero el candado es la posición de derribo con mejores números.',
  'Keep your elbows in and your hips back; win the underhook first.|Codos adentro y cadera atrás; ganá vos el brazo por debajo.');
N('kneetap', 'Knee tap', 'Toque de rodilla (knee tap)', 'pie', 'n', 'media', 'yo', 2, .42, 'Takedown', { w: .15 }, null, null, 'GC',
  'Collar tie or underhook on one side, block the far knee with the other hand and run through.|Agarrá la nuca o la axila de un lado, bloqueá la rodilla lejana con la otra mano y avanzá corriendo.',
  'One of the best takedowns by numbers, and you never put your head underneath.|Uno de los derribos con mejores números, y nunca metés la cabeza abajo.',
  'Step the tapped leg back and square your hips.|Llevá atrás la pierna que te tocan y enfrentá la cadera.');
N('tobillo', 'Ankle pick', 'Agarre de tobillo (ankle pick)', 'pie', 'n', 'ga', 'yo', 2, .36, 'Takedown', { h: .1 }, null, null, 'GC',
  'Pull the head down over the front foot, then grab that heel and push the head away.|Bajale la cabeza sobre el pie adelantado, agarrá ese talón y empujá la cabeza hacia atrás.',
  'Low risk: you are far away if it fails.|Poco riesgo: si falla quedás lejos.',
  'Keep your weight off the front foot and your head up.|No cargues el peso en el pie de adelante y mantené la cabeza arriba.');
N('duck', 'Duck under', 'Pasar por debajo del brazo (duck under)', 'pie', 'n', 'tortuga', 'yo', 2, .45, 'Takedown', { h: -.15 }, null, null, 'GC',
  'Lift the elbow, change levels and pass your head under the armpit to come out behind.|Levantale el codo, bajá el nivel y pasá la cabeza por debajo de la axila para salir atrás.',
  'You end behind the opponent, one step from the back. Easier for the shorter fighter.|Terminás atrás del rival, a un paso de la espalda. Más fácil para el más bajo.',
  'Keep the elbows tight and turn to face.|Codos pegados y girá para quedar de frente.');
N('throwby', 'Throw-by', 'Tirón al costado (throw-by)', 'pie', 'n', 'tortuga', 'yo', 2, .40, 'Takedown', { f: .15 }, null, null, 'GC',
  'From an underhook, throw the arm across and step behind as they stumble past you.|Desde un brazo por debajo, tirale el brazo hacia el otro lado y pasá atrás cuando se desequilibra.',
  'Uses their forward pressure against them.|Usa el empuje del rival en su contra.',
  'Do not push forward with your weight on the tie-up.|No empujes con todo tu peso apoyado en el agarre.');
N('uchimata', 'Uchi-mata (inner thigh throw)', 'Uchi-mata (proyección por el muslo)', 'pie', 'n', 'cien', 'yo', 2, .25, 'Takedown', { f: .2, h: .2 }, RIV('tortuga'), null, 'EST',
  'Turn in, sweep between the legs with your thigh and rotate the opponent over your hip.|Girá hacia adentro, barré entre sus piernas con el muslo y rotalo sobre tu cadera.',
  'Lands in side control, but turning your back is a real risk.|Caés en cien kilos, pero dar la espalda es un riesgo real.',
  'Block the hip, step around the leg and take the back.|Bloqueá la cadera, rodeá la pierna y tomá la espalda.');
N('ouchi', 'Inside trip (o-uchi-gari)', 'Barrida interior (o-uchi-gari)', 'pie', 'n', 'gc', 'yo', 2, .36, 'Takedown', { w: .2 }, null, null, 'EST',
  'Hook the inside of the leg with yours and drive the chest back.|Enganchá su pierna por dentro con la tuya y empujá el pecho hacia atrás.',
  'Safe and heavy, but you land inside the guard.|Seguro y pesado, pero caés dentro de la guardia.',
  'Lift the hooked foot and circle away.|Levantá el pie enganchado y salí en círculo.');
N('tomoe', 'Tomoe-nage (circle throw)', 'Tomoe-nage (proyección en círculo)', 'pie', 'n', 'montada', 'yo', 2, .20, 'Takedown', { h: -.05, f: .1 }, RIV('ga'), null, 'EST',
  'Sit under the opponent, foot on the hip, and throw them over your head.|Sentate debajo del rival, pie en la cadera, y tiralo por encima de tu cabeza.',
  'Spectacular but unlikely; if it fails you are simply playing guard.|Espectacular pero poco probable; si falla, quedás jugando guardia.',
  'Drop your hips back and land with your base wide.|Tirá la cadera atrás y caé con la base ancha.');
N('imanari', 'Imanari roll', 'Rodada Imanari', 'pie', 'n', 'silla', 'rival', 0, .24, 'Leg attack', { h: -.05 }, RIV('ga'), null, 'EST',
  'Dive to the side and spin under the opponent, catching a leg on the way.|Tirate de costado y girá por debajo del rival, atrapando una pierna en el camino.',
  'The direct road to the saddle. It fails more than it works.|El camino directo al saddle. Falla más de lo que sale.',
  'Step back and keep your feet moving.|Da un paso atrás y no dejes los pies quietos.');
N('tirar_mar', 'Pull butterfly guard', 'Llamar a la guardia mariposa', 'pie', 'n', 'mariposa', 'rival', 0, .85, 'Guard', {}, null, null, 'EST',
  'Sit down between the feet with an underhook and both hooks inside.|Sentate entre los pies con un brazo por debajo y los dos ganchos adentro.',
  'More active than closed guard; you must stay sitting up.|Más activa que la guardia cerrada; tenés que quedarte sentado.',
  'Push the head and force them flat right away.|Empujá la cabeza y acostalo enseguida.');
N('tirar_dlr', 'Pull De la Riva guard', 'Llamar a la guardia De la Riva', 'pie', 'n', 'dlr', 'rival', 0, .80, 'Guard', { h: .1 }, null, null, 'EST',
  'Grip the sleeve, sit and hook the front leg from the outside.|Agarrá la manga, sentate y enganchá la pierna adelantada por afuera.',
  'Good against opponents who stand and pass slowly.|Buena contra rivales que pasan parados y despacio.',
  'Turn your knee out and clear the hook before they settle.|Girá la rodilla afuera y sacá el gancho antes de que se acomode.');
N('guil_pie', 'Standing guillotine', 'Guillotina de pie', 'pie', 'n', 'SUB', null, 0, .11, SUB, { f: .3, h: .1 }, RIV('gc'), 'sub_guil_pie', 'EST',
  'Catch the neck when the head drops, lock your hands and jump to guard.|Atrapá el cuello cuando baja la cabeza, cerrá las manos y saltá a la guardia.',
  'Punishes lazy shots. If it fails you are on the bottom.|Castiga las entradas flojas. Si falla quedás abajo.',
  'Head up and to the outside; walk to the side opposite the choke.|Cabeza arriba y hacia afuera; caminá hacia el lado contrario al ahorque.', { ataca: 'T' });
N('armbar_vol', 'Flying armbar', 'Armbar voladora', 'pie', 'n', 'SUB', null, 0, .06, SUB, { h: .1 }, RIV('ga'), 'sub_armbar_gc', 'EST',
  'Trap the arm, jump and swing the leg over the head in the air.|Atrapá el brazo, saltá y pasá la pierna por la cabeza en el aire.',
  'Rare even at the highest level: a highlight, not a plan.|Rara incluso en la élite: un lujo, no un plan.',
  'Keep your elbow bent and do not carry their weight.|Codo flexionado y no cargues su peso.', { ataca: 'B' });

// ---------- Body lock clinch ----------
N('bl_derribo', 'Body lock takedown', 'Derribo con candado', 'clinch', 'top', 'media', 'yo', 2, .49, 'Takedown', { w: .2, f: .2 }, null, null, 'GC',
  'Squeeze the waist, put your head on the chest and walk forward while you bend the back.|Apretá la cintura, cabeza al pecho y caminá hacia adelante doblándole la espalda.',
  'About half of the attempts work: far above the average takedown.|Sale cerca de la mitad de las veces: muy por encima del derribo promedio.',
  'Push the hips away and get an overhook before the back bends.|Alejá la cadera y poné un brazo por encima antes de que te doble.');
N('bl_trip', 'Outside trip from the body lock', 'Zancadilla exterior con candado', 'clinch', 'top', 'cien', 'yo', 2, .36, 'Takedown', { w: .15, h: .1 }, null, null, 'EST',
  'Step behind the leg with your foot and fall chest to chest to the side.|Poné el pie detrás de su pierna y caé pecho contra pecho hacia el costado.',
  'Lower chance, better landing: you skip the guard.|Menos chance pero mejor caída: te salteás la guardia.',
  'Lift the tripped leg and turn your hips in.|Levantá la pierna trabada y girá la cadera hacia adentro.');
N('mat_return', 'Slide behind and mat return', 'Ir atrás y bajar al piso (mat return)', 'clinch', 'top', 'tortuga', 'yo', 2, .47, 'Takedown', { f: .3 }, null, null, 'GC',
  'Slip to the back with the lock on, lift and bring the opponent down to the knees.|Deslizate a la espalda sin soltar el candado, levantalo y bajalo de rodillas.',
  'The most reliable takedown in the statistics, and you land behind.|El derribo más confiable de las estadísticas, y caés atrás del rival.',
  'Break the hands and base low with your hips forward.|Abrile las manos y bajá la base con la cadera adelante.');
N('bl_espalda', 'Jump to the back from the lock', 'Saltar a la espalda desde el candado', 'clinch', 'top', 'espalda', 'yo', 4, .24, 'Back take', { h: -.1 }, null, null, 'EST',
  'Circle behind, climb and put both hooks in while standing.|Girá atrás, trepá y poné los dos ganchos con el rival parado.',
  'Straight to the best position, but hard to climb.|Directo a la mejor posición, pero cuesta treparse.',
  'Keep your back away and hold the first hook.|No des la espalda y agarrá el primer gancho.');
N('suplex', 'Lateral drop', 'Caída lateral', 'clinch', 'top', 'cien', 'yo', 2, .22, 'Takedown', { f: .4 }, RIV('cien'), null, 'EST',
  'Pull tight, throw your hips under and turn over your shoulder.|Apretá fuerte, meté la cadera por debajo y girá sobre tu hombro.',
  'If the timing is wrong you land underneath.|Si el tiempo es malo, caés vos abajo.',
  'Drop your weight and block the far hip.|Bajá el peso y bloqueá la cadera lejana.', { c: 11 });
N('whizzer', 'Whizzer and break away', 'Whizzer y separarse', 'clinch', 'bot', 'pie', null, 0, .30, 'Escape', { f: .2 }, null, null, 'EST',
  'Overhook deep, push the hips away and circle out.|Brazo por encima bien profundo, empujá la cadera y salí en círculo.',
  'Hip distance is what breaks the lock.|Lo que rompe el candado es alejar la cadera.',
  'Follow with your hips and keep the head tight.|Seguilo con la cadera y la cabeza pegada.');
N('pummel', 'Pummel to your own body lock', 'Meter los brazos y poner tu candado', 'clinch', 'bot', 'clinch', 'yo', 0, .24, 'Transition', { f: .25 }, null, null, 'EST',
  'Swim your hands inside one at a time and lock them first.|Meté las manos por dentro de a una y cerralas vos primero.',
  'Turns the position around completely.|Da vuelta la posición por completo.',
  'Keep the lock below the ribs and your elbows tight.|Candado debajo de las costillas y codos cerrados.');
N('uchi_whiz', 'Whizzer throw', 'Proyección con whizzer', 'clinch', 'bot', 'cien', 'yo', 2, .20, 'Takedown', { f: .25, h: .15 }, RIV('tortuga'), null, 'EST',
  'Overhook, turn your hip in and kick the inside thigh up.|Brazo por encima, girá la cadera y pateá hacia arriba el muslo interior.',
  'The counter-attack from a bad clinch; missing it gives the back.|El contraataque desde un mal clinch; si falla das la espalda.',
  'Stay low and glued behind the hip.|Quedate bajo y pegado detrás de la cadera.');
N('guil_clinch', 'Guillotine against the body lock', 'Guillotina contra el candado', 'clinch', 'bot', 'SUB', null, 0, .12, SUB, { f: .3 }, RIV('gc'), 'sub_guillotina_b', 'EST',
  'Wrap the neck when the head slips to the outside and pull guard.|Rodeá el cuello cuando la cabeza se va afuera y llamá a la guardia.',
  'Only if the head is low and loose.|Solo si la cabeza está baja y suelta.',
  'Keep your forehead on the chest.|Mantené la frente pegada al pecho.');
N('tirar_clinch', 'Pull guard from the clinch', 'Llamar a la guardia desde el clinch', 'clinch', 'bot', 'gc', 'rival', 0, .80, 'Guard', {}, null, null, 'EST',
  'Accept the lock, sit and close your legs before the takedown.|Aceptá el candado, sentate y cerrá las piernas antes del derribo.',
  'You save the two points of the takedown.|Te ahorrás los dos puntos del derribo.',
  'Drive through as they sit to land past the legs.|Avanzá cuando se sienta para caer pasando las piernas.');

// ---------- Closed guard ----------
N('flor', 'Pendulum (flower) sweep', 'Raspado de péndulo (flor)', 'gc', 'bot', 'montada', 'yo', 2, .36, 'Sweep', { h: .1 }, RIV('ga'), null, 'EST',
  'Grab the sleeve and the pants, swing your leg in a big arc and roll them over.|Agarrá la manga y el pantalón, balanceá la pierna en un arco grande y dalo vuelta.',
  'Same start as the armbar: they defend one and get the other.|Empieza igual que la armbar: defiende una y le sale la otra.',
  'Keep the elbow tight and post the free leg.|Codo pegado y apoyá la pierna libre.');
N('tobillos', 'Double ankle sweep', 'Raspado de tobillos', 'gc', 'bot', 'montada', 'yo', 2, .37, 'Sweep', { h: .1 }, RIV('ga'), null, 'EST',
  'When they stand, open, grab both ankles and push the hips with your knees.|Cuando se para, abrí, agarrá los dos tobillos y empujá la cadera con las rodillas.',
  'The answer to an opponent standing up in your guard.|La respuesta al rival que se para en tu guardia.',
  'Stand with one foot back and grip the collar.|Parate con un pie atrás y agarrá la solapa.');
N('omo_rasp', 'Omoplata sweep', 'Raspado de omoplata', 'gc', 'bot', 'cien', 'yo', 2, .40, 'Sweep', { h: .15 }, RIV('ga'), null, 'GC',
  'Lock the omoplata and, when they roll or posture to escape, come up on top.|Poné la omoplata y, cuando rueda o se endereza para salir, subí arriba.',
  'Sweeps that start from a submission are the best measured of all (57-70% once the attack is on; lower here because you still have to get it).|Los raspados que nacen de una sumisión son los de mejores números (57-70% con el ataque puesto; acá menos, porque falta ponerlo).',
  'Do not roll early: posture and pull the arm out.|No ruedes antes de tiempo: enderezate y sacá el brazo.');
N('guil_gc', 'Guillotine from closed guard', 'Guillotina desde la guardia', 'gc', 'bot', 'SUB', null, 0, .16, SUB, { f: .3 }, null, 'sub_guillotina_b', 'EST',
  'Sit up, wrap the neck and pull it to your chest with the legs closed.|Sentate, rodeá el cuello y traelo a tu pecho con las piernas cerradas.',
  'Works when the head comes forward. You keep the guard if it fails.|Sale cuando la cabeza viene adelante. Si falla mantenés la guardia.',
  'Posture up, hands on the biceps, shoulder pressure to the choke side.|Enderezate, manos en los bíceps y hombro hacia el lado del ahorque.');
N('kata_gc', 'Arm triangle from closed guard', 'Triángulo de brazo desde la guardia', 'gc', 'bot', 'SUB', null, 0, .13, SUB, { f: .25 }, null, 'sub_kata_gc', 'EST',
  'Push the arm across, trap it with your head and lock your arms around the neck.|Cruzale el brazo, trabalo con tu cabeza y cerrá los brazos alrededor del cuello.',
  'Also called head and arm choke. Even when it fails it opens the back.|También se llama estrangulación de cabeza y brazo. Aunque falle, abre la espalda.',
  'Lift the elbow to your ear side and posture.|Llevá el codo hacia tu oreja y enderezate.');
N('loop', 'Loop choke', 'Estrangulación en lazo (loop choke)', 'gc', 'bot', 'SUB', null, 0, .12, SUB, { f: .1 }, null, 'sub_cruzada_gc', 'EST',
  'Loose collar grip, bring the head down and thread your other arm behind the neck.|Agarre flojo de solapa, bajá la cabeza y pasá el otro brazo por detrás del cuello.',
  'A gi trap for opponents who lower the head.|Una trampa con gi para el que baja la cabeza.',
  'Keep the head up and strip the collar grip.|Cabeza arriba y sacá el agarre de la solapa.');
N('mar_gc', 'Open to butterfly guard', 'Abrir a mariposa', 'gc', 'bot', 'mariposa', 'rival', 0, .70, 'Guard', {}, RIV('ga'), null, 'EST',
  'Unlock, sit up and put both hooks inside.|Abrí, sentate y poné los dos ganchos adentro.',
  'Changes a static guard into an active one.|Pasa de una guardia quieta a una activa.',
  'Drive forward the moment the ankles open.|Avanzá en el momento en que se abren los tobillos.');
N('dlr_gc', 'Open to De la Riva', 'Abrir a De la Riva', 'gc', 'bot', 'dlr', 'rival', 0, .62, 'Guard', { h: .1 }, RIV('ga'), null, 'EST',
  'When they stand, hook the front leg from the outside and hold the ankle.|Cuando se para, enganchá la pierna adelantada por afuera y agarrá el tobillo.',
  'Useful when your guard is about to be opened anyway.|Sirve cuando igual te están por abrir la guardia.',
  'Keep the knees bent and step back.|Rodillas flexionadas y paso atrás.');
N('ezequiel_gc', 'Ezekiel inside the guard', 'Ezequiel dentro de la guardia', 'gc', 'top', 'SUB', null, 0, .06, SUB, { f: .2 }, RIV('montada'), 'sub_ezequiel_gc', 'EST',
  'Forearm across the throat, holding your own sleeve behind the head.|Antebrazo en la garganta agarrando tu propia manga por detrás de la cabeza.',
  'Attacking from inside the guard is usually a mistake: you give up your posture and get swept.|Atacar desde adentro de la guardia suele ser un error: perdés la postura y te raspan.',
  'Bump with your hips: their arms are busy.|Empujá con la cadera: tiene los brazos ocupados.');
N('sentar_ashi', 'Sit back to the ankle lock', 'Sentarse a la recta de tobillo', 'gc', 'top', 'ashi', 'rival', 0, .28, 'Leg attack', {}, RIV('ga'), null, 'EST',
  'Open the guard, trap a foot under the armpit and sit back.|Abrí la guardia, atrapá un pie bajo la axila y sentate atrás.',
  'You trade the top position for a leg attack.|Cambiás la posición de arriba por un ataque a la pierna.',
  'Follow up and come on top as they sit.|Subite arriba cuando se sienta.');
N('rod_medio', 'Combat base and knee slide', 'Base de combate y deslizar la rodilla', 'gc', 'top', 'media', 'yo', 0, .36, 'Guard pass', { w: .15 }, YO('ga'), null, 'EST',
  'Knee in the middle of the tailbone, open the ankles and slide the knee through.|Rodilla en el coxis, abrí los tobillos y deslizá la rodilla.',
  'No points yet, but you are half way past.|Todavía sin puntos, pero ya pasaste la mitad.',
  'Climb your legs high and break the posture.|Subí las piernas y rompele la postura.');

// ---------- Open guard ----------
N('tripode', 'Tripod sweep', 'Raspado trípode', 'ga', 'bot', 'ga', 'yo', 2, .36, 'Sweep', { h: .15 }, null, null, 'GC',
  'Hold one heel, foot on the hip, and hook behind the other foot: push and pull.|Agarrá un talón, pie en la cadera y enganchá detrás del otro pie: empujá y tirá.',
  'The classic against a standing opponent.|El clásico contra un rival parado.',
  'Step back with the held foot and stay low.|Llevá atrás el pie agarrado y quedate bajo.');
N('subirse', 'Wrestle up to a double leg', 'Levantarse a doble pierna', 'ga', 'bot', 'ga', 'yo', 2, .45, 'Sweep', { f: .25, w: .1 }, RIV('frente'), null, 'GC',
  'Sit up, get to your knee and drive through both legs.|Sentate, subí a la rodilla y avanzá sobre las dos piernas.',
  'Wrestling up is one of the best sweeps in the numbers; the risk is the front headlock.|Subir luchando es de los raspados con mejores números; el riesgo es el control frontal.',
  'Sprawl and grab the head.|Tirá la cadera atrás y agarrá la cabeza.');
N('globo', 'Balloon (roll-over) sweep', 'Raspado globo', 'ga', 'bot', 'montada', 'yo', 2, .34, 'Sweep', { f: .1, h: .1 }, null, null, 'GC',
  'Feet on the hips, pull the sleeves and roll the opponent over your head.|Pies en la cadera, tirá de las mangas y pasalo por encima de tu cabeza.',
  'Works when they lean on you with all their weight.|Sale cuando se apoya sobre vos con todo el peso.',
  'Keep the hips back and low.|Cadera atrás y baja.');
N('collar_drag', 'Collar drag', 'Tirón de solapa (collar drag)', 'ga', 'bot', 'tortuga', 'yo', 2, .30, 'Sweep', { f: .1 }, null, null, 'EST',
  'Deep collar grip, sit to the side and pull the opponent down past you.|Agarre profundo de solapa, sentate de costado y tirá al rival hacia el piso.',
  'You come out behind them.|Salís por atrás de él.',
  'Posture up and strip the collar grip.|Enderezate y sacá el agarre de solapa.');
N('triang_ga', 'Triangle from open guard', 'Triángulo desde guardia abierta', 'ga', 'bot', 'SUB', null, 0, .14, SUB, { h: .35 }, null, 'sub_triangulo', 'EST',
  'Push one hand inside, shoot the legs over the shoulder and lock.|Empujá una mano hacia adentro, tirá las piernas sobre el hombro y cerrá.',
  'Good when they reach inside to grab your legs.|Buena cuando mete un brazo para agarrarte las piernas.',
  'Keep both elbows inside your knees.|Los dos codos por dentro de tus rodillas.');
N('omo_ga', 'Omoplata from open guard', 'Omoplata desde guardia abierta', 'ga', 'bot', 'SUB', null, 0, .10, SUB, { h: .2 }, null, 'sub_omoplata', 'EST',
  'Sleeve control, swing the leg over the shoulder and turn.|Control de manga, pasá la pierna sobre el hombro y girá.',
  'Rarely finishes, but it stops the pass.|Casi nunca finaliza, pero frena el pase.',
  'Posture and circle toward the trapped arm.|Enderezate y girá hacia el brazo atrapado.');
N('dlr_ga', 'Hook De la Riva', 'Enganchar De la Riva', 'ga', 'bot', 'dlr', 'rival', 0, .68, 'Guard', { h: .1 }, null, null, 'EST',
  'Wrap your outside leg around the front leg and grab the ankle.|Pasá la pierna de afuera alrededor de la adelantada y agarrá el tobillo.',
  'Slows the pass and opens the back.|Frena el pase y abre la espalda.',
  'Point your knee out and back-step.|Apuntá la rodilla afuera y salí con el pie atrás.');
N('mar_ga', 'Sit up to butterfly', 'Sentarse a mariposa', 'ga', 'bot', 'mariposa', 'rival', 0, .66, 'Guard', {}, null, null, 'EST',
  'Sit up, close the distance and put both hooks inside the thighs.|Sentate, acercate y poné los dos ganchos por dentro de los muslos.',
  'You attack standing passers from underneath.|Atacás desde abajo al que pasa parado.',
  'Keep the distance and push the head.|Mantené distancia y empujá la cabeza.');
N('legdrag', 'Leg drag', 'Leg drag (arrastre de pierna)', ['ga', 'dlr'], 'top', 'cien', 'yo', 3, .31, 'Guard pass', { f: .1 }, null, null, 'GC',
  'Drag one leg across your body and settle on the hip.|Arrastrá una pierna cruzando tu cuerpo y apoyate en la cadera.',
  'Leaves the hips twisted; the back is very close.|Deja la cadera torcida; la espalda queda muy cerca.',
  'Turn your hips back in and frame on the shoulder.|Volvé la cadera al frente y hacé marco en el hombro.');
N('bl_pase', 'Body lock pass', 'Pase con candado', ['ga', 'mariposa'], 'top', 'cien', 'yo', 3, .35, 'Guard pass', { w: .3, f: .1 }, YO('media'), null, 'GC',
  'Lock your hands under the hips, chest on the belly, and free the legs one by one.|Cerrá las manos bajo la cadera, pecho en la panza, y sacá las piernas de a una.',
  'Takes away all hip movement. Heavy fighters love it.|Le quita todo movimiento de cadera. Ideal para pesados.',
  'Frame on the face and keep one knee shield.|Marco en la cara y escudo de rodilla.', { c: 9 });
N('smash', 'Smash pass', 'Pase aplastando (smash)', 'ga', 'top', 'cien', 'yo', 3, .34, 'Guard pass', { w: .35 }, YO('media'), null, 'GC',
  'Pin both knees to one side with your weight and walk around the legs.|Aplastá las dos rodillas hacia un lado con tu peso y caminá alrededor.',
  'Slow and exhausting for the one below.|Lento y agotador para el de abajo.',
  'Do not let your knees get stacked: face the opponent.|No dejes que te junten las rodillas: quedá de frente.');
N('xpase', 'X-pass', 'Pase en X', 'ga', 'top', 'cien', 'yo', 3, .25, 'Guard pass', { w: -.1 }, null, null, 'EST',
  'Push the legs one way, cross-step and replace your hip with the knee.|Empujá las piernas a un lado, cruzá el paso y entrá con la rodilla.',
  'Fast and light. Combine it with the toreando.|Rápido y liviano. Combinalo con el toreando.',
  'Follow with your hips and re-hook.|Seguilo con la cadera y volvé a enganchar.', { c: 6 });
N('doble_abajo', 'Double under pass', 'Pase con dos brazos por debajo', ['ga', 'gc'], 'top', 'cien', 'yo', 3, .25, 'Guard pass', { w: .3, f: .2 }, null, null, 'EST',
  'Both arms under the thighs, lift the hips and walk to the side.|Los dos brazos por debajo de los muslos, levantá la cadera y caminá al costado.',
  'Pressure folds the opponent and tires them. Hide the arms from the triangle.|La presión dobla al rival y lo cansa. Cuidá los brazos del triángulo.',
  'Post on the hips and extend away.|Apoyá las manos en su cadera y estirate para salir.', { c: 9 });
N('drop_ashi', 'Drop back to ashi garami', 'Sentarse a ashi garami', ['ga', 'mariposa', 'dlr'], 'top', 'ashi', 'rival', 0, .38, 'Leg attack', {}, null, null, 'EST',
  'Trap one foot, slide your knee between the legs and sit back.|Atrapá un pie, meté la rodilla entre las piernas y sentate.',
  'You attack the leg but give the top position.|Atacás la pierna pero regalás la posición de arriba.',
  'Stand up as they sit and clear the knee.|Parate cuando se sienta y sacá la rodilla.');
N('backstep_silla', 'Backstep to the saddle', 'Paso atrás al saddle', ['ga', 'media'], 'top', 'silla', 'rival', 0, .24, 'Leg attack', {}, RIV('ga'), null, 'EST',
  'Spin away from the opponent over the trapped leg and triangle your legs around it.|Girá de espaldas sobre la pierna y cerrá las tuyas en triángulo.',
  'A strong attack, but losing it costs you the top.|Ataque fuerte, pero si falla perdés la posición de arriba.',
  'Follow the turn and take the back.|Seguí el giro y tomá la espalda.');
N('guil_ga', 'Guillotine when they sit up', 'Guillotina cuando se sienta', ['ga', 'mariposa'], 'top', 'SUB', null, 0, .13, SUB, { f: .3 }, null, 'sub_guillotina', 'EST',
  'As the guard player sits up, wrap the neck and lock.|Cuando el de abajo se sienta, rodeá el cuello y cerrá.',
  'Your only quick choke before passing.|Tu única estrangulación rápida antes de pasar.',
  'Sit up with the chin down and hands fighting.|Sentate con el mentón bajo y las manos peleando.');

// ---------- Half guard ----------
N('deep', 'Deep half (waiter) sweep', 'Raspado de media profunda', 'media', 'bot', 'ga', 'yo', 2, .36, 'Sweep', { w: -.15 }, null, null, 'EST',
  'Get completely under the hips, hold the far leg and roll them over.|Metete completamente debajo de la cadera, agarrá la pierna lejana y dalo vuelta.',
  'Good for smaller fighters: the weight is above you, not on you.|Buena para livianos: el peso queda encima, no sobre vos.',
  'Step over the head and keep the hips back.|Pasá la pierna por la cabeza y cadera atrás.');
N('subir_media', 'Single leg from half guard', 'Una pierna desde media guardia', 'media', 'bot', 'ga', 'yo', 2, .37, 'Sweep', { f: .25 }, RIV('frente'), null, 'GC',
  'Underhook, come up to your knees holding the leg and drive.|Brazo por debajo, subí a las rodillas con la pierna agarrada y empujá.',
  'The single leg is the second most common sweep in no-gi.|La pierna simple es el segundo raspado más usado en no-gi.',
  'Whizzer and push the head down.|Whizzer y bajale la cabeza.');
N('guil_media', 'High-elbow guillotine', 'Guillotina de codo alto', 'media', 'bot', 'SUB', null, 0, .14, SUB, { f: .2 }, null, 'sub_guillotina_b', 'EST',
  'Wrap the neck over the top and lift the elbow, keeping one leg trapped.|Rodeá el cuello por arriba y levantá el codo, con una pierna atrapada.',
  'Stops the crossface: they must defend instead of passing.|Frena el pase: tiene que defender en vez de avanzar.',
  'Put your shoulder on the throat and pass to the opposite side.|Poné el hombro en la garganta y pasá al lado contrario.');
N('mar_media', 'Knee lever to butterfly', 'Palanca de rodilla a mariposa', 'media', 'bot', 'mariposa', 'rival', 0, .46, 'Guard', {}, null, null, 'EST',
  'Make space with the knee shield and bring the second hook inside.|Hacé espacio con el escudo de rodilla y meté el segundo gancho.',
  'You recover a complete guard with attacks.|Recuperás una guardia completa y con ataques.',
  'Flatten them and keep the shoulder on the face.|Aplastalo y dejá el hombro en la cara.');
N('ashi_media', 'Roll under to the legs', 'Rodar por debajo a las piernas', 'media', 'bot', 'ashi', 'rival', 0, .36, 'Leg attack', {}, null, null, 'EST',
  'Get under the center of gravity, invert and wrap the leg.|Metete debajo del centro de gravedad, invertí y enredá la pierna.',
  'Modern no-gi route from half guard to leg locks.|El camino moderno en no-gi de la media guardia a las piernas.',
  'Keep the heel hidden and the hips heavy.|Escondé el talón y la cadera pesada.');
N('high_step', 'High step pass', 'Pase de paso alto', 'media', 'top', 'cien', 'yo', 3, .42, 'Guard pass', { h: .15 }, null, null, 'GC',
  'Lift the free knee high over the legs and land on the other side.|Pasá la rodilla libre bien alta por encima de las piernas y caé del otro lado.',
  'Among the best measured passes (47% in 2023).|De los pases con mejores números (47% en 2023).',
  'Keep the knee shield high.|Mantené alto el escudo de rodilla.');
N('tres_cuartos', 'Three-quarter mount pass', 'Pase de tres cuartos de montada', 'media', 'top', 'montada', 'yo', 7, .30, 'Guard pass', { w: .2 }, null, null, 'GC',
  'Put the free knee on the mat across the hips, only the foot is trapped, and pull it out into mount.|Rodilla libre al piso del otro lado de la cadera, queda solo el pie atrapado, y sacalo a la montada.',
  'Pass (3) plus mount (4). The last step works 44-46% of the time; here it counts the whole way.|Pase (3) más montada (4). El último paso sale 44-46% de las veces; acá cuenta todo el camino.',
  'Trap the foot with both legs and turn in for the underhook.|Atrapá el pie con las dos piernas y girá para meter el brazo.', { c: 10 });
N('rodilla_media', 'Knee slice from half guard', 'Corte de rodilla desde media', 'media', 'top', 'cien', 'yo', 3, .29, 'Guard pass', { w: .15 }, null, null, 'GC',
  'Underhook, turn the knee to the mat and slide it over the thigh.|Brazo por debajo, rodilla hacia el piso y deslizala por encima del muslo.',
  'One of the most used passes in no-gi.|Uno de los pases más usados en no-gi.',
  'Win the underhook and block the knee.|Ganá el brazo por debajo y frená la rodilla.');
N('darce_media', 'D\'Arce from half guard', 'D\'Arce desde media guardia', 'media', 'top', 'SUB', null, 0, .20, SUB, { f: .15, h: .15 }, null, 'sub_darce_media', 'GC',
  'When they underhook, thread your arm under theirs and behind the neck.|Cuando mete el brazo por debajo, pasá el tuyo por debajo del suyo y detrás del cuello.',
  'Punishes exactly what half guard needs: the underhook.|Castiga justo lo que necesita la media guardia: el brazo por debajo.',
  'Keep the underhook elbow close to your ribs.|El codo del brazo por debajo, pegado a las costillas.');
N('kimura_mt', 'Kimura from top half', 'Kimura desde arriba en media', 'media', 'top', 'SUB', null, 0, .17, SUB, { f: .35 }, null, 'sub_kimura_cien', 'GC',
  'Catch the wrist of the framing arm and lock the figure four.|Atrapá la muñeca del brazo que hace marco y cerrá la figura cuatro.',
  'Even without the finish, the grip helps you pass.|Aunque no finalices, el agarre te ayuda a pasar.',
  'Hide the hand on your belt.|Escondé la mano en tu cinturón.');
N('esp_media', 'Take the back as they turn', 'Tomar la espalda cuando gira', 'media', 'top', 'espalda', 'yo', 4, .22, 'Back take', {}, null, null, 'EST',
  'When they turn for the leg, circle behind and put the hooks in.|Cuando gira a buscar la pierna, pasá atrás y poné los ganchos.',
  'Needs the opponent to turn away.|Necesita que el rival gire.',
  'Come up facing the opponent.|Subí mirando al rival.');

// ---------- Side control ----------
N('ns_cien', 'Move to north-south', 'Pasar a norte-sur', 'cien', 'top', 'ns', 'yo', 0, .72, 'Transition', {}, null, null, 'EST',
  'Walk around the head without lifting your chest.|Caminá alrededor de la cabeza sin levantar el pecho.',
  'Follows the opponent when they block one side.|Sirve para seguir al rival cuando bloquea un lado.',
  'Bring your knees up when there is space.|Subí las rodillas cuando aparece espacio.');
N('armbar_lejos', 'Far-side armbar', 'Armbar al brazo lejano', 'cien', 'top', 'SUB', null, 0, .17, SUB, { f: .1 }, RIV('gc'), 'sub_armbar_suelo', 'IB23',
  'Hook the outside arm, spin around the head and sit back.|Pescá el brazo de afuera, girá alrededor de la cabeza y sentate.',
  'Fish the far arm when they push your neck. Missing it costs the position.|Pescá el brazo lejano cuando te empuja el cuello. Si falla perdés la posición.',
  'Do not push with a straight arm.|No empujes con el brazo estirado.');
N('ezequiel_cien', 'Ezekiel from side control', 'Ezequiel desde cien kilos', 'cien', 'top', 'SUB', null, 0, .14, SUB, { f: .2 }, null, 'sub_ezequiel_cien', 'EST',
  'Arm behind the head, hold your sleeve and push the forearm over the throat.|Brazo detrás de la cabeza, agarrá tu manga y pasá el antebrazo por la garganta.',
  'Hidden and low risk.|Disimulada y de poco riesgo.',
  'Both hands under the forearm and turn in.|Las dos manos bajo el antebrazo y girá hacia él.');
N('espalda_cien', 'Take the back when they turn away', 'Tomar la espalda cuando se da vuelta', 'cien', 'top', 'espalda', 'yo', 4, .30, 'Back take', {}, null, null, 'EST',
  'Seatbelt grip as the shoulder leaves the mat, then hooks.|Cinturón de seguridad cuando el hombro se despega del piso, y ganchos.',
  'Back control ends in a submission about four times more often than mount.|El control de espalda termina en sumisión unas cuatro veces más seguido que la montada.',
  'Never turn away from the opponent: turn in.|Nunca des la espalda: girá hacia él.');
N('guardia_cien', 'Recover closed guard', 'Reponer guardia cerrada', 'cien', 'bot', 'gc', 'rival', 0, .24, 'Escape', { f: .1, h: .1 }, null, null, 'EST',
  'Frame the neck and the hip, bridge, shrimp and put the knee and then both legs in.|Marcos en el cuello y la cadera, puente, sacá la cadera, meté la rodilla y después las dos piernas.',
  'Harder than half guard, but a complete escape.|Más difícil que la media guardia, pero es un escape completo.',
  'Keep your hip glued to theirs.|Dejá tu cadera pegada a la suya.');
N('pierna_cien', 'Underhook to single leg', 'Brazo por debajo y una pierna', 'cien', 'bot', 'ga', 'yo', 0, .19, 'Escape', { f: .25 }, RIV('frente'), null, 'EST',
  'Bridge, get the underhook, come to the knees and take the leg.|Puente, meté el brazo por debajo, subí a las rodillas y agarrá la pierna.',
  'Reverses the position, but the neck is exposed if it stops half way.|Da vuelta la posición, pero el cuello queda expuesto si te frenan a mitad.',
  'Sprawl and catch the head.|Cadera atrás y atrapá la cabeza.');
N('puente_cien', 'Bridge and roll over', 'Puente y dar vuelta', 'cien', 'bot', 'cien', 'yo', 0, .14, 'Escape', { f: .25, w: .3 }, null, null, 'EST',
  'Lock the body, bridge toward the opponent and roll them over the shoulder.|Abrazá el cuerpo, puente hacia el rival y dalo vuelta sobre el hombro.',
  'Only when they are too high on your chest.|Solo cuando está demasiado alto sobre tu pecho.',
  'Post the far hand and drop the hips.|Apoyá la mano lejana y bajá la cadera.');
N('triang_cien', 'Leg over to a triangle', 'Pasar la pierna y triángulo', 'cien', 'bot', 'SUB', null, 0, .07, SUB, { h: .35 }, null, 'sub_triangulo', 'EST',
  'Frame the face with both hands, swing the leg over the head and lock the triangle.|Marcos en la cara con las dos manos, pasá la pierna por la cabeza y cerrá el triángulo.',
  'A surprise with long legs. Escaping first is usually better.|Una sorpresa con piernas largas. Casi siempre conviene escapar primero.',
  'Keep your head low and the elbow by the hip.|Cabeza baja y codo junto a la cadera.');
N('armbar_cien', 'Leg over to an armbar', 'Pasar la pierna y armbar', 'cien', 'bot', 'SUB', null, 0, .06, SUB, { h: .15 }, null, 'sub_armbar_gc', 'EST',
  'Frame the face, leg over the head and extend the arm that reaches for you.|Marcos en la cara, pierna por encima de la cabeza y estirá el brazo que quedó adentro.',
  'Needs space at the head side.|Necesita espacio del lado de la cabeza.',
  'Keep the arm bent under the head.|Dejá el brazo flexionado bajo la cabeza.');

// ---------- North-south ----------
N('ns_choke', 'North-south choke', 'Estrangulación norte-sur', 'ns', 'top', 'SUB', null, 0, .19, SUB, { w: .2, h: .1 }, null, 'sub_ns', 'EST',
  'Arm around the neck, armpit over the throat, and walk back with your weight low.|Brazo alrededor del cuello, axila sobre la garganta, y caminá hacia atrás con el peso bajo.',
  'Slow pressure: it works better on a tired opponent.|Presión lenta: sale mejor contra un rival cansado.',
  'Hands on the hips and turn on your side early.|Manos en la cadera y ponete de costado temprano.');
N('kimura_ns', 'North-south kimura', 'Kimura desde norte-sur', 'ns', 'top', 'SUB', null, 0, .21, SUB, { f: .35 }, null, 'sub_kimura_ns', 'GC',
  'Lock the arm, sit up with the head between your knees and turn the shoulder.|Cerrá el agarre, sentate con la cabeza entre tus rodillas y girá el hombro.',
  'The strongest kimura position: the head cannot move.|La posición más fuerte para la kimura: la cabeza no se puede mover.',
  'Hold your own belt or shorts.|Agarrate tu propio cinturón o short.');
N('armbar_ns', 'Armbar from north-south', 'Armbar desde norte-sur', 'ns', 'top', 'SUB', null, 0, .17, SUB, {}, RIV('gc'), 'sub_armbar_suelo', 'EST',
  'With the kimura grip, step over the head and sit back.|Con el agarre de kimura, pasá la pierna por la cabeza y sentate.',
  'The follow-up when they hide the hand.|La continuación cuando esconde la mano.',
  'Stack and come up on your knees.|Subite encima y a las rodillas.');
N('esp_ns', 'Kimura grip to the back', 'Del agarre de kimura a la espalda', 'ns', 'top', 'espalda', 'yo', 4, .27, 'Back take', { f: .1 }, null, null, 'EST',
  'Lift with the kimura grip, sit behind and put the hooks in.|Levantalo con el agarre de kimura, sentate atrás y poné los ganchos.',
  'The grip controls the turn, so you arrive first.|El agarre controla el giro, así que llegás primero.',
  'Keep your back on the mat.|Mantené la espalda en el piso.');
N('cien_ns', 'Return to side control', 'Volver a cien kilos', 'ns', 'top', 'cien', 'yo', 0, .85, 'Transition', {}, null, null, 'EST',
  'Walk back around to the side, hips low.|Caminá de vuelta al costado con la cadera baja.',
  'From side control the mount is available again.|Desde cien kilos vuelve a estar disponible la montada.',
  'Use the movement to put a knee in.|Aprovechá el movimiento para meter una rodilla.');
N('tortuga_ns', 'Bridge and turn to turtle', 'Puente y girar a tortuga', 'ns', 'bot', 'tortuga', 'rival', 0, .36, 'Escape', { f: .1 }, null, null, 'EST',
  'Frame on the hips, bridge to one side and turn to your knees.|Marcos en la cadera, puente a un lado y girá a las rodillas.',
  'Gets you out, but your back is next.|Te saca de abajo, pero después peligra la espalda.',
  'Follow and take the seatbelt.|Seguilo y poné el cinturón de seguridad.');
N('guardia_ns', 'Swing the legs back to guard', 'Llevar las piernas a la guardia', 'ns', 'bot', 'ga', 'rival', 0, .27, 'Escape', { h: -.1 }, null, null, 'EST',
  'Push the hips up, bring the knees to your chest and turn under.|Empujá la cadera hacia arriba, rodillas al pecho y girá por debajo.',
  'Flexible fighters do it better.|A los flexibles les sale mejor.',
  'Sprawl and keep the chest low.|Cadera atrás y pecho bajo.');
N('media_ns', 'Hip escape to half guard', 'Sacar la cadera a media guardia', 'ns', 'bot', 'media', 'rival', 0, .27, 'Escape', { w: .1 }, null, null, 'EST',
  'Turn on your side, walk your hips around and catch a leg.|Ponete de costado, girá la cadera y atrapá una pierna.',
  'Steady work: one leg is enough to stop the attack.|Trabajo paciente: con una pierna alcanza para frenar el ataque.',
  'Switch your base and stay away from the legs.|Cambiá la base y alejate de las piernas.');

// ---------- Knee on belly ----------
N('cien_rod', 'Settle back to side control', 'Volver a cien kilos', 'rodilla', 'top', 'cien', 'yo', 0, .86, 'Transition', {}, null, null, 'EST',
  'Drop the hip and go back chest to chest.|Bajá la cadera y volvé pecho contra pecho.',
  'The safe choice when they start to escape.|La opción segura cuando empieza a escaparse.',
  'Keep the knee in when the weight moves.|Dejá la rodilla adentro cuando se mueve el peso.');
N('beisbol', 'Baseball bat choke', 'Estrangulación bate de béisbol', 'rodilla', 'top', 'SUB', null, 0, .15, SUB, { f: .15 }, null, 'sub_beisbol', 'EST',
  'Both hands on the collar like a bat, then turn toward the head.|Las dos manos en la solapa como un bate y girá hacia la cabeza.',
  'A gi choke set up while they worry about the knee.|Estrangulación con gi mientras el rival se preocupa por la rodilla.',
  'Break the first collar grip.|Rompé el primer agarre de solapa.');
N('kimura_rod', 'Far-side kimura', 'Kimura al brazo lejano', 'rodilla', 'top', 'SUB', null, 0, .16, SUB, { f: .35 }, null, 'sub_kimura_cien', 'EST',
  'Catch the arm that pushes your knee and drop to side control with the lock.|Atrapá el brazo que te empuja la rodilla y bajá a cien kilos con la llave.',
  'Uses the push that everyone does under the knee.|Aprovecha el empujón que hace todo el mundo.',
  'Push with a tight elbow.|Empujá con el codo pegado.');
N('esp_rod', 'Spin to the back', 'Girar a la espalda', 'rodilla', 'top', 'espalda', 'yo', 4, .30, 'Back take', {}, null, null, 'EST',
  'When they turn away from the knee, slide behind and hook.|Cuando gira para escapar de la rodilla, pasá atrás y enganchá.',
  'The knee creates the turn; the back is the prize.|La rodilla provoca el giro; la espalda es el premio.',
  'Turn in, never out.|Girá hacia adentro, nunca hacia afuera.');
N('media_rod', 'Shrimp to half guard', 'Sacar la cadera a media guardia', 'rodilla', 'bot', 'media', 'rival', 0, .36, 'Escape', { w: .1 }, null, null, 'EST',
  'Block the knee with the elbow, shrimp and trap a leg.|Bloqueá la rodilla con el codo, sacá la cadera y atrapá una pierna.',
  'Good compromise between safe and quick.|Buen equilibrio entre seguro y rápido.',
  'Lift the knee and step over.|Levantá la rodilla y pasá por encima.');
N('tortuga_rod', 'Turn in to the knees', 'Girar a las rodillas', 'rodilla', 'bot', 'tortuga', 'rival', 0, .40, 'Escape', {}, null, null, 'EST',
  'Turn toward the opponent and get to your knees.|Girá hacia el rival y ponete de rodillas.',
  'Fast, but you still have to defend the back.|Rápido, pero después tenés que defender la espalda.',
  'Spin behind as they turn.|Pasá atrás cuando gira.');
N('ashi_rod', 'Catch the posted leg', 'Atrapar la pierna apoyada', 'rodilla', 'bot', 'ashi', 'rival', 0, .17, 'Leg attack', {}, null, null, 'EST',
  'Hook the far leg as you turn under and entangle it.|Enganchá la pierna lejana al girar por debajo y enredala.',
  'The only real attack from here, and still unlikely.|El único ataque real desde acá, y aun así poco probable.',
  'Keep the posted foot out of reach.|Mantené lejos el pie apoyado.');

// ---------- Mount ----------
N('kata_mont', 'Arm triangle from mount', 'Triángulo de brazo desde la montada', 'montada', 'top', 'SUB', null, 0, .18, SUB, { f: .2, w: .2 }, YO('cien'), 'sub_kata_mont', 'EST',
  'Push the elbow across the face, lock the head and arm, and step off to the side.|Empujá el codo cruzando la cara, cerrá cabeza y brazo y bajate al costado.',
  'If it fails you still have side control.|Si falla, todavía tenés cien kilos.',
  'Keep the elbows on your ribs.|Los codos pegados a las costillas.');
N('ezequiel_mont', 'Ezekiel from mount', 'Ezequiel desde la montada', 'montada', 'top', 'SUB', null, 0, .24, SUB, { f: .15 }, null, 'sub_ezequiel_mont', 'GC',
  'One arm behind the head, hold your sleeve or fist and drive the other hand across the throat.|Un brazo detrás de la cabeza, agarrá tu manga o puño y pasá la otra mano por la garganta.',
  'It had the best rate of 2025 (47%), but with few attempts, so here it is lowered.|Tuvo el mejor porcentaje de 2025 (47%), pero con pocos intentos, así que acá está rebajado.',
  'Keep the chin down and both hands under the arm.|Mentón abajo y las dos manos bajo el brazo.');
N('triang_mont', 'Mounted triangle', 'Triángulo montado', 'montada', 'top', 'SUB', null, 0, .15, SUB, { h: .3 }, RIV('gc'), 'sub_triang_mont', 'EST',
  'Slide a knee over the arm, pass the shin behind the neck and lock.|Pasá una rodilla por encima del brazo, la canilla por detrás del cuello y cerrá.',
  'Very strong once locked; losing balance puts you on the bottom.|Muy fuerte una vez cerrado; si perdés el equilibrio quedás abajo.',
  'Do not let the elbow leave your side.|No dejes que el codo se despegue del cuerpo.');
N('kimura_mont', 'Kimura from mount', 'Kimura desde la montada', 'montada', 'top', 'SUB', null, 0, .15, SUB, { f: .35 }, null, 'sub_kimura_mont', 'EST',
  'When the arm points to the hips, lock it and rotate up.|Cuando el brazo apunta a la cadera, cerrá la llave y rotá hacia arriba.',
  'The other half of the americana.|La otra mitad de la americana.',
  'Hands on your chest, elbows closed.|Manos en el pecho y codos cerrados.');
N('rodilla_mont', 'Switch to knee on belly', 'Cambiar a rodilla en la panza', 'montada', 'top', 'rodilla', 'yo', 0, .80, 'Transition', {}, null, null, 'EST',
  'Step off with one leg and keep the knee on the belly.|Bajate con una pierna y dejá la rodilla en la panza.',
  'For when you are about to be rolled.|Para cuando están por darte vuelta.',
  'Follow the knee and turn in.|Seguí la rodilla y girá hacia él.');
N('media_talon', 'Heel drag to half guard', 'Arrastrar el talón a media guardia', 'montada', 'bot', 'media', 'rival', 0, .34, 'Escape', { h: .05 }, null, null, 'EST',
  'Hook the ankle with your foot, drag it over your leg and trap it.|Enganchá el tobillo con tu pie, pasalo por encima de tu pierna y atrapalo.',
  'Uses little energy: good when you are tired.|Gasta poca energía: buena si estás cansado.',
  'Keep the feet tight under the thighs.|Pies pegados bajo los muslos.', { c: 5 });
N('kipping', 'Kipping escape to the legs', 'Escape de cadera a las piernas', 'montada', 'bot', 'ashi', 'rival', 0, .24, 'Escape', { f: .1, w: .1 }, null, null, 'EST',
  'Push the hips up with both hands, kick your legs under and enter a leg entanglement.|Empujá la cadera con las dos manos, meté las piernas por debajo y entrá al enredo.',
  'Modern: from the worst position to an attack.|Moderno: de la peor posición a un ataque.',
  'Climb higher when they push the hips.|Subí más cuando te empuja la cadera.');
N('puerta', 'Back-door escape', 'Escape por la puerta de atrás', 'montada', 'bot', 'tortuga', 'rival', 0, .16, 'Escape', { h: -.15 }, null, null, 'EST',
  'Slide down between the legs and come out behind.|Deslizate hacia abajo entre las piernas y salí por atrás.',
  'For smaller fighters against a high mount.|Para livianos contra una montada alta.',
  'Sit back on the hips.|Sentate de vuelta en la cadera.');
N('pie_mont', 'Ankle lock on crossed feet', 'Llave al pie cruzado', 'montada', 'bot', 'SUB', null, 0, .04, SUB, { f: .1 }, null, null, 'EST',
  'If the feet are crossed under you, trap them and bridge.|Si cruza los pies debajo tuyo, atrapalos y hacé puente.',
  'Attacking from under mount almost never works. Escape first.|Atacar debajo de la montada casi nunca sale. Primero escapá.',
  'Never cross your feet.|Nunca cruces los pies.');

// ---------- Back control ----------
N('corta', 'Short choke', 'Estrangulación corta', 'espalda', 'top', 'SUB', null, 0, .24, SUB, { f: .25 }, null, 'sub_corta', 'EST',
  'Without the second arm behind the head: join your hands at the shoulder and squeeze.|Sin el segundo brazo detrás de la cabeza: juntá las manos en el hombro y apretá.',
  'For when they control your second hand.|Para cuando te controla la segunda mano.',
  'Two hands on the choking arm.|Las dos manos en el brazo que ahorca.');
N('armbar_esp', 'Armbar from the back', 'Armbar desde la espalda', 'espalda', 'top', 'SUB', null, 0, .20, SUB, { h: .1 }, RIV('gc'), 'sub_armbar_suelo', 'EST',
  'Lock the arm that defends the neck, turn sideways and swing the leg over the head.|Atrapá el brazo que defiende el cuello, girá de costado y pasá la pierna por la cabeza.',
  'They defend the choke with the arms: take one. You risk the back.|Defiende el cuello con los brazos: llevate uno. Arriesgás la espalda.',
  'Turn into the attacker and stack.|Girá hacia el atacante y subite encima.');
N('triang_esp', 'Rear triangle', 'Triángulo desde la espalda', 'espalda', 'top', 'SUB', null, 0, .15, SUB, { h: .3 }, null, 'sub_triang_esp', 'EST',
  'Trap an arm with your leg and lock the triangle from behind.|Atrapá un brazo con la pierna y cerrá el triángulo desde atrás.',
  'Long legs. With an arm trapped, the choke is also easier.|Para piernas largas. Con un brazo atrapado también es más fácil ahorcar.',
  'Keep both elbows inside.|Los dos codos adentro.');
N('guardia_esp', 'Turn into the guard', 'Girar y caer en su guardia', 'espalda', 'bot', 'gc', 'yo', 0, .16, 'Escape', { f: .1 }, null, null, 'EST',
  'Win the hands, put your back on the mat and turn to face inside the legs.|Ganá las manos, espalda al piso y girá para quedar de frente entre sus piernas.',
  'The best result of all the back escapes, and the hardest: you end on top, in their guard.|El mejor resultado de todos los escapes de espalda, y el más difícil: terminás arriba, en su guardia.',
  'Follow the turn into mount.|Seguí el giro hasta la montada.');
N('hombro_esp', 'Shoulder walk (scoop)', 'Caminar con los hombros', 'espalda', 'bot', 'tortuga', 'rival', 0, .27, 'Escape', {}, null, null, 'EST',
  'Slide your hips down until the hooks lose the thighs.|Deslizá la cadera hacia abajo hasta que los ganchos pierdan los muslos.',
  'You gain time, not safety: the opponent is still behind.|Ganás tiempo, no seguridad: el rival sigue atrás.',
  'Pull them back up with the seatbelt.|Volvé a subirlo con el cinturón de seguridad.');
N('pie_esp', 'Foot lock on crossed feet', 'Llave al pie cruzado', 'espalda', 'bot', 'SUB', null, 0, .06, SUB, { f: .1 }, null, null, 'EST',
  'If the ankles are crossed in front, triangle them and push your hips.|Si cruza los tobillos adelante, hacé un triángulo y empujá la cadera.',
  'Only against the beginner mistake of crossing the feet.|Solo contra el error de principiante de cruzar los pies.',
  'Hooks in, never crossed.|Ganchos puestos, nunca cruzados.');

// ---------- Turtle ----------
N('frente_tort', 'Go to the front headlock', 'Ir al control frontal', 'tortuga', 'top', 'frente', 'yo', 0, .60, 'Control', {}, null, null, 'EST',
  'Spin to the head and lock the chin and the arm.|Girá hacia la cabeza y agarrá el mentón y el brazo.',
  'Opens anaconda, D\'Arce and guillotine.|Abre anaconda, D\'Arce y guillotina.',
  'Follow the head and sit back.|Seguilo con la cabeza y sentate atrás.');
N('darce_tort', 'D\'Arce on the turtle', 'D\'Arce contra la tortuga', 'tortuga', 'top', 'SUB', null, 0, .17, SUB, { f: .15, h: .15 }, null, 'sub_darce', 'GC',
  'Thread the arm behind the near arm and the neck and fall to the side.|Pasá el brazo por detrás del brazo cercano y del cuello y caé de costado.',
  'Good when the elbows open.|Buena cuando se abren los codos.',
  'Elbows on the knees.|Codos en las rodillas.');
N('crucifijo', 'Crucifix choke', 'Crucifijo', 'tortuga', 'top', 'SUB', null, 0, .14, SUB, { h: .1 }, null, 'sub_crucifijo', 'EST',
  'Trap one arm with your legs and the other with your arm, then choke.|Atrapá un brazo con las piernas y el otro con tu brazo, y estrangulá.',
  'With both arms trapped nobody defends the neck; getting there is the hard part.|Con los dos brazos atrapados nadie defiende el cuello; lo difícil es llegar.',
  'Do not leave the near elbow open.|No dejes abierto el codo cercano.');
N('silla_tort', 'Truck to the legs', 'Truck a las piernas', 'tortuga', 'top', 'silla', 'rival', 0, .24, 'Leg attack', {}, RIV('ga'), null, 'EST',
  'Hook the near leg, roll over the shoulder and entangle the legs.|Enganchá la pierna cercana, rodá sobre el hombro y enredá las piernas.',
  'Surprising, but the back is usually worth more.|Sorprende, pero la espalda suele valer más.',
  'Keep the knees together.|Rodillas juntas.');
N('parar_tort', 'Stand up from turtle', 'Pararse desde la tortuga', 'tortuga', 'bot', 'pie', null, 0, .33, 'Escape', { f: .25 }, null, null, 'EST',
  'Fight the hands, one foot up and stand with the hips forward.|Peleá las manos, un pie arriba y parate con la cadera adelante.',
  'Wrestlers love it; the hooks must not be in.|La favorita de los luchadores; no tiene que haber ganchos puestos.',
  'Mat return: lift and bring them down.|Levantalo y bajalo de nuevo.');
N('media_tort', 'Sit back to half guard', 'Sentarse a media guardia', 'tortuga', 'bot', 'media', 'rival', 0, .42, 'Guard', {}, null, null, 'EST',
  'Sit through to the hip, face the opponent and catch a leg.|Pasá la cadera, quedá de frente y atrapá una pierna.',
  'The reliable way out of turtle.|La salida confiable de la tortuga.',
  'Take the back during the turn.|Tomá la espalda durante el giro.');
N('kimura_tort', 'Kimura roll', 'Rodada de kimura', 'tortuga', 'bot', 'SUB', null, 0, .10, SUB, { f: .3 }, RIV('espalda'), 'sub_kimura_tort', 'EST',
  'Trap the hand on your waist with a figure four, sit through and turn the shoulder.|Atrapá la mano en tu cintura con figura cuatro, pasá la cadera y girá el hombro.',
  'The Sakuraba counter: brave, and it can cost the back.|La contra de Sakuraba: valiente, y puede costar la espalda.',
  'Keep the hands joined and the elbow in.|Manos juntas y codo adentro.');

// ---------- Front headlock ----------
N('cien_frente', 'Cow catcher', 'Vuelta con control de cabeza (cow catcher)', 'frente', 'top', 'cien', 'yo', 2, .36, 'Takedown', { f: .25, w: .1 }, null, null, 'EST',
  'Lock the head and the far arm, drive and roll them to the back.|Cerrá la cabeza y el brazo lejano, empujá y dalo vuelta de espaldas.',
  'Goes directly to side control.|Va directo a cien kilos.',
  'Post the free arm wide.|Apoyá lejos el brazo libre.');
N('brazo_guil', 'Arm-in guillotine', 'Guillotina con brazo adentro', 'frente', 'top', 'SUB', null, 0, .17, SUB, { f: .3 }, RIV('gc'), 'sub_guillotina', 'EST',
  'Neck and one arm inside the grip, sit to the side and crunch.|Cuello y un brazo dentro del agarre, sentate de costado y cerrá el cuerpo.',
  'Harder to escape than the simple one, harder to finish too.|Más difícil de escapar que la simple, y también de finalizar.',
  'Pull the inside elbow back.|Sacá hacia atrás el codo de adentro.');
N('esp_frente', 'Spin directly to the back', 'Girar directo a la espalda', 'frente', 'top', 'espalda', 'yo', 4, .28, 'Back take', {}, null, null, 'EST',
  'Block the elbow, run around and put the hooks in at once.|Bloqueá el codo, corré alrededor y poné los ganchos de una.',
  'Skips a step: fewer chances but four points.|Te salteás un paso: menos chance pero cuatro puntos.',
  'Turn with the opponent and sit.|Girá con el rival y sentate.');
N('pierna_frente', 'Finish the single leg', 'Terminar la pierna simple', 'frente', 'bot', 'ga', 'yo', 2, .24, 'Takedown', { f: .25 }, null, null, 'EST',
  'Head up, hold the leg, turn the corner and drive.|Cabeza arriba, agarrá la pierna, girá la esquina y empujá.',
  'Better than waiting with the neck exposed.|Mejor que esperar con el cuello expuesto.',
  'Hips back, weight on the head.|Cadera atrás y peso sobre la cabeza.');
N('guardia_frente', 'Sit to open guard', 'Sentarse a guardia abierta', 'frente', 'bot', 'ga', 'rival', 0, .46, 'Guard', {}, null, null, 'EST',
  'Clear the chin, sit back and put your feet on the hips.|Liberá el mentón, sentate y poné los pies en la cadera.',
  'A calm way out that gives no points.|Una salida tranquila que no regala puntos.',
  'Keep the head and circle behind.|No sueltes la cabeza y andá atrás.');
N('peek', 'Peek out', 'Salir por debajo (peek out)', 'frente', 'bot', 'tortuga', 'yo', 2, .20, 'Takedown', { f: .15 }, null, null, 'EST',
  'Control the elbow, look up and pop out behind the opponent.|Controlá el codo, mirá hacia arriba y salí por detrás del rival.',
  'From defending to attacking the back in one move.|De defender a atacar la espalda en un movimiento.',
  'Keep the chin and move with them.|Mantené el mentón agarrado y movete con él.');
N('ashi_frente', 'Roll to the legs', 'Rodar a las piernas', 'frente', 'bot', 'ashi', 'rival', 0, .20, 'Leg attack', {}, null, null, 'EST',
  'Reach the far leg, roll under and entangle.|Alcanzá la pierna lejana, rodá por debajo y enredá.',
  'A counter for flexible leg lockers.|Una contra para los que juegan piernas.',
  'Step the legs back.|Llevá las piernas atrás.');

// ---------- Butterfly guard ----------
N('gancho', 'Butterfly hook sweep', 'Raspado de gancho (mariposa)', 'mariposa', 'bot', 'montada', 'yo', 2, .37, 'Sweep', { f: .1 }, null, null, 'EST',
  'Underhook, fall to the side and lift with the hook.|Brazo por debajo, caé de costado y levantá con el gancho.',
  'One of the most common sweeps. The head must be higher than theirs.|Uno de los raspados más usados. Tu cabeza tiene que estar más alta que la suya.',
  'Post the far hand and move the hips back.|Apoyá la mano lejana y llevá atrás la cadera.');
N('bl_rasp', 'Body lock sweep', 'Raspado con candado', 'mariposa', 'bot', 'media', 'yo', 2, .48, 'Sweep', { f: .2 }, null, null, 'GC',
  'Lock your hands around the waist, squeeze and roll them to the side with the hook.|Cerrá las manos en la cintura, apretá y dalo vuelta de costado con el gancho.',
  '56% in 2025, counted once the lock is on.|56% en 2025, contado ya con el candado puesto.',
  'Keep an arm inside and the hips low.|Un brazo por dentro y la cadera baja.');
N('slide_by', 'Slide-by to the back', 'Pasar por el costado a la espalda', 'mariposa', 'bot', 'espalda', 'yo', 4, .28, 'Back take', {}, null, null, 'GC',
  'Arm drag, slip the head under the arm and climb behind.|Arrastrá el brazo, pasá la cabeza por debajo y trepá atrás.',
  'You go from guard to the best position in one step.|De la guardia a la mejor posición en un paso.',
  'Pull the elbow back at once.|Sacá el codo enseguida.');
N('guil_mar', 'Guillotine from butterfly', 'Guillotina desde mariposa', 'mariposa', 'bot', 'SUB', null, 0, .15, SUB, { f: .3 }, RIV('gc'), 'sub_guillotina_b', 'EST',
  'Catch the lowered head, lift with a hook and lock.|Atrapá la cabeza baja, levantá con el gancho y cerrá.',
  'They lower the head to avoid the sweep: that is the neck.|Baja la cabeza para evitar el raspado: ahí está el cuello.',
  'Forehead on the chest.|Frente pegada al pecho.');
N('ashi_mar', 'Elevate to ashi garami', 'Elevar a ashi garami', 'mariposa', 'bot', 'ashi', 'rival', 0, .46, 'Leg attack', {}, null, null, 'EST',
  'Lift with both hooks and wrap a leg while the opponent floats.|Levantá con los dos ganchos y enredá una pierna mientras el rival flota.',
  'The basic entry of modern leg locking.|La entrada básica del juego de piernas moderno.',
  'Keep the knees on the mat.|Rodillas en el piso.');
N('silla_mar', 'Elevate to the saddle', 'Elevar al saddle', 'mariposa', 'bot', 'silla', 'rival', 0, .28, 'Leg attack', {}, null, null, 'EST',
  'Lift, pull the leg across and triangle it from the inside.|Levantá, cruzá la pierna y cerrá el triángulo por dentro.',
  'Harder entry, stronger position.|Entrada más difícil, posición más fuerte.',
  'Do not let your knee cross.|No dejes que tu rodilla cruce.');
N('gc_mar', 'Close the guard', 'Cerrar la guardia', ['mariposa', 'dlr'], 'bot', 'gc', 'rival', 0, .40, 'Guard', { h: .1 }, null, null, 'EST',
  'Pull them in and lock your ankles.|Traelo hacia vos y cerrá los tobillos.',
  'Slows everything down when you are tired.|Frena todo cuando estás cansado.',
  'Knee in the middle.|Rodilla en el medio.');
N('flot_mar', 'Float pass against butterfly', 'Pase flotante contra mariposa', 'mariposa', 'top', 'cien', 'yo', 3, .44, 'Guard pass', { w: .15 }, YO('media'), null, 'GC',
  'Put the weight on the chest and let your legs float over the hooks.|Peso en el pecho y dejá que tus piernas floten por encima de los ganchos.',
  'The float pass is the best pass of the last three years (37-58%).|El flotante es el mejor pase de los últimos tres años (37-58%).',
  'Stay sitting up with an underhook.|Quedate sentado con un brazo por debajo.');
N('hipswitch', 'Hip switch pass', 'Pase con cambio de cadera', 'mariposa', 'top', 'cien', 'yo', 3, .32, 'Guard pass', {}, null, null, 'GC',
  'Pin the hooks to one side by switching your hips, then slide out.|Clavá los ganchos a un lado cambiando la cadera y salí deslizando.',
  'Kills both hooks at the same time.|Anula los dos ganchos a la vez.',
  'Free one hook early.|Sacá un gancho temprano.');
N('aplanar', 'Flatten into half guard', 'Aplastar a media guardia', 'mariposa', 'top', 'media', 'yo', 0, .50, 'Guard pass', { w: .3 }, null, null, 'EST',
  'Push the head, drive the shoulder and step one leg over.|Empujá la cabeza, avanzá con el hombro y pasá una pierna.',
  'A butterfly player lying flat has lost the guard.|El que juega mariposa acostado ya perdió la guardia.',
  'Get back up on one elbow.|Volvé a subir sobre un codo.');
N('salir_mar', 'Back out to standing', 'Salir y pararse', ['mariposa', 'dlr'], 'top', 'pie', null, 0, .55, 'Escape', {}, null, null, 'EST',
  'Break the grips and step back.|Rompé los agarres y da un paso atrás.',
  'Safe but you lose the initiative.|Seguro, pero perdés la iniciativa.',
  'Follow to a single leg.|Seguilo a una pierna.');

// ---------- De la Riva ----------
N('dlr_rasp', 'De la Riva ankle sweep', 'Raspado de tobillo De la Riva', 'dlr', 'bot', 'ga', 'yo', 2, .37, 'Sweep', { h: .1 }, null, null, 'EST',
  'Hold the ankle, push the far hip and make the knee turn.|Agarrá el tobillo, empujá la cadera lejana y hacé girar la rodilla.',
  'The hook does the work: keep it alive.|El gancho hace el trabajo: no lo pierdas.',
  'Step out with the hooked leg.|Sacá la pierna enganchada hacia afuera.');
N('bolo_rasp', 'Berimbolo to the top', 'Berimbolo para subir', 'dlr', 'bot', 'media', 'yo', 2, .43, 'Sweep', { h: -.1 }, null, null, 'GC',
  'Same roll as the berimbolo, but come up on top instead of taking the back.|La misma rodada del berimbolo, pero subís arriba en vez de tomar la espalda.',
  '43% as a sweep in 2023: easier than getting the back.|43% como raspado en 2023: más fácil que llegar a la espalda.',
  'Sit and face the roller.|Sentate y quedá de frente.');
N('beso', 'Kiss of the dragon', 'Beso del dragón', 'dlr', 'bot', 'espalda', 'yo', 4, .20, 'Back take', { h: -.1 }, null, null, 'EST',
  'Invert between the legs and come out behind the knees.|Invertite entre las piernas y salí por detrás de las rodillas.',
  'Difficult, but it ends on the back.|Difícil, pero termina en la espalda.',
  'Squeeze the knees and sit down.|Cerrá las rodillas y sentate.');
N('ashi_dlr', 'De la Riva to the legs', 'De la Riva a las piernas', 'dlr', 'bot', 'ashi', 'rival', 0, .42, 'Leg attack', {}, null, null, 'EST',
  'Bring the free leg inside and wrap the hooked one.|Meté la pierna libre por dentro y enredá la enganchada.',
  'You already hold the ankle.|Ya tenés el tobillo agarrado.',
  'Back-step out of the hook.|Salí del gancho con paso atrás.');
N('triang_dlr', 'Triangle from De la Riva', 'Triángulo desde De la Riva', 'dlr', 'bot', 'SUB', null, 0, .12, SUB, { h: .35 }, null, 'sub_triangulo', 'EST',
  'When a hand pushes the hook, throw the leg over that arm.|Cuando una mano empuja el gancho, pasá la pierna sobre ese brazo.',
  'Use it as a threat to keep the hands away.|Usalo como amenaza para alejar las manos.',
  'Clear the hook with the elbow in.|Sacá el gancho con el codo adentro.');
N('longstep', 'Long step pass', 'Pase de paso largo', 'dlr', 'top', 'cien', 'yo', 3, .32, 'Guard pass', {}, null, null, 'GC',
  'Turn the hooked leg out, step far behind and slide over the hips.|Girá afuera la pierna enganchada, da un paso largo atrás y deslizate sobre la cadera.',
  'Uses the hook as a hinge.|Usa el gancho como bisagra.',
  'Follow to the back when they turn.|Seguilo a la espalda cuando gira.');
N('rodilla_dlr', 'Knee cut over De la Riva', 'Corte de rodilla contra De la Riva', 'dlr', 'top', 'cien', 'yo', 3, .27, 'Guard pass', { w: .15 }, YO('media'), null, 'EST',
  'Push the hook down and cut the knee to the mat.|Bajá el gancho y cortá con la rodilla al piso.',
  'Even when stopped it leaves you in half guard.|Aunque te frene, te deja en media guardia.',
  'Reverse the hook inside.|Invertí el gancho hacia adentro.');
N('sacar_gancho', 'Clear the hook', 'Sacar el gancho', 'dlr', 'top', 'ga', 'yo', 0, .62, 'Transition', {}, null, null, 'EST',
  'Rotate the knee out, push the foot down and step back.|Rotá la rodilla afuera, bajá el pie y da un paso atrás.',
  'Take away the danger before passing.|Quitá el peligro antes de pasar.',
  'Change to X-guard.|Cambiá a guardia X.');

// ---------- Ashi garami ----------
N('a_silla', 'Advance to the saddle', 'Avanzar al saddle', 'ashi', 'bot', 'silla', 'rival', 0, .42, 'Transition', {}, null, null, 'EST',
  'Pull the leg across your body and triangle from the inside.|Cruzá la pierna sobre tu cuerpo y cerrá el triángulo por dentro.',
  'Position before submission, also with the legs.|Posición antes que sumisión, también con las piernas.',
  'Keep your knee outside.|Mantené la rodilla afuera.');
N('talon_ext', 'Outside heel hook', 'Llave de talón externa', 'ashi', 'bot', 'SUB', null, 0, .16, SUB, { f: .1 }, null, 'sub_talon', 'GC',
  'Catch the heel from the outside and turn.|Atrapá el talón por afuera y girá.',
  'Lower rate than the inside version. Tap early in training!|Menor porcentaje que la interna. ¡En el entrenamiento rendite temprano!',
  'Boot: push the foot and point the knee in.|Empujá el pie a fondo y rodilla hacia adentro.');
N('aoki', 'Aoki lock', 'Llave Aoki', 'ashi', 'bot', 'SUB', null, 0, .28, SUB, { f: .1 }, null, 'sub_recto', 'GC',
  'Foot in the armpit, grip on the heel and twist as in a heel hook with a straight ankle grip.|Pie en la axila, agarrá el talón y torcé mezclando la recta de tobillo con la llave de talón.',
  'New in the list: 34% in 2025, when it was still a surprise, so here it is a little lower.|Nueva en la lista: 34% en 2025, cuando todavía sorprendía, así que acá va un poco más baja.',
  'Stand up and pull the heel out.|Parate y sacá el talón.');
N('toe_ashi', 'Toe hold', 'Llave de dedos (toe hold)', ['ashi', 'silla'], 'bot', 'SUB', null, 0, .11, SUB, { f: .3 }, null, 'sub_toe', 'EST',
  'Figure four on the toes and bend the foot to the buttock.|Figura cuatro en los dedos y llevá el pie hacia la cola.',
  'Use it when the heel is hidden.|Sirve cuando el talón está escondido.',
  'Extend the leg and hide the toes.|Estirá la pierna y escondé los dedos.');
N('ga_ashi', 'Return to open guard', 'Volver a guardia abierta', ['ashi', 'silla'], 'bot', 'ga', 'rival', 0, .75, 'Guard', {}, null, null, 'EST',
  'Let go and put your feet back on the hips.|Soltá y volvé a poner los pies en la cadera.',
  'If the leg is lost, do not wait for the pass.|Si ya perdiste la pierna, no esperes el pase.',
  'Pass while the legs are busy.|Pasá mientras tiene las piernas ocupadas.');
N('backstep_ashi', 'Backstep pass', 'Pase con paso atrás', 'ashi', 'top', 'cien', 'yo', 3, .22, 'Guard pass', {}, YO('silla'), null, 'EST',
  'Turn away from the attacker over the trapped leg and slide out.|Girá de espaldas sobre la pierna atrapada y salí deslizando.',
  'Three points, but turning the wrong way feeds the heel hook.|Tres puntos, pero girar para el lado equivocado regala el talón.',
  'Follow the turn to the saddle.|Seguí el giro al saddle.');
N('contra_ashi', 'Counter ankle lock', 'Recta de tobillo de contra', 'ashi', 'top', 'SUB', null, 0, .09, SUB, { f: .2 }, null, 'sub_recto_t', 'EST',
  'Their foot is also there: trap it and arch.|Su pie también está ahí: atrapalo y arqueá.',
  'Free your own leg first if the attack is tight.|Si te están apretando, primero sacá tu pierna.',
  'Hide the outside foot.|Escondé el pie de afuera.');
N('a_cincuenta', 'Enter 50/50', 'Entrar al 50/50', ['ashi', 'silla'], 'top', 'cincuenta', 'yo', 0, .38, 'Transition', {}, null, null, 'EST',
  'Triangle your own legs around theirs to make it equal.|Cerrá tus piernas en triángulo alrededor de la suya para igualar.',
  'From being attacked to an even fight.|De estar atacado a una pelea pareja.',
  'Keep the free leg out of reach.|Mantené lejos la pierna libre.');

// ---------- Saddle ----------
N('talon_silla', 'Inside heel hook from the saddle', 'Llave de talón interna desde el saddle', 'silla', 'bot', 'SUB', null, 0, .25, SUB, { f: .1 }, null, 'sub_talon_silla', 'GC',
  'Control the knee line, catch the heel under the wrist and turn the hips.|Controlá la línea de la rodilla, atrapá el talón bajo la muñeca y girá la cadera.',
  'Very dangerous for the knee: in training, tap before it hurts.|Muy peligrosa para la rodilla: entrenando, rendite antes de que duela.',
  'Hide the heel, then free the knee.|Escondé el talón y después sacá la rodilla.');
N('kneebar_silla', 'Kneebar from the saddle', 'Llave de rodilla desde el saddle', 'silla', 'bot', 'SUB', null, 0, .24, SUB, { h: .1 }, null, 'sub_kneebar_silla', 'GC',
  'They straighten the leg to hide the heel: hug it and extend.|Estira la pierna para esconder el talón: abrazala y extendé.',
  'The partner of the heel hook: each defense opens the other.|La pareja de la llave de talón: cada defensa abre la otra.',
  'Bend the knee and turn it down.|Flexioná la rodilla y girala hacia abajo.');
N('rasp_silla', 'Come up on top', 'Subir arriba', 'silla', 'bot', 'ga', 'yo', 2, .38, 'Sweep', { f: .1 }, null, null, 'GC',
  'Hold the leg and stand while the opponent defends sitting down.|Con la pierna agarrada, parate mientras el rival defiende sentado.',
  'Sweeps that come from a submission threat work best.|Los raspados que nacen de una amenaza de sumisión son los que más salen.',
  'Sit up and grab the far leg.|Sentate y agarrá la pierna lejana.');
N('esp_silla', 'Saddle to the back', 'Del saddle a la espalda', 'silla', 'bot', 'espalda', 'yo', 4, .20, 'Back take', {}, null, null, 'EST',
  'When they turn away to save the knee, follow and climb.|Cuando gira para salvar la rodilla, seguilo y trepá.',
  'The knee escape often shows the back.|El escape de rodilla muchas veces muestra la espalda.',
  'Do not roll to your belly.|No ruedes boca abajo.');
N('sacar_silla', 'Hide the heel and slip the knee', 'Esconder el talón y sacar la rodilla', 'silla', 'top', 'ga', 'yo', 0, .30, 'Escape', { f: .1 }, null, null, 'EST',
  'Push the top leg down, bring the knee through the line and pull out.|Bajá la pierna de arriba, pasá la rodilla por la línea y salí.',
  'First the heel, then the knee, never the other way round.|Primero el talón, después la rodilla, nunca al revés.',
  'Pinch the knees and re-triangle.|Apretá las rodillas y volvé a cerrar el triángulo.');
N('rodar_silla', 'Roll with the lock', 'Rodar con la llave', 'silla', 'top', 'ashi', 'yo', 0, .36, 'Escape', {}, null, null, 'EST',
  'Turn in the direction of the twist to loosen the legs.|Girá en la dirección de la torsión para aflojar las piernas.',
  'Not free yet, but in a weaker entanglement.|Todavía no estás libre, pero el enredo es más débil.',
  'Follow the roll keeping the heel.|Seguí la rodada sin soltar el talón.');
N('contra_silla', 'Counter heel hook', 'Llave de talón de contra', 'silla', 'top', 'SUB', null, 0, .06, SUB, { f: .1 }, null, 'sub_recto_t', 'EST',
  'Attack the exposed foot before yours is finished.|Atacá el pie que quedó expuesto antes de que terminen el tuyo.',
  'A race you usually lose.|Una carrera que casi siempre perdés.',
  'Triangle and hide your feet.|Cerrá el triángulo y escondé los pies.');

// ---------- 50/50 ----------
N('talon_50', 'Heel hook from 50/50', 'Llave de talón desde 50/50', 'cincuenta', 'bot', 'SUB', null, 0, .20, SUB, { f: .1 }, null, 'sub_talon_50', 'POS',
  'Win the hand fight, expose the heel and turn.|Ganá la pelea de manos, mostrá el talón y girá.',
  '50/50 ends in a submission 14-18% of the time.|El 50/50 termina en sumisión 14-18% de las veces.',
  'Same leg, same attack: answer first.|Misma pierna, mismo ataque: contestá primero.');
N('rasp_50', '50/50 sweep', 'Raspado de 50/50', 'cincuenta', 'bot', 'cincuenta', 'yo', 2, .44, 'Sweep', { f: .15 }, null, null, 'GC',
  'Come up over the locked legs and push the opponent back.|Subí por encima de las piernas trabadas y empujá al rival hacia atrás.',
  '44% in 2023. The famous see-saw: they can do it back.|44% en 2023. El famoso sube y baja: él puede devolvértelo.',
  'Hold the sleeve and keep your posture.|Agarrá la manga y mantené la postura.');
N('esp_50', 'Back take from 50/50', 'Espalda desde 50/50', 'cincuenta', 'bot', 'espalda', 'yo', 4, .18, 'Back take', { h: -.1 }, null, null, 'EST',
  'Invert under the leg and climb up the back.|Invertite por debajo de la pierna y trepá a la espalda.',
  'Low chance, big reward.|Poca chance, gran premio.',
  'Sit heavy on the hips.|Sentate pesado en la cadera.');
N('dlr_50', 'Release to De la Riva', 'Soltar a De la Riva', 'cincuenta', 'bot', 'dlr', 'rival', 0, .58, 'Guard', {}, null, null, 'EST',
  'Unlock the triangle and hook from the outside.|Abrí el triángulo y enganchá por afuera.',
  'Leaves a stuck position with your guard intact.|Salís de una posición trabada con la guardia intacta.',
  'Pass when the legs open.|Pasá cuando se abren las piernas.');
N('talon_50t', 'Heel hook from the top', 'Llave de talón desde arriba', 'cincuenta', 'top', 'SUB', null, 0, .18, SUB, { f: .1 }, null, 'sub_recto_t', 'POS',
  'Sit back a little, catch the heel and turn.|Sentate un poco atrás, atrapá el talón y girá.',
  'Both have it: speed decides.|Los dos la tienen: decide la velocidad.',
  'Hide the heel and stand.|Escondé el talón y parate.');
N('pase_50', 'Untangle and pass', 'Desenredar y pasar', 'cincuenta', 'top', 'cien', 'yo', 3, .22, 'Guard pass', { w: .15 }, null, null, 'EST',
  'Push the knee through, free the foot and slide to the side.|Pasá la rodilla, liberá el pie y deslizate al costado.',
  'Patient work that pays three points.|Trabajo paciente que paga tres puntos.',
  'Keep the triangle closed.|Mantené cerrado el triángulo.');
N('salir_50', 'Free the leg to open guard', 'Sacar la pierna a guardia abierta', 'cincuenta', 'top', 'ga', 'yo', 0, .44, 'Escape', {}, null, null, 'EST',
  'Stand, push the triangle down and pull the leg out.|Parate, empujá el triángulo hacia abajo y sacá la pierna.',
  'Removes the leg lock danger and keeps the top.|Quita el peligro de las llaves y mantiene la posición de arriba.',
  'Lift the hips and follow.|Levantá la cadera y seguilo.');
