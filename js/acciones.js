// The other half of jiu-jitsu: holding, defending and preparing. They never score, but they change what happens next.
//  hold      keep the position, recover energy and make the opponent carry you
//  defSub    protect the neck, arms and legs: the opponent's next submission is much less likely
//  defPos    block the opponent's next sweep, pass, escape or advance
//  prepSub   set up your next submission        prepPos   set up your next change of position
// Texts: 'English name|Nombre en español', 'how|cómo'
const CLASES = {
  hold:    { tipo: 'Hold',   p: .85, c: 0, tip: 'Recovers your energy and makes the opponent spend theirs. Their next escape or pass is a bit harder too.|Recuperás energía y hacés que el otro gaste la suya. También le cuesta un poco más su próximo movimiento.' },
  esperar: { tipo: 'Hold',   p: .85, c: 0, tip: 'You breathe and recover, but the weight on top keeps tiring you and nothing is protected.|Respirás y recuperás algo, pero el peso de arriba te sigue cansando y no protegés nada.' },
  defSub:  { tipo: 'Defend', p: .80, c: 2, tip: 'The next submission against you is much less likely, and the opponent gets more tired if they force it.|La próxima sumisión en tu contra es mucho menos probable, y el rival se cansa más si la fuerza.' },
  defPos:  { tipo: 'Defend', p: .78, c: 3, tip: 'The opponent\'s next change of position is much less likely, and forcing it costs them more energy.|El próximo cambio de posición del rival es mucho menos probable, y forzarlo le cuesta más energía.' },
  prepSub: { tipo: 'Setup',  p: .62, c: 3, tip: 'Your next submission from this position is more likely. The opponent gets a turn in between.|Tu próxima sumisión desde esta posición es más probable. En el medio juega el rival.' },
  prepPos: { tipo: 'Setup',  p: .64, c: 3, tip: 'Your next change of position is more likely. The opponent gets a turn in between.|Tu próximo cambio de posición es más probable. En el medio juega el rival.' },
};
const ACC = {
  'pie/n': [
    ['hold', 'Circle and breathe|Moverse en círculo y respirar', 'Keep moving, light grips, long exhale. Make the opponent chase you.|Seguí en movimiento, agarres livianos, exhalá largo. Que te persiga.'],
    ['defPos', 'Low stance, ready to sprawl|Base baja, listo para el sprawl', 'Hips back, elbows in and a hand on the arm to feel the shot, ready to throw the legs back.|Cadera atrás, codos adentro y una mano en su brazo para sentir la entrada, listo para tirar las piernas atrás.'],
    ['defSub', 'Chin down, hands in|Mentón abajo, manos adentro', 'Neck hidden and both hands on the arms above the elbows: no guillotine, no flying attack.|Cuello escondido y las dos manos en sus brazos, arriba del codo: ni guillotina ni ataques voladores.'],
    ['prepPos', 'Russian arm control (two hands on one arm)|Russian arm control (dos manos en un brazo)', 'Both hands on one arm, head on the shoulder: the opponent cannot square up.|Las dos manos en un brazo y la cabeza en el hombro: el rival no puede ponerse de frente.'],
    ['prepSub', 'Collar tie (hand behind the neck)|Collar tie (mano en la nuca)', 'Hand behind the neck, elbow on the chest, and pull the head down.|Mano en la nuca, codo en el pecho y bajale la cabeza.']],
  'clinch/top': [
    ['hold', 'Squeeze and lean|Apretar y colgar el peso', 'Hands locked, head tight, let your weight hang on the lower back.|Manos cerradas, cabeza pegada, dejá caer tu peso en la zona lumbar.'],
    ['defPos', 'Head and hips tight|Cabeza y cadera pegadas', 'No space between the hips: no throw and no exit.|Sin espacio entre las caderas: ni proyección ni salida.'],
    ['defSub', 'Forehead on the shoulder|Frente pegada al hombro', 'Head tight, with no gap, so the neck cannot be wrapped.|Cabeza bien pegada, sin hueco, para que no te rodee el cuello.'],
    ['prepPos', 'Break the back angle|Quebrar la espalda', 'Pull the hips in and push the chest with the head to bend the opponent.|Traé la cadera y empujá el pecho con la cabeza para doblarlo.']],
  'clinch/bot': [
    ['esperar', 'Lean on the head|Apoyarse en la cabeza', 'Put your weight on the opponent\'s head and breathe.|Poné tu peso en la cabeza del rival y respirá.'],
    ['defPos', 'Hips back, deep overhook|Cadera atrás y brazo por encima', 'Push the hip away with one hand and overhook with the other arm.|Empujá la cadera con una mano y pasá el otro brazo por encima.'],
    ['prepPos', 'Break the hands|Abrir las manos', 'Two hands on the wrist, push down and turn the hips.|Las dos manos en la muñeca, empujá hacia abajo y girá la cadera.']],
  'gc/bot': [
    ['hold', 'Pull down and hug|Traerlo abajo y abrazar', 'Legs pull the hips, arms hug the head: the opponent carries you.|Las piernas tiran de la cadera, los brazos abrazan la cabeza: el rival te carga.'],
    ['defPos', 'High legs, control the wrists|Piernas altas y control de muñecas', 'Climb the legs and hold the wrists so they cannot stand.|Subí las piernas y agarrá las muñecas para que no se pare.'],
    ['prepSub', 'Break posture and isolate an arm|Romper la postura y aislar un brazo', 'Pull with the legs, drag one arm across the center.|Tirá con las piernas y cruzá un brazo por el centro.'],
    ['prepPos', 'Cut an angle|Buscar el ángulo', 'Foot on the hip, turn sideways and grip the leg.|Pie en la cadera, girá de costado y agarrá la pierna.'],
    ['defSub', 'Hide the feet|Esconder los pies', 'Keep the ankles crossed high and the hips square so no leg can be trapped.|Tobillos cruzados altos y cadera de frente para que no atrape una pierna.']],
  'gc/top': [
    ['hold', 'Posture and rest|Postura y descansar', 'Straight back, hands on the hips, breathe.|Espalda recta, manos en la cadera, respirá.'],
    ['defSub', 'Elbows in, chin up|Codos adentro, mentón arriba', 'Hands on the waist, elbows inside the thighs: no triangle, no armbar.|Manos en la cintura, codos dentro de los muslos: ni triángulo ni armbar.'],
    ['defPos', 'Wide knees, low base|Rodillas abiertas, base baja', 'Spread the knees and sink the hips against the sweep.|Abrí las rodillas y bajá la cadera contra el raspado.'],
    ['prepPos', 'Win the grips, one knee up|Ganar agarres, una rodilla arriba', 'Pin the hips with one hand and lift one knee before opening.|Clavá la cadera con una mano y levantá una rodilla antes de abrir.']],
  'ga/bot': [
    ['hold', 'Long legs, keep distance|Piernas largas, mantener distancia', 'Feet on the hips and grips on the wrists: let the passer do the work.|Pies en la cadera y agarres en las muñecas: que trabaje el que pasa.'],
    ['defPos', 'Knees in, frames up|Rodillas adentro y marcos', 'Knees to the chest, hands on the shoulders, face the opponent.|Rodillas al pecho, manos en los hombros, siempre de frente.'],
    ['prepPos', 'Win both wrists|Ganar las dos muñecas', 'One hand on each wrist: without hands to post, the base is broken.|Una mano en cada muñeca: sin manos para apoyar, la base queda rota.'],
    ['prepSub', 'One arm in, one out|Un brazo adentro, otro afuera', 'Push one wrist to the belly, foot on the biceps of the other arm.|Empujá una muñeca a la panza y pie en el bíceps del otro brazo.'],
    ['defSub', 'Hide the heels, chin down|Esconder talones, mentón abajo', 'Bend the knees, heels under you and protect the neck when you sit up.|Rodillas flexionadas, talones debajo tuyo y cuidá el cuello al sentarte.']],
  'ga/top': [
    ['hold', 'Lean on the knees|Cargar el peso en las rodillas', 'Pin the shins down and rest your weight on them.|Clavá las canillas y descansá tu peso encima.'],
    ['defPos', 'Hands on the legs, keep the distance|Manos en las piernas y distancia', 'One hand on the knee and one on the shin, so the legs cannot hook you.|Una mano en la rodilla y otra en la canilla, para que las piernas no te enganchen.'],
    ['defSub', 'Elbows inside the knees|Codos por dentro de las rodillas', 'Never one arm in and one arm out.|Nunca un brazo adentro y otro afuera.'],
    ['prepPos', 'Control a leg|Controlar una pierna', 'Grip the shin and take that foot off your hips.|Agarrá la canilla y sacá ese pie de tu cadera.'],
    ['prepSub', 'Bait: let them sit up|Trampa: dejar que se siente', 'Give a little space so the head comes forward.|Dá un poco de espacio para que adelante la cabeza.']],
  'dlr/bot': [
    ['hold', 'Keep the hook stretched|Gancho estirado', 'Extend the legs: the opponent balances on one foot and gets tired.|Estirá las piernas: el rival queda en equilibrio en un pie y se cansa.'],
    ['defPos', 'Hold the ankle, face the knee|Agarrar el tobillo y mirar la rodilla', 'Do not let the ankle go and keep your hips off the mat.|No sueltes el tobillo y mantené la cadera despegada.'],
    ['prepPos', 'Off-balance forward|Desequilibrar hacia adelante', 'Pull the wrist and push with the hook until a hand touches the mat.|Tirá de la muñeca y empujá con el gancho hasta que apoye una mano.'],
    ['prepSub', 'Pin a wrist to the hip|Clavar una muñeca en la cadera', 'One arm in and the other extended.|Un brazo adentro y el otro estirado.']],
  'dlr/top': [
    ['hold', 'Low stance, heavy grips|Base baja y agarres pesados', 'Bend the knees and rest on the shin.|Flexioná las rodillas y apoyate en la canilla.'],
    ['defPos', 'Knee out, foot back|Rodilla afuera, pie atrás', 'Turn the hooked knee out so there is no roll underneath.|Girá afuera la rodilla enganchada para que no ruede por debajo.'],
    ['defSub', 'Straighten up, elbows in|Enderezarse, codos adentro', 'Do not push the hook with a straight arm.|No empujes el gancho con el brazo estirado.'],
    ['prepPos', 'Pin the free leg|Clavar la pierna libre', 'Push the free foot to the mat before moving.|Bajá al piso el pie libre antes de moverte.']],
  'mariposa/bot': [
    ['hold', 'Head on the chest, clinch|Cabeza en el pecho y abrazo', 'Hug the body, sit tall and let the opponent push.|Abrazá el cuerpo, sentate derecho y dejá que empuje.'],
    ['defPos', 'Post a hand, stay sitting|Apoyar una mano y no acostarse', 'The hand behind you keeps the back off the mat.|La mano atrás evita que toques el piso con la espalda.'],
    ['prepPos', 'Win the underhook|Ganar el brazo por debajo', 'Underhook, head under the chin and hips close.|Brazo por debajo, cabeza bajo el mentón y cadera cerca.'],
    ['prepSub', 'Snap the head down|Bajar la cabeza', 'Pull the neck down so it is ready for the arm.|Tirá del cuello hacia abajo para que entre el brazo.'],
    ['defSub', 'Heels in, chin down|Talones adentro, mentón abajo', 'Heels close to you and the neck hidden on their chest.|Talones cerca tuyo y el cuello escondido en su pecho.']],
  'mariposa/top': [
    ['hold', 'Heavy hips, wide knees|Cadera pesada, rodillas abiertas', 'Sit on the hooks and lean.|Sentate sobre los ganchos y cargá.'],
    ['defPos', 'Kill the underhook|Anular el brazo por debajo', 'Elbow closed and hand on the mat on the lifting side.|Codo cerrado y mano en el piso del lado que levanta.'],
    ['defSub', 'Chin down, hands on the biceps|Mentón abajo, manos en los bíceps', 'If the arms cannot close there is no guillotine; knees on the mat, no legs.|Si los brazos no pueden cerrarse no hay guillotina; rodillas al piso, sin piernas.'],
    ['prepPos', 'Lock the hands low|Cerrar las manos abajo', 'Body lock under the hips before moving the legs.|Candado bajo la cadera antes de mover las piernas.']],
  'media/bot': [
    ['hold', 'Lockdown and breathe|Trabar la pierna y respirar', 'Triangle the leg and stretch it: the top player works for nothing.|Hacé triángulo en la pierna y estirala: el de arriba trabaja gratis.'],
    ['defPos', 'Knee shield|Escudo de rodilla', 'Shin across the chest and hand on the biceps.|Canilla cruzada en el pecho y mano en el bíceps.'],
    ['defSub', 'Frame and protect the neck|Hacer marco y cuidar el cuello', 'Hand against the shoulder and chin tucked: the arms cannot close around your neck.|Mano contra su hombro y mentón abajo: los brazos no pueden cerrarse en tu cuello.'],
    ['prepPos', 'Win the underhook|Ganar el brazo por debajo', 'Get on your side and the arm under the armpit.|Ponete de costado y el brazo bajo la axila.'],
    ['prepSub', 'Catch the wrist|Atrapar la muñeca', 'Two-on-one on the posted hand.|Las dos manos en la mano que apoya.']],
  'media/top': [
    ['hold', 'Crossface and heavy chest|Presión en la cara y pecho pesado', 'Shoulder on the jaw, all the weight on the chest.|Hombro en la mandíbula y todo el peso en el pecho.'],
    ['defPos', 'Whizzer and hips low|Whizzer y cadera baja', 'Overhook the underhook and sprawl the free leg.|Brazo por encima del suyo y pierna libre atrás.'],
    ['defSub', 'Head on the far side, elbows in|Cabeza del otro lado, codos adentro', 'No neck for the guillotine and no wrist for the kimura.|Ni cuello para la guillotina ni muñeca para la kimura.'],
    ['prepPos', 'Flatten the hips|Aplastar la cadera', 'Crossface until both shoulders touch the mat.|Presión en la cara hasta que los dos hombros toquen el piso.'],
    ['prepSub', 'Lift the elbow|Levantar el codo', 'Walk your hand under the arm to open the armpit.|Caminá la mano por debajo del brazo para abrir la axila.']],
  'cien/top': [
    ['hold', 'Heavy crossface|Presión de hombro en la cara', 'Hips low, on your toes, the shoulder turns the face away.|Cadera baja, en puntas de pie, el hombro le gira la cara.'],
    ['defPos', 'Block the hip and the knee|Bloquear cadera y rodilla', 'Hand or knee on the hip so the leg cannot come in.|Mano o rodilla en la cadera para que no entre la pierna.'],
    ['prepSub', 'Isolate the far arm|Aislar el brazo lejano', 'Knee against the hip, chest on the arm, elbow away from the ribs.|Rodilla contra la cadera, pecho en el brazo, codo lejos de las costillas.'],
    ['prepPos', 'Clear the knees|Correr las rodillas', 'Push the near knee down and turn your hips toward the legs.|Bajá la rodilla cercana y girá la cadera hacia las piernas.'],
    ['defSub', 'Head low, elbows closed|Cabeza baja, codos cerrados', 'No leg can pass over the head.|Ninguna pierna puede pasar sobre la cabeza.']],
  'cien/bot': [
    ['esperar', 'Survive and breathe|Aguantar y respirar', 'On your side, small breaths, wait for a mistake.|De costado, respiraciones cortas, esperá el error.'],
    ['defSub', 'Arms inside, hand on the chest|Brazos adentro, mano en el pecho', 'Elbow in and one hand high on your chest, below the neck: no americana, no kimura, no choke.|Codo adentro y una mano arriba en tu pecho, bajo el cuello: ni americana, ni kimura, ni ahorque.'],
    ['defPos', 'Frames and knee up|Marcos y rodilla arriba', 'Forearm on the neck, hand on the hip, knee against their hip: no mount.|Antebrazo en el cuello, mano en la cadera y rodilla contra su cadera: sin montada.'],
    ['prepPos', 'Bridge and make space|Puente y hacer espacio', 'Bridge, land on your side and keep the frames.|Puente, caé de costado y mantené los marcos.']],
  'rodilla/top': [
    ['hold', 'All the weight on the knee|Todo el peso en la rodilla', 'Pull up on the neck and the knee while the shin presses.|Tirá hacia arriba de la nuca y la rodilla mientras la canilla aprieta.'],
    ['defPos', 'Base foot far, control the knee|Pie de base lejos, control de rodilla', 'Follow every turn on the ball of the foot.|Seguí cada giro sobre la punta del pie.'],
    ['prepSub', 'Pull the elbow up|Levantar el codo', 'Both hands lift the near arm off the mat.|Las dos manos levantan del piso el brazo cercano.'],
    ['prepPos', 'Push the knees away|Correr las rodillas', 'Pin the near knee to the mat.|Clavá en el piso la rodilla cercana.'],
    ['defSub', 'Foot out of reach|Pie fuera de alcance', 'Move the posted foot away from the arms and legs.|Alejá el pie apoyado de sus brazos y piernas.']],
  'rodilla/bot': [
    ['esperar', 'Exhale and hold|Exhalar y aguantar', 'Turn slightly to the knee and breathe short.|Girá un poco hacia la rodilla y respirá corto.'],
    ['defSub', 'Elbows glued, no pushing|Codos pegados, sin empujar', 'Do not give the straight arm.|No regales el brazo estirado.'],
    ['defPos', 'Knee and elbow together|Rodilla y codo juntos', 'Close the space on the belly so the mount does not come.|Cerrá el espacio en la panza para que no monte.'],
    ['prepPos', 'Frame the hip and turn|Marco en la cadera y girar', 'Hand on the hip, get on your side.|Mano en la cadera y ponete de costado.']],
  'ns/top': [
    ['hold', 'Chest on the chest, hips low|Pecho con pecho y cadera baja', 'Arms around the shoulders, slow pressure.|Brazos alrededor de los hombros, presión lenta.'],
    ['defPos', 'Follow the hips|Seguir la cadera', 'Knees wide, move with every turn.|Rodillas abiertas, movete con cada giro.'],
    ['prepSub', 'Pull the elbow off the ribs|Despegar el codo', 'Lift the arm and hug it.|Levantá el brazo y abrazalo.'],
    ['prepPos', 'The wrist as a handle|La muñeca como manija', 'Whoever holds the arm decides the direction.|El que tiene el brazo decide hacia dónde se va.']],
  'ns/bot': [
    ['esperar', 'Breathe to the side|Respirar de costado', 'Turn the face and open space for air.|Girá la cara y abrí espacio para el aire.'],
    ['defSub', 'Hands clasped, chin down|Manos juntas y mentón abajo', 'Hold your own arms and hide the neck.|Agarrate los brazos y escondé el cuello.'],
    ['defPos', 'Frames on the hips|Marcos en la cadera', 'Forearms on the hips stop any change of side.|Los antebrazos en la cadera frenan los cambios de lado.'],
    ['prepPos', 'Turn on your side|Ponerse de costado', 'One shoulder off the mat is the start of every escape.|Un hombro despegado del piso es el comienzo de todo escape.']],
  'montada/top': [
    ['hold', 'Low mount, heavy hips|Montada baja, cadera pesada', 'Hips to the mat, feet hooked, hug the head.|Cadera al piso, pies enganchados, abrazá la cabeza.'],
    ['defPos', 'Wide base, hands on the mat|Base ancha, manos en el piso', 'Knees out and hands far: no bridge.|Rodillas abiertas y manos lejos: sin puente.'],
    ['prepSub', 'High mount|Montada alta', 'Walk the knees to the armpits so the elbows open.|Caminá las rodillas hasta las axilas para abrir los codos.'],
    ['prepPos', 'Gift wrap the arm|Envolver el brazo (gift wrap)', 'Pull the arm across the neck: the back appears.|Cruzale el brazo por el cuello: aparece la espalda.'],
    ['defSub', 'Feet uncrossed|Pies sin cruzar', 'Feet tight to the hips, never crossed.|Pies pegados a la cadera, nunca cruzados.']],
  'montada/bot': [
    ['esperar', 'Close up and breathe|Cerrarse y respirar', 'Elbows in, slow breath, let them move first.|Codos adentro, respiración lenta, que se mueva el otro primero.'],
    ['defSub', 'Elbows in, hands on the neck|Codos adentro, manos en el cuello', 'Cross your hands on the neck and glue the elbows.|Cruzá las manos en el cuello y pegá los codos.'],
    ['defPos', 'Stop the leg from climbing|Frenar la pierna', 'A hand against the thigh stops the high mount and the back.|Una mano contra el muslo frena la montada alta y la espalda.'],
    ['prepPos', 'Trap an arm and a foot|Atrapar un brazo y un pie', 'Same side, before the bridge.|Del mismo lado, antes del puente.']],
  'espalda/top': [
    ['hold', 'Body triangle|Triángulo de cuerpo', 'Chest glued, legs squeeze the belly on every breath.|Pecho pegado, las piernas aprietan la panza en cada respiración.'],
    ['defPos', 'Follow the hips, choking side down|Seguir la cadera, lado del ahorque abajo', 'Stay on the choking arm side and re-hook.|Quedate del lado del brazo que ahorca y volvé a enganchar.'],
    ['prepSub', 'Trap a hand with the leg|Atrapar una mano con la pierna', 'With one defending hand less, the choke goes in.|Con una mano menos defendiendo, entra la estrangulación.'],
    ['defSub', 'Uncross the feet|Descruzar los pies', 'Hooks inside the thighs, never crossed.|Ganchos por dentro de los muslos, nunca cruzados.']],
  'espalda/bot': [
    ['esperar', 'Hold the hands and breathe|Agarrar las manos y respirar', 'Two hands on one wrist, chin down, look for calm.|Las dos manos en una muñeca, mentón abajo, buscá calma.'],
    ['defSub', 'Two hands on the choking arm|Dos manos en el brazo que ahorca', 'Chin tucked, pull the wrist down to the chest.|Mentón escondido y bajá la muñeca al pecho.'],
    ['defPos', 'Shoulders on the mat, hold a hook|Hombros al piso y agarrar un gancho', 'Do not let them climb to the mount.|No dejes que suba a la montada.'],
    ['prepPos', 'Clear the bottom hook|Sacar el gancho de abajo', 'Step on the hook and push it with your heel.|Pisá el gancho y empujalo con el talón.']],
  'tortuga/top': [
    ['hold', 'Hang your weight on the back|Colgar el peso en la espalda', 'Chest on the shoulder blades, on your toes.|Pecho en los omóplatos, en puntas de pie.'],
    ['defPos', 'Control the near hip|Controlar la cadera cercana', 'Arm around the waist and knee behind the thigh.|Brazo en la cintura y rodilla detrás del muslo.'],
    ['prepPos', 'Break the base|Romper la base', 'Pull the elbow and push the hip forward.|Tirá del codo y empujá la cadera hacia adelante.'],
    ['prepSub', 'Hook the shoulder|Enganchar el hombro', 'Hand over the shoulder, next to the neck: from there it goes under the chin.|Mano por encima del hombro, al lado del cuello: de ahí entra bajo el mentón.'],
    ['defSub', 'Do not leave the hand|No dejar la mano', 'Hands clasped around the waist, elbows in: no kimura.|Manos juntas en la cintura, codos adentro: sin kimura.']],
  'tortuga/bot': [
    ['esperar', 'Tight ball|Bolita cerrada', 'Elbows on the knees and breathe.|Codos en las rodillas y respirá.'],
    ['defSub', 'Hide the neck, elbows in|Esconder el cuello, codos adentro', 'Hands on the neck, forehead on the mat.|Manos en el cuello y frente en el piso.'],
    ['defPos', 'Block the hooks|Bloquear los ganchos', 'Elbow and knee together, hold the seatbelt hand.|Codo y rodilla juntos, agarrá la mano del cinturón.'],
    ['prepPos', 'Win a wrist|Ganar una muñeca', 'Your hand on the wrist at your waist, before you get up.|Tu mano en la muñeca que te agarra la cintura, antes de levantarte.']],
  'frente/top': [
    ['hold', 'Weight on the head|Peso en la cabeza', 'Hips back, chest on the neck: they carry you.|Cadera atrás, pecho en la nuca: te carga.'],
    ['defPos', 'Sprawl and block the arm|Sprawl y frenar el brazo', 'Legs far away and hand on the triceps.|Piernas lejos y mano en el tríceps.'],
    ['prepSub', 'Close the elbow, chin strap|Cerrar el codo y mentón', 'Hand on the chin and pull the elbow in.|Mano en el mentón y traé el codo hacia adentro.'],
    ['prepPos', 'Snap and turn the corner|Tirar y girar la esquina', 'Pull the head down and take an angle.|Bajá la cabeza y buscá ángulo.'],
    ['defSub', 'Legs away|Piernas lejos', 'Feet out of reach of any roll.|Pies lejos de cualquier rodada.']],
  'frente/bot': [
    ['esperar', 'Hold the wrist and rest|Agarrar la muñeca y descansar', 'Control the choking hand and breathe.|Controlá la mano que ahorca y respirá.'],
    ['defSub', 'Chin down, fight the hands|Mentón abajo, pelear las manos', 'Two hands on the wrist under the neck.|Las dos manos en la muñeca bajo el cuello.'],
    ['defPos', 'Follow with the head|Seguirlo con la cabeza', 'Head up on the ribs, circle with the opponent.|Cabeza arriba en las costillas, girá con el rival.'],
    ['prepPos', 'Reach a leg|Llegar a una pierna', 'Elbow in and hand hooked on the thigh, just above the knee.|Codo adentro y mano enganchada en el muslo, justo arriba de la rodilla.']],
  'ashi/bot': [
    ['hold', 'Pinch the knees|Apretar las rodillas', 'Knees closed over the thigh and hips under the leg.|Rodillas cerradas sobre el muslo y cadera debajo de la pierna.'],
    ['defPos', 'Control the second leg|Controlar la segunda pierna', 'Grab the free ankle: no pass, no exit.|Agarrá el tobillo libre: ni pase ni salida.'],
    ['prepSub', 'Expose the heel|Mostrar el talón', 'Turn the foot and pinch the knee line.|Girá el pie y apretá la línea de la rodilla.'],
    ['prepPos', 'Off-balance|Desequilibrar', 'Lift with the hooks until the hands touch the mat.|Levantá con los ganchos hasta que apoye las manos.'],
    ['defSub', 'Hide your own feet|Esconder tus pies', 'Knees tight, one hand on the thigh, heels covered.|Rodillas juntas, una mano en el muslo y talones tapados.']],
  'ashi/top': [
    ['esperar', 'Hold the legs|Agarrar las piernas', 'One hand on the shin so they cannot squeeze more, and breathe.|Una mano en la canilla para que no apriete más, y respirá.'],
    ['defSub', 'Boot and hide the heel|Empujar el pie y esconder el talón', 'Foot flexed, heel on the hip, knee inside.|Pie firme, talón en la cadera, rodilla adentro.'],
    ['defPos', 'Knee line out|Sacar la línea de la rodilla', 'Keep your knee outside of the legs.|Mantené la rodilla fuera de sus piernas.'],
    ['prepPos', 'Peel the top foot|Despegar el pie de arriba', 'Take the leg off your hip with your hand.|Sacá la pierna de tu cadera con la mano.']],
  'silla/bot': [
    ['hold', 'Tight triangle on the thigh|Triángulo apretado en el muslo', 'Squeeze and wait: every pull costs them energy.|Apretá y esperá: cada tirón le cuesta energía.'],
    ['defPos', 'Hold the second ankle|Agarrar el segundo tobillo', 'With both legs controlled there is no rolling.|Con las dos piernas controladas no puede rodar.'],
    ['prepSub', 'Win the foot|Ganar el pie', 'Hold the foot and the shin before you look for the heel.|Agarrá el pie y la canilla antes de buscar el talón.'],
    ['prepPos', 'Tilt the hips|Inclinar la cadera', 'Lift the leg and make the opponent post.|Levantá la pierna y obligalo a apoyarse.'],
    ['defSub', 'Hide your own feet|Esconder tus pies', 'Knees tight with your hands: do not give the counter lock.|Rodillas juntas con tus manos: no regales la contra.']],
  'silla/top': [
    ['esperar', 'Hold your own foot|Agarrarse el pie', 'Keep the heel in your hands and breathe.|Mantené el talón en tus manos y respirá.'],
    ['defSub', 'Bury the heel|Enterrar el talón', 'Heel to your hip, hands locked over the foot.|Talón a tu cadera, manos cerradas sobre el pie.'],
    ['defPos', 'Post and face the legs|Apoyarse y mirar las piernas', 'Do not turn your back while you defend.|No des la espalda mientras defendés.'],
    ['prepPos', 'Open the triangle|Abrir el triángulo', 'Push the top foot down before pulling the knee.|Bajá el pie de arriba antes de sacar la rodilla.']],
  'cincuenta/bot': [
    ['hold', 'Lock and rest|Cerrar y descansar', 'Close the triangle and hold the shin, so the leg cannot leave.|Cerrá el triángulo y agarrá la canilla, así la pierna no se va.'],
    ['defSub', 'Heel hidden, hold the leg|Talón escondido, agarrar la pierna', 'Both hands on the attacking leg: it cannot turn, and your heel stays covered.|Las dos manos en la pierna que ataca: no puede girar, y tu talón queda tapado.'],
    ['defPos', 'Keep the triangle closed|Mantener el triángulo cerrado', 'Hands press your knees together, hips close.|Las manos aprietan tus rodillas, cadera cerca.'],
    ['prepPos', 'Pull the leg in|Traer la pierna', 'Pull the leg with both hands to break the balance before the sweep.|Tirá de la pierna con las dos manos para romper el equilibrio antes del raspado.'],
    ['prepSub', 'Expose the heel|Mostrar el talón', 'Turn the foot with the forearm.|Girá el pie con el antebrazo.']],
  'cincuenta/top': [
    ['hold', 'Sit heavy|Sentarse pesado', 'Weight on the locked legs, hands pressing on the shin.|Peso en las piernas trabadas y manos apretando la canilla.'],
    ['defSub', 'Heel hidden, foot flexed|Talón escondido, pie firme', 'Heel to the hip and hold the foot and the leg that attack.|Talón a la cadera y agarrá el pie y la pierna que atacan.'],
    ['defPos', 'Low base, push the knee|Base baja y empujar la rodilla', 'One hand on the mat and the other on the knee, so they cannot come up.|Una mano en el piso y la otra en la rodilla, para que no suba.'],
    ['prepPos', 'Push the knee line|Empujar la línea de la rodilla', 'Both hands press the triangle toward the feet.|Las dos manos llevan el triángulo hacia los pies.'],
    ['prepSub', 'Expose the heel|Mostrar el talón', 'Turn the foot with the forearm.|Girá el pie con el antebrazo.']],
};
for (const k in ACC) {
  const [pos, rol] = k.split('/');
  ACC[k].forEach(([cl, n, d], i) => {
    const C = CLASES[cl], [en, es] = n.split('|'), [d1, d2] = d.split('|'), [t1, t2] = C.tip.split('|');
    const t = T(`${cl}_${pos}_${rol}_${i}`, en, pos, rol, 'MISMA', null, 0, C.p, C.tipo, cl === 'hold' ? { w: .2 } : { f: .1 }, null, null, 'EST', d1, t1, '');
    t.clase = cl; t.gesto = GESTO[k][i]; t.c = C.c; t.es = [es, d2, t2, '']; TECNICAS.push(t);
  });
}

