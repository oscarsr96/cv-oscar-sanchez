import { useEffect, useMemo, useRef, useState } from "react";
import { motion, useInView, useReducedMotion } from "framer-motion";
import {
  forceCollide,
  forceLink,
  forceManyBody,
  forceSimulation,
  forceX,
  forceY,
} from "d3-force";
import { useFit } from "./fit";
import { goToTarget } from "./AskAgent";

// Where each skill was actually used. Keep in sync with the experience and
// project copy in App.jsx: every link here should be defensible in an interview.
export const SKILL_USES = {
  "Google Cloud Platform": ["ego-cogito", "cunef-universidad"],
  AWS: ["cunef-universidad"],
  Docker: ["ai2-solutions", "vkb-academy", "sites-platform"],
  "CI/CD": ["ai2-solutions", "vkb-academy", "sites-platform"],
  "Cloud Functions": ["ego-cogito"],
  "Pub/Sub": ["ego-cogito"],
  "Deep Learning": ["cunef-universidad", "unir"],
  NLP: ["ai2-solutions", "unir"],
  "Computer Vision": ["cunef-universidad", "unir"],
  TensorFlow: ["cunef-universidad"],
  PyTorch: ["cunef-universidad", "unir"],
  LLMs: ["ai2-solutions", "control-tower", "vkb-academy", "sites-platform"],
  BigQuery: ["ego-cogito", "cunef-universidad"],
  "ETL Pipelines": ["ego-cogito"],
  PostgreSQL: ["vkb-academy", "control-tower"],
  Redis: ["sites-platform"],
  Prisma: ["vkb-academy"],
  "Data Modeling": ["ego-cogito", "boston-consulting-group"],
  Python: [
    "boston-consulting-group",
    "ego-cogito",
    "ai2-solutions",
    "cunef-universidad",
  ],
  TypeScript: ["fbm-designaciones", "vkb-academy", "control-tower"],
  React: ["vkb-academy", "control-tower"],
  "Node.js": ["vkb-academy", "ai2-solutions"],
  NestJS: ["vkb-academy"],
  "Next.js": ["fbm-designaciones", "sites-platform"],
};

const W = 1000;
const H = 640;
const ANCHORS = [
  [0.24, 0.27],
  [0.76, 0.27],
  [0.24, 0.66],
  [0.76, 0.66],
];

const copy = {
  es: {
    usedIn: "Usado en",
    hint: "Pasa el cursor por una skill para ver dónde la he usado",
  },
  en: { usedIn: "Used in", hint: "Hover a skill to see where I used it" },
};

// Static force layout computed once: hubs pin each category to a quadrant,
// skills that share a project pull toward each other across categories.
function useLayout(categories) {
  return useMemo(() => {
    const nodes = [];
    const links = [];
    categories.forEach((cat, ci) => {
      const [ax, ay] = ANCHORS[ci % 4];
      const hub = {
        id: `hub:${cat.title}`,
        hub: true,
        label: cat.title,
        ci,
        fx: ax * W,
        fy: ay * H,
      };
      nodes.push(hub);
      cat.items.forEach((s) => {
        nodes.push({ id: s, label: s, ci, uses: SKILL_USES[s] || [] });
        links.push({ source: hub.id, target: s, kind: "hub" });
      });
    });
    const skills = nodes.filter((n) => !n.hub);
    for (let i = 0; i < skills.length; i++) {
      for (let j = i + 1; j < skills.length; j++) {
        const shared = skills[i].uses.filter((u) => skills[j].uses.includes(u));
        if (shared.length && skills[i].ci !== skills[j].ci) {
          links.push({
            source: skills[i].id,
            target: skills[j].id,
            kind: "co",
            w: shared.length,
          });
        }
      }
    }
    const sim = forceSimulation(nodes)
      .force(
        "link",
        forceLink(links)
          .id((d) => d.id)
          .distance((l) => (l.kind === "hub" ? 120 : 300))
          .strength((l) => (l.kind === "hub" ? 0.6 : 0.003 * l.w)),
      )
      .force("charge", forceManyBody().strength(-260))
      .force(
        "collide",
        forceCollide((d) => (d.hub ? 24 + d.label.length * 4.2 : 16 + d.label.length * 3.6)).iterations(3),
      )
      .force("x", forceX((d) => ANCHORS[d.ci % 4][0] * W).strength(0.08))
      .force("y", forceY((d) => ANCHORS[d.ci % 4][1] * H).strength(0.12))
      .stop();
    for (let i = 0; i < 400; i++) sim.tick();
    nodes.forEach((n) => {
      n.x = Math.max(95, Math.min(W - 95, n.x));
      n.y = Math.max(40, Math.min(H - 80, n.y));
    });
    return { nodes, links };
  }, [categories]);
}

// Pulses skills that the CV agent mentions in its answer.
function useAgentMentions(names) {
  const [mentioned, setMentioned] = useState([]);
  useEffect(() => {
    let timer;
    const onAnswer = (e) => {
      const text = String(e.detail || "").toLowerCase();
      const hits = names.filter((n) => text.includes(n.toLowerCase()));
      if (!hits.length) return;
      setMentioned(hits);
      clearTimeout(timer);
      timer = setTimeout(() => setMentioned([]), 6000);
    };
    window.addEventListener("agent:answer", onAnswer);
    return () => {
      window.removeEventListener("agent:answer", onAnswer);
      clearTimeout(timer);
    };
  }, [names]);
  return mentioned;
}

