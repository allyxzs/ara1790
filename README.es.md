# ARA 1790 — Arena MoveBreak

[![Licencia: MIT](https://img.shields.io/badge/License-MIT-a3e635.svg)](LICENSE)

[English](README.md) · [Português](README.pt-BR.md) · **Español**

Muévete, juega, repite. Una arenita para **deporte, juego y pausas de movimiento** — parte de la familia ARA 17xx *Deporte, Juego y Movimiento*.

![Captura de ARA 1790](assets/screenshot.svg)

![Animación de ARA 1790](assets/animated.svg)

> Las imágenes de arriba son las versiones SVG guardadas en este repositorio. Las versiones PNG/GIF se generan localmente con `python3 tools/generate_media.py`.

## Qué hace

- **Pausa de movimiento** — elige 1, 3 o 5 minutos y sigue al personaje animado en saltos de tijera, sentadillas, círculos con los brazos, marcha, pasos laterales y estiramiento, con descansos en el medio.
- **Juego de reacción** — los objetivos aparecen en la arena durante 30 segundos. Los aciertos rápidos y los combos valen más, y los objetivos desaparecen más rápido a medida que avanza el juego.
- **Mi progreso** — minutos de movimiento hoy/en total, pausas completadas, meta diaria de 10 minutos y tu récord del juego, guardados solo en tu navegador.
- **Trilingüe** — interfaz completa en **inglés (predeterminado), portugués y español**, con selector de idioma y preferencia guardada.
- **Local-first y privado** — sin cuenta, sin telemetría, nada sale de tu navegador. Borra tus datos cuando quieras en la pestaña Progreso.

## Cómo ejecutarlo

Abre `index.html` en un navegador, o sirve la carpeta:

```bash
npm start
# abre http://localhost:8000
```

En GitHub Pages: **Settings → Pages → rama `main`, carpeta `/ (root)`**, y abre el enlace que muestre GitHub.

## Pruebas

Pruebas reales con el runner integrado de Node, sin dependencias:

```bash
npm test
```

13 pruebas cubren el planificador de pausas, la puntuación, la posición/duración de los objetivos, el progreso de la meta, la combinación de estadísticas y el contrato i18n: cada texto existe, no está vacío, mantiene los mismos marcadores y se mantiene corto para el móvil en los **tres idiomas**. Un workflow de GitHub Actions para la misma suite está listo en `.github/workflows/ci.yml` en la carpeta del proyecto; debe añadirse una vez desde la interfaz web de GitHub, porque la integración de publicación no escribe archivos de workflow.

## Generar capturas PNG/GIF

```bash
pip install Pillow
python3 tools/generate_media.py
```

Crea `assets/screenshot.png` y `assets/animation.gif` localmente.

## Límites honestos

- El progreso vive en `localStorage`: borrar los datos del navegador lo elimina todo y no se sincroniza entre dispositivos.
- El personaje es una figura geométrica en CSS, no un entrenador con cámara: no puede revisar tu postura. Muévete dentro de tu comodidad y detente si algo duele.
- La puntuación de reacción usa el reloj y la velocidad de toque de tu dispositivo, así que los récords son personales, no comparables entre dispositivos.

## Licencia

MIT — mira [LICENSE](LICENSE). Creado por **roonn y Allyson**.
