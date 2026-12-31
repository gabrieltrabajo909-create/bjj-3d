// The techniques of the user's own movement map (the "mapa-bjj" app): they use the names of the map, and the ones that were missing are here.
// They carry a mark in the lists and can be seen alone in the library.
// Existing techniques: id: [English name, Spanish name, how|cómo (optional, when the notes of the map explain it better)]
const DEL_MAPA = {
  tirar: ['Pull guard', 'Sentarse en guardia (pull guard)'],
  simple: ['One leg tackle (single leg)', 'Tacle a una pierna (single leg)', 'Grab one leg with both arms, head against the ribs, lift it and drive until the opponent falls. You land on top in half guard.|Agarrá una pierna con los dos brazos, cabeza contra las costillas, levantala y empujá hasta que caiga. Quedás arriba, en media guardia.'],
  drag_pie: ['Arm drag + kick the leg', 'Arm drag + patear la pierna', 'Hold the wrist and pull the arm across. Kick the near leg from behind with your foot. As the balance breaks, circle behind and take the back.|Agarrá la muñeca y tirá del brazo cruzándolo. Pateale la pierna cercana desde atrás con tu pie. Cuando pierde el equilibrio, girá por detrás y tomá la espalda.'],
  guil_pie: ['Standing guillotine', 'Guillotina de pie', 'Grab the neck, put it under your arm, lock your hands and lift.|Agarrá el cuello, ponelo debajo de tu brazo, cerrá las manos y levantá.'],
  armbar_gc: ['Armbar from guard', 'Armbar desde la guardia'],
  triangulo: ['Triangle', 'Triángulo'],
  kimura_gc: ['Arm trap → Kimura from full guard', 'Atrapar el brazo → Kimura desde la guardia', 'Grab the wrist and trap that arm with your knee. Pass your other arm over it and hold your own wrist. Turn the arm behind the back.|Agarrá la muñeca y atrapá ese brazo con tu rodilla. Pasá el otro brazo por encima y agarrate tu propia muñeca. Girale el brazo hacia la espalda.'],
  kata_gc: ['Head and arm choke - full guard', 'Estrangulación de cabeza y brazo - guardia cerrada'],
  guil_gc: ['Guillotine from the guard', 'Guillotina en la guardia'],
  pase_media: ['Half guard pass', 'Pasaje de media guardia', 'Push the face away with your shoulder, free the trapped leg, push the outside leg down and walk to the side.|Empujale la cara con el hombro, liberá la pierna atrapada, bajale la pierna de afuera y pasá al costado.'],
  montar: ['Climb to mount', 'Subir a la montada'],
  kimura_cien: ['Kimura from side control', 'Kimura desde side control'],
  americana_cien: ['Americana from side control', 'Americana desde side control', 'One knee controls the hips and the other one the near arm, with a lot of weight on the chest. The crossface hand catches the far arm and pins it, with your elbow next to the head. The free hand goes under the arm and holds your wrist. Lift the elbow to finish.|Una rodilla controla la cadera y la otra el brazo cercano, con mucho peso en el pecho. La mano del crossface atrapa el otro brazo y lo clava, con tu codo junto a la cabeza. La mano libre pasa por debajo del brazo y agarra tu muñeca. Levantale el codo para terminar.'],
  kata_cien: ['Head and arm choke - side control', 'Estrangulación de cabeza y brazo - side control'],
  armbar_lejos: ['Fish the outer arm → Armbar', 'Pescar el brazo de afuera → Armbar'],
  espalda_mont: ['Take the back', 'Tomar la espalda'],
  americana_mont: ['Americana from mount', 'Americana desde la montada'],
  kimura_mont: ['Kimura from mount', 'Kimura desde la montada'],
  armbar_mont: ['Armbar from mount', 'Armbar desde la montada'],
  kata_mont: ['Head and arm choke - mount', 'Estrangulación de cabeza y brazo - montada'],
  triang_cien: ['Frame face + leg over → Triangle', 'Marco en la cara + pasar la pierna → Triángulo'],
  armbar_cien: ['Frame face + leg over → Armbar', 'Marco en la cara + pasar la pierna → Armbar'],
  guardia_cien: ['Reguard', 'Reponer la guardia (reguard)'],
  mataleon: ['Rear naked choke', 'Mata león'],
  remontar: ['Remount', 'Volver a la montada (remount)'],
};
for (const id in DEL_MAPA) {
  const t = TECNICAS.find(t => t.id === id), [en, es, como] = DEL_MAPA[id];
  t.nombre = en; t.es = [es, ...t.es.slice(1)]; t.mapa = 1;
  if (como) [t.desc, t.es[1]] = como.split('|');
}
Object.assign(TECNICAS.find(t => t.id === 'simple'), { a: 'media' });