export default function Constellation({ categories, itemNames, lang }) {
  const { nodes, links } = useLayout(categories);
  const fit = useFit();
  const reduce = useReducedMotion();
  const ref = useRef(null);
  const inView = useInView(ref, { once: true, amount: 0.3 });
  const [active, setActive] = useState(null);
  const skillNames = useMemo(
    () => nodes.filter((n) => !n.hub).map((n) => n.id),
    [nodes],
  );
  const mentioned = useAgentMentions(skillNames);
  const t = copy[lang];

  const activeNode = nodes.find((n) => n.id === active);
  const neighbours = useMemo(() => {
    if (!active) return null;
    const set = new Set([active]);
    links.forEach((l) => {
      if (l.source.id === active) set.add(l.target.id);
      if (l.target.id === active) set.add(l.source.id);
    });
    return set;
  }, [active, links]);

  // Light up the cards that use the hovered skill, wherever they are on the page.
  useEffect(() => {
    const uses = activeNode?.uses || [];
    const els = uses
      .map((id) => document.querySelector(`[data-agent-item="${id}"]`))
      .filter(Boolean);
    els.forEach((el) => el.classList.add("skill-linked"));
    return () => els.forEach((el) => el.classList.remove("skill-linked"));
  }, [activeNode]);

  const fitSkills = fit?.skills || [];
  const stateOf = (n) => {
    if (neighbours)
      return neighbours.has(n.id)
        ? n.id === active
          ? "focus"
          : "near"
        : "dim";
    if (fitSkills.length && !n.hub)
      return fitSkills.includes(n.id) ? "fit" : "dim";
    if (mentioned.includes(n.id)) return "mention";
    return "idle";
  };
  const linkState = (l) => {
    if (neighbours)
      return l.source.id === active || l.target.id === active ? "on" : "dim";
    if (fitSkills.length)
      return fitSkills.includes(l.target.id) &&
        (l.source.hub || fitSkills.includes(l.source.id))
        ? "on"
        : "dim";
    return "idle";
  };

  const play = inView || reduce;

  return (
    <div
      className="constellation"
      ref={ref}
      onMouseLeave={() => setActive(null)}
    >
      <svg
        viewBox={`0 0 ${W} ${H}`}
        className="constellation-svg"
        role="group"
        aria-label="Skills"
      >
        <g>
          {links.map((l, i) => (
            <motion.line
              key={i}
              x1={l.source.x}
              y1={l.source.y}
              x2={l.target.x}
              y2={l.target.y}
              className={`c-link c-link--${l.kind} c-link--${linkState(l)}`}
              initial={reduce ? false : { pathLength: 0, opacity: 0 }}
              animate={play ? { pathLength: 1, opacity: 1 } : undefined}
              transition={{
                duration: 1.2,
                delay: 0.3 + (i % 24) * 0.03,
                ease: [0.22, 1, 0.36, 1],
              }}
            />
          ))}
        </g>
        {nodes.map((n, i) => {
          const r = n.hub ? 7 : 4 + n.uses.length * 1.6;
          const state = stateOf(n);
          return (
            <motion.g
              key={n.id}
              className={`c-node c-node--${n.hub ? "hub" : "skill"} c-node--${state}`}
              style={{ "--float-delay": `${(i * 0.37) % 4}s` }}
              initial={reduce ? false : { opacity: 0, scale: 0.6 }}
              animate={play ? { opacity: 1, scale: 1 } : undefined}
              transition={{
                type: "spring",
                duration: 0.6,
                bounce: 0.3,
                delay: n.hub ? 0.05 : 0.15 + i * 0.025,
              }}
              tabIndex={n.hub ? -1 : 0}
              role={n.hub ? undefined : "button"}
              aria-label={
                n.hub
                  ? undefined
                  : `${n.label}: ${n.uses.map((u) => itemNames[u]).join(", ")}`
              }
              onMouseEnter={() => !n.hub && setActive(n.id)}
              onFocus={() => !n.hub && setActive(n.id)}
              onClick={() => !n.hub && setActive(n.id)}
            >
              <g className="c-float" transform={`translate(${n.x} ${n.y})`}>
                <g className="c-float-inner">
                  {!n.hub && <circle r={r + 10} className="c-halo" />}
                  <circle r={r} className="c-dot" />
                  <text
                    className="c-label"
                    y={n.hub ? -18 : r + 16}
                    textAnchor="middle"
                  >
                    {n.label}
                  </text>
                </g>
              </g>
            </motion.g>
          );
        })}
      </svg>
      <div className="constellation-info" aria-live="polite">
        {activeNode ? (
          <>
            <span className="constellation-skill">{activeNode.label}</span>
            <span className="constellation-used">{t.usedIn}</span>
            {activeNode.uses.map((u) => (
              <button
                key={u}
                className="constellation-chip"
                onClick={() => goToTarget(null, u)}
              >
                {itemNames[u]}
              </button>
            ))}
          </>
        ) : (
          <span className="constellation-hint">{t.hint}</span>
        )}
      </div>
    </div>
  );
}
