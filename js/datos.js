// Datos del juego: posiciones, técnicas, tasas de éxito y fuentes.
// Las tasas base (p) son la probabilidad de que la técnica funcione entre dos luchadores
// iguales (175 cm, 80 kg, fuerza 5). Luego se ajustan según altura, peso y fuerza.

const FUENTES = {
  W19: { corto: 'Williams et al. 2019', largo: 'Williams, Fraser y otros (2019). "Technique utilisation and efficiency in competitive Brazilian Jiu-Jitsu matches at white and blue belts". International Journal of Performance Analysis in Sport 19(3): 353-369. 140 combates. Tirar a la guardia 94 %, raspado de tijera 55 %, toma de espalda 60 %, raspado de guardia X 63 %, raspado de cadera 38 %.' },
  GC24: { corto: 'No-Gi 2024 (2.495 intentos)', largo: 'The Grappling Conjecture, "The Year in No-Gi Grappling 2024" (enero 2025). 2.495 intentos de sumisión y 329 finalizaciones (15 %). Kneebar 27,2 %, mata-león 25,7 %, anaconda 22,7 %, D\'Arce 22,5 %, llave de talón interna 21,2 %. Raspados 36 %, derribos 31 %, pasajes 24 % (flotante 46,4 %, rodilla 31,3 %).' },
  IB23: { corto: 'IBJJF Mundial 2023', largo: 'IBJJF, "2023 World Championships submission breakdown". 47 sumisiones (cuartos a finales, adultos negros): estrangulación por la espalda 44,7 %, llave de brazo 21,3 %, triángulo 4 casos. Tasa de sumisión 36,7 %.' },
  BH: { corto: 'BJJ Heroes', largo: 'BJJ Heroes, estadísticas de los Mundiales IBJJF 2014-2022: entre 26 % y 42 % de los combates de cinturón negro terminan por sumisión; cerca del 49 % de las sumisiones salen desde abajo; las tomas de espalda son la ruta de sumisión más productiva.' },
  EST: { corto: 'Estimación', largo: 'Estimación propia, calibrada con los promedios por categoría (derribos 31 %, raspados 36 %, pasajes 24 %, sumisiones 15 %; No-Gi 2024) y con el uso de cada técnica en competencia (IBJJF, BJJ Heroes).' },
  IBJJF: { corto: 'Reglas IBJJF', largo: 'Puntos según el reglamento IBJJF: derribo 2, raspado 2, rodilla en el estómago 2, pasaje de guardia 3, montada 4, toma de espalda 4.' },
};

// rol: 'n' (neutral, de pie), 'top' (arriba) o 'bot' (abajo).
const POSICIONES = {
  pie:      { nombre: 'De pie', neutral: true, desc: 'Los dos de pie, agarrados en el clinch. Desde aquí se derriba, se tira a la guardia o se busca la espalda.' },
  gc:       { nombre: 'Guardia cerrada', top: 'dentro de la guardia', bot: 'con guardia cerrada', desc: 'El de abajo cruza los pies detrás de la espalda del rival. Muy buena para raspar y atacar brazo y cuello; el de arriba tiene que abrirla antes de pasar.' },
  ga:       { nombre: 'Guardia abierta', top: 'pasando la guardia', bot: 'con guardia abierta', desc: 'El de abajo controla con los pies en las caderas y agarra las mangas. El de arriba está de pie buscando pasar.' },
  media:    { nombre: 'Media guardia', top: 'en la media guardia', bot: 'con media guardia', desc: 'El de abajo atrapa una pierna del rival entre las suyas. Arriba busca liberar la pierna; abajo busca el underhook para raspar o tomar la espalda.' },
  cien:     { nombre: 'Cien kilos (control lateral)', top: 'controlando de lado', bot: 'debajo del control lateral', desc: 'Pecho contra pecho, de costado. Posición dominante: arriba presiona y ataca brazos; abajo hace gamba para recuperar la guardia.' },
  rodilla:  { nombre: 'Rodilla en el estómago', top: 'con la rodilla en el estómago', bot: 'debajo de la rodilla', desc: 'Rodilla sobre la barriga, la otra pierna estirada. Mucha presión y movilidad; abre la llave de brazo y la montada.' },
  montada:  { nombre: 'Montada', top: 'montado', bot: 'debajo de la montada', desc: 'Sentado sobre el torso del rival. Vale 4 puntos y abre llaves de brazo y estrangulaciones. Abajo: upa o codo-rodilla.' },
  espalda:  { nombre: 'Espalda', top: 'en la espalda (con ganchos)', bot: 'con la espalda tomada', desc: 'Pecho contra la espalda del rival, ganchos con los pies y cinturón de seguridad. Es la posición desde donde más se finaliza en competencia.' },
  tortuga:  { nombre: 'Tortuga', top: 'atacando la tortuga', bot: 'en tortuga', desc: 'El de abajo en cuatro apoyos, protegiendo el cuello. El de arriba busca meter ganchos y tomar la espalda.' },
  frente:   { nombre: 'Control frontal', top: 'con control frontal', bot: 'con la cabeza abajo', desc: 'Front headlock: la cabeza del rival bajo tu axila. Abre guillotina, anaconda, D\'Arce y el giro a la espalda.' },
  ashi:     { nombre: 'Ashi garami', top: 'con la pierna atrapada', bot: 'atacando la pierna', desc: 'Enredo de piernas para aislar una pierna del rival. Abre llaves de talón, rectos de tobillo y kneebar.' },
};

