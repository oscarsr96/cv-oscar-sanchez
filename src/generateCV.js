// jsPDF loaded dynamically in buildCV() to avoid ~300KB in initial bundle

const COLORS = {
  primary: [80, 70, 200],
  text: [30, 30, 40],
  muted: [100, 100, 120],
  white: [255, 255, 255],
  sidebar: [240, 240, 248],
  sidebarText: [50, 50, 65],
  ai2: [80, 70, 200],
  unir: [0, 86, 179],
  cunef: [210, 100, 20],
  ego: [100, 100, 110],
  bcg: [0, 140, 65],
  upm: [0, 61, 165],
  cambridge: [140, 21, 21],
};

const LANG = {
  es: {
    contact: "CONTACTO",
    languages: "IDIOMAS",
    lang1: "Espa\u00f1ol \u2014 Nativo",
    lang2: "Ingl\u00e9s \u2014 C1 Cambridge",
    education: "FORMACI\u00d3N",
    edu: [
      {
        degree: "M\u00e1ster IA",
        school: "UNIR",
        year: "2023-2024",
        color: COLORS.unir,
      },
      {
        degree: "Ing. Telecomunicaciones",
        school: "UPM",
        year: "2014-2018",
        color: COLORS.upm,
      },
      {
        degree: "C1 Advanced",
        school: "Cambridge",
        year: "2019",
        color: COLORS.cambridge,
      },
    ],
    expTitle: "EXPERIENCIA",
    jobs: [
      {
        role: "CTO",
        company: "AI2 Solutions",
        companyUrl: "https://ai2solutions.es",
        period: "Abr 2026 - Presente",
        color: COLORS.ai2,
        desc: "Estrategia tecnol\u00f3gica de un estudio de desarrollo con IA: dise\u00f1o y puesta en producci\u00f3n de agentes de IA para empresas.",
      },
      {
        role: "Profesor",
        company: "CUNEF Universidad",
        companyUrl:
          "https://www.cunef.edu/en/faculty-and-research/sanchez-rueda-oscar/",
        period: "Jun 2025 - Presente",
        color: COLORS.cunef,
        desc: "Docencia en Machine Learning, Deep Learning, Cloud Computing y Big Data, combinando teor\u00eda con aplicaci\u00f3n en industria.",
      },
      {
        role: "TFM Director",
        company: "UNIR",
        period: "Mar 2026 - Sep 2026",
        color: COLORS.unir,
        desc: "Direcci\u00f3n y evaluaci\u00f3n de Trabajos Fin de M\u00e1ster en programas de Inteligencia Artificial.",
      },
      {
        role: "Head of Data / Cloud / AI",
        company: "Ego Cogito",
        period: "Oct 2020 - Mar 2026 \u00b7 5 a\u00f1os 6 meses",
        color: COLORS.ego,
        desc: "Liderazgo de transformaci\u00f3n digital como CTO de facto: arquitectura cloud GCP, pipelines ETL, automatizaci\u00f3n y estrategia de datos. Crecimiento de Data Engineer a Head en 15 meses.",
      },
      {
        role: "Associate Consultant",
        company: "Boston Consulting Group (BCG)",
        period: "Sep 2018 - Oct 2020 \u00b7 2 a\u00f1os 2 meses",
        color: COLORS.bcg,
        desc: "Consultor\u00eda estrat\u00e9gica y desarrollo backend Python para proyectos de grandes corporaciones en equipos multidisciplinares.",
      },
    ],
    projTitle: "PROYECTOS",
    projects: [
      {
        name: "Control Tower",
        url: "https://controltower.es",
        desc: "Software de control de rentabilidad para constructoras: agente de IA que procesa facturas, sem\u00e1foro y margen previsto por obra.",
      },
      {
        name: "VKB Academy",
        desc: "Plataforma educativa completa (LMS) para club de baloncesto: cursos, ex\u00e1menes, certificados, tutor IA, gamificaci\u00f3n.",
      },
      {
        name: "FBM Designaciones",
        desc: "Sistema de asignaci\u00f3n autom\u00e1tica de \u00e1rbitros con solver greedy, exportaci\u00f3n Excel/PDF y calculadora de rutas.",
      },
      {
        name: "Sites Platform",
        desc: "Infraestructura propietaria de generaci\u00f3n y distribuci\u00f3n de contenido a escala con IA generativa y monetizaci\u00f3n integrada.",
      },
    ],
    recTitle: "RECOMENDACIONES",
    recommendation: {
      name: "Hector Parra Martinez",
      role: "Customer Solutions Engineer @ Google",
      text: "\u00d3scar es un experto incre\u00edble en todo lo relacionado con Google Cloud Platform, con una gran actitud y un enorme apetito por aprender cosas nuevas. Trabajar con \u00e9l en un gran cliente como Ego Cogito fue realmente agradable e interesante, porque consigui\u00f3 hacer que lo dif\u00edcil fuera f\u00e1cil (algo que se agradece mucho cuando los proyectos tienen escala masiva), y que los proyectos avanzasen en tiempo y forma, encarg\u00e1ndose de sus tareas con rapidez y fiabilidad. \u00d3scar funcionar\u00e1 de forma excelente en cualquier equipo o proyecto donde haga falta una mezcla de talento consolidado, actitud decidida y la capacidad de hacer que las cosas funcionen bien y se completen a tiempo.",
    },
    filename: "Oscar_Sanchez_Rueda_CV.pdf",
  },
  en: {
    contact: "CONTACT",
    languages: "LANGUAGES",
    lang1: "Spanish \u2014 Native",
    lang2: "English \u2014 C1 Cambridge",
    education: "EDUCATION",
    edu: [
      {
        degree: "MSc Artificial Intelligence",
        school: "UNIR",
        year: "2023-2024",
        color: COLORS.unir,
      },
      {
        degree: "BSc Telecom Engineering",
        school: "UPM",
        year: "2014-2018",
        color: COLORS.upm,
      },
      {
        degree: "C1 Advanced",
        school: "Cambridge",
        year: "2019",
        color: COLORS.cambridge,
      },
    ],
    expTitle: "EXPERIENCE",
    jobs: [
      {
        role: "CTO",
        company: "AI2 Solutions",
        companyUrl: "https://ai2solutions.es",
        period: "Apr 2026 - Present",
        color: COLORS.ai2,
        desc: "Technology strategy at an AI development studio: designing and shipping AI agents for businesses to production.",
      },
      {
        role: "Professor",
        company: "CUNEF Universidad",
        companyUrl:
          "https://www.cunef.edu/en/faculty-and-research/sanchez-rueda-oscar/",
        period: "Jun 2025 - Present",
        color: COLORS.cunef,
        desc: "Teaching Machine Learning, Deep Learning, Cloud Computing and Big Data, bridging academic theory with real-world industry applications.",
      },
      {
        role: "MSc Thesis Director",
        company: "UNIR",
        period: "Mar 2026 - Sep 2026",
        color: COLORS.unir,
        desc: "Supervising and evaluating Master's theses in Artificial Intelligence programs.",
      },
      {
        role: "Head of Data / Cloud / AI",
        company: "Ego Cogito",
        period: "Oct 2020 - Mar 2026 \u00b7 5 yrs 6 mos",
        color: COLORS.ego,
        desc: "Led digital transformation as de facto CTO: GCP cloud architecture, ETL pipelines, process automation and data strategy. Promoted from Data Engineer to Head in 15 months.",
      },
      {
        role: "Associate Consultant",
        company: "Boston Consulting Group (BCG)",
        period: "Sep 2018 - Oct 2020 \u00b7 2 yrs 2 mos",
        color: COLORS.bcg,
        desc: "Strategic consulting and Python backend development for large-scale corporate projects in cross-functional teams.",
      },
    ],
    projTitle: "PROJECTS",
    projects: [
      {
        name: "Control Tower",
        url: "https://controltower.es",
        desc: "Profitability control software for construction companies: AI agent that processes invoices, traffic-light status and projected margin per site.",
      },
      {
        name: "VKB Academy",
        desc: "Full-featured LMS for a basketball club: courses, exams, certificates, AI tutor, and gamification system.",
      },
      {
        name: "FBM Designaciones",
        desc: "Automated referee assignment system with greedy solver, Excel/PDF export and route calculator.",
      },
      {
        name: "Sites Platform",
        desc: "Proprietary content generation and distribution infrastructure at scale with generative AI and integrated monetization.",
      },
    ],
    recTitle: "RECOMMENDATIONS",
    recommendation: {
      name: "Hector Parra Martinez",
      role: "Customer Solutions Engineer @ Google",
      text: "\u00d3scar is an incredible expert in everything related to Google Cloud Platform, with a great attitude and a huge appetite for learning new things. Working with him at a major client like Ego Cogito was truly enjoyable and interesting, because he managed to make the difficult easy (something greatly appreciated when projects are at massive scale), and kept projects moving on time, handling his tasks with speed and reliability. \u00d3scar will perform excellently in any team or project that needs a mix of consolidated talent, a determined attitude, and the ability to make things work well and get completed on time.",
    },
    filename: "Oscar_Sanchez_Rueda_CV_EN.pdf",
  },
};

