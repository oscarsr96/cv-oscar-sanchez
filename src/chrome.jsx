import { useEffect, useId, useMemo, useRef, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";

const EASE = [0.22, 1, 0.36, 1];

// ---- Theme ---------------------------------------------------------------

const initialTheme = () =>
  document.documentElement.dataset.theme === "dark" ? "dark" : "light";

export function useTheme() {
  const [theme, setTheme] = useState(initialTheme);

  const toggle = (event) => {
    const next = theme === "dark" ? "light" : "dark";
    const apply = () => {
      document.documentElement.dataset.theme = next;
      localStorage.setItem("theme", next);
      setTheme(next);
      window.dispatchEvent(new CustomEvent("theme:change", { detail: next }));
    };
    const reduce = window.matchMedia(
      "(prefers-reduced-motion: reduce)",
    ).matches;
    if (!document.startViewTransition || reduce) {
      apply();
      return;
    }
    // The new theme grows as a circle from the button that was pressed.
    const r = event?.currentTarget?.getBoundingClientRect?.();
    const x = r ? r.left + r.width / 2 : window.innerWidth / 2;
    const y = r ? r.top + r.height / 2 : 0;
    const radius = Math.hypot(
      Math.max(x, window.innerWidth - x),
      Math.max(y, window.innerHeight - y),
    );
    const root = document.documentElement.style;
    root.setProperty("--vt-x", `${x}px`);
    root.setProperty("--vt-y", `${y}px`);
    root.setProperty("--vt-r", `${radius}px`);
    document.startViewTransition(apply);
  };

  return [theme, toggle];
}

export function ThemeToggle({ theme, onToggle, label }) {
  const dark = theme === "dark";
  const maskId = `moon-${useId().replace(/:/g, "")}`;
  return (
    <button
      className="btn-theme"
      onClick={onToggle}
      aria-label={label}
      title={label}
    >
      <svg viewBox="0 0 24 24" width="16" height="16" aria-hidden="true">
        <motion.g
          initial={false}
          animate={{ rotate: dark ? 90 : 0 }}
          transition={{ duration: 0.5, ease: EASE }}
          style={{ originX: "12px", originY: "12px" }}
        >
          <mask id={maskId}>
            <rect width="24" height="24" fill="white" />
            <motion.circle
              r="8"
              fill="black"
              initial={false}
              animate={{ cx: dark ? 17 : 30, cy: dark ? 7 : 0 }}
              transition={{ duration: 0.5, ease: EASE }}
            />
          </mask>
          <motion.circle
            cx="12"
            cy="12"
            fill="currentColor"
            mask={`url(#${maskId})`}
            initial={false}
            animate={{ r: dark ? 9 : 5 }}
            transition={{ duration: 0.5, ease: EASE }}
          />
          <motion.g
            stroke="currentColor"
            strokeWidth="2"
            strokeLinecap="round"
            initial={false}
            animate={{ opacity: dark ? 0 : 1, scale: dark ? 0.5 : 1 }}
            style={{ originX: "12px", originY: "12px" }}
            transition={{ duration: 0.35 }}
          >
            {Array.from({ length: 8 }, (_, i) => {
              const a = (i * Math.PI) / 4;
              return (
                <line
                  key={i}
                  x1={12 + Math.cos(a) * 8}
                  y1={12 + Math.sin(a) * 8}
                  x2={12 + Math.cos(a) * 10}
                  y2={12 + Math.sin(a) * 10}
                />
              );
            })}
          </motion.g>
        </motion.g>
      </svg>
    </button>
  );
}

// ---- Cursor spotlight + paper grain ---------------------------------------

export function Atmosphere() {
  const ref = useRef(null);
  useEffect(() => {
    const fine = window.matchMedia(
      "(hover: hover) and (pointer: fine)",
    ).matches;
    const reduce = window.matchMedia(
      "(prefers-reduced-motion: reduce)",
    ).matches;
    if (!fine || reduce) return;
    const el = ref.current;
    let raf;
    let x = window.innerWidth / 2;
    let y = window.innerHeight / 3;
    let cx = x;
    let cy = y;
    const tick = () => {
      // Lag slightly behind the pointer so the light feels physical.
      cx += (x - cx) * 0.12;
      cy += (y - cy) * 0.12;
      el.style.setProperty("--sx", `${cx}px`);
      el.style.setProperty("--sy", `${cy}px`);
      if (Math.abs(x - cx) > 0.5 || Math.abs(y - cy) > 0.5)
        raf = requestAnimationFrame(tick);
      else raf = null;
    };
    const onMove = (e) => {
      x = e.clientX;
      y = e.clientY;
      el.classList.add("is-on");
      if (!raf) raf = requestAnimationFrame(tick);
    };
    const onLeave = () => el.classList.remove("is-on");
    window.addEventListener("pointermove", onMove, { passive: true });
    document.documentElement.addEventListener("pointerleave", onLeave);
    return () => {
      cancelAnimationFrame(raf);
      window.removeEventListener("pointermove", onMove);
      document.documentElement.removeEventListener("pointerleave", onLeave);
    };
  }, []);
  return (
    <>
      <div ref={ref} className="spotlight" aria-hidden="true" />
      <div className="grain" aria-hidden="true" />
    </>
  );
}

// ---- Command palette ------------------------------------------------------

const paletteCopy = {
  es: {
    placeholder: "Busca una sección o pregunta a mi CV…",
    ask: "Preguntar a mi CV",
    groups: { nav: "Ir a", actions: "Acciones", agent: "Agente" },
    empty: "Pulsa Enter para preguntárselo al agente",
    hint: "↑↓ navegar · ↵ abrir · esc cerrar",
  },
  en: {
    placeholder: "Search a section or ask my CV…",
    ask: "Ask my CV",
    groups: { nav: "Go to", actions: "Actions", agent: "Agent" },
    empty: "Press Enter to ask the agent",
    hint: "↑↓ navigate · ↵ open · esc close",
  },
};

export function useCommandPalette() {
  const [open, setOpen] = useState(false);
  useEffect(() => {
    const onKey = (e) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === "k") {
        e.preventDefault();
        setOpen((o) => !o);
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, []);
  return [open, setOpen];
}

export function CommandPalette({ open, onClose, lang, commands }) {
  const t = paletteCopy[lang];
  const [query, setQuery] = useState("");
  const [index, setIndex] = useState(0);
  const inputRef = useRef(null);

  useEffect(() => {
    if (open) {
      setQuery("");
      setIndex(0);
      requestAnimationFrame(() => inputRef.current?.focus());
    }
  }, [open]);

  const results = useMemo(() => {
    const q = query.trim().toLowerCase();
    const list = commands.filter(
      (c) => !q || c.label.toLowerCase().includes(q) || c.keywords?.includes(q),
    );
    if (q) {
      list.push({
        id: "ask",
        group: "agent",
        icon: "✦",
        label: `${t.ask}: “${query.trim()}”`,
        run: () =>
          window.dispatchEvent(
            new CustomEvent("agent:ask", { detail: query.trim() }),
          ),
      });
    }
    return list;
  }, [commands, query, t]);

  const run = (cmd) => {
    onClose();
    // Let the palette close before scrolling or opening dialogs.
    setTimeout(() => cmd.run(), 60);
  };

  const onKey = (e) => {
    if (e.key === "Escape") onClose();
    else if (e.key === "ArrowDown") {
      e.preventDefault();
      setIndex((i) => Math.min(i + 1, results.length - 1));
    } else if (e.key === "ArrowUp") {
      e.preventDefault();
      setIndex((i) => Math.max(i - 1, 0));
    } else if (e.key === "Enter" && results[index]) {
      e.preventDefault();
      run(results[index]);
    }
  };

  let lastGroup = null;

  return (
    <AnimatePresence>
      {open && (
        <motion.div
          className="palette-backdrop"
          onMouseDown={onClose}
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.18 }}
        >
          <motion.div
            className="palette"
            role="dialog"
            aria-modal="true"
            aria-label={t.placeholder}
            onMouseDown={(e) => e.stopPropagation()}
            initial={{ opacity: 0, y: -12, scale: 0.97 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: -8, scale: 0.98 }}
            transition={{ duration: 0.22, ease: EASE }}
          >
            <div className="palette-field">
              <span aria-hidden="true">⌘</span>
              <input
                ref={inputRef}
                value={query}
                onChange={(e) => {
                  setQuery(e.target.value);
                  setIndex(0);
                }}
                onKeyDown={onKey}
                placeholder={t.placeholder}
                role="combobox"
                aria-expanded="true"
                aria-controls="palette-list"
                aria-activedescendant={
                  results[index] ? `cmd-${results[index].id}` : undefined
                }
              />
            </div>
            <ul className="palette-list" id="palette-list" role="listbox">
              {results.map((c, i) => {
                const header = c.group !== lastGroup;
                lastGroup = c.group;
                return (
                  <li key={c.id} role="presentation">
                    {header && (
                      <div className="palette-group">{t.groups[c.group]}</div>
                    )}
                    <div
                      id={`cmd-${c.id}`}
                      role="option"
                      aria-selected={i === index}
                      className={`palette-item${i === index ? " is-active" : ""}`}
                      onMouseMove={() => i !== index && setIndex(i)}
                      onClick={() => run(c)}
                    >
                      <span className="palette-icon" aria-hidden="true">
                        {c.icon}
                      </span>
                      {c.label}
                    </div>
                  </li>
                );
              })}
            </ul>
            <div className="palette-foot">
              {results.length ? t.hint : t.empty}
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
