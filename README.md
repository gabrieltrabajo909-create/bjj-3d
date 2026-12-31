# Jiu-Jitsu 3D

A turn-based 3D **No-Gi** Brazilian jiu-jitsu game for learning **the best move in every position**.
Two realistic rigged human models (a full Mixamo skeleton: spine, neck, clavicles, shoulders, elbows, wrists, fingers, hips, knees, ankles) perform each technique; you control Red,
the computer controls Green. Every match starts standing and progresses until the submission.

**Play / install on your phone:** https://gabrieltrabajo909-create.github.io/bjj-3d/
(open it in the browser → menu → "Add to Home screen"; it works offline).

**Install on a Raspberry Pi / Linux:**

```bash
curl -fsSL https://raw.githubusercontent.com/gabrieltrabajo909-create/bjj-3d/main/instalar.sh | bash
```

## Features

- **Real 3D human bodies**: the rigged "X Bot" character (Mixamo skeleton), driven bone by bone by the game's own
  inverse kinematics and physics.
- **Phone-first screen**: compact score bar, the move list at the bottom (it folds away while the fighters move),
  a symbol for every technique type, and the coach's notes with a Continue button. Menu and match history behind icons.
- **17 positions** (standing, body lock clinch, closed, open, half, butterfly and De la Riva guard, side control, north-south,
  knee on belly, mount, back control, turtle, front headlock, ashi garami, saddle, 50/50), **225 No-Gi techniques** (nothing that needs a jacket or a belt) and 147 ways to
  hold, defend and set up.
- **Exact positions**: each of the 17 positions and 38 submissions declares its contacts (which hand holds which wrist, where
  each hook goes, how the legs lock) and was solved with the physics engine until they closed. In a match the bodies move with physics.
- **Each fighter is one single color**, head included, with two black dots for eyes: you always know whose arm it is.
- **Nobody goes through anybody**: collisions are never switched off. Every movement has a tested way around the other body (make space, fold or open
  the limb in the way, go in). If the bodies still get tangled, the game rehearses a way out in a hidden simulation and does it; if there is none,
  the picture cuts to the position.
- **You can read the position**: numbered markers on every grip and hook, a list in words of who holds what, a picture of where
  each move takes you (and where you land if it fails), and a camera that looks for the clearest angle.
- **A video of every move**, also for holding, defending and setting up: tap the picture (or the i) to watch the whole transition, simulated with the same physics, when it works
  and when it fails, at half speed by default (also 1× and ¼×), with a time bar and a camera you can turn. The technique is explained in short
  numbered steps that light up while they happen; tap one to jump there. Below it, only if you want to read: why it can work
  right now, the grips, and a guide to the position you are in and the one you go to.
- **Why it failed**: after a failed move the coach names what was against you, how it is stopped, and what would have raised the chance (with numbers),
  and lets you watch the better move.
- **Practice a position**: start from any of the 17 positions, top or bottom. Your good decisions in each one are counted on the device.
- **Decide what you want first**: attack, progress (or escape), defend or hold. Every position has options for both fighters.
- **Energy**: techniques cost energy, being held down drains it, and holding a good position wears the opponent down.
  Tired fighters attack and defend worse. Three holds in a row is stalling (2 points for the opponent).
- **Hidden odds**: the success chance is hidden so you learn to judge it; the % button reveals it for that turn.
- **English / Spanish** switch, including every technique and the coach.
- **Real physics (MuJoCo)**: both bodies are simulated by [MuJoCo](https://mujoco.org), Google DeepMind's rigid-body
  engine, compiled to WebAssembly. 41 degrees of freedom per fighter, real segment masses (de Leva 1996), the normal
  adult range of motion in every joint (including ankles, neck and forearm rotation), muscles with limited torque, and
  collisions of every segment with the mat, the opponent and the fighter's own body. Hands that reach the opponent close and really hold (constraints that open under load). The technique is only what the
  fighter *tries* to do; the simulator decides what the bodies actually do. Fighters being thrown lose control and fall.
- **How each technique moves was searched, not hand-drawn**: every way of travelling (which shoulder to roll over,
  tucking the knees, rolling as a pair...) was simulated from several starts and the best one is stored.
- **Success rates** from studies and tournament statistics, adjusted by height, weight, strength, energy, preparation and the opponent's defence. The published rates count
  attempts that were already set up, so a submission without preparation is lowered. The correction was tuned by simulating
  matches until each position ended in a submission about as often as measured (mount 8-11%, side control 3-6%, back 35-42%).
- **IBJJF points**: takedown 2, sweep 2, knee on belly 2, guard pass 3, mount 4, back control 4.
- **Coach**: after every decision it explains whether it was the best option and why (success rate, risk, value of the
  resulting position, computed with value iteration); when the opponent scores, it explains how to defend.
  Lessons are summarized at the end of each match.
- **Pick the opponent's belt**: white, blue, purple, brown or black. Each one has its own techniques (a white belt only knows the basics, heel hooks
  start at brown), hesitates less and executes better. Which belt uses what, and how well, is an estimate made for the game (`js/cinturones.js`).
