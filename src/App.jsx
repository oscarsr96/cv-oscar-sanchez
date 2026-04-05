import React, { useEffect, useRef } from 'react';

function useScrollReveal() {
  const ref = useRef(null);
  useEffect(() => {
    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((e) => {
          if (e.isIntersecting) e.target.classList.add('visible');
        });
      },
      { threshold: 0.1 }
    );
    const els = ref.current?.querySelectorAll('.fade-in');
    els?.forEach((el) => observer.observe(el));
    return () => observer.disconnect();
  }, []);
  return ref;
}

const experience = [
  {
    role: 'TFM Director',
    company: 'UNIR',
    type: 'Part-time',
    period: 'Mar 2026 - Presente',
    desc: 'Dirijo y evaluo Trabajos Fin de Master en programas de Inteligencia Artificial, guiando a alumnos en sus proyectos de investigacion aplicada.',
    tags: ['AI Research', 'Mentoring', 'Academic Review'],
  },
  {
    role: 'ML/DL Professor',
    company: 'CUNEF Universidad',
    type: 'Part-time',
    period: 'Jun 2025 - Presente',
    desc: 'Profesor de Machine Learning y Deep Learning en una de las universidades de negocios mas prestigiosas de Madrid. Diseno programas formativos que combinan teoria con aplicacion real en industria.',
    tags: ['Machine Learning', 'Deep Learning', 'Teaching', 'Python'],
  },
  {
    role: 'Head of Data / Cloud / AI',
    company: 'Ego Cogito',
    type: 'Full-time',
    period: 'Oct 2020 - Mar 2026 | 5 anos 6 meses',
    desc: 'Lideré la transformacion digital como CTO de facto: arquitectura cloud en GCP, pipelines ETL, automatizacion de procesos y estrategia de datos para clientes de alto impacto. Crecimiento desde Data Engineer a Head del departamento en 15 meses.',
    tags: ['GCP', 'BigQuery', 'Python', 'ETL', 'Cloud Architecture', 'Leadership'],
  },
  {
    role: 'Associate Consultant',
    company: 'Boston Consulting Group (BCG)',
    type: 'Full-time',
    period: 'Sep 2018 - Oct 2020 | 2 anos 2 meses',
    desc: 'Consultoria estrategica y desarrollo backend en Python para proyectos de grandes empresas. Participacion en equipos multidisciplinares resolviendo problemas complejos de negocio con tecnologia.',
    tags: ['Python', 'Strategy', 'Backend', 'Consulting'],
  },
];

const skills = [
  {
    icon: '☁️',
    title: 'Cloud & Infrastructure',
    items: ['Google Cloud Platform', 'AWS', 'Docker', 'CI/CD', 'Cloud Functions', 'Pub/Sub'],
  },
  {
    icon: '🧠',
    title: 'AI & Machine Learning',
    items: ['Deep Learning', 'NLP', 'Computer Vision', 'TensorFlow', 'PyTorch', 'LLMs'],
  },
  {
    icon: '📊',
    title: 'Data Engineering',
    items: ['BigQuery', 'ETL Pipelines', 'PostgreSQL', 'Redis', 'Prisma', 'Data Modeling'],
  },
  {
    icon: '💻',
    title: 'Development',
    items: ['Python', 'TypeScript', 'React', 'Node.js', 'NestJS', 'Next.js'],
  },
];

const education = [
  {
    degree: 'Master en Inteligencia Artificial',
    school: 'Universidad Internacional de La Rioja (UNIR)',
    year: '2023 - 2024',
  },
  {
    degree: 'Ingenieria de Telecomunicaciones',
    school: 'Universidad Politecnica de Madrid (UPM)',
    year: '2014 - 2018',
  },
  {
    degree: 'Certificate in Advanced English (C1)',
    school: 'Cambridge English',
    year: 'Dic 2019',
  },
];

const projects = [
  {
    emoji: '🏀',
    title: 'VKB Academy',
    desc: 'Plataforma educativa completa (LMS) para un club de baloncesto: cursos, examenes, certificados, tutor IA, gamificacion. NestJS + React + Prisma + PostgreSQL.',
  },
  {
    emoji: '⚽',
    title: 'FBM Designaciones',
    desc: 'Sistema de asignacion automatica de arbitros con solver greedy, exportacion a Excel/PDF y calculadora de rutas. Next.js + TypeScript.',
  },
  {
    emoji: '🌐',
    title: 'Sites Platform',
    desc: 'Plataforma de monetizacion de contenido multi-site con SSR, generacion IA de articulos, tracking analytics y sistema de anuncios. React + Express + Anthropic API.',
  },
];

