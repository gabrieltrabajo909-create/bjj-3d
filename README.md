# Jiu-Jitsu 3D

A turn-based 3D Brazilian jiu-jitsu game for learning **the best move in every position**.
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
- **11 positions** (standing, closed guard, open guard, half guard, side control, knee on belly, mount, back control,
  turtle, front headlock, ashi garami) and **68 techniques**, each with its own 3D pose and animation.
- **Body motion engine**: two-bone inverse kinematics with real joint limits (elbow and knee flexion, hip
  flexion/extension/abduction cone, knees can't point backwards, spine and neck range of motion), damped-spring
  inertia (heavier fighters move their trunk more slowly), collisions with the mat and between the two bodies,
  and automatic alignment so transitions (sweeps, takedowns) flow across the mat without bodies crossing.
- **Success rates** from studies and tournament statistics, adjusted by height, weight and strength.
- **IBJJF points**: takedown 2, sweep 2, knee on belly 2, guard pass 3, mount 4, back control 4.
- **Coach**: after every decision it explains whether it was the best option and why (success rate, risk, value of the
  resulting position, computed with value iteration); when the opponent scores, it explains how to defend.
  Lessons are summarized at the end of each match.
- **Editable fighters**: name, color (red and green by default), height, weight and strength.
- Modes: vs. computer (3 levels), two players, or watch computer vs. computer. Technique library with descriptions,
  "why it works", defenses, sources and a button to watch each animation.

## Sources for the statistics

- Williams et al. (2019), *Technique utilisation and efficiency in competitive Brazilian Jiu-Jitsu matches at white and
  blue belts*, IJPAS 19(3). Guard pull 94%, scissor sweep 55%, back take 60%, X-guard sweep 63%, hip bump 38%.
- The Grappling Conjecture, *The Year in No-Gi Grappling 2024*: 2,495 submission attempts (15% success); kneebar 27.2%,
  rear naked choke 25.7%, anaconda 22.7%, D'Arce 22.5%, inside heel hook 21.2%; sweeps 36%, takedowns 31%, passes 24%.
- IBJJF, *2023 World Championships submission breakdown*: 44.7% of submissions were chokes from the back, 21.3% armbars.
- BJJ Heroes, IBJJF World Championship statistics 2014-2022.

Where no published data exists the rate is an estimate calibrated with those averages (each technique says so).

## Code

No build step: `index.html` + `js/`. Three.js r147 is bundled so it works offline.

- `js/datos.js`: positions, techniques, rates, tips, defenses and sources (add a technique with one `T(...)` line).
- `js/cuerpo.js`: loads the rigged model, inverse kinematics, joint limits, drives the bones, pose blending.
- `js/iconos.js`: SVG icons for buttons and technique types.
- `modelos/xbot.js`: the X Bot model (glTF, base64 so it also loads from `file://`).
- `js/fisica.js`: inertia (springs) and collisions.
- `js/poses.js`, `js/subs.js`: poses for each position, submission and keyframe.
- `js/juego.js`: scene, match logic, best-move calculation, coach and UI.

View a single pose: `index.html?vista=gc&top=0&cam=2,1.5,2` · a transition: `&a=montada&top2=1&k=0.5`.

## Credits

3D character: "X Bot" from Mixamo (Adobe), as distributed with the three.js examples (`examples/models/gltf/Xbot.glb`).
Three.js, GLTFLoader, SkeletonUtils and OrbitControls © three.js authors (MIT).