function drawSidebar(doc, photoBase64, lang) {
  const W = 70;
  const H = 297;
  const t = LANG[lang];

  doc.setFillColor(...COLORS.sidebar);
  doc.rect(0, 0, W, H, "F");

  doc.setFillColor(...COLORS.primary);
  doc.rect(W - 0.5, 0, 0.5, H, "F");

  if (photoBase64) {
    const cx = W / 2,
      cy = 38,
      r = 18;
    doc.addImage(photoBase64, "PNG", cx - r, cy - r, r * 2, r * 2);
  }

  let y = 65;

  doc.setFont("helvetica", "bold");
  doc.setFontSize(11);
  doc.setTextColor(...COLORS.text);
  doc.text("\u00d3scar", W / 2, y, { align: "center" });
  y += 5;
  doc.text("S\u00e1nchez Rueda", W / 2, y, { align: "center" });
  y += 10;

  doc.setDrawColor(200, 200, 210);
  doc.setLineWidth(0.2);
  doc.line(10, y, W - 10, y);
  y += 8;

  // Contact
  sidebarSection(doc, t.contact, y);
  y += 7;
  doc.setFontSize(8.5);
  doc.setFont("helvetica", "normal");
  doc.setTextColor(...COLORS.muted);
  doc.text("Madrid, Spain", 12, y);
  y += 5.5;
  doc.textWithLink("linkedin.com/in/", 12, y, {
    url: "https://www.linkedin.com/in/oscar-sanchez-8573a4162/",
  });
  y += 4.5;
  doc.textWithLink("oscar-sanchez-8573a4162", 12, y, {
    url: "https://www.linkedin.com/in/oscar-sanchez-8573a4162/",
  });
  y += 5.5;
  doc.textWithLink("github.com/oscarsr96", 12, y, {
    url: "https://github.com/oscarsr96",
  });
  y += 10;

  // Languages
  sidebarSection(doc, t.languages, y);
  y += 7;
  doc.setFontSize(8.5);
  doc.setFont("helvetica", "normal");
  doc.setTextColor(...COLORS.sidebarText);
  doc.text(t.lang1, 12, y);
  y += 5.5;
  doc.text(t.lang2, 12, y);
  y += 10;

  // Skills
  sidebarSection(doc, "TECH STACK", y);
  y += 7;

  const skillGroups = [
    { label: "Cloud", items: "GCP, AWS, Docker, CI/CD" },
    { label: "AI/ML", items: "Deep Learning, NLP, LLMs, PyTorch" },
    { label: "Data", items: "BigQuery, PostgreSQL, ETL, Redis" },
    { label: "Dev", items: "Python, TypeScript, React, NestJS" },
  ];

  skillGroups.forEach((g) => {
    doc.setFont("helvetica", "bold");
    doc.setFontSize(8);
    doc.setTextColor(...COLORS.primary);
    doc.text(g.label, 12, y);
    y += 4.5;
    doc.setFont("helvetica", "normal");
    doc.setFontSize(8);
    doc.setTextColor(...COLORS.sidebarText);
    const lines = doc.splitTextToSize(g.items, W - 24);
    doc.text(lines, 12, y);
    y += lines.length * 4 + 3;
  });

  y += 3;

  // Education
  sidebarSection(doc, t.education, y);
  y += 7;

  t.edu.forEach((e) => {
    doc.setFont("helvetica", "bold");
    doc.setFontSize(8.5);
    doc.setTextColor(...COLORS.text);
    doc.text(e.degree, 12, y);
    y += 4.5;
    doc.setFont("helvetica", "normal");
    doc.setFontSize(8);
    doc.setTextColor(...e.color);
    doc.text(e.school, 12, y);
    doc.setTextColor(...COLORS.muted);
    doc.text(` | ${e.year}`, 12 + doc.getTextWidth(e.school), y);
    y += 7;
  });
}

