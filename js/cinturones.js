// The belt of the opponent: which techniques it knows, how well it chooses and how well it executes.
//  temp    how much it hesitates between options (high = chooses badly, low = almost always the best one)
//  oficio  skill, in log-odds: it moves the chance of its techniques and, the other way round, the chance of yours against it
// Leg locks follow the order in which they are usually allowed in no-gi: straight ankle first, kneebars and heel hooks for brown and black.
// Which belt knows each technique, `temp` and `oficio` are estimates made for the game, not measured data.
const CINTOS = [
  { n: ['White belt', 'Cinturón blanco'], c: '#f4f4f4', temp: 3.2, oficio: -.45, d: ['Only the basics: double leg, scissor sweep, armbar and triangle from guard, americana, rear naked choke. Hesitates and chooses badly quite often.', 'Solo lo básico: doble pierna, tijera, armbar y triángulo desde la guardia, americana, mataleón. Duda y elige mal bastante seguido.'] },
  { n: ['Blue belt', 'Cinturón azul'], c: '#1f5fd6', temp: 1.9, oficio: -.2, d: ['Knows the escapes, more takedowns, half guard and De la Riva sweeps, and more submissions from the top.', 'Conoce los escapes, más derribos, raspados de media guardia y De la Riva, y más sumisiones desde arriba.'] },
  { n: ['Purple belt', 'Cinturón violeta'], c: '#7b2cbf', temp: 1.1, oficio: 0, d: ['Adds berimbolo, X-guard, anaconda, darce, mounted triangle and entries to the legs. Sets things up before attacking.', 'Suma berimbolo, guardia X, anaconda, darce, triángulo montado y entradas a las piernas. Prepara antes de atacar.'] },
  { n: ['Brown belt', 'Cinturón marrón'], c: '#7a4a21', temp: .6, oficio: .15, d: ['Adds heel hooks, kneebars, the saddle, crucifix and suplex. Few mistakes.', 'Suma llaves de talón y de rodilla, el saddle, el crucifijo y el suplex. Pocos errores.'] },
  { n: ['Black belt', 'Cinturón negro'], c: '#151515', temp: .35, oficio: .3, d: ['The whole library, also the rare ones: Imanari roll, flying armbar, truck. Almost always picks one of the best moves.', 'Toda la biblioteca, también lo raro: rodada Imanari, armbar voladora, truck. Casi siempre elige una de las mejores jugadas.'] },
];
// First belt that uses each technique; the ones that are not here start at blue
const CINTO_DE = [
  `doble_cabeza cuello_piso cuello_pierna trampa_mont reversal doble simple snap tirar kneetap clinch_bl bl_derribo whizzer tirar_clinch tijera cadera triangulo armbar_gc kimura_gc guil_gc abrir apilar cerrar levantar toreando rodilla_pas salir_ga
   reponer_media pase_media montar rodilla_t americana_cien kimura_cien gamba_cien tortuga_cien guardia_cien puente_cien cien_ns guardia_ns media_ns montar_rod cien_rod empujar_rod media_rod
   armbar_mont americana_mont upa codo_rodilla mataleon remontar escape_esp tomar_esp cien_tort parar_tort media_tort guillotina go_behind postura guardia_frente gancho gc_mar aplanar salir_mar
   sacar_gancho recto rasp_ashi escape_ashi rasp_silla sacar_silla rasp_50 salir_50`,
  '',
  `duck throwby uchimata tomoe ashi_pie tirar_dlr omo_rasp kata_gc dlr_gc sentar_ashi xguard berimbolo ashi_ga globo omo_ga dlr_ga flotante xpase deep guil_media ashi_media high_step tres_cuartos kimura_mt
   armbar_lejos ezequiel_cien ns_choke esp_ns triang_mont ezequiel_mont puerta pie_mont corta guardia_esp hombro_esp pie_esp granby darce darce_tort anaconda brazo_guil esp_frente peek slide_by ashi_mar hipswitch
   bolo_rasp ashi_dlr longstep a_cincuenta contra_ashi rodar_silla dlr_50 pase_50 ezequiel_gc`,
  `suplex bl_espalda uchi_whiz triang_cien armbar_cien ashi_rod kipping triang_esp crucifijo kimura_tort ashi_frente silla_mar beso triang_dlr talon talon_ext kneebar aoki toe_ashi a_silla backstep_ashi
   talon_silla kneebar_silla esp_silla talon_50 talon_50t esp_50`,
  'imanari armbar_vol silla_tort contra_silla',
];
for (const t of TECNICAS) t.cinto = t.clase ? 0 : 1;
CINTO_DE.forEach((l, c) => l.split(/\s+/).forEach(id => { const t = id && TECNICAS.find(t => t.id === id); if (t) t.cinto = c; }));
// What a belt can choose from: its techniques, and always at least one real move in every place
function opcionesCinto(ops, c) {
  const l = ops.filter(t => t.cinto <= c); if (l.some(t => !t.clase)) return l;
  const m = Math.min(...ops.filter(t => !t.clase).map(t => t.cinto)); return ops.filter(t => t.clase || t.cinto === m);
}
// ops, qs: options and their value · usadas: how many times it did each one in this match
// Each belt also likes what it has just learned, so its game looks different, and gets tired of repeating the same thing
function elegirCinto(ops, qs, c, usadas = {}, azar = Math.random) {
  const v = ops.map((t, k) => qs[k] + (t.clase ? 0 : (c && t.cinto >= Math.max(1, c - 1) ? (t.cinto >= 3 ? 1.1 : .7) * Math.min(1, (t.p / .16) ** 2) : 0) - .5 * (usadas[t.id] || 0))), mx = Math.max(...v), w = v.map(q => Math.exp((q - mx) / CINTOS[c].temp));
  let r = azar() * w.reduce((a, b) => a + b, 0), k = 0; while (k < w.length - 1 && r > w[k]) r -= w[k++];
  return ops[k];
}
const nomCinto = c => tr(...CINTOS[c].n);
// Drawn belt: the colour, and the bar at the end where the stripes go (red on the black belt)
const dibujoCinto = (c, clase = 'cinto') => `<svg class="${clase}" viewBox="0 0 44 16" aria-hidden="true"><rect x="1" y="3" width="42" height="10" rx="2.5" fill="${CINTOS[c].c}" stroke="#8fa0c4" stroke-width="1.2"/><rect x="29" y="3.600" width="9" height="8.800" fill="${c === 4 ? '#c81e1e' : '#111'}"/></svg>`;