// ---------- The ones that were missing ----------
const M_ = (...a) => { N(...a); TECNICAS[TECNICAS.length - 1].mapa = 1; };
M_('doble_cabeza', 'Double leg tackle - head down', 'Tacle a las dos piernas - cabeza abajo', 'pie', 'n', 'cien', 'yo', 2, .27, 'Takedown', { f: .25, w: .25 }, RIV('frente'), null, 'EST',
  'Drop low with the head down and to one side of the hips. Hug both legs behind the knees. Drive to the side and land past the legs, chest on chest.|Bajá mucho, con la cabeza abajo y al costado de la cadera. Abrazá las dos piernas detrás de las rodillas. Empujá hacia el costado y caé pasando las piernas, pecho contra pecho.',
  'You skip the guard: you land in side control. With the head down the neck is exposed if they stop you.|Te salteás la guardia: caés en side control. Con la cabeza abajo, el cuello queda expuesto si te frenan.',
  'Throw the legs back and take the neck.|Tirá las piernas atrás y agarrá el cuello.');
M_('doble_cruz', 'Double leg, cross grip - guard pass', 'Doble pierna con agarre cruzado - pasaje', 'pie', 'n', 'cien', 'yo', 2, .27, 'Takedown', { f: .3 }, null, null, 'EST',
  'Change levels and cross your arms: each hand takes the opposite leg. Pull both knees together and lift. Turn the legs to one side and land already past them.|Bajá de nivel y cruzá los brazos: cada mano agarra la pierna contraria. Juntale las rodillas y levantá. Girale las piernas a un lado y caé con la guardia ya pasada.',
  'The crossed arms turn the legs, so the opponent cannot close the guard.|Los brazos cruzados le giran las piernas, y así no puede cerrar la guardia.',
  'Keep the feet apart and push the head down.|Pies separados y empujale la cabeza hacia abajo.');
M_('cuello_piso', 'Collar tie - drag to the ground', 'Collar tie - arrastrar al piso', 'pie', 'n', 'cien', 'yo', 2, .29, 'Takedown', { f: .3, w: .1 }, null, null, 'EST',
  'Hand behind the neck and the other one on the arm. Pull the head down and step back in a circle. Keep dragging until they fall, and cover them from the side.|Una mano en la nuca y la otra en el brazo. Bajale la cabeza y da un paso atrás en círculo. Seguí arrastrando hasta que caiga y tapalo desde el costado.',
  'Works when the opponent pushes forward: you use that push.|Sale cuando el rival empuja hacia adelante: usás ese empuje.',
  'Head up, hips under you, and take the hand off your neck.|Cabeza arriba, cadera debajo tuyo, y sacate la mano de la nuca.');
M_('cuello_pierna', 'Collar tie → leg', 'Collar tie → pierna', 'pie', 'n', 'cien', 'yo', 2, .30, 'Takedown', { f: .2 }, null, null, 'EST',
  'Hand behind the neck and pull down. When they lift the head to resist, drop and take the legs. Drive to the side and land in side control.|Mano en la nuca y tirá hacia abajo. Cuando levanta la cabeza para resistir, bajá y agarrale las piernas. Empujá hacia el costado y caé en side control.',
  'The pull makes them stand up straight, just what the attack on the legs needs.|El tirón hace que se enderece, justo lo que necesita el ataque a las piernas.',
  'Do not answer the pull by standing tall: keep the knees bent.|No respondas al tirón enderezándote: rodillas flexionadas.');
M_('ruso_esp', 'Russian arm control → Back', 'Russian arm control → Espalda', 'pie', 'n', 'espalda', 'yo', 4, .23, 'Back take', { f: .15 }, null, null, 'EST',
  'Hold one arm with both hands, one on the wrist and one above the elbow. Shoulder against their shoulder, so they cannot face you. Walk behind and take the back.|Agarrá un brazo con las dos manos, una en la muñeca y otra arriba del codo. Tu hombro contra el suyo, para que no pueda ponerse de frente. Caminá hacia atrás de su cuerpo y tomá la espalda.',
  'With the arm trapped they cannot turn toward you.|Con el brazo atrapado no puede girar hacia vos.',
  'Pull the elbow back to your ribs and square your hips.|Llevá el codo a tus costillas y poné la cadera de frente.');
M_('trampa_mont', 'Arm-in choke setup → mount', 'Preparar cabeza y brazo → montada', 'cien', 'top', 'montada', 'yo', 4, .42, 'Transition', { w: .15 }, null, null, 'EST',
  'Trap the head and one arm between your arms, as for the choke. The threat makes them defend the neck. Slide the knee over the belly and mount.|Atrapá la cabeza y un brazo entre tus brazos, como para estrangular. La amenaza lo obliga a cuidar el cuello. Pasá la rodilla sobre la panza y montá.',
  'With one arm trapped they cannot block your knee, and the choke is still there from the mount.|Con un brazo atrapado no puede bloquearte la rodilla, y desde la montada la estrangulación sigue ahí.',
  'Keep the elbow on your ribs so it does not cross your face.|Codo pegado a las costillas, para que no te cruce la cara.');
