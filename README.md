# Jiu-Jitsu 3D

Juego de jiu-jitsu brasileño en 3D, por turnos, pensado para la Raspberry Pi (anda en cualquier navegador moderno).
Dos luchadores articulados (columna, cuello, hombros, codos, caderas, rodillas) hacen las técnicas; vos elegís
**cuál es el mejor movimiento en cada posición**.

**Jugar en línea:** https://gabrieltrabajo909-create.github.io/bjj-3d/

## Instalar en la Raspberry Pi

```bash
curl -fsSL https://raw.githubusercontent.com/gabrieltrabajo909-create/bjj-3d/main/instalar.sh | bash
```

Queda en el menú (Juegos → Jiu-Jitsu 3D), en el escritorio y como comando `bjj-3d`. Funciona sin internet.
Para actualizar: `bjj-3d actualizar`.

## Qué tiene

- **11 posiciones** (de pie, guardia cerrada, guardia abierta, media guardia, cien kilos, rodilla en el estómago,
  montada, espalda, tortuga, control frontal, ashi garami) y **68 técnicas** con su pose y animación en 3D.
- **Tasas de éxito** basadas en estudios y estadísticas de torneos, ajustadas por altura, peso y fuerza.
- **Puntos IBJJF**: derribo 2, raspado 2, rodilla en el estómago 2, pasaje 3, montada 4, espalda 4.
- **Evaluación de cada decisión**: un cálculo de valor esperado (iteración de valor, como un ajedrez del jiu-jitsu)
  dice si elegiste la mejor técnica y cuál era.
- **Personajes editables**: nombre, color (rojo y verde por defecto), altura, peso y fuerza. Cambian el cuerpo en 3D
  y las probabilidades.
- Modos: contra la computadora (3 dificultades), dos jugadores, o mirar computadora contra computadora.
- Biblioteca de técnicas con descripción, porcentaje, fuente y botón para ver la animación.

## Fuentes de las estadísticas

- Williams y otros (2019), *Technique utilisation and efficiency in competitive Brazilian Jiu-Jitsu matches at white
  and blue belts*, IJPAS 19(3). Tirar a la guardia 94 %, tijera 55 %, toma de espalda 60 %, guardia X 63 %, cadera 38 %.
- The Grappling Conjecture, *The Year in No-Gi Grappling 2024*: 2.495 intentos de sumisión (15 % de éxito);
  kneebar 27,2 %, mata-león 25,7 %, anaconda 22,7 %, D'Arce 22,5 %, talón interno 21,2 %; raspados 36 %,
  derribos 31 %, pasajes 24 % (flotante 46,4 %).
- IBJJF, *2023 World Championships submission breakdown*: 44,7 % de las sumisiones fueron estrangulaciones por la
  espalda y 21,3 % llaves de brazo.
- BJJ Heroes, estadísticas de los Mundiales IBJJF 2014-2022.

Donde no hay datos publicados, la tasa es una estimación calibrada con esos promedios (lo dice en cada técnica).

## Código

Sin compilación: `index.html` + `js/`. Three.js r147 va incluido para que funcione sin conexión.

- `js/datos.js`: posiciones, técnicas, tasas y fuentes (para agregar técnicas, sumar una línea `T(...)`).
- `js/cuerpo.js`: esqueleto, cinemática inversa de dos huesos y mezcla de poses.
- `js/poses.js` y `js/subs.js`: las poses de cada posición y sumisión.
- `js/juego.js`: escena, combate, cálculo de la mejor jugada e interfaz.

Para ver una pose sola: `index.html?vista=gc&top=0&cam=2,1.5,2`.
