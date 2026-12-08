import { useEffect, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";

const EASE = [0.22, 1, 0.36, 1];

// Sticky, oversized year beside the timeline that follows whichever role is
// in the middle of the viewport, so scrolling the career reads like a story.
export default function CareerYear({ items, idOf, label, presentLabel, containerRef }) {
  const [activeId, setActiveId] = useState(null);

  useEffect(() => {
    const root = containerRef.current;
    if (!root) return;
    const io = new IntersectionObserver(
      (entries) => {
        const hit = entries.filter((e) => e.isIntersecting).at(-1);
        if (hit) setActiveId(hit.target.dataset.agentItem);
      },
      { rootMargin: "-45% 0px -45% 0px" },
    );
    root.querySelectorAll("[data-agent-item]").forEach((el) => io.observe(el));
    return () => io.disconnect();
  }, [containerRef, items]);

  const index = Math.max(0, items.findIndex((it) => idOf(it) === activeId));
  const item = items[index];
  const year = item.span[0].slice(0, 4);
  const end = item.span[1] ? item.span[1].slice(0, 4) : presentLabel;

  return (
    <aside className="career-year" aria-hidden="true">
      <span className="career-year-label">{label}</span>
      <div className="career-year-num">
        <AnimatePresence mode="popLayout" initial={false}>
          <motion.span
            key={year + idOf(item)}
            initial={{ y: "60%", opacity: 0, filter: "blur(6px)" }}
            animate={{ y: "0%", opacity: 1, filter: "blur(0px)" }}
            exit={{ y: "-60%", opacity: 0, filter: "blur(6px)" }}
            transition={{ duration: 0.55, ease: EASE }}
          >
            {year}
          </motion.span>
        </AnimatePresence>
      </div>
      <AnimatePresence mode="wait" initial={false}>
        <motion.div
          key={idOf(item)}
          className="career-year-meta"
          initial={{ opacity: 0, y: 6 }}
          animate={{ opacity: 1, y: 0 }}
          exit={{ opacity: 0, y: -6 }}
          transition={{ duration: 0.3, ease: EASE }}
        >
          <span className="career-year-range">→ {end}</span>
          <span className="career-year-role">{item.role}</span>
          <span className="career-year-company">{item.company}</span>
        </motion.div>
      </AnimatePresence>
      <ol className="career-year-steps">
        {items.map((it, i) => (
          <li key={idOf(it)} className={i === index ? "is-active" : i < index ? "is-past" : ""} />
        ))}
      </ol>
    </aside>
  );
}
