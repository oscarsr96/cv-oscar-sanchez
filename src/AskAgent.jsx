import { useEffect, useRef, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";

const LINKEDIN =
  "https://www.linkedin.com/in/oscar-sanchez-8573a4162/?skipRedirect=true";

const copy = {
  es: {
    label: "Pregunta a mi CV",
    placeholders: [
      "¿Qué hace como CTO de AI2 Solutions?",
      "¿Qué es Control Tower?",
      "¿Tiene experiencia con GCP?",
      "Busco un Head of AI para una fintech…",
      "Pega aquí una oferta de empleo…",
    ],
    suggestions: [
      "Busco un CTO para una startup de IA generativa",
      "¿Qué hace Control Tower?",
      "Resúmeme su trayectoria en 20 segundos",
    ],
    fitHint: "Describe un puesto o pega una oferta y el CV se reorganiza para ti.",
    matching: "Reorganizando el CV para este puesto",
    seeFit: "Ver CV adaptado",
    send: "Preguntar",
    thinking: "Pensando",
    goTo: "Ver en la página",
    reset: "Nueva pregunta",
    errors: {
      rate_limited:
        "Has hecho muchas preguntas seguidas. Prueba en unos minutos o",
      default: "Ahora mismo no puedo responder. Puedes escribir a Óscar",
    },
    linkedin: "en LinkedIn",
    disclaimer: "Respuestas generadas por IA a partir del CV de Óscar.",
  },
  en: {
    label: "Ask my CV",
    placeholders: [
      "What does he do as CTO of AI2 Solutions?",
      "What is Control Tower?",
      "Does he have GCP experience?",
      "We need a Head of AI for a fintech…",
      "Paste a job description here…",
    ],
    suggestions: [
      "We're hiring a CTO for a GenAI startup",
      "What does Control Tower do?",
      "Sum up his career in 20 seconds",
    ],
    fitHint: "Describe a role or paste a job post and the CV rearranges itself for you.",
    matching: "Rearranging the CV for this role",
    seeFit: "See tailored CV",
    send: "Ask",
    thinking: "Thinking",
    goTo: "Show on page",
    reset: "New question",
    errors: {
      rate_limited:
        "You've asked a lot in a row. Try again in a few minutes or",
      default: "I can't answer right now. You can reach Óscar",
    },
    linkedin: "on LinkedIn",
    disclaimer: "AI-generated answers based on Óscar's CV.",
  },
};

const prefersReducedMotion = () =>
  window.matchMedia?.("(prefers-reduced-motion: reduce)").matches;

// Placeholder that types and erases example questions while the input is idle.
function useTypedPlaceholder(phrases, active) {
  const [text, setText] = useState("");
  useEffect(() => {
    if (!active) return;
    if (prefersReducedMotion()) {
      setText(phrases[0]);
      return;
    }
    let phrase = 0;
    let chars = 0;
    let deleting = false;
    let timer;
    const tick = () => {
      const full = phrases[phrase];
      chars += deleting ? -1 : 1;
      setText(full.slice(0, chars));
      let delay = deleting ? 28 : 55;
      if (!deleting && chars === full.length) {
        deleting = true;
        delay = 1800;
      } else if (deleting && chars === 0) {
        deleting = false;
        phrase = (phrase + 1) % phrases.length;
        delay = 350;
      }
      timer = setTimeout(tick, delay);
    };
    timer = setTimeout(tick, 600);
    return () => clearTimeout(timer);
  }, [phrases, active]);
  return text;
}

// Scrolls to a section (or a card inside it) and pulses a highlight on it.
export function goToTarget(section, item) {
  const el =
    (item && document.querySelector(`[data-agent-item="${item}"]`)) ||
    document.getElementById(section);
  if (!el) return;
  el.scrollIntoView({
    behavior: prefersReducedMotion() ? "auto" : "smooth",
    block: item ? "center" : "start",
  });
  el.classList.remove("agent-highlight");
  void el.offsetWidth;
  el.classList.add("agent-highlight");
  setTimeout(() => el.classList.remove("agent-highlight"), 2600);
}

export default function AskAgent({ lang, onFit }) {
  const t = copy[lang];
  const [input, setInput] = useState("");
  const [focused, setFocused] = useState(false);
  const [history, setHistory] = useState([]);
  const [answer, setAnswer] = useState("");
  const [target, setTarget] = useState(null);
  const [matching, setMatching] = useState(false);
  const [fitted, setFitted] = useState(false);
  const [status, setStatus] = useState("idle");
  const [error, setError] = useState(null);
  const abortRef = useRef(null);
  const inputRef = useRef(null);

  const placeholder = useTypedPlaceholder(
    t.placeholders,
    !focused && !input && status === "idle",
  );

  useEffect(() => () => abortRef.current?.abort(), []);

  // Questions sent from the command palette.
  const askRef = useRef(null);
  askRef.current = ask;
  useEffect(() => {
    const onAsk = (e) => {
      window.scrollTo({ top: 0, behavior: prefersReducedMotion() ? "auto" : "smooth" });
      askRef.current?.(String(e.detail || ""));
    };
    window.addEventListener("agent:ask", onAsk);
    return () => window.removeEventListener("agent:ask", onAsk);
  }, []);

  async function ask(question) {
    const q = question.trim().slice(0, 2000);
    if (!q || status === "loading") return;
    abortRef.current?.abort();
    const controller = new AbortController();
    abortRef.current = controller;

    const messages = [...history, { role: "user", content: q }].slice(-6);
    setInput("");
    setAnswer("");
    setTarget(null);
    setMatching(false);
    setFitted(false);
    setError(null);
    setStatus("loading");
    window.dispatchEvent(new CustomEvent("agent:state", { detail: "thinking" }));

    let text = "";
    let nav = null;
    let failed = null;
    try {
      const res = await fetch("/api/ask", {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({ lang, messages }),
        signal: controller.signal,
      });
      if (!res.ok || !res.body) {
        const body = await res.json().catch(() => ({}));
        throw new Error(body.error || "upstream");
      }
      const reader = res.body.getReader();
      const decoder = new TextDecoder();
      let buffer = "";
      for (;;) {
        const { value, done } = await reader.read();
        if (done) break;
        buffer += decoder.decode(value, { stream: true });
        const lines = buffer.split("\n");
        buffer = lines.pop();
        for (const line of lines) {
          if (!line.trim()) continue;
          const event = JSON.parse(line);
          if (event.type === "text") {
            text += event.text;
            setAnswer(text);
          } else if (event.type === "matching") {
            setMatching(true);
            window.dispatchEvent(new CustomEvent("agent:state", { detail: "matching" }));
          } else if (event.type === "match") {
            onFit?.(event.fit);
            setFitted(true);
          } else if (event.type === "navigate") {
            nav = { section: event.section, item: event.item };
          } else if (event.type === "error") {
            failed = event.code;
          }
        }
      }
      if (failed && !text) throw new Error(failed);
    } catch (e) {
      if (e.name === "AbortError") return;
      setError(e.message);
      setStatus("error");
      window.dispatchEvent(new CustomEvent("agent:state", { detail: "idle" }));
      return;
    }
    setMatching(false);
    window.dispatchEvent(new CustomEvent("agent:state", { detail: "idle" }));
    window.dispatchEvent(new CustomEvent("agent:answer", { detail: text }));

    setHistory([...messages, { role: "assistant", content: text }]);
    setStatus("done");
    if (nav) setTarget(nav);
  }

  const onSubmit = (e) => {
    e.preventDefault();
    ask(input);
  };

  const reset = () => {
    abortRef.current?.abort();
    setHistory([]);
    setAnswer("");
    setTarget(null);
    setMatching(false);
    setFitted(false);
    setError(null);
    setStatus("idle");
    window.dispatchEvent(new CustomEvent("agent:state", { detail: "idle" }));
    inputRef.current?.focus();
  };

  return (
    <div className="agent">
      <form className="agent-form" onSubmit={onSubmit}>
        <label htmlFor="agent-input" className="agent-label">
          <span className="agent-dot" aria-hidden="true" />
          {t.label}
        </label>
        <div className="agent-field">
          <span className="agent-prompt" aria-hidden="true">
            &gt;
          </span>
          <input
            id="agent-input"
            ref={inputRef}
            value={input}
            maxLength={2000}
            autoComplete="off"
            onChange={(e) => setInput(e.target.value)}
            onFocus={() => setFocused(true)}
            onBlur={() => setFocused(false)}
            placeholder={focused ? t.placeholders[0] : placeholder}
            disabled={status === "loading"}
          />
          <button
            type="submit"
            className="agent-send"
            disabled={!input.trim() || status === "loading"}
            aria-label={t.send}
          >
            →
          </button>
        </div>
      </form>

      {status === "idle" && (
        <div className="agent-suggestions">
          {t.suggestions.map((s) => (
            <button key={s} className="agent-chip" onClick={() => ask(s)}>
              {s}
            </button>
          ))}
        </div>
      )}

      <AnimatePresence mode="wait">
        {status !== "idle" && (
          <motion.div
            key="answer"
            className="agent-answer"
            initial={{ opacity: 0, y: 8 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.25 }}
            aria-live="polite"
          >
            {status === "loading" && !answer && (
              <span className="agent-thinking">
                {t.thinking}
                <span className="agent-ellipsis" aria-hidden="true" />
              </span>
            )}
            {answer && (
              <p className="agent-text">
                {answer}
                {status === "loading" && (
                  <span className="agent-caret" aria-hidden="true" />
                )}
              </p>
            )}
            {matching && status === "loading" && (
              <span className="agent-matching">
                <span className="agent-matching-bars" aria-hidden="true">
                  <i /><i /><i />
                </span>
                {t.matching}
              </span>
            )}
            {status === "error" && (
              <p className="agent-text agent-text--error">
                {t.errors[error] || t.errors.default}{" "}
                <a href={LINKEDIN} target="_blank" rel="noopener noreferrer">
                  {t.linkedin}
                </a>
                .
              </p>
            )}
            {status !== "loading" && (
              <div className="agent-actions">
                {fitted && (
                  <button
                    className="agent-link agent-link--primary"
                    onClick={() => goToTarget("experience")}
                  >
                    {t.seeFit} ↓
                  </button>
                )}
                {target && !fitted && (
                  <button
                    className="agent-link agent-link--primary"
                    onClick={() => goToTarget(target.section, target.item)}
                  >
                    {t.goTo} ↓
                  </button>
                )}
                <button className="agent-link" onClick={reset}>
                  {t.reset}
                </button>
              </div>
            )}
          </motion.div>
        )}
      </AnimatePresence>

      <p className="agent-disclaimer">
        {status === "idle" ? `${t.fitHint} ` : ""}
        {t.disclaimer}
      </p>
    </div>
  );
}