M_('pescar_kimura', 'Fish the outer arm → Kimura', 'Pescar el brazo de afuera → Kimura', 'cien', 'top', 'SUB', null, 0, .18, SUB, { f: .3 }, null, 'sub_kimura_cien', 'EST',
  'Hook the far arm when it pushes you and pull it up to your chest. Hold the wrist and lock your other arm around it. Lift the elbow and turn the shoulder.|Enganchá el brazo lejano cuando te empuja y traelo a tu pecho. Agarrá la muñeca y cerrá tu otro brazo alrededor. Levantá el codo y girale el hombro.',
  'If the arm is straight, go for the armbar. If it is bent, for the kimura.|Si el brazo queda estirado, andá al armbar. Si queda doblado, a la kimura.',
  'Do not push with the far arm; hold your own thigh.|No empujes con el brazo lejano; agarrate el muslo.');
M_('reversal', 'Reversal (bridge + close the guard)', 'Reversal (puente + cerrar la guardia)', 'cien', 'bot', 'gc', 'rival', 0, .24, 'Escape', { f: .25 }, null, null, 'EST',
  'Frame the neck with one arm and put the other hand on the hip. Bridge hard to lift them. Take your head to the other side and turn your hips to face them. Close the guard and attack.|Marco en el cuello con un brazo y la otra mano en la cadera. Puente fuerte para levantarlo. Pasá la cabeza al otro lado y girá la cadera hasta quedar de frente. Cerrá la guardia y atacá.',
  'The bridge makes the space; without it the legs do not come in.|El puente hace el espacio; sin puente no entran las piernas.',
  'Hips low and take the frame off your neck.|Cadera baja y sacate el marco del cuello.');
Object.assign(CAMINOS, { doble_cabeza: [0, 1, .3, 0], doble_cruz: [0, -1, .3, 0], cuello_piso: [0, 1, .14, 0], cuello_pierna: [0, 1, .3, 0], ruso_esp: [0, 1, .14, 0], trampa_mont: [.5, 1, .3, 0], pescar_kimura: [1, 1, .14, 0], reversal: [.5, 1, .3, 0] });

// ---------- What happens before the end ----------
// A step is a pose ('k_tiro'), grips on the pose where they are ({ g: 'contacts', como in gestos.js', pose }), or a part of the way to another position ({ a, f, up: who is on top })
const COLLAR = 'manod > o.cuello:.5:b | gancho fuerte; manoi > o.brazod:.8 | agarra; rcol=14; rcue=22', RUSO = 'manoi > o.antebrazoi:.95 | agarra; manod > o.brazoi:.7 | agarra; p=0.05,0,0.11; g=8';
const MARCO = 'manod > o.cuello:.5:f | palma; manoi > o.pelvis:.6:fd | palma; pi=.16,-.34,.34; g=-18; col=0,0,-6; p=0,0.04,0; cue=6';
const DOS_PIERNAS = 'manoi > o.muslod:.75:b,out | gancho; manod > o.musloi:.75:b,out | gancho';
Object.assign(CLAVES, {
  doble: [{ pose: 'k_tiro', g: DOS_PIERNAS, d: 1 }],
  simple: [{ pose: 'k_tiro', g: 'manoi > o.muslod:.8:b,out | gancho; manod > o.piernad:.2 | agarra; rpd=-.14,-.42,.34; g=-10', d: 1 }],
  drag_pie: [{ g: 'manod > o.antebrazoi:.9 | agarra; manoi > o.brazoi:.8 | agarra; pied:.5:up > o.piernai:.8:b; p=0,0,.06; rcol=8' }],
  doble_cabeza: [{ pose: 'k_tiro_bajo', g: DOS_PIERNAS }],
  doble_cruz: [{ pose: 'k_tiro_cruz', g: 'manoi > o.musloi:.8 | gancho; manod > o.muslod:.8 | gancho', d: 1.1 }],
  cuello_piso: [{ g: COLLAR }, { a: 'frente', f: .55 }],
  cuello_pierna: [{ g: COLLAR }, { pose: 'k_tiro', g: DOS_PIERNAS }],
  ruso_esp: [{ g: RUSO, d: 1 }],
  trampa_mont: [{ a: 'sub_kata_cien', f: .8, d: 1.2 }],
  pescar_kimura: [{ g: 'manoi > o.brazod:.9 | gancho; manod > o.antebrazod:.8 | agarra; g=10', d: 1 }],
  reversal: [{ g: MARCO }, { g: MARCO.replace('p=0,0.04,0', 'p=0,.04,.26').replace('col=0,0,-6', 'col=-16,0,-6').replace('pi=.16,-.34,.34', 'pi=.16,-.4,-.24') + '; pd=-.16,-.4,-.24; rp=0,0,-.26', d: 1 }],
});