for (const id of ['prepPos_pie_n_3', 'prepSub_pie_n_4', 'hold_espalda_top_0']) TECNICAS.find(t => t.id === id).mapa = 1;   // these are in the user's map too
for (const t of TECNICAS) { const c = CAMINOS[t.id] || [1, 1, .14, 0]; t.camino = { recoge: c[0], lado: c[1], arco: c[2], rueda: c[3] }; t.claves = CLAVES[t.id] || []; const f = CAMINOS_F[t.id]; if (f) t.caminoF = { recoge: f[0], lado: f[1], arco: f[2], rueda: f[3] }; }

// ---------- What each option is FOR ----------
const INTENCIONES = ['atacar', 'avanzar', 'escapar', 'defender', 'aguantar'];
const MALAS = new Set(['clinch/bot', 'cien/bot', 'rodilla/bot', 'ns/bot', 'montada/bot', 'espalda/bot', 'tortuga/bot', 'frente/bot', 'ashi/top', 'silla/top']);
function intencion(t, pos = t.desde[0]) {
  if (t.clase === 'hold' || t.clase === 'esperar') return 'aguantar';
  if (t.clase === 'defSub' || t.clase === 'defPos') return 'defender';
  if (t.tipo === 'Submission' || t.tipo === 'Leg attack' || t.clase === 'prepSub') return 'atacar';
  if ((pos === 'pie' || pos === 'clinch') && t.tipo === 'Takedown') return 'atacar';
  if (t.tipo === 'Escape' || MALAS.has(pos + '/' + t.rol)) return 'escapar';
  return 'avanzar';
}
