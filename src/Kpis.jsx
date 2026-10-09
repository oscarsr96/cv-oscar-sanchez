import { useEffect, useRef, useState } from "react";
import {
  MotionConfig,
  motion,
  useInView,
  useReducedMotion,
} from "framer-motion";
import { revealItem } from "./motion";

const EASE = [0.22, 1, 0.36, 1];
const CEFR = ["A1", "A2", "B1", "B2", "C1", "C2"];

// Digit that rolls up through 0..n like a mechanical counter.
function RollingDigit({ value, play, delay }) {
  const digits = Array.from({ length: value + 1 }, (_, i) => i);
  return (
    <span className="kpi-roll" aria-hidden="true">
      <motion.span
        className="kpi-roll-strip"
        initial={{ y: 0 }}
        animate={{ y: play ? `-${value * 1.1}em` : 0 }}
        transition={{ duration: 1.1 + value * 0.06, ease: EASE, delay }}
      >
        {digits.map((d) => (
          <span key={d}>{d}</span>
        ))}
      </motion.span>
    </span>
  );
}

function RollingNumber({ value, play, delay }) {
  const [, prefix, num] = String(value).match(/^(\D*)(\d+)$/);
  return (
    <span className="kpi-number" aria-label={value}>
      {prefix && <span aria-hidden="true">{prefix}</span>}
      {num.split("").map((d, i) => (
        <RollingDigit key={i} value={Number(d)} play={play} delay={delay} />
      ))}
    </span>
  );
}

// Cycles A1 → … → target, like a level being "decoded".
function LevelNumber({ value, play, delay, reduce }) {
  const target = CEFR.indexOf(value);
  const [index, setIndex] = useState(reduce ? target : 0);
  useEffect(() => {
    if (!play || reduce) return;
    let i = 0;
    let interval;
    const timeout = setTimeout(() => {
      interval = setInterval(() => {
        i += 1;
        setIndex(i);
        if (i >= target) clearInterval(interval);
      }, 170);
    }, delay * 1000);
    return () => {
      clearTimeout(timeout);
      clearInterval(interval);
    };
  }, [play, reduce, target, delay]);
  return (
    <span className="kpi-number" aria-label={value}>
      <span aria-hidden="true">{CEFR[index]}</span>
    </span>
  );
}

function YearsViz({ from, to, todayLabel, play, delay }) {
  const ticks = Array.from({ length: to - from + 1 }, (_, i) => i);
  return (
    <div className="kpi-viz kpi-years" aria-hidden="true">
      <div className="kpi-years-track">
        <motion.div
          className="kpi-years-fill"
          initial={{ scaleX: 0 }}
          animate={{ scaleX: play ? 1 : 0 }}
          transition={{ duration: 1.3, ease: EASE, delay }}
        />
        {ticks.map((i) => (
          <motion.span
            key={i}
            className="kpi-years-tick"
            style={{ left: `${(i / (ticks.length - 1)) * 100}%` }}
            initial={{ opacity: 0 }}
            animate={{ opacity: play ? 1 : 0 }}
            transition={{ delay: delay + (i / ticks.length) * 1.2 }}
          />
        ))}
      </div>
      <div className="kpi-years-labels">
        <span>{from}</span>
        <span>{todayLabel}</span>
      </div>
    </div>
  );
}

function DotsViz({ items, play, delay }) {
  return (
    <div className="kpi-viz kpi-dots">
      {items.map((c, i) => (
        <motion.span
          key={c.name}
          className="kpi-dot"
          style={{ "--dot": c.color }}
          title={c.name}
          aria-label={c.name}
          initial={{ scale: 0 }}
          animate={{ scale: play ? 1 : 0 }}
          transition={{
            delay: delay + 0.35 + i * 0.16,
            type: "spring",
            stiffness: 420,
            damping: 14,
          }}
        />
      ))}
    </div>
  );
}

function ChipsViz({ items, play, delay }) {
  return (
    <div className="kpi-viz kpi-chips">
      {items.map((name, i) => (
        <motion.span
          key={name}
          className="kpi-chip"
          initial={{ opacity: 0, x: -10 }}
          animate={{ opacity: play ? 1 : 0, x: play ? 0 : -10 }}
          transition={{
            delay: delay + 0.4 + i * 0.2,
            duration: 0.45,
            ease: EASE,
          }}
        >
          {name}
        </motion.span>
      ))}
    </div>
  );
}

function ScaleViz({ value, play, delay }) {
  const target = CEFR.indexOf(value);
  return (
    <div className="kpi-viz kpi-scale" aria-hidden="true">
      {CEFR.map((level, i) => (
        <span key={level} className="kpi-scale-step">
          <motion.span
            className="kpi-scale-fill"
            initial={{ scaleX: 0 }}
            animate={{ scaleX: play && i <= target ? 1 : 0 }}
            transition={{ delay: delay + i * 0.17, duration: 0.2 }}
          />
        </span>
      ))}
    </div>
  );
}

function KpiCard({ kpi, play, delay, reduce }) {
  const p = { play, delay };
  return (
    <motion.div className="stat-card" variants={revealItem}>
      {kpi.kind === "level" ? (
        <LevelNumber value={kpi.number} reduce={reduce} {...p} />
      ) : (
        <RollingNumber value={kpi.number} {...p} />
      )}
      {kpi.kind === "years" && <YearsViz {...kpi} {...p} />}
      {kpi.kind === "companies" && <DotsViz items={kpi.items} {...p} />}
      {kpi.kind === "academic" && <ChipsViz items={kpi.items} {...p} />}
      {kpi.kind === "level" && <ScaleViz value={kpi.number} {...p} />}
      <div className="stat-label">{kpi.label}</div>
    </motion.div>
  );
}

export default function Kpis({ items }) {
  const ref = useRef(null);
  const inView = useInView(ref, { once: true, amount: 0.3 });
  const reduce = useReducedMotion();
  const play = reduce || inView;
  return (
    <MotionConfig reducedMotion="user">
      <motion.div
        ref={ref}
        className="about-stats-inner"
        initial="hidden"
        animate={play ? "show" : "hidden"}
        variants={{ show: { transition: { staggerChildren: 0.09 } } }}
      >
        {items.map((kpi, i) => (
          <KpiCard
            key={kpi.label}
            kpi={kpi}
            play={play}
            delay={reduce ? 0 : 0.25 + i * 0.15}
            reduce={reduce}
          />
        ))}
      </motion.div>
    </MotionConfig>
  );
}
