import { useEffect, useRef, useState } from "react";
import { LayoutGroup, motion } from "framer-motion";
import { generateCV, generateCVen, generateTailoredCV } from "./generateCV";
import {
  Reveal,
  RevealGroup,
  RevealCard,
  Item,
  WordReveal,
  Parallax,
  cardItem,
  innerItem,
  pillItem,
  drawItem,
  dotItem,
} from "./motion";
import AskAgent from "./AskAgent";
import Kpis from "./Kpis";
import Constellation from "./Constellation";
import HeroField from "./HeroField";
import CareerYear from "./CareerYear";
import {
  Atmosphere,
  CommandPalette,
  ThemeToggle,
  useCommandPalette,
  useTheme,
} from "./chrome";
import {
  FitContext,
  FitBanner,
  FitBadge,
  LAYOUT_SPRING,
  fitClass,
  sortByFit,
  useFitWhenSeen,
} from "./fit";

const prefersReducedMotion = () =>
  typeof window !== "undefined" &&
  window.matchMedia?.("(prefers-reduced-motion: reduce)").matches;

// Card that tilts in 3D toward the cursor and shows a glow that follows it.
// Renders a motion.div so it can also participate in stagger reveals.
function TiltCard({ className = "", children, forwardRef, variants, ...rest }) {
  const innerRef = useRef(null);
  const ref = forwardRef || innerRef;

  const onMove = (e) => {
    if (prefersReducedMotion()) return;
    const el = ref.current;
    if (!el) return;
    const r = el.getBoundingClientRect();
    const px = (e.clientX - r.left) / r.width;
    const py = (e.clientY - r.top) / r.height;
    el.style.setProperty("--rx", `${(0.5 - py) * 8}deg`);
    el.style.setProperty("--ry", `${(px - 0.5) * 8}deg`);
    el.style.setProperty("--mx", `${px * 100}%`);
    el.style.setProperty("--my", `${py * 100}%`);
  };
  const onLeave = () => {
    const el = ref.current;
    if (!el) return;
    el.style.setProperty("--rx", "0deg");
    el.style.setProperty("--ry", "0deg");
  };

  return (
    <motion.div className="tilt-cell" variants={variants} {...rest}>
      <div
        ref={ref}
        className={className}
        onMouseMove={onMove}
        onMouseLeave={onLeave}
      >
        {children}
      </div>
    </motion.div>
  );
}

// Stable ids the CV agent uses to point at a specific card.
const slugify = (s) =>
  s
    .toLowerCase()
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-|-$/g, "");

// Position of a role on a shared 2018 → today axis, so each card shows where
// it sits in the career instead of just a date string.
const AXIS_FROM = 2018 + 8 / 12;
const toYears = (ym) => {
  if (!ym) {
    const d = new Date();
    return d.getFullYear() + d.getMonth() / 12;
  }
  const [y, m] = ym.split("-").map(Number);
  return y + (m - 1) / 12;
};

function SpanBar({ span, active, todayLabel }) {
  const total = toYears(null) - AXIS_FROM;
  const start = toYears(span[0]);
  const end = toYears(span[1]);
  const left = ((start - AXIS_FROM) / total) * 100;
  const width = Math.max(((end - start) / total) * 100, 2);
  return (
    <Item className="span-bar" variants={innerItem} aria-hidden="true">
      <div className="span-track">
        <Item
          as="span"
          className={`span-seg${active ? " span-seg--active" : ""}`}
          variants={drawItem}
          style={{ left: `${left}%`, width: `${width}%` }}
        />
      </div>
      <div className="span-labels">
        <span>2018</span>
        <span>{todayLabel}</span>
      </div>
    </Item>
  );
}

// Grows the timeline fill line based on scroll position through the section.
function useTimelineProgress() {
  const ref = useRef(null);
  useEffect(() => {
    const el = ref.current;
    if (!el || prefersReducedMotion()) {
      el?.style.setProperty("--timeline-progress", "1");
      return;
    }
    let raf;
    const update = () => {
      const r = el.getBoundingClientRect();
      const vh = window.innerHeight;
      const total = r.height + vh * 0.5;
      const passed = vh * 0.75 - r.top;
      const p = Math.max(0, Math.min(passed / total, 1));
      el.style.setProperty("--timeline-progress", String(p));
    };
    const onScroll = () => {
      cancelAnimationFrame(raf);
      raf = requestAnimationFrame(update);
    };
    update();
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", onScroll);
    return () => {
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("resize", onScroll);
      cancelAnimationFrame(raf);
    };
  }, []);
  return ref;
}

