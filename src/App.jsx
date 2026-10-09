import { useEffect, useRef, useState } from "react";
import { motion } from "framer-motion";
import { generateCV, generateCVen } from "./generateCV";
import { Reveal, RevealGroup, Item, WordReveal, revealItem } from "./motion";

const prefersReducedMotion = () =>
  typeof window !== "undefined" &&
  window.matchMedia?.("(prefers-reduced-motion: reduce)").matches;

// Pill badges pop in with a touch of overshoot.
const badgePop = {
  hidden: { opacity: 0, scale: 0.6, y: 8 },
  show: {
    opacity: 1,
    scale: 1,
    y: 0,
    transition: { duration: 0.45, ease: [0.34, 1.56, 0.64, 1] },
  },
};

// Animated count-up that triggers when the card scrolls into view.
function StatCard({ value, label }) {
  const ref = useRef(null);
  const [display, setDisplay] = useState(value);
  const match = String(value).match(/^(\D*)(\d+)(\D*)$/);

  useEffect(() => {
    if (!match) return;
    const target = parseInt(match[2], 10);
    const [, prefix, , suffix] = match;
    if (prefersReducedMotion()) {
      setDisplay(`${prefix}${target}${suffix}`);
      return;
    }
    setDisplay(`${prefix}0${suffix}`);
    let raf;
    let started = false;
    const observer = new IntersectionObserver(
      (entries) => {
        if (!entries[0].isIntersecting || started) return;
        started = true;
        const duration = 1100;
        const start = performance.now();
        const tick = (now) => {
          const p = Math.min((now - start) / duration, 1);
          const eased = 1 - Math.pow(1 - p, 3);
          setDisplay(`${prefix}${Math.round(eased * target)}${suffix}`);
          if (p < 1) raf = requestAnimationFrame(tick);
        };
        raf = requestAnimationFrame(tick);
      },
      { threshold: 0.4 },
    );
    if (ref.current) observer.observe(ref.current);
    return () => {
      observer.disconnect();
      cancelAnimationFrame(raf);
    };
  }, [value]);

  return (
    <TiltCard forwardRef={ref} className="stat-card tilt" variants={revealItem}>
      <div className="stat-number">{display}</div>
      <div className="stat-label">{label}</div>
    </TiltCard>
  );
}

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
    <motion.div
      ref={ref}
      className={className}
      variants={variants}
      onMouseMove={onMove}
      onMouseLeave={onLeave}
      {...rest}
    >
      {children}
    </motion.div>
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
      tagline:
        "Me apasiona identificar casos de uso donde la IA avanzada genera impacto real. Combino ese perfil técnico con una vocación docente: disfruto formando y transmitiendo conocimiento a la próxima generación de ingenieros.",
      badges: [
        "Madrid, Spain",
        "CTO AI2 Solutions",
        "Profesor CUNEF",
        "Ex-Head Data/Cloud/AI",
        "Ex-BCG",
        "Máster IA — UNIR",
        "Telecom Engineer — UPM",
      ],
      cta: "Ver trayectoria",
    },
    about: {
      label: "Sobre mí",
      title: "De las Telecomunicaciones a la IA",
      p1: (
        <>
          Con <strong>+7 años de experiencia</strong> en tecnología, he
          transitado desde la consultoría estratégica en <strong>BCG</strong>{" "}
          hasta liderar equipos de datos y cloud en <strong>Ego Cogito</strong>,
          donde crecí de Data Engineer a Head del departamento en solo 15 meses.
        </>
      ),
      p2: (
        <>
          Hoy compagino la <strong>docencia en CUNEF</strong> (Machine Learning
          &amp; Deep Learning) con la <strong>dirección de TFMs en UNIR</strong>{" "}
          y el desarrollo de proyectos propios que combinan IA, cloud y
          producto. Cofundador de <strong>CDE Vallekas Basket</strong>, donde
          además he construido una plataforma educativa completa con tutor
          virtual IA.
        </>
      ),
      stats: [
        { number: "+7", label: "Años exp." },
        { number: "4", label: "Empresas" },
        { number: "2", label: "Roles académicos" },
        { number: "C1", label: "Cambridge" },
      ],
    },
    experience: {
      label: "Experiencia",
      title: "Trayectoria profesional",
      items: [
        {
          role: "CTO",
          company: "AI2 Solutions",
          companyUrl: "https://ai2solutions.es",
          type: "Full-time",
          period: "Abr 2026 — Presente",
          desc: "Lidero la estrategia tecnológica de un estudio de desarrollo con IA en Madrid: diseño y puesta en producción de agentes de IA para empresas (atención por WhatsApp, CRM inteligente, automatización de documentos y operaciones).",
          tags: ["AI Agents", "LLMs", "Architecture", "Leadership"],
          active: true,
        },
        {
          role: "TFM Director",
          company: "UNIR",
          type: "Part-time",
          period: "Mar 2026 — Presente",
          desc: "Dirijo y evalúo Trabajos Fin de Máster en programas de Inteligencia Artificial, guiando a alumnos en sus proyectos de investigación aplicada.",
          tags: ["AI Research", "Mentoring", "Academic Review"],
          active: true,
        },
        {
          role: "ML/DL Professor",
          company: "CUNEF Universidad",
          companyUrl:
            "https://www.cunef.edu/en/faculty-and-research/sanchez-rueda-oscar/",
          type: "Part-time",
          period: "Jun 2025 — Presente",
          desc: "Profesor de Machine Learning y Deep Learning en una de las universidades de negocios más prestigiosas de Madrid. Diseño programas formativos que combinan teoría con aplicación real en industria.",
          tags: ["Machine Learning", "Deep Learning", "Teaching", "Python"],
          active: true,
        },
        {
          role: "Head of Data / Cloud / AI",
          company: "Ego Cogito",
          type: "Full-time",
          period: "Oct 2020 — Mar 2026 · 5 años 6 meses",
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
      tagline:
        "I love finding use cases where advanced AI creates real impact. I combine that technical drive with a passion for teaching and shaping the next generation of engineers.",
      badges: [
        "Madrid, Spain",
        "CTO AI2 Solutions",
        "CUNEF Professor",
        "Ex-Head Data/Cloud/AI",
        "Ex-BCG",
        "MSc AI — UNIR",
        "Telecom Engineer — UPM",
      ],
      cta: "See my journey",
    },
    about: {
      label: "About me",
      title: "From Telecom to AI",
      p1: (
        <>
          With <strong>7+ years of experience</strong> in technology, I
          transitioned from strategic consulting at <strong>BCG</strong> to
          leading data and cloud teams at <strong>Ego Cogito</strong>, where I
          grew from Data Engineer to Head of department in just 15 months.
        </>
      ),
      p2: (
        <>
          Today I combine <strong>teaching at CUNEF</strong> (Machine Learning
          &amp; Deep Learning) with{" "}
          <strong>supervising MSc theses at UNIR</strong> and developing my own
          projects that blend AI, cloud and product. Co-founder of{" "}
          <strong>CDE Vallekas Basket</strong>, where I also built a full
          educational platform with an AI virtual tutor.
        </>
      ),
      stats: [
        { number: "+7", label: "Years exp." },
        { number: "4", label: "Companies" },
        { number: "2", label: "Academic roles" },
        { number: "C1", label: "Cambridge" },
      ],
    },
    experience: {
      label: "Experience",
      title: "Professional journey",
      items: [
        {
          role: "CTO",
          company: "AI2 Solutions",
          companyUrl: "https://ai2solutions.es",
          type: "Full-time",
          period: "Apr 2026 — Present",
          desc: "Leading technology strategy at a Madrid-based AI development studio: designing and shipping AI agents for businesses to production (WhatsApp support, smart CRM, document and operations automation).",
          tags: ["AI Agents", "LLMs", "Architecture", "Leadership"],
          active: true,
        },
        {
          role: "MSc Thesis Director",
          company: "UNIR",
          type: "Part-time",
          period: "Mar 2026 — Present",
          desc: "Supervising and evaluating Master's theses in Artificial Intelligence programs, guiding students through applied research projects.",
          tags: ["AI Research", "Mentoring", "Academic Review"],
          active: true,
        },
        {
          role: "ML/DL Professor",
          company: "CUNEF Universidad",
          companyUrl:
            "https://www.cunef.edu/en/faculty-and-research/sanchez-rueda-oscar/",
          type: "Part-time",
          period: "Jun 2025 — Present",
          desc: "Machine Learning and Deep Learning professor at one of Madrid's most prestigious business universities. Designing curricula that bridge theory with real industry applications.",
          tags: ["Machine Learning", "Deep Learning", "Teaching", "Python"],
          active: true,
        },
        {
          role: "Head of Data / Cloud / AI",
          company: "Ego Cogito",
          type: "Full-time",
          period: "Oct 2020 — Mar 2026 · 5 yrs 6 mos",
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
  const t = i18n[lang];

  return (
    <div>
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
              onClick={lang === "es" ? generateCV : generateCVen}
            >
              {t.nav.download}
            </button>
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
          onClick={lang === "es" ? generateCV : generateCVen}
        >
          {t.nav.download}
        </button>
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
        <RevealGroup className="hero-content" stagger={0.12} amount={0.1}>
          <Item className="hero-avatar-ring">
            <img
              src="/foto.png"
              alt="Óscar Sánchez Rueda"
              className="hero-avatar"
              width={140}
              height={140}
            />
          </Item>
          <Item as="h1" className="hero-name hero-name--gradient">
            Óscar Sánchez Rueda
          </Item>
          <Item as="p" className="hero-tagline">
            {t.hero.tagline}
          </Item>
          <RevealGroup className="hero-badges" stagger={0.05}>
            {t.hero.badges.map((b) => (
              <Item as="span" className="badge" variants={badgePop} key={b}>
                {b}
              </Item>
            ))}
          </RevealGroup>
          <Item className="hero-cta">
            <a
              href="https://www.linkedin.com/in/oscar-sanchez-8573a4162/?skipRedirect=true"
              target="_blank"
              rel="noopener noreferrer"
              className="btn btn-primary"
            >
              LinkedIn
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
          <RevealGroup className="about-stats">
            {t.about.stats.map((s) => (
              <StatCard value={s.number} label={s.label} key={s.label} />
            ))}
          </RevealGroup>
        </div>
      </section>

      {/* EXPERIENCE */}
      <section id="experience">
        <Reveal>
          <span className="section-label">{t.experience.label}</span>
          <h2 className="section-title">{t.experience.title}</h2>
        </Reveal>
        <div className="timeline" ref={timelineRef}>
          <span className="timeline-track" aria-hidden="true">
            <span className="timeline-fill" />
          </span>
          {t.experience.items.map((exp, i) => (
            <Reveal
              direction="left"
              amount={0.4}
              className={`timeline-item${exp.active ? " timeline-item--active" : ""}`}
              key={i}
            >
              <div className="timeline-header">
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
              </div>
              <div className="timeline-meta">
                {exp.type} · {exp.period}
              </div>
              <p className="timeline-desc">{exp.desc}</p>
              <div className="timeline-tags">
                {exp.tags.map((tag) => (
                  <span className="tag" key={tag}>
                    {tag}
                  </span>
                ))}
              </div>
            </Reveal>
          ))}
        </div>
      </section>

      {/* SKILLS */}
      <section id="skills">
        <Reveal>
          <span className="section-label">{t.skills.label}</span>
          <h2 className="section-title">{t.skills.title}</h2>
        </Reveal>
        <RevealGroup className="skills-grid">
          {skillCategories.map((cat, i) => (
            <Item className="skill-category" key={i}>
              <div className="skill-cat-title">{cat.title}</div>
              <div className="skill-list">
                {cat.items.map((s) => (
                  <span className="skill-pill" key={s}>
                    {s}
                  </span>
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
            <Item className="edu-card" key={i}>
              <div className="edu-info">
                <div className="edu-degree">{edu.degree}</div>
                <div className="edu-school">{edu.school}</div>
              </div>
              <div className="edu-year">{edu.year}</div>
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
        <RevealGroup className="projects-grid">
          {t.projects.items.map((p, i) => (
            <TiltCard
              className="project-card tilt"
              variants={revealItem}
              key={i}
            >
              <div className="project-title">
                {p.url ? (
                  <a href={p.url} target="_blank" rel="noopener noreferrer">
                    {p.title}
                  </a>
                ) : (
                  p.title
                )}
              </div>
              <p className="project-desc">{p.desc}</p>
            </TiltCard>
          ))}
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
            <Item as="blockquote" className="recommendation-card" key={i}>
              <p className="recommendation-text">{rec.text}</p>
              <footer className="recommendation-author">
                <div className="recommendation-name">{rec.name}</div>
                <div className="recommendation-role">{rec.role}</div>
              </footer>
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
  );
}