function drawSidebarBackground(doc) {
  const W = 70;
  const H = 297;
  doc.setFillColor(...COLORS.sidebar);
  doc.rect(0, 0, W, H, "F");
  doc.setFillColor(...COLORS.primary);
  doc.rect(W - 0.5, 0, 0.5, H, "F");
}

function sidebarSection(doc, title, y) {
  doc.setFont("helvetica", "bold");
  doc.setFontSize(8);
  doc.setTextColor(...COLORS.primary);
  doc.text(title, 12, y);
  doc.setDrawColor(...COLORS.primary);
  doc.setLineWidth(0.3);
  doc.line(12, y + 1.5, 58, y + 1.5);
}

const slug = (s) =>
  s
    .replace(/\(.*?\)/g, "")
    .toLowerCase()
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-|-$/g, "");

// Box summarising the role the visitor asked about, from the CV agent's fit.
function drawFitBox(doc, fit, lang, x, y, w) {
  const label = lang === "en" ? "TAILORED FOR" : "ADAPTADO PARA";
  doc.setFont("helvetica", "normal");
  doc.setFontSize(8.5);
  const lines = doc.splitTextToSize(fit.summary, w - 30);
  const h = 13 + lines.length * 3.8;
  doc.setFillColor(...COLORS.sidebar);
  doc.roundedRect(x, y, w, h, 2, 2, "F");
  doc.setFont("helvetica", "bold");
  doc.setFontSize(20);
  doc.setTextColor(...COLORS.primary);
  doc.text(`${fit.score}%`, x + w - 4, y + 10, { align: "right" });
  doc.setFontSize(7);
  doc.text(label, x + 4, y + 5.5);
  doc.setFontSize(10);
  doc.setTextColor(...COLORS.text);
  let role = fit.role;
  while (role.length > 4 && doc.getTextWidth(role) > w - 34) role = role.slice(0, -2);
  if (role !== fit.role) role = role.trimEnd() + "\u2026";
  doc.text(role, x + 4, y + 10.5);
  doc.setFont("helvetica", "normal");
  doc.setFontSize(8.5);
  doc.setTextColor(...COLORS.muted);
  doc.text(lines, x + 4, y + 15);
  return h;
}

