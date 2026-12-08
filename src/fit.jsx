import { createContext, useContext, useEffect, useRef, useState } from "react";
import {
  AnimatePresence,
  motion,
  useInView,
  useReducedMotion,
} from "framer-motion";

// "Fit mode": the agent scored every card for a role the visitor described,
// and the page reorganises itself around that role.
export const FitContext = createContext(null);
export const useFit = () => useContext(FitContext);

const EASE = [0.22, 1, 0.36, 1];
export const LAYOUT_SPRING = {
  type: "spring",
  stiffness: 170,
  damping: 26,
  mass: 0.9,
};

export const fitTier = (score) =>
  score >= 75 ? "high" : score >= 45 ? "mid" : "low";

// Stable sort by score, keeping chronological order for ties and unscored ids.
export function sortByFit(list, idOf, fit) {
  if (!fit) return list;
  return list
    .map((x, i) => ({ x, i, s: fit.items[idOf(x)]?.score ?? -1 }))
    .sort((a, b) => b.s - a.s || a.i - b.i)
    .map((e) => e.x);
}

// Applies the fit order only once the section is on screen, so the visitor
// actually sees the cards shuffle instead of arriving at a finished layout.
export function useFitWhenSeen(fit) {
  const ref = useRef(null);
  const inView = useInView(ref, { amount: 0.25 });
  const [applied, setApplied] = useState(null);
  useEffect(() => {
    if (!fit) {
      setApplied(null);
      return;
    }
    if (!inView || applied === fit) return;
    const t = setTimeout(() => setApplied(fit), 450);
    return () => clearTimeout(t);
  }, [fit, inView, applied]);
  return [ref, applied];
}

const copy = {
  es: {
    fitFor: "Encaje para",
    download: "Descargar CV adaptado",
    see: "Ver CV reordenado",
    close: "Salir del modo encaje",
    match: "encaje",
  },
  en: {
    fitFor: "Fit for",
    download: "Download tailored CV",
    see: "See reordered CV",
    close: "Exit fit mode",
    match: "fit",
  },
};

function useCountUp(target, play = true, duration = 1100) {
  const reduce = useReducedMotion();
  const [n, setN] = useState(reduce ? target : 0);
  useEffect(() => {
    if (reduce || !play) {
      setN(target);
      return;
    }
    let raf;
    const t0 = performance.now();
    const step = (now) => {
      const p = Math.min((now - t0) / duration, 1);
      setN(Math.round(target * (1 - Math.pow(1 - p, 3))));
      if (p < 1) raf = requestAnimationFrame(step);
    };
    raf = requestAnimationFrame(step);
    return () => cancelAnimationFrame(raf);
  }, [target, play, duration, reduce]);
  return n;
}

function Gauge({ score }) {
  const n = useCountUp(score);
  const r = 22;
  const c = 2 * Math.PI * r;
  return (
    <div
      className={`fit-gauge fit-gauge--${fitTier(score)}`}
      aria-label={`${score}%`}
    >
      <svg viewBox="0 0 56 56" aria-hidden="true">
        <circle cx="28" cy="28" r={r} className="fit-gauge-track" />
        <motion.circle
          cx="28"
          cy="28"
          r={r}
          className="fit-gauge-fill"
          strokeDasharray={c}
          initial={{ strokeDashoffset: c }}
          animate={{ strokeDashoffset: c * (1 - score / 100) }}
          transition={{ duration: 1.1, ease: EASE }}
        />
      </svg>
      <span className="fit-gauge-num">{n}</span>
    </div>
  );
}

export function FitBanner({ lang, onDownload, onClose }) {
  const fit = useFit();
  const t = copy[lang];
  return (
    <AnimatePresence>
      {fit && (
        <motion.aside
          key={fit.role + fit.score}
          className="fit-banner"
          role="status"
          initial={{ opacity: 0, y: -24, scale: 0.96 }}
          animate={{ opacity: 1, y: 0, scale: 1 }}
          exit={{ opacity: 0, y: -16, scale: 0.98 }}
          transition={{ duration: 0.5, ease: EASE }}
        >
          <Gauge score={fit.score} />
          <div className="fit-banner-text">
            <span className="fit-banner-kicker">{t.fitFor}</span>
            <strong className="fit-banner-role">{fit.role}</strong>
            <span className="fit-banner-summary">{fit.summary}</span>
          </div>
          <div className="fit-banner-actions">
            <a href="#experience" className="fit-btn">
              {t.see} ↓
            </a>
            <button className="fit-btn fit-btn--primary" onClick={onDownload}>
              {t.download}
            </button>
          </div>
          <button className="fit-close" onClick={onClose} aria-label={t.close}>
            ×
          </button>
        </motion.aside>
      )}
    </AnimatePresence>
  );
}

// Score + one-line reason that slides into a card while fit mode is on.
export function FitBadge({ id, lang }) {
  const fit = useFit();
  const entry = fit?.items[id];
  return (
    <AnimatePresence initial={false}>
      {entry && (
        <motion.div
          key={fit.role}
          className={`fit-badge fit-badge--${fitTier(entry.score)}`}
          initial={{ opacity: 0, height: 0, marginBottom: 0 }}
          animate={{ opacity: 1, height: "auto", marginBottom: 14 }}
          exit={{ opacity: 0, height: 0, marginBottom: 0 }}
          transition={{ duration: 0.45, ease: EASE }}
        >
          <span className="fit-badge-score">
            {entry.score}% {copy[lang].match}
          </span>
          <span className="fit-badge-reason">{entry.reason}</span>
        </motion.div>
      )}
    </AnimatePresence>
  );
}

export function fitClass(fit, id) {
  const s = fit?.items[id]?.score;
  if (s == null) return "";
  return ` fit-${fitTier(s)}`;
}
