#!/usr/bin/env bash
# Instala (o actualiza) Jiu-Jitsu 3D en una Raspberry Pi o cualquier Linux con Chromium.
# Uso: curl -fsSL https://raw.githubusercontent.com/gabrieltrabajo909-create/bjj-3d/main/instalar.sh | bash
set -euo pipefail
REPO="https://github.com/gabrieltrabajo909-create/bjj-3d"
DIR="$HOME/.local/share/bjj-3d"

echo "Instalando Jiu-Jitsu 3D en $DIR ..."
if command -v git >/dev/null 2>&1; then
  if [ -d "$DIR/.git" ]; then git -C "$DIR" pull -q --ff-only; else rm -rf "$DIR"; git clone -q --depth 1 "$REPO" "$DIR"; fi
else
  rm -rf "$DIR"; mkdir -p "$DIR"
  curl -fsSL "$REPO/archive/refs/heads/main.tar.gz" | tar -xz --strip-components=1 -C "$DIR"
fi

# Navegador: Chromium (Raspberry Pi OS) o el que haya
NAV=""
for b in chromium chromium-browser google-chrome firefox; do command -v "$b" >/dev/null 2>&1 && { NAV="$b"; break; }; done
[ -n "$NAV" ] || { echo "No encontré un navegador. Instalá Chromium:  sudo apt install chromium"; exit 1; }

mkdir -p "$HOME/.local/bin"
LANZADOR="$HOME/.local/bin/bjj-3d"
if [ "$NAV" = firefox ]; then
  ARGS="--new-window"
else
  ARGS="--app=file://$DIR/index.html --user-data-dir=$HOME/.local/share/bjj-3d-perfil --class=bjj-3d --ignore-gpu-blocklist --enable-gpu-rasterization"
fi
cat > "$LANZADOR" <<EOS
#!/usr/bin/env bash
# Abre Jiu-Jitsu 3D. Con "bjj-3d actualizar" baja la última versión.
if [ "\${1:-}" = actualizar ]; then curl -fsSL https://raw.githubusercontent.com/gabrieltrabajo909-create/bjj-3d/main/instalar.sh | bash; exit; fi
exec $NAV $ARGS $( [ "$NAV" = firefox ] && echo "file://$DIR/index.html" ) >/dev/null 2>&1
EOS
chmod +x "$LANZADOR"

ENTRADA="[Desktop Entry]
Type=Application
Name=Jiu-Jitsu 3D
Comment=Juego de jiu-jitsu en 3D: elegí el mejor movimiento en cada posición
Exec=$LANZADOR
Icon=$DIR/icon-512.png
Terminal=false
Categories=Game;
StartupWMClass=bjj-3d"
mkdir -p "$HOME/.local/share/applications"
echo "$ENTRADA" > "$HOME/.local/share/applications/bjj-3d.desktop"
ESC="$(xdg-user-dir DESKTOP 2>/dev/null || echo "$HOME/Desktop")"
if [ -d "$ESC" ]; then
  echo "$ENTRADA" > "$ESC/bjj-3d.desktop"; chmod +x "$ESC/bjj-3d.desktop"
  command -v gio >/dev/null 2>&1 && gio set "$ESC/bjj-3d.desktop" metadata::trusted true 2>/dev/null || true
fi

echo
echo "¡Listo! Abrilo desde el menú (Juegos → Jiu-Jitsu 3D), el ícono del escritorio, o con el comando:  bjj-3d"
echo "Para actualizar más adelante:  bjj-3d actualizar"