function T(id, nombre, desde, rol, a, up, pts, p, tipo, m, fallo, anim, src, desc) {
  return { id, nombre, desde: [].concat(desde), rol, a, up, pts, p, tipo, m: m || {}, fallo: fallo || null, anim: anim || null, src, desc };
}
// a: posición de destino, o 'SUB' si es una sumisión.
// up: quién queda arriba si sale bien: 'yo', 'rival' o null (de pie).
// m: modificadores { f: fuerza, w: peso, h: altura } (positivo = ser más ayuda).
// fallo: { a, up } a dónde se va si falla (null = se queda donde estaba).
const TECNICAS = [
  // ---- De pie ----
  T('doble', 'Doble pierna', 'pie', 'n', 'ga', 'yo', 2, 0.36, 'Derribo', { f: .3, w: .25 }, { a: 'frente', up: 'rival' }, null, 'GC24', 'Bajar el nivel, entrar con la rodilla y levantar las dos piernas. Si el rival hace sprawl te queda la cabeza abajo.'),
  T('simple', 'Pierna simple (single leg)', 'pie', 'n', 'ga', 'yo', 2, 0.34, 'Derribo', { f: .2 }, null, null, 'GC24', 'Atrapar una pierna y terminar empujando o barriendo la otra.'),
  T('osoto', 'O-soto-gari', 'pie', 'n', 'cien', 'yo', 2, 0.28, 'Derribo', { f: .3, w: .2, h: .15 }, null, null, 'EST', 'Barrida de judo: romper el equilibrio hacia atrás y segar la pierna de apoyo.'),
  T('seoi', 'Ippon seoi-nage', 'pie', 'n', 'cien', 'yo', 2, 0.24, 'Derribo', { f: .3, h: -.15 }, { a: 'tortuga', up: 'rival' }, null, 'EST', 'Proyección de hombro. Si falla, quedás de espaldas al rival.'),
  T('tirar', 'Tirar a la guardia', 'pie', 'n', 'gc', 'rival', 0, 0.94, 'Guardia', {}, null, null, 'W19', 'Sentarse llevando al rival a la guardia cerrada. No da puntos pero casi siempre funciona.'),
  T('drag_pie', 'Arm drag a la espalda', 'pie', 'n', 'espalda', 'yo', 4, 0.22, 'Espalda', { h: .1 }, null, null, 'EST', 'Arrastrar el brazo, pasar por el costado y tomar la espalda.'),
  T('snap', 'Snap down (bajar la cabeza)', 'pie', 'n', 'frente', 'yo', 0, 0.50, 'Control', { f: .2 }, null, null, 'EST', 'Tirar la cabeza del rival hacia abajo para llegar al control frontal.'),
  T('ashi_pie', 'Entrada a ashi garami', 'pie', 'n', 'ashi', 'rival', 0, 0.45, 'Piernas', {}, null, null, 'EST', 'Sentarse metiendo las piernas para enredar una pierna del rival.'),

  // ---- Guardia cerrada, abajo ----
  T('tijera', 'Raspado de tijera', 'gc', 'bot', 'montada', 'yo', 2, 0.55, 'Raspado', { h: .1 }, { a: 'ga', up: 'rival' }, null, 'W19', 'Una tibia en la barriga del rival y la otra pierna corta su rodilla: tijera y a la montada.'),
  T('cadera', 'Raspado de cadera (hip bump)', 'gc', 'bot', 'montada', 'yo', 2, 0.38, 'Raspado', { f: .2, w: .15 }, null, null, 'W19', 'Sentarse, apoyar una mano y empujar con la cadera para voltear al rival.'),
  T('triangulo', 'Triángulo', 'gc', 'bot', 'SUB', null, 0, 0.20, 'Sumisión', { h: .35 }, { a: 'ga', up: 'rival' }, 'sub_triangulo', 'IB23', 'Una pierna sobre el cuello y un brazo adentro: se cierra el triángulo con las piernas. Ayuda tener piernas largas.'),
  T('armbar_gc', 'Llave de brazo desde la guardia', 'gc', 'bot', 'SUB', null, 0, 0.20, 'Sumisión', { h: .15 }, { a: 'ga', up: 'rival' }, 'sub_armbar_gc', 'IB23', 'Girar la cadera, pasar la pierna sobre la cara y extender el codo. Segunda sumisión más común en el Mundial 2023.'),
  T('kimura_gc', 'Kimura desde la guardia', 'gc', 'bot', 'SUB', null, 0, 0.18, 'Sumisión', { f: .35 }, null, 'sub_kimura_gc', 'EST', 'Agarre en figura cuatro sobre la muñeca y giro del hombro hacia la espalda.'),
  T('omoplata', 'Omoplata', 'gc', 'bot', 'SUB', null, 0, 0.12, 'Sumisión', { h: .2 }, { a: 'ga', up: 'rival' }, 'sub_omoplata', 'EST', 'Llave de hombro con las piernas. Si el rival rueda, se pierde la guardia cerrada.'),
  T('cruzada_gc', 'Estrangulación cruzada', 'gc', 'bot', 'SUB', null, 0, 0.14, 'Sumisión', { f: .15 }, null, 'sub_cruzada_gc', 'EST', 'Las dos manos en el cuello del kimono, cruzadas, y codos hacia afuera.'),
  T('drag_gc', 'Arm drag a la espalda (desde la guardia)', 'gc', 'bot', 'espalda', 'yo', 4, 0.30, 'Espalda', {}, null, null, 'W19', 'Arrastrar el brazo cruzado, sentarse y subir a la espalda. La toma de espalda funcionó el 60 % de las veces en el estudio de Williams.'),

  // ---- Guardia cerrada, arriba ----
  T('abrir', 'Abrir la guardia de pie', 'gc', 'top', 'ga', 'yo', 0, 0.55, 'Pasaje', { f: .25, h: .1 }, null, null, 'EST', 'Pararse con buena postura, controlar las caderas y abrir los pies del rival.'),
  T('apilar', 'Pasaje apilando (stack)', 'gc', 'top', 'cien', 'yo', 3, 0.18, 'Pasaje', { w: .35, f: .2 }, null, null, 'EST', 'Pasar los dos brazos por debajo de las piernas y apilar al rival sobre sus hombros.'),

  // ---- Guardia abierta, abajo ----
  T('xguard', 'Raspado de guardia X', 'ga', 'bot', 'media', 'yo', 2, 0.63, 'Raspado', { w: -.1 }, null, null, 'W19', 'Meterse debajo del rival, enganchar su pierna con las dos piernas y voltearlo. 63 % de éxito en el estudio de Williams.'),
  T('berimbolo', 'Berimbolo', 'ga', 'bot', 'espalda', 'yo', 4, 0.22, 'Espalda', { h: -.1 }, null, null, 'EST', 'Desde la De la Riva, rodar por debajo del rival y salir en su espalda.'),
  T('cerrar', 'Recuperar guardia cerrada', 'ga', 'bot', 'gc', 'rival', 0, 0.50, 'Guardia', { h: .15 }, null, null, 'EST', 'Volver a cruzar los pies detrás de la espalda del rival.'),
  T('ashi_ga', 'Entrada a ashi garami', 'ga', 'bot', 'ashi', 'rival', 0, 0.45, 'Piernas', {}, null, null, 'EST', 'Desde abajo, meter las piernas y aislar una pierna del rival.'),
  T('levantar', 'Levantarse técnicamente', 'ga', 'bot', 'pie', null, 0, 0.50, 'Escape', {}, null, null, 'EST', 'Apoyar una mano atrás y levantarse sin dar la espalda.'),

  // ---- Guardia abierta, arriba ----
  T('toreando', 'Pasaje toreando', 'ga', 'top', 'cien', 'yo', 3, 0.30, 'Pasaje', { h: .1, w: -.1 }, null, null, 'GC24', 'Agarrar las rodillas o el pantalón, empujar las piernas a un lado y correr al otro.'),
  T('rodilla_pas', 'Pasaje de rodilla atravesada', 'ga', 'top', 'cien', 'yo', 3, 0.30, 'Pasaje', { w: .15 }, { a: 'media', up: 'yo' }, null, 'GC24', 'Cortar con la rodilla sobre el muslo del rival. Si no termina, quedás en media guardia (31 % en No-Gi 2024).'),
  T('flotante', 'Pasaje flotante', 'ga', 'top', 'cien', 'yo', 3, 0.40, 'Pasaje', { w: .2 }, { a: 'media', up: 'yo' }, null, 'GC24', 'Presión de pecho y caderas que "flotan" sobre las piernas del rival. El pasaje más eficiente de 2024 (46 %).'),
  T('salir_ga', 'Salir y quedar de pie', 'ga', 'top', 'pie', null, 0, 0.65, 'Escape', {}, null, null, 'EST', 'Romper los agarres y alejarse para volver a empezar de pie.'),

  // ---- Media guardia, abajo ----
  T('oldschool', 'Raspado old school', 'media', 'bot', 'media', 'yo', 2, 0.38, 'Raspado', { f: .15 }, null, null, 'EST', 'Underhook, agarrar el tobillo de la pierna atrapada y volcar al rival.'),
  T('dogfight', 'Underhook a la espalda (dog fight)', 'media', 'bot', 'espalda', 'yo', 4, 0.25, 'Espalda', { f: .1 }, null, null, 'BH', 'Subir con el underhook a las rodillas y dar la vuelta hasta la espalda.'),
  T('kimura_media', 'Kimura desde media guardia', 'media', 'bot', 'SUB', null, 0, 0.15, 'Sumisión', { f: .35 }, null, 'sub_kimura_gc', 'EST', 'Atrapar la muñeca del brazo que se apoya en el piso y girar el hombro.'),
  T('reponer_media', 'Gamba y recuperar guardia', 'media', 'bot', 'gc', 'rival', 0, 0.45, 'Guardia', { w: .15 }, null, null, 'EST', 'Hacer gamba (escape de cadera), meter la rodilla y cerrar la guardia.'),

  // ---- Media guardia, arriba ----
  T('pase_media', 'Pasaje de media guardia', 'media', 'top', 'cien', 'yo', 3, 0.32, 'Pasaje', { w: .2 }, null, null, 'GC24', 'Cruzar la cara del rival (crossface), aplastar y sacar la rodilla atrapada.'),
  T('kata_media', 'Kata-gatame (triángulo de brazo)', 'media', 'top', 'SUB', null, 0, 0.14, 'Sumisión', { f: .25, w: .2 }, null, 'sub_kata_media', 'EST', 'Atrapar cabeza y brazo con los brazos y apretar con el hombro.'),

  // ---- Cien kilos, arriba ----
  T('montar', 'Subir a la montada', 'cien', 'top', 'montada', 'yo', 4, 0.50, 'Transición', { w: .1 }, { a: 'media', up: 'yo' }, null, 'EST', 'Deslizar la rodilla sobre la barriga y pasar la pierna. Si te atrapa la pierna, quedás en media.'),
  T('rodilla_t', 'Rodilla en el estómago', 'cien', 'top', 'rodilla', 'yo', 2, 0.62, 'Transición', {}, null, null, 'IBJJF', 'Subir la rodilla a la barriga del rival manteniendo el control. Vale 2 puntos.'),
  T('americana_cien', 'Americana', 'cien', 'top', 'SUB', null, 0, 0.22, 'Sumisión', { f: .35 }, null, 'sub_americana_cien', 'EST', 'Clavar la muñeca en el piso, figura cuatro y levantar el codo.'),
  T('kimura_cien', 'Kimura desde cien kilos', 'cien', 'top', 'SUB', null, 0, 0.20, 'Sumisión', { f: .35 }, null, 'sub_kimura_cien', 'EST', 'Figura cuatro en el brazo lejano y girar el hombro hacia arriba.'),
  T('kata_cien', 'Kata-gatame desde cien kilos', 'cien', 'top', 'SUB', null, 0, 0.20, 'Sumisión', { f: .2, w: .2 }, null, 'sub_kata_cien', 'EST', 'Triángulo de brazo: cabeza y brazo atrapados, pasar al otro lado y apretar.'),

  // ---- Cien kilos, abajo ----
  T('gamba_cien', 'Gamba y reponer media guardia', 'cien', 'bot', 'media', 'rival', 0, 0.38, 'Escape', { w: .2, f: .1 }, null, null, 'EST', 'Marcos con los brazos, escape de cadera y meter la rodilla.'),
  T('tortuga_cien', 'Girar a tortuga', 'cien', 'bot', 'tortuga', 'rival', 0, 0.45, 'Escape', { f: .1 }, null, null, 'EST', 'Girar hacia el rival y quedar en cuatro apoyos. Salís de abajo, pero cuidado con la espalda.'),

  // ---- Montada, arriba ----
  T('armbar_mont', 'Llave de brazo desde la montada', 'montada', 'top', 'SUB', null, 0, 0.24, 'Sumisión', { h: .1 }, { a: 'gc', up: 'rival' }, 'sub_armbar_suelo', 'IB23', 'Aislar un brazo, girar y caer hacia atrás extendiendo el codo. Si se escapa, terminás en su guardia.'),
  T('americana_mont', 'Americana desde la montada', 'montada', 'top', 'SUB', null, 0, 0.22, 'Sumisión', { f: .35 }, null, 'sub_americana_mont', 'EST', 'Clavar la muñeca al lado de la cabeza y levantar el codo.'),
  T('cruzada_mont', 'Estrangulación cruzada desde la montada', 'montada', 'top', 'SUB', null, 0, 0.20, 'Sumisión', { f: .15 }, null, 'sub_cruzada_mont', 'EST', 'Manos cruzadas en el cuello del kimono y bajar el pecho.'),
  T('espalda_mont', 'Tomar la espalda cuando gira', 'montada', 'top', 'espalda', 'yo', 4, 0.45, 'Espalda', {}, null, null, 'BH', 'Si el rival se da vuelta para escapar, meter los ganchos y tomar la espalda.'),

  // ---- Montada, abajo ----
  T('upa', 'Upa (puente y rolar)', 'montada', 'bot', 'gc', 'yo', 0, 0.30, 'Escape', { f: .2, w: .25 }, null, null, 'EST', 'Atrapar brazo y pie del mismo lado, puente explosivo y rolar. Quedás dentro de su guardia.'),
  T('codo_rodilla', 'Escape codo-rodilla', 'montada', 'bot', 'media', 'rival', 0, 0.35, 'Escape', { h: .1 }, null, null, 'EST', 'Marco, escape de cadera y recuperar una pierna metiendo el codo contra la rodilla.'),

  // ---- Rodilla en el estómago ----
  T('armbar_rod', 'Llave de brazo desde rodilla en el estómago', 'rodilla', 'top', 'SUB', null, 0, 0.22, 'Sumisión', {}, { a: 'ga', up: 'yo' }, 'sub_armbar_suelo', 'IB23', 'Cuando el rival empuja la rodilla, pasar la pierna sobre la cabeza y extender el brazo.'),
  T('montar_rod', 'Pasar a la montada', 'rodilla', 'top', 'montada', 'yo', 4, 0.55, 'Transición', {}, null, null, 'EST', 'Deslizar la rodilla al otro lado y sentarse.'),
  T('empujar_rod', 'Empujar y reponer la guardia', 'rodilla', 'bot', 'ga', 'rival', 0, 0.42, 'Escape', { f: .2 }, null, null, 'EST', 'Empujar la rodilla con los dos brazos, gamba y meter las piernas.'),

  // ---- Espalda ----
  T('mataleon', 'Mata-león', 'espalda', 'top', 'SUB', null, 0, 0.30, 'Sumisión', { f: .15 }, null, 'sub_mataleon', 'IB23', 'Estrangulación por la espalda: el antebrazo rodea el cuello. Casi la mitad de las sumisiones del Mundial 2023 fueron estrangulaciones por la espalda.'),
  T('arco', 'Estrangulación arco y flecha', 'espalda', 'top', 'SUB', null, 0, 0.26, 'Sumisión', { f: .1 }, null, 'sub_arco', 'EST', 'Agarrar el cuello del kimono y el pantalón y estirarse como un arco.'),
  T('remontar', 'Pasar a la montada', 'espalda', 'top', 'montada', 'yo', 0, 0.45, 'Transición', {}, null, null, 'EST', 'Si el rival gira de frente, quedar montado.'),
  T('escape_esp', 'Escape hacia el lado del gancho', 'espalda', 'bot', 'media', 'rival', 0, 0.30, 'Escape', { w: .15 }, null, null, 'EST', 'Proteger el cuello, deslizar los hombros al piso y sacar la cadera del gancho.'),

  // ---- Tortuga ----
  T('tomar_esp', 'Tomar la espalda (cinturón de seguridad)', 'tortuga', 'top', 'espalda', 'yo', 4, 0.42, 'Espalda', {}, null, null, 'BH', 'Cinturón de seguridad sobre el hombro y meter los ganchos.'),
  T('reloj', 'Estrangulación de reloj', 'tortuga', 'top', 'SUB', null, 0, 0.18, 'Sumisión', { w: .2 }, null, 'sub_reloj', 'EST', 'Mano en el cuello del kimono y caminar alrededor como la aguja de un reloj.'),
  T('cien_tort', 'Rodear a cien kilos', 'tortuga', 'top', 'cien', 'yo', 0, 0.50, 'Transición', { w: .2 }, null, null, 'EST', 'Tirar al rival de costado y caer en control lateral.'),
  T('granby', 'Granby roll', 'tortuga', 'bot', 'ga', 'rival', 0, 0.38, 'Escape', { h: -.1 }, null, null, 'EST', 'Rolar sobre los hombros para volver a poner la guardia.'),
  T('pierna_tort', 'Atacar la pierna desde tortuga', 'tortuga', 'bot', 'ga', 'yo', 2, 0.28, 'Derribo', { f: .2 }, null, null, 'EST', 'Atrapar una pierna del rival y levantarse para derribarlo.'),

  // ---- Control frontal ----
  T('guillotina', 'Guillotina', 'frente', 'top', 'SUB', null, 0, 0.20, 'Sumisión', { f: .3 }, { a: 'gc', up: 'rival' }, 'sub_guillotina', 'EST', 'Antebrazo bajo el cuello, tirar hacia arriba y cerrar la guardia. Si falla, quedás abajo con guardia.'),
  T('anaconda', 'Anaconda', 'frente', 'top', 'SUB', null, 0, 0.23, 'Sumisión', { f: .2 }, null, 'sub_anaconda', 'GC24', 'Brazo por debajo del cuello y de la axila, agarre de bíceps y rolar. 22,7 % de éxito en No-Gi 2024.'),
  T('darce', 'D\'Arce', 'frente', 'top', 'SUB', null, 0, 0.22, 'Sumisión', { f: .2 }, null, 'sub_anaconda', 'GC24', 'Brazo por delante de la axila y detrás del cuello, agarre de bíceps y apretar. 22,5 % en No-Gi 2024.'),
  T('go_behind', 'Girar a la espalda (go-behind)', 'frente', 'top', 'tortuga', 'yo', 2, 0.50, 'Transición', {}, null, null, 'EST', 'Girar por el costado y quedar detrás del rival.'),
  T('postura', 'Recuperar postura', 'frente', 'bot', 'pie', null, 0, 0.45, 'Escape', { f: .2 }, null, null, 'EST', 'Liberar la cabeza, cuadrar los hombros y volver a estar de pie.'),

  // ---- Ashi garami ----
  T('talon', 'Llave de talón interna', 'ashi', 'bot', 'SUB', null, 0, 0.21, 'Sumisión', { f: .1 }, null, 'sub_talon', 'GC24', 'Atrapar el talón con el antebrazo y girarlo hacia afuera. Muy común en ADCC y no-gi (21,2 %).'),
  T('recto', 'Recto de tobillo', 'ashi', 'bot', 'SUB', null, 0, 0.15, 'Sumisión', { f: .25 }, null, 'sub_recto', 'EST', 'Antebrazo bajo el tendón de Aquiles y arquear la espalda.'),
  T('kneebar', 'Kneebar (llave de rodilla)', 'ashi', 'bot', 'SUB', null, 0, 0.25, 'Sumisión', { h: .1 }, null, 'sub_kneebar', 'GC24', 'Pierna del rival entre tus piernas, la rodilla contra tu cadera y extender. La sumisión de mayor porcentaje en No-Gi 2024 (27,2 %).'),
  T('rasp_ashi', 'Levantarse con la pierna', 'ashi', 'bot', 'ga', 'yo', 2, 0.40, 'Raspado', { f: .15 }, null, null, 'EST', 'Desde el enredo, levantarse llevando la pierna atrapada y derribar.'),
  T('escape_ashi', 'Liberar la pierna', 'ashi', 'top', 'ga', 'yo', 0, 0.45, 'Escape', { f: .15 }, null, null, 'EST', 'Esconder el talón, girar la rodilla y sacar la pierna para pasar.'),
];