function drawMain(doc, lang, fit) {
  const x = 78;
  const maxW = 120;
  let y = 18;
  const t = LANG[lang];

  doc.setFont("helvetica", "bold");
  doc.setFontSize(18);
  doc.setTextColor(...COLORS.text);
  doc.text("\u00d3scar S\u00e1nchez Rueda", x, y);
  y += 7;
  doc.setFont("helvetica", "normal");
  doc.setFontSize(10);
  doc.setTextColor(...COLORS.muted);
  doc.text(
    "CTO @ AI2 Solutions  |  Professor @ CUNEF  |  Telecom Engineer",
    x,
    y,
  );
  y += 6;

  // CV Web link — prominent, right below subtitle
  const cvUrl = "https://cv-oscar-sanchez.vercel.app";
  const cvLabel = lang === "en" ? "Web CV: " : "CV Web: ";
  doc.setFont("helvetica", "bold");
  doc.setFontSize(9);
  doc.setTextColor(...COLORS.primary);
  doc.text(cvLabel, x, y);
  const labelW = doc.getTextWidth(cvLabel);
  doc.setFont("helvetica", "normal");
  doc.text(cvUrl, x + labelW, y);
  const totalW = labelW + doc.getTextWidth(cvUrl);
  doc.setDrawColor(...COLORS.primary);
  doc.setLineWidth(0.25);
  doc.line(x, y + 1.2, x + totalW, y + 1.2);
  doc.link(x, y - 3, totalW, 5, { url: cvUrl });
  y += 7;

  doc.setFillColor(...COLORS.primary);
  doc.rect(x, y, maxW, 0.6, "F");
  y += fit ? 5 : 10;
  if (fit) y += drawFitBox(doc, fit, lang, x, y, maxW) + 7;

  // Experience
  doc.setFont("helvetica", "bold");
  doc.setFontSize(12);
  doc.setTextColor(...COLORS.primary);
  doc.text(t.expTitle, x, y);
  y += 9;

  const score = (job) => fit?.items[slug(job.company)]?.score ?? -1;
  const jobs = fit
    ? [...t.jobs].sort((a, b) => score(b) - score(a))
    : t.jobs;
  jobs.forEach((job) => {
    doc.setFillColor(...job.color);
    doc.circle(x + 1.5, y - 1, 1.2, "F");

    doc.setFont("helvetica", "bold");
    doc.setFontSize(10.5);
    doc.setTextColor(...COLORS.text);
    doc.text(job.role, x + 6, y);
    y += 5;

    doc.setFont("helvetica", "normal");
    doc.setFontSize(9);
    doc.setTextColor(...job.color);
    doc.text(job.company, x + 6, y);
    if (job.companyUrl) {
      const compW = doc.getTextWidth(job.company);
      doc.setDrawColor(...job.color);
      doc.setLineWidth(0.2);
      doc.line(x + 6, y + 1, x + 6 + compW, y + 1);
      doc.link(x + 6, y - 3, compW, 5, { url: job.companyUrl });
    }
    y += 4.5;

    doc.setFont("helvetica", "normal");
    doc.setFontSize(8);
    doc.setTextColor(...COLORS.muted);
    doc.text(job.period, x + 6, y);
    y += 5.5;

    doc.setFontSize(9);
    doc.setTextColor(70, 70, 85);
    const lines = doc.splitTextToSize(job.desc, maxW - 8);
    doc.text(lines, x + 6, y);
    y += lines.length * 4.2 + 6;
  });

  y += 2;

  // Projects
  doc.setFont("helvetica", "bold");
  doc.setFontSize(12);
  doc.setTextColor(...COLORS.primary);
  doc.text(t.projTitle, x, y);
  y += 9;

  const pScore = (p) => fit?.items[slug(p.name)]?.score ?? -1;
  const projects = fit
    ? [...t.projects].sort((a, b) => pScore(b) - pScore(a))
    : t.projects;
  projects.forEach((p) => {
    doc.setFontSize(8.5);
    const projLines = doc.splitTextToSize(p.desc, maxW - 6);
    if (y + 5 + projLines.length * 4 > 285) {
      doc.addPage();
      drawSidebarBackground(doc);
      y = 20;
    }

    doc.setFont("helvetica", "bold");
    doc.setFontSize(10);
    doc.setTextColor(...COLORS.text);
    doc.text(p.name, x + 2, y);
    if (p.url) {
      doc.link(x + 2, y - 3.5, doc.getTextWidth(p.name), 5, { url: p.url });
    }
    y += 5;
    doc.setFont("helvetica", "normal");
    doc.setFontSize(8.5);
    doc.setTextColor(...COLORS.muted);
    const lines = doc.splitTextToSize(p.desc, maxW - 6);
    doc.text(lines, x + 2, y);
    y += lines.length * 4 + 5;
  });

  y += 2;

  // Recommendation — add new page if it won't fit
  const rec = t.recommendation;
  doc.setFontSize(8.5);
  const recLines = doc.splitTextToSize(`\u201c${rec.text}\u201d`, maxW - 6);
  const recHeight = 9 + recLines.length * 3.8 + 4 + 4 + 6;

  if (y + recHeight > 285) {
    doc.addPage();
    drawSidebarBackground(doc);
    y = 20;
  }

  doc.setFont("helvetica", "bold");
  doc.setFontSize(12);
  doc.setTextColor(...COLORS.primary);
  doc.text(t.recTitle, x, y);
  y += 9;

  doc.setFont("helvetica", "normal");
  doc.setFontSize(8.5);
  doc.setTextColor(70, 70, 85);
  doc.text(recLines, x + 2, y);
  y += recLines.length * 3.8 + 4;

  doc.setFont("helvetica", "bold");
  doc.setFontSize(8.5);
  doc.setTextColor(...COLORS.text);
  doc.text(rec.name, x + 2, y);
  y += 4;
  doc.setFont("helvetica", "normal");
  doc.setFontSize(8);
  doc.setTextColor(...COLORS.muted);
  doc.text(rec.role, x + 2, y);
  y += 6;

  return y;
}