// Companies behind the "4" KPI, in chronological order.
const COMPANIES = [
  { name: "Boston Consulting Group", color: "#008c41" },
  { name: "Ego Cogito", color: "#64646e" },
  { name: "CUNEF Universidad", color: "#d26414" },
  { name: "AI2 Solutions", color: "#5046c8" },
];

const i18n = {
  es: {
    nav: {
      about: "Sobre mí",
      experience: "Experiencia",
      skills: "Skills",
      education: "Formación",
      projects: "Proyectos",
      recommendations: "Recomendaciones",
      download: "Descargar CV",
    },
    hero: {
      role: "CTO @ AI2 Solutions · Profesor en CUNEF",
      cta: "Ver trayectoria",
    },
    about: {
      label: "Sobre mí",
      title: "De las Telecomunicaciones a la IA",
      p1: (
        <>
          Con <strong>+8 años de experiencia</strong> en tecnología, he
          transitado desde la consultoría estratégica en <strong>BCG</strong>{" "}
          hasta liderar equipos de datos y cloud en <strong>Ego Cogito</strong>,
          donde crecí de Data Engineer a Head del departamento en solo 15 meses.
        </>
      ),
      p2: (
        <>
          Hoy soy <strong>CTO de AI2 Solutions</strong> y compagino la{" "}
          <strong>docencia en CUNEF</strong> (Machine Learning, Deep Learning,
          Cloud Computing y Big Data) con el desarrollo de proyectos propios que combinan IA, cloud y
          producto. Cofundador de <strong>CDE Vallekas Basket</strong>, donde
          además he construido una plataforma educativa completa con tutor
          virtual IA.
        </>
      ),
      stats: [
        { kind: "years", number: "+8", label: "Años exp.", from: 2018, to: 2026, todayLabel: "Hoy" },
        { kind: "companies", number: "4", label: "Empresas", items: COMPANIES },
        { kind: "academic", number: "2", label: "Roles académicos", items: ["CUNEF", "UNIR"] },
        { kind: "level", number: "C1", label: "Cambridge" },
      ],
    },
    experience: {
      label: "Experiencia",
      title: "Trayectoria profesional",
      today: "Hoy",
      items: [
        {
          role: "CTO",
          company: "AI2 Solutions",
          companyUrl: "https://ai2solutions.es",
          type: "Full-time",
          period: "Abr 2026 — Presente",
          span: ["2026-04", null],
          desc: "Lidero la estrategia tecnológica de un estudio de desarrollo con IA en Madrid: diseño y puesta en producción de agentes de IA para empresas (atención por WhatsApp, CRM inteligente, automatización de documentos y operaciones).",
          tags: ["AI Agents", "LLMs", "Architecture", "Leadership"],
          active: true,
        },
        {
          role: "Profesor",
          company: "CUNEF Universidad",
          companyUrl:
            "https://www.cunef.edu/en/faculty-and-research/sanchez-rueda-oscar/",
          type: "Part-time",
          period: "Jun 2025 — Presente",
          span: ["2025-06", null],
          desc: "Profesor en una de las universidades de negocios más prestigiosas de Madrid, donde imparto Machine Learning, Deep Learning, Cloud Computing y Big Data. Diseño programas formativos que combinan teoría con aplicación real en industria.",
          tags: ["Machine Learning", "Deep Learning", "Cloud Computing", "Big Data", "Teaching"],
          active: true,
        },
        {
          role: "TFM Director",
          company: "UNIR",
          type: "Part-time",
          period: "Mar 2026 — Sep 2026",
          span: ["2026-03", "2026-09"],
          desc: "Dirigí y evalué Trabajos Fin de Máster en programas de Inteligencia Artificial, guiando a alumnos en sus proyectos de investigación aplicada.",
          tags: ["AI Research", "Mentoring", "Academic Review"],
          active: false,
        },
        {
          role: "Head of Data / Cloud / AI",
          company: "Ego Cogito",
          type: "Full-time",
          period: "Oct 2020 — Mar 2026 · 5 años 6 meses",
          span: ["2020-10", "2026-03"],
          desc: "Lideré la transformación digital como CTO de facto: arquitectura cloud en GCP, pipelines ETL, automatización de procesos y estrategia de datos para clientes de alto impacto. Crecimiento desde Data Engineer a Head del departamento en 15 meses.",
          tags: [
            "GCP",
            "BigQuery",
            "Python",
            "ETL",
            "Cloud Architecture",
            "Leadership",
          ],
          active: false,
        },
        {
          role: "Associate Consultant",
          company: "Boston Consulting Group",
          type: "Full-time",
          period: "Sep 2018 — Oct 2020 · 2 años 2 meses",
          span: ["2018-09", "2020-10"],
          desc: "Consultoría estratégica y desarrollo backend en Python para proyectos de grandes empresas. Participación en equipos multidisciplinares resolviendo problemas complejos de negocio con tecnología.",
          tags: ["Python", "Strategy", "Backend", "Consulting"],
          active: false,
        },
      ],
    },
    skills: {
      label: "Skills",
      title: "Stack tecnológico",
    },
    education: {
      label: "Formación",
      title: "Educación y certificaciones",
      items: [
        {
          degree: "Máster en Inteligencia Artificial",
          school: "UNIR",
          year: "2023 — 2024",
        },
        {
          degree: "Ingeniería de Telecomunicaciones",
          school: "UPM",
          year: "2014 — 2018",
        },
        {
          degree: "Certificate in Advanced English (C1)",
          school: "Cambridge",
          year: "2019",
        },
      ],
    },
    recommendations: {
      label: "Recomendaciones",
      title: "Lo que dicen de mí",
      items: [
        {
          name: "Hector Parra Martinez",
          role: "Customer Solutions Engineer @ Google",
          text: "Óscar es un experto increíble en todo lo relacionado con Google Cloud Platform, con una gran actitud y un enorme apetito por aprender cosas nuevas. Trabajar con él en un gran cliente como Ego Cogito fue realmente agradable e interesante, porque consiguió hacer que lo difícil fuera fácil (algo que se agradece mucho cuando los proyectos tienen escala masiva), y que los proyectos avanzasen en tiempo y forma, encargándose de sus tareas con rapidez y fiabilidad. Óscar funcionará de forma excelente en cualquier equipo o proyecto donde haga falta una mezcla de talento consolidado, actitud decidida y la capacidad de hacer que las cosas funcionen bien y se completen a tiempo.",
        },
      ],
    },
    projects: {
      label: "Proyectos",
      title: "Lo que construyo",
      items: [
        {
          title: "Control Tower",
          url: "https://controltower.es",
          desc: "Software de control de rentabilidad para empresas de construcción: un agente de IA lee las facturas del correo, cada obra tiene semáforo y margen previsto a fin de obra, y el presupuesto se compara con lo gastado y comprometido.",
        },
        {
          title: "VKB Academy",
          desc: "Plataforma educativa completa (LMS) para un club de baloncesto: cursos, exámenes, certificados, tutor IA, gamificación. NestJS + React + Prisma + PostgreSQL.",
        },
        {
          title: "FBM Designaciones",
          desc: "Sistema de asignación automática de árbitros con solver greedy, exportación a Excel/PDF y calculadora de rutas. Next.js + TypeScript.",
        },
        {
          title: "Sites Platform",
          desc: "Infraestructura propietaria de generación y distribución de contenido a escala. Múltiples verticales, renderizado servidor, inteligencia artificial generativa y sistema de monetización integrado.",
        },
      ],
    },
  },
  en: {
    nav: {
      about: "About",
      experience: "Experience",
      skills: "Skills",
      education: "Education",
      projects: "Projects",
      recommendations: "Recommendations",
      download: "Download CV",
    },
    hero: {
      role: "CTO @ AI2 Solutions · Professor at CUNEF",
      cta: "See my journey",
    },
    about: {
      label: "About me",
      title: "From Telecom to AI",
      p1: (
        <>
          With <strong>8+ years of experience</strong> in technology, I
          transitioned from strategic consulting at <strong>BCG</strong> to
          leading data and cloud teams at <strong>Ego Cogito</strong>, where I
          grew from Data Engineer to Head of department in just 15 months.
        </>
      ),
      p2: (
        <>
          Today I am <strong>CTO at AI2 Solutions</strong> and combine{" "}
          <strong>teaching at CUNEF</strong> (Machine Learning, Deep Learning,
          Cloud Computing and Big Data) with developing my own
          projects that blend AI, cloud and product. Co-founder of{" "}
          <strong>CDE Vallekas Basket</strong>, where I also built a full
          educational platform with an AI virtual tutor.
        </>
      ),
      stats: [
        { kind: "years", number: "+8", label: "Years exp.", from: 2018, to: 2026, todayLabel: "Today" },
        { kind: "companies", number: "4", label: "Companies", items: COMPANIES },
        { kind: "academic", number: "2", label: "Academic roles", items: ["CUNEF", "UNIR"] },
        { kind: "level", number: "C1", label: "Cambridge" },
      ],
    },
    experience: {
      label: "Experience",
      title: "Professional journey",
      today: "Today",
      items: [
        {
          role: "CTO",
          company: "AI2 Solutions",
          companyUrl: "https://ai2solutions.es",
          type: "Full-time",
          period: "Apr 2026 — Present",
          span: ["2026-04", null],
          desc: "Leading technology strategy at a Madrid-based AI development studio: designing and shipping AI agents for businesses to production (WhatsApp support, smart CRM, document and operations automation).",
          tags: ["AI Agents", "LLMs", "Architecture", "Leadership"],
          active: true,
        },
        {
          role: "Professor",
          company: "CUNEF Universidad",
          companyUrl:
            "https://www.cunef.edu/en/faculty-and-research/sanchez-rueda-oscar/",
          type: "Part-time",
          period: "Jun 2025 — Present",
          span: ["2025-06", null],
          desc: "Professor at one of Madrid's most prestigious business universities, teaching Machine Learning, Deep Learning, Cloud Computing and Big Data. Designing curricula that bridge theory with real industry applications.",
          tags: ["Machine Learning", "Deep Learning", "Cloud Computing", "Big Data", "Teaching"],
          active: true,
        },
        {
          role: "MSc Thesis Director",
          company: "UNIR",
          type: "Part-time",
          period: "Mar 2026 — Sep 2026",
          span: ["2026-03", "2026-09"],
          desc: "Supervised and evaluated Master's theses in Artificial Intelligence programs, guiding students through applied research projects.",
          tags: ["AI Research", "Mentoring", "Academic Review"],
          active: false,
        },
        {
          role: "Head of Data / Cloud / AI",
          company: "Ego Cogito",
          type: "Full-time",
          period: "Oct 2020 — Mar 2026 · 5 yrs 6 mos",
          span: ["2020-10", "2026-03"],
          desc: "Led digital transformation as de facto CTO: GCP cloud architecture, ETL pipelines, process automation and data strategy for high-impact clients. Grew from Data Engineer to Head of department in 15 months.",
          tags: [
            "GCP",
            "BigQuery",
            "Python",
            "ETL",
            "Cloud Architecture",
            "Leadership",
          ],
          active: false,
        },
        {
          role: "Associate Consultant",
          company: "Boston Consulting Group",
          type: "Full-time",
          period: "Sep 2018 — Oct 2020 · 2 yrs 2 mos",
          span: ["2018-09", "2020-10"],
          desc: "Strategic consulting and Python backend development for major corporate projects in cross-functional teams solving complex business problems with technology.",
          tags: ["Python", "Strategy", "Backend", "Consulting"],
          active: false,
        },
      ],
    },
    skills: {
      label: "Skills",
      title: "Tech stack",
    },
    education: {
      label: "Education",
      title: "Education & certifications",
      items: [
        {
          degree: "MSc in Artificial Intelligence",
          school: "UNIR",
          year: "2023 — 2024",
        },
        {
          degree: "BSc in Telecom Engineering",
          school: "UPM",
          year: "2014 — 2018",
        },
        {
          degree: "Certificate in Advanced English (C1)",
          school: "Cambridge",
          year: "2019",
        },
      ],
    },
    recommendations: {
      label: "Recommendations",
      title: "What others say",
      items: [
        {
          name: "Hector Parra Martinez",
          role: "Customer Solutions Engineer @ Google",
          text: "Óscar is an incredible expert in everything related to Google Cloud Platform, with a great attitude and a huge appetite for learning new things. Working with him at a major client like Ego Cogito was truly enjoyable and interesting, because he managed to make the difficult easy (something greatly appreciated when projects are at massive scale), and kept projects moving on time, handling his tasks with speed and reliability. Óscar will perform excellently in any team or project that needs a mix of consolidated talent, a determined attitude, and the ability to make things work well and get completed on time.",
        },
      ],
    },
    projects: {
      label: "Projects",
      title: "What I build",
      items: [
        {
          title: "Control Tower",
          url: "https://controltower.es",
          desc: "Profitability control software for construction companies: an AI agent reads invoices from email, every site gets a traffic-light status and a projected final margin, and the budget is compared against spent and committed costs.",
        },
        {
          title: "VKB Academy",
          desc: "Full-featured LMS for a basketball club: courses, exams, certificates, AI tutor, gamification. NestJS + React + Prisma + PostgreSQL.",
        },
        {
          title: "FBM Designaciones",
          desc: "Automated referee assignment system with greedy solver, Excel/PDF export and route calculator. Next.js + TypeScript.",
        },
        {
          title: "Sites Platform",
          desc: "Proprietary content generation and distribution infrastructure at scale. Multiple verticals, server rendering, generative AI and integrated monetization.",
        },
      ],
    },
  },
};