export default function App() {
  const rootRef = useScrollReveal();

  return (
    <div ref={rootRef}>
      {/* NAV */}
      <nav className="nav">
        <span className="nav-logo">OS</span>
        <ul className="nav-links">
          <li><a href="#about">Sobre mi</a></li>
          <li><a href="#experience">Experiencia</a></li>
          <li><a href="#skills">Skills</a></li>
          <li><a href="#education">Formacion</a></li>
          <li><a href="#projects">Proyectos</a></li>
        </ul>
      </nav>

      {/* HERO */}
      <section className="hero">
        <div className="hero-content">
          <div className="hero-avatar">OS</div>
          <h1 className="hero-name">Oscar Sanchez Rueda</h1>
          <p className="hero-tagline">
            Ingeniero de Telecomunicaciones reconvertido en lider de Data, Cloud e IA.
            Construyo sistemas inteligentes y formo a la proxima generacion de ingenieros.
          </p>
          <div className="hero-badges">
            <span className="badge">📍 Madrid, Spain</span>
            <span className="badge">🎓 Profesor CUNEF</span>
            <span className="badge">☁️ Ex-Head Data/Cloud/AI</span>
            <span className="badge">🧠 Master IA - UNIR</span>
            <span className="badge">📡 Telecom Engineer - UPM</span>
          </div>
          <div className="hero-cta">
            <a
              href="https://www.linkedin.com/in/%C3%B3scar-s%C3%A1nchez-rueda-8573a4162/"
              target="_blank"
              rel="noopener noreferrer"
              className="btn btn-primary"
            >
              LinkedIn →
            </a>
            <a href="#experience" className="btn btn-outline">
              Ver trayectoria
            </a>
          </div>
        </div>
      </section>

      {/* ABOUT */}
      <section id="about">
        <div className="fade-in">
          <span className="section-label">// Sobre mi</span>
          <h2 className="section-title">De las telecomunicaciones a la IA</h2>
        </div>
        <div className="about-grid">
          <div className="about-text fade-in">
            <p>
              Con <strong>+7 anos de experiencia</strong> en tecnologia, he transitado desde la
              consultoria estrategica en <strong>BCG</strong> hasta liderar equipos de datos y
              cloud en <strong>Ego Cogito</strong>, donde creci de Data Engineer a Head del
              departamento en solo 15 meses.
            </p>
            <br />
            <p>
              Hoy compagino la <strong>docencia en CUNEF</strong> (Machine Learning & Deep Learning)
              con la <strong>direccion de TFMs en UNIR</strong> y el desarrollo de proyectos propios
              que combinan IA, cloud y producto. Cofundador de <strong>CDE Vallekas Basket</strong>,
              donde ademas he construido una plataforma educativa completa con tutor virtual IA.
            </p>
          </div>
          <div className="about-stats fade-in">
            <div className="stat-card">
              <div className="stat-number">+7</div>
              <div className="stat-label">Anos de experiencia</div>
            </div>
            <div className="stat-card">
              <div className="stat-number">3</div>
              <div className="stat-label">Empresas top-tier</div>
            </div>
            <div className="stat-card">
              <div className="stat-number">2</div>
              <div className="stat-label">Roles academicos</div>
            </div>
            <div className="stat-card">
              <div className="stat-number">C1</div>
              <div className="stat-label">Cambridge English</div>
            </div>
          </div>
        </div>
      </section>

      {/* EXPERIENCE */}
      <section id="experience">
        <div className="fade-in">
          <span className="section-label">// Experiencia</span>
          <h2 className="section-title">Trayectoria profesional</h2>
        </div>
        <div className="timeline">
          {experience.map((exp, i) => (
            <div className="timeline-item fade-in" key={i}>
              <div className="timeline-dot" />
              <div className="timeline-header">
                <span className="timeline-role">{exp.role}</span>
                <span className="timeline-company">@ {exp.company}</span>
              </div>
              <div className="timeline-meta">
                {exp.type} · {exp.period}
              </div>
              <p className="timeline-desc">{exp.desc}</p>
              <div className="timeline-tags">
                {exp.tags.map((tag) => (
                  <span className="tag" key={tag}>{tag}</span>
                ))}
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* SKILLS */}
      <section id="skills">
        <div className="fade-in">
          <span className="section-label">// Skills</span>
          <h2 className="section-title">Stack tecnologico</h2>
        </div>
        <div className="skills-grid">
          {skills.map((cat, i) => (
            <div className="skill-category fade-in" key={i}>
              <div className="skill-icon">{cat.icon}</div>
              <div className="skill-cat-title">{cat.title}</div>
              <div className="skill-list">
                {cat.items.map((s) => (
                  <span className="skill-pill" key={s}>{s}</span>
                ))}
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* EDUCATION */}
      <section id="education">
        <div className="fade-in">
          <span className="section-label">// Formacion</span>
          <h2 className="section-title">Educacion y certificaciones</h2>
        </div>
        <div className="edu-grid">
          {education.map((edu, i) => (
            <div className="edu-card fade-in" key={i}>
              <div className="edu-degree">{edu.degree}</div>
              <div className="edu-school">{edu.school}</div>
              <div className="edu-year">{edu.year}</div>
            </div>
          ))}
        </div>
      </section>

      {/* PROJECTS */}
      <section id="projects">
        <div className="fade-in">
          <span className="section-label">// Proyectos</span>
          <h2 className="section-title">Lo que construyo</h2>
        </div>
        <div className="projects-grid">
          {projects.map((p, i) => (
            <div className="project-card fade-in" key={i}>
              <div className="project-emoji">{p.emoji}</div>
              <div className="project-title">{p.title}</div>
              <p className="project-desc">{p.desc}</p>
              <div className="timeline-tags">
                {/* no tags for brevity */}
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* FOOTER */}
      <footer className="footer">
        <div className="footer-links">
          <a
            href="https://www.linkedin.com/in/%C3%B3scar-s%C3%A1nchez-rueda-8573a4162/"
            target="_blank"
            rel="noopener noreferrer"
          >
            LinkedIn
          </a>
          <a
            href="https://github.com/oscarsr96"
            target="_blank"
            rel="noopener noreferrer"
          >
            GitHub
          </a>
          <a href="https://www.cunef.edu/en/faculty-and-research/sanchez-rueda-oscar/" target="_blank" rel="noopener noreferrer">
            CUNEF
          </a>
        </div>
        <p>Oscar Sanchez Rueda &copy; {new Date().getFullYear()}</p>
      </footer>
    </div>
  );
}