function addFooter(doc, y, lang) {
  const url = "https://cv-oscar-sanchez.vercel.app";
  const label = lang === "en" ? "Web CV" : "CV Web";
  const x = 78;
  doc.setFont("helvetica", "bold");
  doc.setFontSize(9);
  doc.setTextColor(...COLORS.primary);
  const labelW = doc.getTextWidth(label);
  doc.text(label, x + 2, y);
  doc.setFont("helvetica", "normal");
  doc.setFontSize(8);
  const urlText = "  " + url;
  doc.setTextColor(...COLORS.muted);
  doc.text(urlText, x + 2 + labelW, y);
  const totalW = labelW + doc.getTextWidth(urlText);
  doc.setDrawColor(...COLORS.primary);
  doc.setLineWidth(0.2);
  doc.line(x + 2, y + 1, x + 2 + totalW, y + 1);
  doc.link(x + 2, y - 3, totalW, 5, { url });
}

function loadImageAsBase64(url) {
  return new Promise((resolve) => {
    const img = new Image();
    img.crossOrigin = "anonymous";
    img.onload = () => {
      const canvas = document.createElement("canvas");
      canvas.width = img.width;
      canvas.height = img.height;
      const ctx = canvas.getContext("2d");
      ctx.drawImage(img, 0, 0);
      resolve(canvas.toDataURL("image/png"));
    };
    img.onerror = () => {
      console.warn("Failed to load photo for CV");
      resolve(null);
    };
    img.src = url;
  });
}

let cachedPhoto = null;

async function buildCV(lang, fit) {
  const { jsPDF } = await import("jspdf");
  const doc = new jsPDF({ unit: "mm", format: "a4" });
  if (!cachedPhoto) cachedPhoto = await loadImageAsBase64("/foto.png");
  const photoBase64 = cachedPhoto;
  drawSidebar(doc, photoBase64, lang);
  drawMain(doc, lang, fit);
  doc.save(
    fit
      ? LANG[lang].filename.replace(".pdf", `_${slug(fit.role).slice(0, 40).replace(/-$/, "")}.pdf`)
      : LANG[lang].filename,
  );
}

export async function generateCV() {
  await buildCV("es");
}

export async function generateCVen() {
  await buildCV("en");
}

export async function generateTailoredCV(lang, fit) {
  await buildCV(lang, fit);
}