const skillCategories = [
  {
    title: "Cloud & Infrastructure",
    items: [
      "Google Cloud Platform",
      "AWS",
      "Docker",
      "CI/CD",
      "Cloud Functions",
      "Pub/Sub",
    ],
  },
  {
    title: "AI & Machine Learning",
    items: [
      "Deep Learning",
      "NLP",
      "Computer Vision",
      "TensorFlow",
      "PyTorch",
      "LLMs",
    ],
  },
  {
    title: "Data Engineering",
    items: [
      "BigQuery",
      "ETL Pipelines",
      "PostgreSQL",
      "Redis",
      "Prisma",
      "Data Modeling",
    ],
  },
  {
    title: "Development",
    items: ["Python", "TypeScript", "React", "Node.js", "NestJS", "Next.js"],
  },
];

export default function App() {
  const timelineRef = useTimelineProgress();
  const [lang, setLang] = useState("es");
  const [fit, setFit] = useState(null);
  const [expRef, expFit] = useFitWhenSeen(fit);
  const [projRef, projFit] = useFitWhenSeen(fit);
  const t = i18n[lang];
  const experience = sortByFit(t.experience.items, (e) => slugify(e.company), expFit);
  const projects = sortByFit(
    t.projects.items.map((p, i) => ({ ...p, index: i })),
    (p) => slugify(p.title),
    projFit,
  );
  const download = () =>
    fit ? generateTailoredCV(lang, fit) : lang === "es" ? generateCV() : generateCVen();

  useEffect(() => {
    document.body.classList.toggle("fit-on", !!fit);
  }, [fit]);

  const [theme, toggleTheme] = useTheme();
  const [paletteOpen, setPaletteOpen] = useCommandPalette();
  const es = lang === "es";
  const sectionIcons = { about: "◎", experience: "↗", skills: "✳", education: "◇", projects: "▣", recommendations: "❝" };
  const commands = [
    ...Object.keys(sectionIcons).map((id) => ({
      id: `go-${id}`,
      group: "nav",
      icon: sectionIcons[id],
      label: t.nav[id],
      keywords: id,
      run: () => document.getElementById(id)?.scrollIntoView({ behavior: "smooth" }),
    })),
    {
      id: "download",
      group: "actions",
      icon: "↓",
      label: fit ? (es ? "Descargar CV adaptado" : "Download tailored CV") : t.nav.download,
      keywords: "pdf cv",
      run: download,
    },
    {
      id: "theme",
      group: "actions",
      icon: theme === "dark" ? "☀" : "☾",
      label: theme === "dark" ? (es ? "Modo claro" : "Light mode") : es ? "Modo oscuro" : "Dark mode",
      keywords: "theme tema dark light",
      run: () => toggleTheme(),
    },
    {
      id: "lang",
      group: "actions",
      icon: "⇄",
      label: es ? "Switch to English" : "Cambiar a español",
      keywords: "language idioma",
      run: () => setLang(es ? "en" : "es"),
    },
    {
      id: "linkedin",
      group: "actions",
      icon: "in",
      label: "LinkedIn",
      keywords: "contact contacto",
      run: () => window.open("https://www.linkedin.com/in/oscar-sanchez-8573a4162/?skipRedirect=true", "_blank", "noopener"),
    },
    {
      id: "github",
      group: "actions",
      icon: "gh",
      label: "GitHub",
      keywords: "code código repos",
      run: () => window.open("https://github.com/oscarsr96", "_blank", "noopener"),
    },
    ...(fit
      ? [{ id: "fit-off", group: "actions", icon: "×", label: es ? "Salir del modo encaje" : "Exit fit mode", run: () => setFit(null) }]
      : []),
  ];
  const themeLabel = theme === "dark" ? (es ? "Modo claro" : "Light mode") : es ? "Modo oscuro" : "Dark mode";

  return (
    <FitContext.Provider value={fit}>
    <div>
      <Atmosphere />
      <CommandPalette
        open={paletteOpen}
        onClose={() => setPaletteOpen(false)}
        lang={lang}
        commands={commands}
      />
      <FitBanner lang={lang} onDownload={download} onClose={() => setFit(null)} />
      {/* NAV */}
      <nav className="nav">
        <a
          className="nav-logo"
          href="#"
          onClick={(e) => {
            e.preventDefault();
            window.scrollTo({ top: 0, behavior: "smooth" });
            history.replaceState(null, "", window.location.pathname);
          }}
        >
          Óscar S.R.
        </a>
        <ul className="nav-links">
          <li>
            <a href="#about">{t.nav.about}</a>
          </li>
          <li>
            <a href="#experience">{t.nav.experience}</a>
          </li>
          <li>
            <a href="#skills">{t.nav.skills}</a>
          </li>
          <li>
            <a href="#education">{t.nav.education}</a>
          </li>
          <li>
            <a href="#projects">{t.nav.projects}</a>
          </li>
          <li>
            <a href="#recommendations">{t.nav.recommendations}</a>
          </li>
          <li>
            <button
              className="btn-download"
              onClick={download}
            >
              {t.nav.download}
            </button>
          </li>
          <li>
            <button
              className="btn-kbd"
              onClick={() => setPaletteOpen(true)}
              aria-label={es ? "Abrir paleta de comandos" : "Open command palette"}
            >
              <kbd>⌘</kbd>
              <kbd>K</kbd>
            </button>
          </li>
          <li>
            <ThemeToggle theme={theme} onToggle={toggleTheme} label={themeLabel} />
          </li>
          <li>
            <button
              className="btn-lang"
              onClick={() => setLang(lang === "es" ? "en" : "es")}
              aria-label="Toggle language"
            >
              {lang === "es" ? "EN" : "ES"}
            </button>
          </li>
        </ul>
      </nav>

      {/* MOBILE ACTIONS */}
      <div className="mobile-actions">
        <button
          className="btn-download"
          onClick={download}
        >
          {t.nav.download}
        </button>
        <ThemeToggle theme={theme} onToggle={toggleTheme} label={themeLabel} />
        <button
          className="btn-lang"
          onClick={() => setLang(lang === "es" ? "en" : "es")}
          aria-label="Toggle language"
        >
          {lang === "es" ? "EN" : "ES"}
        </button>
      </div>

      {/* HERO */}
      <section className="hero">
        <HeroField />
        <RevealGroup className="hero-content" stagger={0.12} amount={0.1}>
          <Item className="hero-id">
            <img
              src="/foto.png"
              alt="Óscar Sánchez Rueda"
              className="hero-avatar"
              width={56}
              height={56}
            />
            <span className="hero-role">{t.hero.role}</span>
          </Item>
          <Item as="h1" className="hero-name">
            Óscar Sánchez Rueda
          </Item>
          <Item className="hero-agent">
            <AskAgent lang={lang} onFit={setFit} />
          </Item>
          <Item className="hero-cta">
            <a
              href="https://www.linkedin.com/in/oscar-sanchez-8573a4162/?skipRedirect=true"
              target="_blank"
              rel="noopener noreferrer"
              className="btn btn-primary"
            >
              LinkedIn
            </a>
            <a
              href="https://github.com/oscarsr96"
              target="_blank"
              rel="noopener noreferrer"
              className="btn btn-outline"
            >
              GitHub
            </a>
            <a href="#experience" className="btn btn-outline">
              {t.hero.cta}
            </a>
          </Item>
        </RevealGroup>
      </section>

      {/* ABOUT */}
      <section id="about">
        <Reveal>
          <span className="section-label">{t.about.label}</span>
          <h2 className="section-title">{t.about.title}</h2>
        </Reveal>
        <div className="about-grid">
          <div className="about-text">
            <WordReveal>{t.about.p1}</WordReveal>
            <WordReveal>{t.about.p2}</WordReveal>
          </div>
          <div className="about-stats">
            <Kpis items={t.about.stats} />
          </div>
        </div>
      </section>

      {/* EXPERIENCE */}
      <section id="experience">
        <Reveal>
          <span className="section-label">{t.experience.label}</span>
          <h2 className="section-title">{t.experience.title}</h2>
        </Reveal>
        <div className="experience-layout">
        <CareerYear
          items={experience}
          idOf={(e) => slugify(e.company)}
          label={t.experience.label}
          presentLabel={t.experience.today}
          containerRef={timelineRef}
        />
        <div className="timeline" ref={(el) => { timelineRef.current = el; expRef.current = el; }}>
          <span className="timeline-track" aria-hidden="true">
            <span className="timeline-fill" />
          </span>
          <LayoutGroup id="experience">
          {experience.map((exp) => {
            const id = slugify(exp.company);
            return (
            <motion.div
              layout="position"
              transition={LAYOUT_SPRING}
              className={`fit-cell${fitClass(fit, id)}`}
              key={id}
            >
            <RevealCard
              direction="left"
              amount={0.4}
              className={`timeline-item${exp.active ? " timeline-item--active" : ""}`}
              data-agent-item={id}
            >
              <FitBadge id={id} lang={lang} />
              <Item as="span" className="timeline-dot" variants={dotItem} aria-hidden="true" />
              <Item className="timeline-header" variants={innerItem}>
                <span className="timeline-role">{exp.role}</span>
                {exp.companyUrl ? (
                  <a
                    className="timeline-company"
                    href={exp.companyUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                  >
                    {exp.company}
                  </a>
                ) : (
                  <span className="timeline-company">{exp.company}</span>
                )}
              </Item>
              <Item className="timeline-meta" variants={innerItem}>
                {exp.type} · {exp.period}
              </Item>
              <SpanBar span={exp.span} active={exp.active} todayLabel={t.experience.today} />
              <Item as="p" className="timeline-desc" variants={innerItem}>
                {exp.desc}
              </Item>
              <div className="timeline-tags">
                {exp.tags.map((tag) => (
                  <Item as="span" className="tag" variants={pillItem} key={tag}>
                    {tag}
                  </Item>
                ))}
              </div>
            </RevealCard>
            </motion.div>
            );
          })}
          </LayoutGroup>
        </div>
        </div>
      </section>

      {/* SKILLS */}
      <section id="skills">
        <Reveal>
          <span className="section-label">{t.skills.label}</span>
          <h2 className="section-title">{t.skills.title}</h2>
        </Reveal>
        <Constellation
          categories={skillCategories}
          itemNames={Object.fromEntries([
            ...t.experience.items.map((e) => [slugify(e.company), e.company]),
            ...t.projects.items.map((p) => [slugify(p.title), p.title]),
          ])}
          lang={lang}
        />
        <RevealGroup className="skills-grid">
          {skillCategories.map((cat, i) => (
            <Item className="skill-category" variants={cardItem} key={i}>
              <Item className="skill-cat-title" variants={innerItem}>
                {cat.title}
              </Item>
              <div className="skill-list">
                {cat.items.map((s) => (
                  <Item
                    as="span"
                    className={`skill-pill${fit?.skills.includes(s) ? " skill-pill--fit" : ""}`}
                    variants={pillItem}
                    key={s}
                  >
                    {s}
                  </Item>
                ))}
              </div>
            </Item>
          ))}
        </RevealGroup>
      </section>

      {/* EDUCATION */}
      <section id="education">
        <Reveal>
          <span className="section-label">{t.education.label}</span>
          <h2 className="section-title">{t.education.title}</h2>
        </Reveal>
        <RevealGroup className="edu-grid" stagger={0.07}>
          {t.education.items.map((edu, i) => (
            <Item className="edu-card" variants={cardItem} key={i}>
              <Item as="span" className="card-accent" variants={drawItem} aria-hidden="true" />
              <div className="edu-info">
                <Item className="edu-degree" variants={innerItem}>
                  {edu.degree}
                </Item>
                <Item className="edu-school" variants={innerItem}>
                  {edu.school}
                </Item>
              </div>
              <Item className="edu-year" variants={pillItem}>
                {edu.year}
              </Item>
            </Item>
          ))}
        </RevealGroup>
      </section>

      {/* PROJECTS */}
      <section id="projects">
        <Reveal>
          <span className="section-label">{t.projects.label}</span>
          <h2 className="section-title">{t.projects.title}</h2>
        </Reveal>
        <RevealGroup className="projects-grid" ref={projRef}>
          <LayoutGroup id="projects">
          {projects.map((p) => {
            const id = slugify(p.title);
            return (
            <motion.div
              layout="position"
              transition={LAYOUT_SPRING}
              className={`fit-cell${fitClass(fit, id)}`}
              key={id}
            >
            <TiltCard
              className="project-card tilt"
              variants={cardItem}
              data-agent-item={id}
            >
              <Item as="span" className="card-accent" variants={drawItem} aria-hidden="true" />
              <Parallax className="project-index">
                {String(p.index + 1).padStart(2, "0")}
              </Parallax>
              <FitBadge id={id} lang={lang} />
              <Item className="project-title" variants={innerItem}>
                {p.url ? (
                  <a href={p.url} target="_blank" rel="noopener noreferrer">
                    {p.title}
                    <span className="project-arrow" aria-hidden="true">
                      ↗
                    </span>
                  </a>
                ) : (
                  p.title
                )}
              </Item>
              <Item as="p" className="project-desc" variants={innerItem}>
                {p.desc}
              </Item>
            </TiltCard>
            </motion.div>
            );
          })}
          </LayoutGroup>
        </RevealGroup>
      </section>

      {/* RECOMMENDATIONS */}
      <section id="recommendations">
        <Reveal>
          <span className="section-label">{t.recommendations.label}</span>
          <h2 className="section-title">{t.recommendations.title}</h2>
        </Reveal>
        <RevealGroup className="recommendations-grid" stagger={0.1}>
          {t.recommendations.items.map((rec, i) => (
            <Item as="blockquote" className="recommendation-card" variants={cardItem} key={i}>
              <Item as="span" className="recommendation-mark" variants={dotItem} aria-hidden="true">
                “
              </Item>
              <Item as="p" className="recommendation-text" variants={innerItem}>
                {rec.text}
              </Item>
              <Item as="footer" className="recommendation-author" variants={innerItem}>
                <div className="recommendation-name">{rec.name}</div>
                <div className="recommendation-role">{rec.role}</div>
              </Item>
            </Item>
          ))}
        </RevealGroup>
      </section>

      {/* FOOTER */}
      <footer className="footer">
        <div className="footer-links">
          <a
            href="https://www.linkedin.com/in/oscar-sanchez-8573a4162/?skipRedirect=true"
            target="_blank"
            rel="noopener noreferrer"
          >
            LinkedIn
          </a>
          <a href="https://github.com/oscarsr96" target="_blank" rel="noopener noreferrer">
            GitHub
          </a>
          <a
            href="https://www.cunef.edu/en/faculty-and-research/sanchez-rueda-oscar/"
            target="_blank"
            rel="noopener noreferrer"
          >
            CUNEF
          </a>
        </div>
        <p>Óscar Sánchez Rueda &copy; {new Date().getFullYear()}</p>
      </footer>
    </div>
    </FitContext.Provider>
  );
}
