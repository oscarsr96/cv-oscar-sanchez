# Óscar Sánchez Rueda — CV interactivo

[English](README.md) · **Español**

**🔗 [cv-oscar-sanchez.vercel.app](https://cv-oscar-sanchez.vercel.app)**

Mi CV como web: un agente de IA responde preguntas sobre mi trayectoria y, si le describes un puesto, reorganiza el CV en directo según cuánto encaja cada experiencia.

![Hero en modo claro](docs/screenshot-light.png)

## Qué tiene

- **Pregunta a mi CV.** Un agente con Claude Haiku 5.5 responde en streaming usando solo mi perfil. Puede llevarte a la sección o tarjeta de la que habla.
- **Modo encaje.** Escribe "Busco un CTO para una startup de IA generativa" o pega una oferta. El agente puntúa cada experiencia y proyecto de 0 a 100, con una razón corta, y las tarjetas se reordenan con animación cuando llegas a ellas. Puedes descargar un PDF adaptado a ese puesto.
- **Constelación de skills.** Un grafo de fuerzas (d3-force) une cada tecnología con los proyectos donde la he usado. Al pasar el cursor por una skill se iluminan esas tarjetas en la página.
- **Hero vivo.** Un campo de partículas en canvas: se aparta del cursor, orbita la caja de preguntas mientras el agente piensa y cae hacia abajo cuando el CV se reorganiza.
- **Trayectoria con scroll.** El año y el puesto se quedan fijos en un lateral y van cambiando mientras recorres la experiencia.
- **Modo oscuro** con una transición circular que nace del botón (View Transitions API).
- **⌘K.** Una paleta de comandos para navegar, descargar el CV, cambiar tema o idioma, o preguntar al agente.
- **PDF generado en el navegador** con jsPDF, en español o inglés.
- Bilingüe (ES/EN), responsive y respeta `prefers-reduced-motion`.

| Modo oscuro | Constelación de skills |
| --- | --- |
| ![Modo oscuro](docs/screenshot-dark.png) | ![Constelación](docs/screenshot-constellation.png) |

## Stack

React 19 · Vite · framer-motion · d3-force · jsPDF · Anthropic SDK · Vercel (hosting + función serverless)

## Cómo funciona el agente

`api/ask.mjs` es una función de Vercel que llama a Claude con mi perfil (`api/_profile.mjs`) como contexto y dos herramientas con `strict: true`:

- `go_to_section`: el navegador hace scroll y resalta la tarjeta indicada.
- `match_role`: devuelve la puntuación global y la de cada experiencia y proyecto para un puesto. El frontend la usa para reordenar la página y generar el PDF adaptado.

La respuesta se envía como NDJSON (`text`, `navigate`, `matching`, `match`, `error`, `done`). Para limitar abusos se valida el Origin, se limitan la longitud de la pregunta y del historial, y hay un límite por IP aproximado. El tope de gasto real está configurado en la consola de Anthropic.

## Desarrollo local

```bash
npm install
npm run dev          # solo frontend (el agente no responde)
```

Para probar también el agente:

```bash
echo "ANTHROPIC_API_KEY=sk-ant-..." > .env.local
npx vercel dev
```

## Estructura

```
api/
  ask.mjs            # endpoint del agente (streaming NDJSON + herramientas)
  _profile.mjs       # perfil que usa el agente como contexto
src/
  App.jsx            # contenido ES/EN y layout
  AskAgent.jsx       # caja de preguntas del hero
  fit.jsx            # modo encaje: banner, badges, reordenación
  Constellation.jsx  # grafo de skills
  HeroField.jsx      # partículas del hero
  CareerYear.jsx     # año fijo durante el scroll
  chrome.jsx         # tema, foco del cursor, paleta ⌘K
  generateCV.js      # PDF (normal y adaptado)
```
