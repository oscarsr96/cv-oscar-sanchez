# Óscar Sánchez Rueda — Interactive CV

**English** · [Español](README.es.md)

**🔗 [cv-oscar-sanchez.vercel.app](https://cv-oscar-sanchez.vercel.app)**

My CV as a website: an AI agent answers questions about my career and, if you describe a role, reorganises the CV live based on how well each experience fits.

![Hero in light mode](docs/screenshot-light.png)

## Features

- **Ask my CV.** A Claude Haiku 5.5 agent streams answers grounded only in my profile. It can take you to the section or card it's talking about.
- **Fit mode.** Type "Looking for a CTO for a generative AI startup" or paste a job post. The agent scores every experience and project from 0 to 100 with a short reason, and the cards reshuffle with an animation as you scroll to them. You can download a PDF tailored to that role.
- **Skills constellation.** A force-directed graph (d3-force) links each technology to the projects where I used it. Hovering a skill lights up those cards across the page.
- **Living hero.** A canvas particle field that moves away from the cursor, orbits the question box while the agent thinks and streams down when the CV reorganises.
- **Scroll-driven career.** The year and role stay pinned to the side and change as you scroll through the experience.
- **Dark mode** with a circular transition that grows from the toggle (View Transitions API).
- **⌘K.** A command palette to navigate, download the CV, switch theme or language, or ask the agent.
- **PDF generated in the browser** with jsPDF, in Spanish or English.
- Bilingual (ES/EN), responsive and respects `prefers-reduced-motion`.

| Dark mode | Skills constellation |
| --- | --- |
| ![Dark mode](docs/screenshot-dark.png) | ![Constellation](docs/screenshot-constellation.png) |

## Stack

React 19 · Vite · framer-motion · d3-force · jsPDF · Anthropic SDK · Vercel (hosting + serverless function)

## How the agent works

`api/ask.mjs` is a Vercel function that calls Claude with my profile (`api/_profile.mjs`) as context and two tools with `strict: true`:

- `go_to_section`: the browser scrolls to and highlights the given card.
- `match_role`: returns an overall score plus a score for each experience and project for a given role. The frontend uses it to reorder the page and build the tailored PDF.

The response is streamed as NDJSON (`text`, `navigate`, `matching`, `match`, `error`, `done`). To limit abuse, the Origin is checked, question and history length are capped, and there is an approximate per-IP rate limit. The real spend cap is set in the Anthropic console.

## Local development

```bash
npm install
npm run dev          # frontend only (the agent won't answer)
```

To run the agent too:

```bash
echo "ANTHROPIC_API_KEY=sk-ant-..." > .env.local
npx vercel dev
```

## Structure

```
api/
  ask.mjs            # agent endpoint (NDJSON streaming + tools)
  _profile.mjs       # profile the agent uses as context
src/
  App.jsx            # ES/EN content and layout
  AskAgent.jsx       # hero question box
  fit.jsx            # fit mode: banner, badges, reordering
  Constellation.jsx  # skills graph
  HeroField.jsx      # hero particles
  CareerYear.jsx     # pinned year while scrolling
  chrome.jsx         # theme, cursor spotlight, ⌘K palette
  generateCV.js      # PDF (standard and tailored)
```