- **Editable fighters**: name, color (red and green by default), height, weight and strength.
- Modes: vs. computer (5 belts), two players, or watch computer vs. computer. Technique library with descriptions,
  "why it works", defenses, sources and a button to watch each animation.

## Sources for the statistics

- The Grappling Conjecture, *The Year in No-Gi Grappling 2024*: 2,495 submission attempts (15% success); kneebar 27.2%,
  rear naked choke 25.7%, anaconda 22.7%, D'Arce 22.5%, inside heel hook 21.2%; sweeps 36%, takedowns 31%, passes 24%.
- The Grappling Conjecture, *The Year in Nogi Grappling* 2023 and 2025: completion rates by technique and by position.
- Lamas et al. (2024), *No-gi Brazilian jiu-jitsu: A Markovian analysis of elite-level combat dynamics*, IJSSC: back take to
  submission attempt 0.45, the strongest transition.
- Andreato et al. (2013), *Physiological and Technical-tactical Analysis in Brazilian Jiu-jitsu Competition*, Asian J Sports Med
  (fatigue: lactate up, grip strength down). The energy amounts themselves are game rules.
- IBJJF, *2023 World Championships submission breakdown*: 44.7% of submissions were chokes from the back, 21.3% armbars.
  (matches with the gi: used only for the general picture, not for the rate of a technique)
- BJJ Heroes, IBJJF World Championship statistics 2014-2022 (also with the gi).

Where no published data exists the rate is an estimate calibrated with those averages (each technique says so).

## Code

No build step: `index.html` + `js/`. Three.js r147 is bundled so it works offline.

- `js/datos.js`: positions, techniques, rates, tips, defenses and sources (add a technique with one `T(...)` line).
- `js/mapa.js`: the techniques of the user's movement map (names, the ones that were missing, and the grips before each takedown). They carry a mark and come first in the lists.
- `js/tecnicas2.js`: six more positions and more techniques, in both languages. `js/es.js`: Spanish texts of the first ones.
- `js/gestos.js`: what the hands and feet do when holding, defending or setting up.
- `js/acciones.js`: holding, defending and setting up. `js/reglas.js`: chances, energy and value iteration (no drawing).
- `js/cinturones.js`: the belts of the opponent. `index.html?auto&cintos=0,4` makes two belts fight each other.
- `js/idioma.js`: language switch and help. `js/poses2.js`: poses of the new positions.
- `js/cuerpo.js`: loads the rigged model, inverse kinematics, joint limits, drives the bones, pose blending.
- `js/iconos.js`: SVG icons for buttons and technique types.
- `modelos/xbot.js`: the X Bot model (glTF, base64 so it also loads from `file://`).
- `js/simulador.js`: the two simulated bodies (MuJoCo model, joint ranges, masses, muscles).
- `js/mujoco.js`, `modelos/mujoco-wasm.js`: official MuJoCo 4.2.0 build (gzip + base64, loads from `file://`).
- `js/fisica.js`: cleans up the intended pose before the simulator tries it.
- `js/posiciones.js`: the contacts of every position and submission. `js/enlaces.js`: the contact language and the solved states.
- `js/posturas.js`: the solved positions (generated). `js/agarres.js`: grips in words, markers, pictures and best camera angle.
- `js/video.js`: the videos (a second pair of fighters, simulated, recorded and replayed). `js/guia.js`: guide to each position.
- `js/rutas.js`: how to go around the other body, and how to get untangled. `js/rutas_datos.js`: the route of each movement (generated).
- `herramientas/lab.js` (opens with `?lab`), `herramientas/armar_posturas.py`: the pose laboratory, only for development.
- `js/poses.js`, `js/subs.js`: poses for each position, submission and keyframe.
- `js/juego.js`: scene, match logic, best-move calculation, coach and UI.

View a single pose: `index.html?vista=gc&top=0&cam=2,1.5,2` · a transition: `&a=montada&top2=1&k=0.5`.

## Credits

3D character: "X Bot" from Mixamo (Adobe), as distributed with the three.js examples (`examples/models/gltf/Xbot.glb`).
Three.js, GLTFLoader, SkeletonUtils and OrbitControls © three.js authors (MIT).
MuJoCo © Google DeepMind (Apache 2.0).

## Physics tests

`index.html?videos=0/1` simulates every technique (works and fails) and logs the deepest overlap of any two body parts during the whole movement,
and which hands do not arrive, `?gestos=0/1` looks for a reachable grip for those, `?rutas=0/1&lindo` looks for ways around that keep the bodies closer,
`?cadena=200` plays 200 techniques in a row, `?tira=montar|cien|1` makes a strip of pictures of one movement, and `?rutas=0/1` searches a way around
the other body for the movements that do not arrive well (then `herramientas/armar_rutas.py`). `?tallas=160,190` changes the heights.
