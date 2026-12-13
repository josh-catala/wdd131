const app = document.querySelector("#app");
const GITHUB_USER = "josh-catala";
const GITHUB_REPOSITORIES_URL = `https://api.github.com/users/${GITHUB_USER}/repos?type=owner&sort=pushed&direction=desc&per_page=100`;

// Projects without public repositories stay manually defined here.
const manualProjects = [
  {
    id: "internship",
    title: "Internship Outcomes",
    description:
      "A description of work completed during my internship at BH, Inc.",
    tags: ["React", "TypeScript", "SCSS", "Flask", "PostgreSQL", "Python"],
    internalUrl: "#/internship",
    githubUrl: "",
  },
];

// These values let the portfolio improve GitHub-provided metadata when needed.
const repositoryOverrides = {
  portfolio: {
    title: "Portfolio Website",
    description:
      "A mobile-first developer portfolio built with HTML, CSS, and JavaScript.",
    tags: ["HTML", "CSS", "JavaScript"],
    liveUrl: "https://josh-catala.github.io/portfolio",
  },
};

let githubProjects = [];

function escapeHtml(value = "") {
  return String(value).replace(
    /[&<>'"]/g,
    (character) =>
      ({
        "&": "&amp;",
        "<": "&lt;",
        ">": "&gt;",
        "'": "&#39;",
        '"': "&quot;",
      })[character],
  );
}

function safeUrl(value, fallback = "#") {
  try {
    const url = new URL(value, window.location.href);
    return ["http:", "https:", "mailto:"].includes(url.protocol) ||
      value.startsWith("#/")
      ? value
      : fallback;
  } catch {
    return fallback;
  }
}

function icon(symbol) {
  return `<span aria-hidden="true">
${symbol}</span>
`;
}

function arrowIcon(direction = "right") {
  const path =
    direction === "left"
      ? "M19 11H7.83l5.59-5.59L12 4l-8 8 8 8 1.41-1.41L7.83 13H19v-2Z"
      : "m12 4-1.41 1.41L16.17 11H4v2h12.17l-5.58 5.59L12 20l8-8-8-8Z";

  return `<svg class="button-icon" viewBox="0 0 24 24" aria-hidden="true">
<path fill="currentColor" d="${path}" />
</svg>
`;
}

function externalIcon() {
  return `
    <svg class="button-icon" viewBox="0 0 24 24" aria-hidden="true">
      <path
        fill="currentColor"
        d="M14 3h7v7h-2V6.41l-9.29 9.3-1.42-1.42L17.59 5H14V3ZM5 5h6v2H7v10h10v-4h2v6H5V5Z"
      />
    </svg>
  `;
}

const githubIconPath = [
  "M9.356 1.85C5.05 1.85 1.57 5.356 1.57 9.694a7.84 7.84 0 0 0 5.324 7.44",
  "c.387.079.528-.168.528-.376 0-.182-.013-.805-.013-1.454-2.165.467-2.616-.935-2.616-.935",
  "-.349-.91-.864-1.143-.864-1.143-.71-.48.051-.48.051-.48.787.051 1.2.805 1.2.805",
  ".695 1.194 1.817.857 2.268.649.064-.507.27-.857.49-1.052-1.728-.182-3.545-.857-3.545-3.87",
  " 0-.857.31-1.558.8-2.104-.078-.195-.349-1 .077-2.078 0 0 .657-.208 2.14.805a7.5 7.5",
  " 0 0 1 1.946-.26c.657 0 1.328.092 1.946.26 1.483-1.013 2.14-.805 2.14-.805",
  ".426 1.078.155 1.883.078 2.078.502.546.799 1.247.799 2.104 0 3.013-1.818 3.675-3.558 3.87",
  ".284.247.528.714.528 1.454 0 1.052-.012 1.896-.012 2.156 0 .208.142.455.528.377",
  "a7.84 7.84 0 0 0 5.324-7.441c.013-4.338-3.48-7.844-7.773-7.844",
].join("");

const linkedinIconPath = [
  "M5.2 3.5a2.2 2.2 0 1 1 0 4.4 2.2 2.2 0 0 1 0-4.4ZM3.3 9h3.8v11.5H3.3V9Zm6.2 0h3.6v1.6h.05c.5-.95",
  " 1.72-1.95 3.55-1.95 3.8 0 4.5 2.5 4.5 5.75v6.1h-3.8v-5.4c0-1.29-.02-2.95-1.8-2.95",
  "-1.8 0-2.08 1.4-2.08 2.85v5.5H9.5V9Z",
].join("");

const emailIconPath =
  "M2.5 5.5h19v13h-19v-13Zm1.9 1.8 7.6 5.6 7.6-5.6H4.4Zm15.3 9.4V9.55L12 15.1 4.3 9.55v7.15h15.4Z";

function socialIcon(name) {
  const icons = {
    github: `
      <svg class="social-icon" viewBox="0 0 24 24" aria-hidden="true">
        <path d="${githubIconPath}" />
      </svg>
    `,
    linkedin: `
      <svg class="social-icon" viewBox="0 0 24 24" aria-hidden="true">
        <path d="${linkedinIconPath}" />
      </svg>
    `,
    email: `
      <svg class="social-icon" viewBox="0 0 24 24" aria-hidden="true">
        <path d="${emailIconPath}" />
      </svg>
    `,
  };
  return icons[name] || "";
}

function getAllProjects() {
  return [...githubProjects, ...manualProjects];
}

function normalizeRepository(repository) {
  const override = repositoryOverrides[repository.name] || {};
  const repositoryTags = repository.topics?.length
    ? repository.topics
    : repository.language
      ? [repository.language]
      : [];

  return {
    id: repository.id,
    title: override.title || repository.name,
    description:
      override.description ||
      repository.description ||
      "No description provided.",
    tags: override.tags || repositoryTags,
    liveUrl: override.liveUrl || repository.homepage || repository.html_url,
    githubUrl: repository.html_url,
    pushedAt: repository.pushed_at,
    featured: Boolean(override.featured),
  };
}

async function fetchGithubRepositories() {
  const response = await fetch(GITHUB_REPOSITORIES_URL, {
    headers: {
      Accept: "application/vnd.github+json",
      "X-GitHub-Api-Version": "2022-11-28",
    },
  });

  if (!response.ok) {
    if (response.status === 403 || response.status === 429) {
      throw new Error("GitHub temporarily limited the repository request.");
    }
    throw new Error(`GitHub returned HTTP ${response.status}.`);
  }

  const repositories = await response.json();
  return repositories
    .filter((repository) => !repository.fork && !repository.archived)
    .map(normalizeRepository);
}

function layout(content) {
  app.innerHTML = `
    <header class="site-header">

      <div class="header-inner">

        <a class="brand" href="#/">
josh.<span>
Catala</span>
</a>

        <button class="menu-toggle" type="button" aria-label="Toggle navigation" aria-expanded="false">
☰</button>

        <nav class="nav" aria-label="Main navigation">

          <a data-route="home" href="#/">
Home</a>

          <a data-route="projects" href="#/projects">
Projects</a>

          <a data-route="about" href="#/about">
About</a>

          <a data-route="contact" href="#/contact">
Contact</a>

          <button class="theme-toggle" type="button" aria-label="Toggle color theme">
☼</button>

        </nav>

      </div>

    </header>

    <main class="main" id="main-content" tabindex="-1">
${content}</main>

    <footer class="site-footer">

      <div class="footer-inner">

        <div>

          <a class="brand" href="#/">
josh.<span>
Catala</span>
</a>

          <p>
© ${new Date().getFullYear()} Joshua Catala. Built with HTML, CSS & JavaScript.</p>

        </div>

        <div class="socials">

          <a href="https://github.com/josh-catala" target="_blank" rel="noreferrer" aria-label="GitHub profile">
${socialIcon("github")}</a>

          <a href="https://www.linkedin.com/in/joshua-catala-34042a209/" target="_blank" rel="noreferrer" aria-label="LinkedIn profile">
${socialIcon("linkedin")}</a>

          <a href="mailto:jls.catala@gmail.com" aria-label="Email Joshua Catala">
${socialIcon("email")}</a>

        </div>

      </div>

    </footer>
`;

  bindGlobalEvents();
}

function bindGlobalEvents() {
  const menu = document.querySelector(".menu-toggle");
  const nav = document.querySelector(".nav");

  menu?.addEventListener("click", () => {
    const open = nav.classList.toggle("open");
    menu.setAttribute("aria-expanded", String(open));
  });

  document
    .querySelector(".theme-toggle")
    ?.addEventListener("click", toggleTheme);
  document.querySelectorAll(".nav a").forEach((link) => {
    link.addEventListener("click", () => nav.classList.remove("open"));
  });

  document
    .querySelector(`[data-route="${getRoute()}"]`)
    ?.classList.add("active");
}

function toggleTheme() {
  document.body.classList.toggle("light");
  localStorage.setItem(
    "theme",
    document.body.classList.contains("light") ? "light" : "dark",
  );
}

function projectCard(project) {
  const liveUrl = safeUrl(project.liveUrl);
  const githubUrl = safeUrl(project.githubUrl);
  const title = escapeHtml(project.title);
  const description = escapeHtml(project.description);
  const tags = project.tags
    .map(
      (tag) => `<span class="tag">
${escapeHtml(tag)}</span>
`,
    )
    .join("");
  const detailsAction = project.internalUrl
    ? `<a href="${safeUrl(project.internalUrl)}">
View Details ${arrowIcon()}</a>
`
    : `<a href="${liveUrl}" target="_blank" rel="noreferrer">
${project.githubUrl === project.liveUrl ? "View Repository" : "Live Demo"} ${externalIcon()}</a>
`;
  const codeAction = project.githubUrl
    ? `<a href="${githubUrl}" target="_blank" rel="noreferrer">
Code ${socialIcon("github")}</a>
`
    : "";

  return `
    <article class="card">

      <div class="card-inner">

        <div>

          <h2>
${title}</h2>

          <p>
${description}</p>

        </div>

        <div>

          <div class="tags">
${tags}</div>

          <div class="card-actions">
${detailsAction}${codeAction}</div>

        </div>

      </div>

    </article>
`;
}

function projectGrid(items = getAllProjects()) {
  return `<div class="grid">
${items.map(projectCard).join("")}</div>
`;
}

function repositoryLoadingMarkup() {
  return '<div class="status" role="status">Loading GitHub repositories…</div>';
}

function repositoryErrorMarkup(message) {
  return `<div class="status" role="alert">
${escapeHtml(message)} Showing available manual projects. <button class="button secondary retry-repositories" type="button">
Try Again</button>
</div>
`;
}

function renderProjectResults(container, limit) {
  const items = limit ? getAllProjects().slice(0, limit) : getAllProjects();
  container.innerHTML = items.length
    ? projectGrid(items)
    : '<div class="status">No projects are available right now.</div>';
}

async function loadRepositories(container, limit) {
  try {
    githubProjects = await fetchGithubRepositories();
    renderProjectResults(container, limit);
  } catch (error) {
    githubProjects = [];
    container.innerHTML = `${repositoryErrorMarkup(error.message)}${projectGrid(manualProjects)}`;
    container
      .querySelector(".retry-repositories")
      ?.addEventListener("click", () => {
        container.innerHTML = repositoryLoadingMarkup();
        loadRepositories(container, limit);
      });
  }
}

function renderRepositorySection(limit) {
  const containerId = `repository-projects-${Math.random().toString(36).slice(2)}`;
  setTimeout(() => {
    const container = document.querySelector(`#${containerId}`);
    if (container) loadRepositories(container, limit);
  }, 0);
  return `<div id="${containerId}">
${repositoryLoadingMarkup()}</div>
`;
}

function home() {
  layout(
    `<div class="page">
<section class="hero">
<span class="pill">
<span class="pulse">
</span>
Open for Developer Opportunities</span>
<h1>
Hi, I'm <span class="glow-text">
Josh Catala</span>
</h1>
<p class="subtitle">
Software Engineering Student</p>
<p class="lede">
I aim to become a full-stack developer.</p>
<div class="actions">
<a class="button" href="#/about">
About Me ${arrowIcon()}</a>
<a class="button secondary" href="#/contact">
Get in Touch</a>
<div class="socials">
<a href="https://github.com/josh-catala" target="_blank" rel="noreferrer" aria-label="GitHub profile">
${socialIcon("github")}</a>
<a href="https://linkedin.com/in/josh-catala" target="_blank" rel="noreferrer" aria-label="LinkedIn profile">
${socialIcon("linkedin")}</a>
</div>
</div>
</section>
<section>
<div class="section-heading">
<div>
<h2>
Featured Work</h2>
<p class="muted">
A highlight from my recent web development projects.</p>
</div>
<a class="text-link" href="#/projects">
View All ${arrowIcon()}</a>
</div>
${renderRepositorySection(2)}</section>
</div>
`,
  );
}

function projectsPage() {
  layout(
    `<div class="page">
<div class="section-heading">
<div>
<h1>
Projects</h1>
<p class="muted">
Public repositories loaded from GitHub and selected manual projects.</p>
</div>
</div>
${renderRepositorySection()}</div>
`,
  );
}

const linkedInTimeline = [
  {
    type: "work",
    title: "Software Engineer Intern",
    organization: "BHI, CO · Internship",
    date: "Apr 2026 - Sep 2026",
    location: "North Salt Lake, Utah, United States · On-site",
    description:
      "Developed and maintained full-stack internal web applications during a software engineering internship.",
    highlights: [
      "Built dynamic interfaces with React, TypeScript, and SCSS.",
      "Worked with Flask REST APIs and PostgreSQL databases.",
      "Used GitHub workflows, resolved production bugs, and improved UI responsiveness.",
    ],
  },
  {
    type: "work",
    title: "IT Support Specialist",
    organization: "BHI, CO · Full-time",
    date: "Nov 2024 - Sep 2025",
    location: "North Salt Lake, Utah, United States · On-site",
    description:
      "Provided technical support and helped improve internal processes across the company.",
    highlights: [
      "Supported account management, construction software, networking, and mobile devices in English and Spanish.",
      "Created a VBA-enabled Excel inventory system to improve company-wide information management.",
      "Optimized mobile line usage across Verizon, AT&T, and T-Mobile accounts with more than 500 lines.",
      "Trained new employees and helped create a more structured training program.",
    ],
  },
];

function timelineCard(event, index) {
  const expandedClass = index === 0 ? " expanded" : "";
  const highlights = event.highlights
    .map((highlight) => `<li>${highlight}</li>`)
    .join("");

  return `
    <div class="timeline-item${expandedClass}">
      <span class="timeline-dot">${event.type === "work" ? "⌂" : "◆"}</span>
      <button class="card timeline-toggle" type="button">
        <div class="card-inner">
          <div class="timeline-top">
            <div>
              <span class="muted">${event.date}</span>
              <h3>${event.title}</h3>
              <p>${event.organization}</p>
              <p class="timeline-location">${event.location}</p>
            </div>
            <span class="chevron">⌄</span>
          </div>
          <div class="timeline-content">
            <p>${event.description}</p>
            <ul>${highlights}</ul>
          </div>
        </div>
      </button>
    </div>`;
}

function linkedInAbout() {
  const skills = [
    [
      "Frontend Development",
      ["HTML5", "CSS3", "JavaScript", "Responsive Design"],
    ],
    [
      "UI / UX & Frameworks",
      ["Mobile-First UX", "CSS Animations", "Component Architecture"],
    ],
    [
      "Tools & Workflow",
      ["Git & GitHub", "npm / Node.js", "VS Code", "Chrome DevTools"],
    ],
  ];
  layout(
    `<div class="page">
<section>
<h1>
About <span class="glow-text">
Me</span>
</h1>
<p class="lede">
I am a student still working on my development skills.</p>
<a class="button" href="public/resume.pdf" download="Josh_Catala_Resume.pdf">
Download Resume ↓</a>
</section>
<section>
<h2>
Technical Skills</h2>
<div class="skills">
${skills
  .map(
    ([title, values]) =>
      `<article class="card"><div class="card-inner"><h3>${title}</h3><div class="skill-list">${values
        .map(
          (value) => `<span class="tag">
${value}</span>
`,
        )
        .join("")}</div></div></article>`,
  )
  .join("")}</div>
</section>
<section>
<h2>
Experience & Journey</h2>
<div class="timeline">
${linkedInTimeline.map(timelineCard).join("")}
</div>
</section>
</div>
`,
  );
  document
    .querySelectorAll(".timeline-toggle")
    .forEach((button) =>
      button.addEventListener("click", () =>
        button.closest(".timeline-item").classList.toggle("expanded"),
      ),
    );
}

function contact() {
  layout(
    `<div class="page">
<section>
<h1>
Get in <span class="glow-text">
Touch</span>
</h1>
<p class="lede">
Have a project in mind, a job opportunity, or just want to connect? Send me a message below or reach out via email or LinkedIn.</p>
</section>
<div class="contact-grid">
<form class="card" id="contact-form">
<div class="card-inner">
<h2>
Send a Message</h2>
<div class="form-group">
<label for="name">
Your Name</label>
<input id="name" name="name" required placeholder="Full Name">
</div>
<div class="form-group">
<label for="email">
Email Address</label>
<input id="email" name="email" type="email" required placeholder="youremail@example.com">
</div>
<div class="form-group">
<label for="message">
Message</label>
<textarea id="message" name="message" rows="5" required placeholder="Tell me about your project or opportunity...">
</textarea>
</div>
<button class="button" type="submit">
Send Message ${arrowIcon()}</button>
</div>
</form>
<aside class="card">
<div class="card-inner">
<h2>
Direct Channels</h2>
<a class="contact-link" href="mailto:jls.catala@gmail.com">
${socialIcon("email")} <span>
<small>
Email</small>
<strong>
jls.catala@gmail.com</strong>
</span>
</a>
<div class="contact-link">
⌖ <span>
<small>
Location</small>
<strong>
Available Remote / Hybrid</strong>
</span>
</div>
<div class="socials">
<a href="https://github.com/josh-catala" target="_blank" rel="noreferrer" aria-label="GitHub profile">
${socialIcon("github")}</a>
<a href="https://www.linkedin.com/in/joshua-catala-34042a209/" target="_blank" rel="noreferrer" aria-label="LinkedIn profile">
${socialIcon("linkedin")}</a>
</div>
</div>
</aside>
</div>
</div>
`,
  );
  document
    .querySelector("#contact-form")
    .addEventListener("submit", (event) => {
      event.preventDefault();
      event.currentTarget.innerHTML = `<div class="card-inner">
          <div class="success">
            <h2>Message Sent!</h2>
            <p>
              Thanks for reaching out! I'll get back to you as soon as possible.
            </p>
            <button class="button" type="button" onclick="location.hash='#/contact'">
              Send Another Message
            </button>
          </div>
        </div>`;
    });
}

function internship() {
  const image = (file, alt) =>
    `<img src="public/images/${file}" alt="${alt}" data-modal-src="public/images/${file}">
`;
  layout(
    `<div class="page project-detail">
<a class="button" href="#/projects">
${arrowIcon("left")} Back</a>
<header>
<p class="glow-text">
Software Engineering Internship</p>
<h1>
BH, Inc.</h1>
<p class="lede">
BHI is a construction company characterized by diverse work across building,
energy, infrastructure, and mining. During my internship I contributed to
internal applications used across the company.</p>
</header>
<div class="detail-row">
<div class="detail-copy">
<h2>
HR Department: Verbal Counsels</h2>
<p>
This app used form submission to submit verbal interactions for HR review.</p>
<ul>
<li>
Updated styles to the development shop's newer theme.</li>
<li>
Added ZIP and PDF export for individual and bulk selections.</li>
<li>
Added date filtering and status management.</li>
</ul>
</div>
<div>
${image("verbal-counsel-submissions-desktop.png", "Verbal Counsel Submissions Grid View")}</div>
</div>
<div class="detail-row reverse">
<div class="detail-copy">
<h2>
C&amp;E Division: Aggregates</h2>
<p>
This app allowed aggregate plants to input daily logs, track production, retrieve performance data, and export reports.</p>
<p>
I participated in continuous feature development, bug fixes, and MVP testing meetings.</p>
</div>
<div>
${image("production-log-history.png", "Daily Production Log Data Table")}</div>
</div>
<div class="detail-row">
<div class="detail-copy">
<h2>
Aggregates: Features Added</h2>
<ul>
<li>
Admin settings for plant creation, product modes, and fail codes.</li>
<li>
Hourly production tables and KPI tracking.</li>
<li>
Filtered reports and PDF exports.</li>
<li>
Live shifts with polling-based updates.</li>
</ul>
</div>
<div>
${image("production-log-reports.png", "Production Analytics and Reports Dashboard")}</div>
</div>
<div class="modal" id="image-modal" hidden>
<button class="modal-close" type="button" aria-label="Close image">
×</button>
<img alt="Expanded project image">
</div>
</div>
`,
  );
  document.querySelectorAll("[data-modal-src]").forEach((imageElement) =>
    imageElement.addEventListener("click", () => {
      const modal = document.querySelector("#image-modal");
      modal.querySelector("img").src = imageElement.dataset.modalSrc;
      modal.querySelector("img").alt = imageElement.alt;
      modal.hidden = false;
    }),
  );
  document.querySelector("#image-modal").addEventListener("click", (event) => {
    if (
      event.target.id === "image-modal" ||
      event.target.classList.contains("modal-close")
    )
      event.currentTarget.hidden = true;
  });
}

function getRoute() {
  return location.hash.replace("#/", "").split("/")[0] || "home";
}

function render() {
  const route = getRoute();
  (
    ({
      home,
      projects: projectsPage,
      about: linkedInAbout,
      contact,
      internship,
    })[route] || home
  )();
}

if (localStorage.getItem("theme") === "light")
  document.body.classList.add("light");
window.addEventListener("hashchange", render);
render();
