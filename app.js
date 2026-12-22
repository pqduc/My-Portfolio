const DATA_URL = "data/portfolio.json";
const STORAGE_LANG_KEY = "pqd_portfolio_lang";
const MOBILE_PROJECTS_LIMIT = 4;
const mobileMediaQuery = window.matchMedia("(max-width: 820px)");

const state = {
  data: null,
  lang: "en",
  activeFilter: "all",
  activeSection: "about",
  mobileMenuOpen: false,
  showAllMobileProjects: false,
  formDraft: {
    name: "",
    email: "",
    company: "",
    message: ""
  },
  fieldErrors: {
    name: "",
    email: "",
    message: ""
  },
  isSending: false,
  formStatus: {
    type: "",
    key: ""
  },
  toastTimer: null
};

const ICONS = {
  download: `<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"/><polyline points="7 10 12 15 17 10"/><line x1="12" y1="15" x2="12" y2="3"/></svg>`,
  arrowDownRight: `<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><line x1="5" y1="12" x2="19" y2="12"/><polyline points="12 5 19 12 12 19"/></svg>`,
  external: `<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M18 13v6a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2h6"/><polyline points="15 3 21 3 21 9"/><line x1="10" y1="14" x2="21" y2="3"/></svg>`,
  linkedin: `<svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M16 8a6 6 0 0 1 6 6v7h-4v-7a2 2 0 0 0-2-2 2 2 0 0 0-2 2v7h-4v-7a6 6 0 0 1 6-6z"/><rect x="2" y="9" width="4" height="12"/><circle cx="4" cy="4" r="2"/></svg>`,
  menu: `<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><line x1="3" y1="6" x2="21" y2="6"/><line x1="3" y1="12" x2="21" y2="12"/><line x1="3" y1="18" x2="21" y2="18"/></svg>`,
  close: `<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><line x1="18" y1="6" x2="6" y2="18"/><line x1="6" y1="6" x2="18" y2="18"/></svg>`,
  compass: `<svg width="19" height="19" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="12" cy="12" r="10"/><polygon points="16.24 7.76 14.12 14.12 7.76 16.24 9.88 9.88 16.24 7.76"/></svg>`,
  layers: `<svg width="19" height="19" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><polygon points="12 2 2 7 12 12 22 7 12 2"/><polyline points="2 17 12 22 22 17"/><polyline points="2 12 12 17 22 12"/></svg>`,
  wrench: `<svg width="19" height="19" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M14.7 6.3a1 1 0 0 0 0 1.4l1.6 1.6a1 1 0 0 0 1.4 0l3.77-3.77a6 6 0 0 1-7.94 7.94l-6.91 6.91a2.12 2.12 0 0 1-3-3l6.91-6.91a6 6 0 0 1 7.94-7.94l-3.76 3.76z"/></svg>`,
  copy: `<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="9" y="9" width="13" height="13" rx="2" ry="2"/><path d="M5 15H4a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2h9a2 2 0 0 1 2 2v1"/></svg>`,
  mail: `<svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M4 4h16c1.1 0 2 .9 2 2v12c0 1.1-.9 2-2 2H4c-1.1 0-2-.9-2-2V6c0-1.1.9-2 2-2z"/><polyline points="22,6 12,13 2,6"/></svg>`
};

function escapeHtml(value) {
  return String(value ?? "")
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;")
    .replaceAll("'", "&#39;");
}

function encodeAssetPath(path) {
  return path
    .split("/")
    .map((segment) => encodeURIComponent(segment))
    .join("/");
}

function t(field) {
  if (field && typeof field === "object" && !Array.isArray(field)) {
    return field[state.lang] ?? field.en ?? "";
  }
  return field ?? "";
}

function getGenreInfo(genreKey) {
  const found = state.data.genreLegend.find((item) => item.id === genreKey);
  if (found) {
    return {
      color: found.color,
      label: t(found.label)
    };
  }
  return { color: "slate", label: genreKey };
}

function showToast(message, variant = "info") {
  const el = document.getElementById("toast");
  if (!el) return;
  el.textContent = message;
  el.className = `toast is-visible toast--${variant}`;
  window.clearTimeout(state.toastTimer);
  state.toastTimer = window.setTimeout(() => {
    el.classList.remove("is-visible");
  }, 3400);
}

async function copyText(text, successMessage) {
  try {
    if (navigator.clipboard && window.isSecureContext) {
      await navigator.clipboard.writeText(text);
    } else {
      const area = document.createElement("textarea");
      area.value = text;
      area.style.position = "fixed";
      area.style.opacity = "0";
      document.body.appendChild(area);
      area.select();
      document.execCommand("copy");
      document.body.removeChild(area);
    }
    showToast(successMessage);
    return true;
  } catch {
    return false;
  }
}

function updateDocumentMeta() {
  const { meta } = state.data;
  document.documentElement.lang = state.lang;
  document.title = t(meta.title);
  const desc = document.querySelector('meta[name="description"]');
  if (desc) {
    desc.setAttribute("content", t(meta.description));
  }
}

function renderHeader() {
  const header = document.getElementById("site-header");
  const { profile, nav } = state.data;

  const desktopLinks = nav.items
    .map((item) => {
      const activeClass = state.activeSection === item.id ? " is-active" : "";
      const currentAttr = state.activeSection === item.id ? ' aria-current="true"' : "";
      return `<li><a class="nav-link${activeClass}" href="#${escapeHtml(item.id)}" data-nav-link="${escapeHtml(item.id)}"${currentAttr}>${escapeHtml(t(item.label))}</a></li>`;
    })
    .join("");

  const mobileLinks = nav.items
    .map((item) => {
      const activeClass = state.activeSection === item.id ? " is-active" : "";
      return `<li><a class="mobile-nav-link${activeClass}" href="#${escapeHtml(item.id)}" data-mobile-link="${escapeHtml(item.id)}">${escapeHtml(t(item.label))}</a></li>`;
    })
    .join("");

  header.innerHTML = `
    <div class="container header-inner">
      <a class="brand" href="#about">
        <span class="brand-mark">${escapeHtml(profile.monogram)}</span>
        <span class="brand-text">
          <span class="brand-name">${escapeHtml(profile.displayName)}</span>
          <span class="brand-role">${escapeHtml(t(profile.role))}</span>
        </span>
      </a>

      <nav aria-label="Primary">
        <ul class="nav-links">${desktopLinks}</ul>
      </nav>

      <div class="header-actions">
        <div class="lang-toggle" role="group" aria-label="${escapeHtml(t(nav.langAriaLabel))}">
          <button type="button" class="lang-btn${state.lang === "en" ? " is-active" : ""}" data-lang="en" aria-pressed="${state.lang === "en"}">EN</button>
          <button type="button" class="lang-btn${state.lang === "vi" ? " is-active" : ""}" data-lang="vi" aria-pressed="${state.lang === "vi"}">VI</button>
        </div>
        <button
          type="button"
          class="menu-toggle"
          id="menu-toggle-btn"
          aria-expanded="${state.mobileMenuOpen}"
          aria-controls="mobile-drawer"
          aria-label="${escapeHtml(t(nav.menuAriaLabel))}"
        >
          ${state.mobileMenuOpen ? ICONS.close : ICONS.menu}
        </button>
      </div>
    </div>

    <div class="mobile-drawer${state.mobileMenuOpen ? " is-open" : ""}" id="mobile-drawer">
      <ul class="mobile-nav-list">${mobileLinks}</ul>
    </div>
  `;
}

function renderHero() {
  const section = document.getElementById("about");
  const { profile, hero, quickStats, assets } = state.data;
  const cvHref = encodeAssetPath(assets.cvPdf);
  const avatarSrc = encodeAssetPath(assets.avatar);

  const statsHtml = quickStats
    .map(
      (stat) => `
      <article class="stat-card">
        <div class="stat-value">${escapeHtml(t(stat.value))}</div>
        <div class="stat-label">${escapeHtml(t(stat.label))}</div>
        <p class="stat-detail">${escapeHtml(t(stat.detail))}</p>
      </article>
    `
    )
    .join("");

  section.innerHTML = `
    <div class="container">
      <div class="hero-grid">
        <div class="hero-content">
          <div class="hero-badge">
            <span class="status-dot" aria-hidden="true"></span>
            <span>${escapeHtml(t(profile.availability))}</span>
          </div>

          <h1 class="hero-name" id="hero-heading">${escapeHtml(profile.displayName)}</h1>

          <div class="hero-role-row">
            <p class="hero-role">${escapeHtml(t(profile.role))}</p>
            <span class="hero-focus-note">${escapeHtml(t(profile.focusNote))}</span>
          </div>

          <p class="hero-summary">${escapeHtml(t(profile.summary))}</p>

          <div class="hero-actions">
            <a class="btn btn--primary" href="${cvHref}" target="_blank" rel="noopener noreferrer">
              ${ICONS.download}
              <span>${escapeHtml(t(hero.ctaPrimary))}</span>
            </a>
            <a class="btn btn--secondary" href="#projects">
              <span>${escapeHtml(t(hero.ctaSecondary))}</span>
              ${ICONS.arrowDownRight}
            </a>
            <a class="btn btn--linkedin" href="${escapeHtml(profile.linkedin)}" target="_blank" rel="noopener noreferrer">
              ${ICONS.linkedin}
              <span>${escapeHtml(t(hero.ctaLinkedIn))}</span>
              ${ICONS.external}
            </a>
            <button type="button" class="btn btn--neon" id="hero-contact-btn" data-scroll-target="contact-form-panel">
              ${ICONS.mail}
              <span>${escapeHtml(t(hero.ctaContact))}</span>
            </button>
          </div>
        </div>

        <aside class="portrait-card">
          <div class="avatar-frame">
            <img
              class="avatar-img"
              src="${avatarSrc}"
              alt="${escapeHtml(t(hero.avatarAlt))}"
              width="360"
              height="360"
              decoding="async"
            />
          </div>
          <div class="portrait-meta">
            <div class="portrait-meta-row">
              <span class="portrait-meta-label">${escapeHtml(t(hero.quickMeta.roleLabel))}</span>
              <span class="portrait-meta-value">${escapeHtml(t(profile.role))}</span>
            </div>
            <div class="portrait-meta-row">
              <span class="portrait-meta-label">${escapeHtml(t(hero.quickMeta.locationLabel))}</span>
              <span class="portrait-meta-value">${escapeHtml(t(profile.location))}</span>
            </div>
            <div class="portrait-meta-row">
              <span class="portrait-meta-label">${escapeHtml(t(hero.quickMeta.experienceLabel))}</span>
              <span class="portrait-meta-value">${escapeHtml(t(hero.quickMeta.experienceValue))}</span>
            </div>
          </div>
        </aside>
      </div>

      <div class="stats-strip">${statsHtml}</div>
    </div>
  `;
}

function renderExperience() {
  const section = document.getElementById("experience");
  const { sections, genreLegend, experience } = state.data;
  const copy = sections.experience;

  const legendHtml = genreLegend
    .map(
      (genre) => `
      <span class="genre-pill genre-pill--${escapeHtml(genre.color)}">
        <span class="genre-dot" aria-hidden="true"></span>
        <span>${escapeHtml(t(genre.label))}</span>
      </span>
    `
    )
    .join("");

  const cardsHtml = experience
    .map((item) => {
      const genresHtml = item.genres
        .map((key) => {
          const info = getGenreInfo(key);
          return `
            <span class="genre-pill genre-pill--${escapeHtml(info.color)}">
              <span class="genre-dot" aria-hidden="true"></span>
              <span>${escapeHtml(info.label)}</span>
            </span>
          `;
        })
        .join("");

      const bulletsHtml = (t(item.bullets) || [])
        .map((bullet) => `<li>${escapeHtml(bullet)}</li>`)
        .join("");

      const titlesBlock =
        item.featuredTitles && item.featuredTitles.length > 0
          ? `
          <div class="exp-titles">
            <span class="exp-titles-label">${escapeHtml(t(copy.projectsLabel))}</span>
            ${item.featuredTitles
              .map((title) => `<span class="title-chip">${escapeHtml(title)}</span>`)
              .join("")}
          </div>
        `
          : "";

      return `
        <article class="exp-card">
          <div class="exp-top">
            <div>
              <h3 class="exp-role">${escapeHtml(t(item.role))}</h3>
              <div class="exp-company">${escapeHtml(item.company)}</div>
            </div>
            <span class="exp-period">${escapeHtml(t(item.period))}</span>
          </div>
          <div class="exp-genres">${genresHtml}</div>
          <ul class="exp-bullets">${bulletsHtml}</ul>
          ${titlesBlock}
        </article>
      `;
    })
    .join("");

  section.innerHTML = `
    <div class="container">
      <div class="section-header">
        <div class="section-eyebrow">${escapeHtml(t(copy.eyebrow))}</div>
        <h2 class="section-title" id="experience-heading">${escapeHtml(t(copy.title))}</h2>
        <p class="section-subtitle">${escapeHtml(t(copy.subtitle))}</p>
      </div>

      <div class="legend-bar" aria-label="${escapeHtml(t(copy.legendLabel))}">
        <span class="legend-title">${escapeHtml(t(copy.legendLabel))}</span>
        <div class="legend-items">${legendHtml}</div>
      </div>

      <div class="timeline">${cardsHtml}</div>
    </div>
  `;
}

function renderProjects() {
  const section = document.getElementById("projects");
  const { sections, projectFilters, projects } = state.data;
  const copy = sections.projects;

  const filterCounts = { all: projects.length };
  for (const project of projects) {
    filterCounts[project.filterCategory] = (filterCounts[project.filterCategory] || 0) + 1;
  }

  const filtersHtml = projectFilters
    .map((filter) => {
      const active = state.activeFilter === filter.id;
      const count = filterCounts[filter.id] || 0;
      return `
        <button
          type="button"
          class="filter-btn${active ? " is-active" : ""}"
          data-filter="${escapeHtml(filter.id)}"
          aria-pressed="${active}"
        >
          <span>${escapeHtml(t(filter.label))}</span>
          <span class="filter-count">${count}</span>
        </button>
      `;
    })
    .join("");

  const sortedProjects = [...projects].sort((a, b) => {
    const dlDiff = (Number(b.downloadsCount) || 0) - (Number(a.downloadsCount) || 0);
    if (dlDiff !== 0) return dlDiff;
    const aLive = typeof a.storeUrl === "string" && a.storeUrl.trim().length > 0 ? 1 : 0;
    const bLive = typeof b.storeUrl === "string" && b.storeUrl.trim().length > 0 ? 1 : 0;
    return bLive - aLive;
  });

  const visibleProjects =
    state.activeFilter === "all"
      ? sortedProjects
      : sortedProjects.filter((project) => project.filterCategory === state.activeFilter);

  const isMobileViewport = mobileMediaQuery.matches;
  const shouldTruncate =
    isMobileViewport && !state.showAllMobileProjects && visibleProjects.length > MOBILE_PROJECTS_LIMIT;
  const displayedProjects = shouldTruncate
    ? visibleProjects.slice(0, MOBILE_PROJECTS_LIMIT)
    : visibleProjects;
  const hiddenCount = visibleProjects.length - displayedProjects.length;

  const projectCardsHtml =
    displayedProjects.length > 0
      ? displayedProjects
          .map((project) => {
            const genreInfo = getGenreInfo(project.genreKey);
            const hasLiveUrl = typeof project.storeUrl === "string" && project.storeUrl.trim().length > 0;
            const hasIcon = typeof project.icon === "string" && project.icon.trim().length > 0;
            const storeButtonText = project.storeName || t(copy.storeCta);

            const mediaHtml = hasIcon
              ? `
                <img
                  class="project-icon"
                  src="${encodeAssetPath(project.icon)}"
                  alt="${escapeHtml(project.title)}"
                  width="64"
                  height="64"
                  loading="lazy"
                  decoding="async"
                />
              `
              : "";

            const studioBadgeKey = project.studioKey || "dcd";
            const studioBadgeText = project.studioBadge || project.studio;

            const footerRight = hasLiveUrl
              ? `
                <a
                  class="store-link"
                  href="${escapeHtml(project.storeUrl)}"
                  target="_blank"
                  rel="noopener noreferrer"
                >
                  <span>${escapeHtml(storeButtonText)}</span>
                  ${ICONS.external}
                </a>
              `
              : "";

            const statusClass = hasLiveUrl ? " project-status--live" : "";
            const statusText = hasLiveUrl ? t(copy.statusLive) : t(copy.statusArchived);

            const downloadsBadge = project.downloadsLabel
              ? `<span class="project-downloads">${escapeHtml(t(project.downloadsLabel))}</span>`
              : "";

            const highlightBadge = project.highlight
              ? `<span class="project-highlight">${escapeHtml(t(project.highlight))}</span>`
              : "";

            return `
              <article class="project-card">
                <div class="project-head">
                  ${mediaHtml}
                  <div class="project-heading-group">
                    <div class="project-title-row">
                      <h3 class="project-title">${escapeHtml(project.title)}</h3>
                    </div>
                    <div class="project-meta-line">
                      <span class="studio-tag studio-tag--${escapeHtml(studioBadgeKey)}">${escapeHtml(studioBadgeText)}</span>
                      <span class="project-studio">${escapeHtml(t(project.role))}</span>
                    </div>
                  </div>
                </div>

                <div class="project-tags">
                  <span class="genre-pill genre-pill--${escapeHtml(genreInfo.color)}">
                    <span class="genre-dot" aria-hidden="true"></span>
                    <span>${escapeHtml(t(project.genreTag))}</span>
                  </span>
                  ${downloadsBadge}
                  ${highlightBadge}
                </div>

                <p class="project-summary">${escapeHtml(t(project.summary))}</p>

                <div class="project-footer">
                  <span class="project-status${statusClass}">
                    <span class="project-status-dot" aria-hidden="true"></span>
                    <span>${escapeHtml(statusText)}</span>
                  </span>
                  ${footerRight}
                </div>
              </article>
            `;
          })
          .join("")
      : `<p class="section-subtitle">${escapeHtml(t(copy.emptyState))}</p>`;

  section.innerHTML = `
    <div class="container">
      <div class="section-header">
        <div class="section-eyebrow">${escapeHtml(t(copy.eyebrow))}</div>
        <h2 class="section-title" id="projects-heading">${escapeHtml(t(copy.title))}</h2>
        <p class="section-subtitle">${escapeHtml(t(copy.subtitle))}</p>
      </div>

      <div class="filter-bar" role="group" aria-label="${escapeHtml(t(copy.title))}">
        ${filtersHtml}
      </div>

      <div class="projects-grid">${projectCardsHtml}</div>

      ${
        isMobileViewport && visibleProjects.length > MOBILE_PROJECTS_LIMIT
          ? `
        <div class="projects-more-wrap">
          <button
            type="button"
            class="btn btn--secondary projects-more-btn"
            id="projects-more-btn"
            aria-expanded="${state.showAllMobileProjects}"
          >
            <span>${escapeHtml(
              state.showAllMobileProjects
                ? t(copy.showLess)
                : t(copy.showMore).replace("{count}", `+${hiddenCount}`)
            )}</span>
          </button>
        </div>
      `
          : ""
      }
    </div>
  `;
}

function renderSkills() {
  const section = document.getElementById("skills");
  const { sections, skills } = state.data;
  const copy = sections.skills;

  const cardsHtml = skills
    .map((group) => {
      const iconSvg = ICONS[group.icon] || ICONS.compass;
      const itemsHtml = (t(group.items) || [])
        .map(
          (skill) => `
          <li class="skill-item">
            <span class="skill-bullet" aria-hidden="true"></span>
            <span>${escapeHtml(skill)}</span>
          </li>
        `
        )
        .join("");

      return `
        <article class="skill-card">
          <div class="skill-card-head">
            <div class="skill-icon-box">${iconSvg}</div>
            <h3 class="skill-card-title">${escapeHtml(t(group.title))}</h3>
          </div>
          <ul class="skill-list">${itemsHtml}</ul>
        </article>
      `;
    })
    .join("");

  section.innerHTML = `
    <div class="container">
      <div class="section-header">
        <div class="section-eyebrow">${escapeHtml(t(copy.eyebrow))}</div>
        <h2 class="section-title" id="skills-heading">${escapeHtml(t(copy.title))}</h2>
        <p class="section-subtitle">${escapeHtml(t(copy.subtitle))}</p>
      </div>

      <div class="skills-grid">${cardsHtml}</div>
    </div>
  `;
}

function renderEducation() {
  const section = document.getElementById("education");
  const { sections, education } = state.data;
  const copy = sections.education;

  section.innerHTML = `
    <div class="container">
      <div class="section-header">
        <div class="section-eyebrow">${escapeHtml(t(copy.eyebrow))}</div>
        <h2 class="section-title" id="education-heading">${escapeHtml(t(copy.title))}</h2>
      </div>

      <article class="edu-card">
        <div class="edu-main">
          <h3 class="edu-school">${escapeHtml(education.school)}</h3>
          <p class="edu-degree">${escapeHtml(t(education.degree))}</p>
          <p class="edu-note">${escapeHtml(t(education.note))}</p>
        </div>
        <span class="edu-badge">${escapeHtml(t(education.graduationLabel))}</span>
      </article>
    </div>
  `;
}

function renderContact() {
  const section = document.getElementById("contact");
  const { sections, contact, profile, assets } = state.data;
  const copy = sections.contact;
  const form = contact.form;
  const cvHref = encodeAssetPath(assets.cvPdf);

  const nameErr = state.fieldErrors.name ? t(form.fieldErrors[state.fieldErrors.name]) : "";
  const emailErr = state.fieldErrors.email ? t(form.fieldErrors[state.fieldErrors.email]) : "";
  const messageErr = state.fieldErrors.message ? t(form.fieldErrors[state.fieldErrors.message]) : "";
  const statusBannerText =
    state.formStatus.type && state.formStatus.key
      ? t(form.statusNotices[state.formStatus.key])
      : "";
  const statusBannerHtml = statusBannerText
    ? `<div class="form-status-banner is-${escapeHtml(state.formStatus.type)}" id="form-status-banner" role="status" aria-live="polite">${escapeHtml(statusBannerText)}</div>`
    : `<div class="form-status-banner" id="form-status-banner" role="status" aria-live="polite" hidden></div>`;

  section.innerHTML = `
    <div class="container">
      <div class="section-header">
        <div class="section-eyebrow">${escapeHtml(t(copy.eyebrow))}</div>
        <h2 class="section-title" id="contact-heading">${escapeHtml(t(copy.title))}</h2>
        <p class="section-subtitle">${escapeHtml(t(copy.subtitle))}</p>
      </div>

      <div class="contact-grid">
        <div class="contact-panel">
          <h3 class="panel-title">${escapeHtml(t(contact.directTitle))}</h3>
          <div class="channel-list">
            <div class="channel-row">
              <div class="channel-info">
                <span class="channel-label">${escapeHtml(t(contact.channels.emailLabel))}</span>
                <a class="channel-value" href="mailto:${escapeHtml(profile.email)}">${escapeHtml(profile.email)}</a>
              </div>
              <button
                type="button"
                class="btn btn--ghost btn--sm"
                data-copy="${escapeHtml(profile.email)}"
              >
                ${ICONS.copy}
                <span>${escapeHtml(t(contact.copyLabel))}</span>
              </button>
            </div>

            <div class="channel-row">
              <div class="channel-info">
                <span class="channel-label">${escapeHtml(t(contact.channels.phoneLabel))}</span>
                <a class="channel-value" href="${escapeHtml(profile.phoneHref)}">${escapeHtml(profile.phone)}</a>
              </div>
              <button
                type="button"
                class="btn btn--ghost btn--sm"
                data-copy="${escapeHtml(profile.phone)}"
              >
                ${ICONS.copy}
                <span>${escapeHtml(t(contact.copyLabel))}</span>
              </button>
            </div>

            <div class="channel-row">
              <div class="channel-info">
                <span class="channel-label">${escapeHtml(t(contact.channels.linkedinLabel))}</span>
                <a class="channel-value" href="${escapeHtml(profile.linkedin)}" target="_blank" rel="noopener noreferrer">${escapeHtml(profile.linkedinLabel)}</a>
              </div>
              <a
                class="btn btn--ghost btn--sm"
                href="${escapeHtml(profile.linkedin)}"
                target="_blank"
                rel="noopener noreferrer"
              >
                <span>${escapeHtml(t(contact.openLabel))}</span>
                ${ICONS.external}
              </a>
            </div>

            <div class="channel-row">
              <div class="channel-info">
                <span class="channel-label">${escapeHtml(t(contact.channels.locationLabel))}</span>
                <span class="channel-value">${escapeHtml(t(profile.location))}</span>
              </div>
            </div>

            <div class="channel-row">
              <div class="channel-info">
                <span class="channel-label">${escapeHtml(t(contact.cvCardTitle))}</span>
                <span class="channel-value">${escapeHtml(assets.cvPdf.split("/").pop())}</span>
              </div>
              <a
                class="btn btn--secondary btn--sm"
                href="${cvHref}"
                target="_blank"
                rel="noopener noreferrer"
              >
                ${ICONS.download}
                <span>${escapeHtml(t(contact.cvCardAction))}</span>
              </a>
            </div>
          </div>
        </div>

        <div class="contact-panel" id="contact-form-panel">
          <h3 class="panel-title">${escapeHtml(t(form.title))}</h3>
          <p class="panel-subtitle">${escapeHtml(t(form.subtitle))}</p>

          <form class="contact-form" id="contact-form" novalidate>
            <input type="text" name="_honey" class="hp-field" tabindex="-1" autocomplete="off" aria-hidden="true" />
            <div class="form-row-2">
              <div class="form-field${nameErr ? " is-invalid" : ""}" data-field-wrap="name">
                <label class="form-label" for="contact-name">${escapeHtml(t(form.nameLabel))}</label>
                <input
                  class="form-input${nameErr ? " is-invalid" : ""}"
                  id="contact-name"
                  name="name"
                  type="text"
                  required
                  aria-invalid="${Boolean(nameErr)}"
                  aria-describedby="error-name"
                  placeholder="${escapeHtml(t(form.namePlaceholder))}"
                  value="${escapeHtml(state.formDraft.name)}"
                />
                <span class="field-hint" id="error-name" role="alert"${nameErr ? "" : " hidden"}>${escapeHtml(nameErr)}</span>
              </div>

              <div class="form-field${emailErr ? " is-invalid" : ""}" data-field-wrap="email">
                <label class="form-label" for="contact-email">${escapeHtml(t(form.emailLabel))}</label>
                <input
                  class="form-input${emailErr ? " is-invalid" : ""}"
                  id="contact-email"
                  name="email"
                  type="email"
                  required
                  aria-invalid="${Boolean(emailErr)}"
                  aria-describedby="error-email"
                  placeholder="${escapeHtml(t(form.emailPlaceholder))}"
                  value="${escapeHtml(state.formDraft.email)}"
                />
                <span class="field-hint" id="error-email" role="alert"${emailErr ? "" : " hidden"}>${escapeHtml(emailErr)}</span>
              </div>
            </div>

            <div class="form-field">
              <label class="form-label" for="contact-company">${escapeHtml(t(form.companyLabel))}</label>
              <input
                class="form-input"
                id="contact-company"
                name="company"
                type="text"
                placeholder="${escapeHtml(t(form.companyPlaceholder))}"
                value="${escapeHtml(state.formDraft.company)}"
              />
            </div>

            <div class="form-field${messageErr ? " is-invalid" : ""}" data-field-wrap="message">
              <label class="form-label" for="contact-message">${escapeHtml(t(form.messageLabel))}</label>
              <textarea
                class="form-textarea${messageErr ? " is-invalid" : ""}"
                id="contact-message"
                name="message"
                required
                aria-invalid="${Boolean(messageErr)}"
                aria-describedby="error-message"
                placeholder="${escapeHtml(t(form.messagePlaceholder))}"
              >${escapeHtml(state.formDraft.message)}</textarea>
              <span class="field-hint" id="error-message" role="alert"${messageErr ? "" : " hidden"}>${escapeHtml(messageErr)}</span>
            </div>

            <div class="form-actions">
              <button type="submit" class="btn btn--send" id="contact-send-btn"${state.isSending ? " disabled" : ""}>
                ${ICONS.mail}
                <span>${escapeHtml(t(state.isSending ? form.sendingBtn : form.submitBtn))}</span>
              </button>
            </div>

            ${statusBannerHtml}
          </form>
        </div>
      </div>
    </div>
  `;
}

function renderFooter() {
  const footer = document.getElementById("site-footer");
  const { footer: copy } = state.data;

  footer.innerHTML = `
    <div class="container footer-inner">
      <span>${escapeHtml(t(copy.copyright))}</span>
    </div>
  `;

  const backToTopBtn = document.getElementById("back-to-top");
  if (backToTopBtn) {
    const label = t(copy.backToTop);
    backToTopBtn.setAttribute("aria-label", label);
    backToTopBtn.setAttribute("title", label);
  }
}

let activeScrollAnimId = null;

function gentleScrollTo(targetY, duration = 950, onComplete = null) {
  const clampedTarget = Math.max(
    0,
    Math.min(targetY, document.documentElement.scrollHeight - window.innerHeight)
  );

  if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
    window.scrollTo({ top: clampedTarget, behavior: "instant" });
    if (typeof onComplete === "function") onComplete();
    return;
  }

  if (activeScrollAnimId !== null) {
    window.cancelAnimationFrame(activeScrollAnimId);
    activeScrollAnimId = null;
  }

  const startY = window.scrollY;
  const distance = clampedTarget - startY;
  if (Math.abs(distance) < 2) {
    if (typeof onComplete === "function") onComplete();
    return;
  }

  const startTime = performance.now();
  const easeInOutCubic = (p) => (p < 0.5 ? 4 * p * p * p : 1 - Math.pow(-2 * p + 2, 3) / 2);

  function step(now) {
    const elapsed = now - startTime;
    const progress = Math.min(elapsed / duration, 1);
    const nextY = startY + distance * easeInOutCubic(progress);
    window.scrollTo({ top: nextY, behavior: "instant" });

    if (progress < 1) {
      activeScrollAnimId = window.requestAnimationFrame(step);
    } else {
      activeScrollAnimId = null;
      if (typeof onComplete === "function") onComplete();
    }
  }

  activeScrollAnimId = window.requestAnimationFrame(step);
}

function updateBackToTopVisibility() {
  const btn = document.getElementById("back-to-top");
  const projectsSection = document.getElementById("projects");
  if (!btn || !projectsSection) return;

  const rect = projectsSection.getBoundingClientRect();
  const sectionTop = window.scrollY + rect.top;
  const projectsMidpoint = sectionTop + projectsSection.offsetHeight * 0.5;
  const viewportCenter = window.scrollY + window.innerHeight * 0.5;
  const shouldShow = viewportCenter > projectsMidpoint;

  if (shouldShow) {
    btn.hidden = false;
    btn.setAttribute("tabindex", "0");
    btn.setAttribute("aria-hidden", "false");
    window.requestAnimationFrame(() => btn.classList.add("is-visible"));
  } else {
    btn.classList.remove("is-visible");
    btn.setAttribute("tabindex", "-1");
    btn.setAttribute("aria-hidden", "true");
  }
}

function setupBackToTop() {
  let ticking = false;
  const onScrollOrResize = () => {
    if (ticking) return;
    ticking = true;
    window.requestAnimationFrame(() => {
      updateBackToTopVisibility();
      ticking = false;
    });
  };

  window.addEventListener("scroll", onScrollOrResize, { passive: true });
  window.addEventListener("resize", onScrollOrResize, { passive: true });
  const onViewportBreakpointChange = () => {
    if (!state.data) return;
    renderProjects();
    updateBackToTopVisibility();
  };
  if (typeof mobileMediaQuery.addEventListener === "function") {
    mobileMediaQuery.addEventListener("change", onViewportBreakpointChange);
  } else if (typeof mobileMediaQuery.addListener === "function") {
    mobileMediaQuery.addListener(onViewportBreakpointChange);
  }
  updateBackToTopVisibility();
}

function renderAll() {
  updateDocumentMeta();
  renderHeader();
  renderHero();
  renderExperience();
  renderProjects();
  renderSkills();
  renderEducation();
  renderContact();
  renderFooter();
}

const EMAIL_REGEX = /^[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}$/;

function validateSingleField(fieldName, value) {
  const trimmed = String(value ?? "").trim();
  if (fieldName === "name") {
    return trimmed ? "" : "nameRequired";
  }
  if (fieldName === "email") {
    if (!trimmed) return "emailRequired";
    return EMAIL_REGEX.test(trimmed) ? "" : "emailInvalid";
  }
  if (fieldName === "message") {
    return trimmed ? "" : "messageRequired";
  }
  return "";
}

function applyFieldErrorUI(fieldName, errorKey) {
  state.fieldErrors[fieldName] = errorKey;
  const wrap = document.querySelector(`[data-field-wrap="${fieldName}"]`);
  const input = document.getElementById(`contact-${fieldName}`);
  const hint = document.getElementById(`error-${fieldName}`);
  const hasError = Boolean(errorKey);
  const message = hasError ? t(state.data.contact.form.fieldErrors[errorKey]) : "";

  if (wrap) wrap.classList.toggle("is-invalid", hasError);
  if (input) {
    input.classList.toggle("is-invalid", hasError);
    input.setAttribute("aria-invalid", String(hasError));
  }
  if (hint) {
    hint.textContent = message;
    hint.hidden = !hasError;
  }
}

function checkFormStatus() {
  const fields = ["name", "email", "message"];
  const results = {};
  let firstInvalid = null;

  for (const field of fields) {
    const errKey = validateSingleField(field, state.formDraft[field]);
    results[field] = errKey;
    applyFieldErrorUI(field, errKey);
    if (errKey && !firstInvalid) {
      firstInvalid = field;
    }
  }

  const hasMissing =
    results.name === "nameRequired" ||
    results.email === "emailRequired" ||
    results.message === "messageRequired";
  const hasInvalidEmail = results.email === "emailInvalid";

  if (firstInvalid) {
    const noticeKey =
      hasMissing && hasInvalidEmail
        ? "missingAndInvalidEmail"
        : hasInvalidEmail
          ? "invalidEmailOnly"
          : "missingFields";

    return { ok: false, firstInvalid, noticeKey };
  }

  return { ok: true, firstInvalid: null, noticeKey: "" };
}

function updateSendButtonState() {
  const btn = document.getElementById("contact-send-btn");
  if (!btn) return;
  const form = state.data.contact.form;
  btn.disabled = state.isSending;
  const label = btn.querySelector("span");
  if (label) {
    label.textContent = t(state.isSending ? form.sendingBtn : form.submitBtn);
  }
}

function updateStatusBanner(type, key) {
  state.formStatus = { type, key };
  const banner = document.getElementById("form-status-banner");
  if (!banner) return;
  if (type && key) {
    banner.textContent = t(state.data.contact.form.statusNotices[key]);
    banner.className = `form-status-banner is-${type}`;
    banner.hidden = false;
  } else {
    banner.textContent = "";
    banner.className = "form-status-banner";
    banner.hidden = true;
  }
}

async function sendDirectEmail(honeypotValue) {
  if (honeypotValue) {
    return;
  }

  const formConfig = state.data.contact.form;
  const endpoint = String(formConfig.endpoint || "").trim();
  const { name, email, company, message } = state.formDraft;

  if (!endpoint) {
    updateStatusBanner("error", "sendError");
    showToast(t(formConfig.statusNotices.sendError), "error");
    return;
  }

  state.isSending = true;
  updateSendButtonState();
  updateStatusBanner("sending", "sending");
  showToast(t(formConfig.statusNotices.sending), "info");

  try {
    const isAppsScript = endpoint.includes("script.google.com");
    const payload = isAppsScript
      ? {
          name: name.trim(),
          email: email.trim(),
          company: company.trim() || "—",
          message: message.trim()
        }
      : {
          name: name.trim(),
          email: email.trim(),
          company: company.trim() || "—",
          message: message.trim(),
          _subject: `Portfolio Message — ${name.trim()}`,
          _replyto: email.trim(),
          _captcha: "false",
          _template: "table"
        };

    const response = await fetch(endpoint, {
      method: "POST",
      headers: isAppsScript
        ? { "Content-Type": "text/plain;charset=utf-8" }
        : { "Content-Type": "application/json", Accept: "application/json" },
      body: JSON.stringify(payload)
    });

    const result = await response.json().catch(() => ({}));
    const ok =
      response.ok &&
      (result.ok === true || result.success === true || result.success === "true");

    if (!ok) {
      throw new Error(String(result.error || result.message || `HTTP ${response.status}`));
    }

    state.formDraft = { name: "", email: "", company: "", message: "" };
    state.fieldErrors = { name: "", email: "", message: "" };
    state.isSending = false;
    state.formStatus = { type: "success", key: "sendSuccess" };
    renderContact();
    showToast(t(formConfig.statusNotices.sendSuccess), "success");
  } catch {
    state.isSending = false;
    updateSendButtonState();
    updateStatusBanner("error", "sendError");
    showToast(t(formConfig.statusNotices.sendError), "error");
  }
}

function setupEvents() {
  document.addEventListener("click", async (event) => {
    const langBtn = event.target.closest("[data-lang]");
    if (langBtn) {
      const nextLang = langBtn.getAttribute("data-lang");
      if (nextLang && nextLang !== state.lang && state.data.meta.supportedLangs.includes(nextLang)) {
        state.lang = nextLang;
        try {
          localStorage.setItem(STORAGE_LANG_KEY, nextLang);
        } catch {
          // Ignore storage restrictions
        }
        renderAll();
      }
      return;
    }

    const menuToggle = event.target.closest("#menu-toggle-btn");
    if (menuToggle) {
      state.mobileMenuOpen = !state.mobileMenuOpen;
      renderHeader();
      return;
    }

    const mobileLink = event.target.closest("[data-mobile-link]");
    if (mobileLink) {
      state.mobileMenuOpen = false;
      renderHeader();
      return;
    }

    const filterBtn = event.target.closest("[data-filter]");
    if (filterBtn) {
      const nextFilter = filterBtn.getAttribute("data-filter");
      if (nextFilter && nextFilter !== state.activeFilter) {
        state.activeFilter = nextFilter;
        state.showAllMobileProjects = false;
        renderProjects();
        updateBackToTopVisibility();
      }
      return;
    }

    const projectsMoreBtn = event.target.closest("#projects-more-btn");
    if (projectsMoreBtn) {
      state.showAllMobileProjects = !state.showAllMobileProjects;
      renderProjects();
      updateBackToTopVisibility();
      return;
    }

    const scrollTrigger = event.target.closest("[data-scroll-target]");
    if (scrollTrigger) {
      const targetId = scrollTrigger.getAttribute("data-scroll-target");
      const targetEl = targetId ? document.getElementById(targetId) : null;
      if (targetEl) {
        const headerOffset = 92;
        const targetY = window.scrollY + targetEl.getBoundingClientRect().top - headerOffset;
        gentleScrollTo(targetY, 1050, () => {
          const nameInput = document.getElementById("contact-name");
          if (nameInput) nameInput.focus({ preventScroll: true });
        });
      }
      return;
    }

    const backToTopBtn = event.target.closest("#back-to-top");
    if (backToTopBtn) {
      gentleScrollTo(0, 900);
      return;
    }

    const copyBtn = event.target.closest("[data-copy]");
    if (copyBtn) {
      const value = copyBtn.getAttribute("data-copy");
      if (value) {
        const copiedLabel = t(state.data.contact.copiedLabel);
        await copyText(value, `${copiedLabel}: ${value}`);
      }
      return;
    }
  });

  document.addEventListener("input", (event) => {
    const target = event.target;
    if (!target.closest("#contact-form")) return;
    const fieldName = target.name;
    if (fieldName in state.formDraft) {
      state.formDraft[fieldName] = target.value;
      if (state.formStatus.type) {
        updateStatusBanner("", "");
      }
      if (fieldName in state.fieldErrors && state.fieldErrors[fieldName]) {
        const nextErr = validateSingleField(fieldName, target.value);
        applyFieldErrorUI(fieldName, nextErr);
      }
    }
  });

  document.addEventListener("submit", async (event) => {
    if (!event.target.matches("#contact-form")) return;
    event.preventDefault();
    if (state.isSending) return;

    const status = checkFormStatus();
    if (!status.ok) {
      const notice = t(state.data.contact.form.statusNotices[status.noticeKey]);
      showToast(notice, "warning");
      const firstInput = document.getElementById(`contact-${status.firstInvalid}`);
      if (firstInput) firstInput.focus();
      return;
    }

    const honeypot = event.target.querySelector('input[name="_honey"]')?.value || "";
    await sendDirectEmail(honeypot);
  });

  document.addEventListener("keydown", (event) => {
    if (event.key === "Escape" && state.mobileMenuOpen) {
      state.mobileMenuOpen = false;
      renderHeader();
    }
  });
}

function setupScrollSpy() {
  const sectionIds = state.data.nav.items.map((item) => item.id);
  const elements = sectionIds
    .map((id) => document.getElementById(id))
    .filter(Boolean);

  if (!("IntersectionObserver" in window) || elements.length === 0) return;

  const observer = new IntersectionObserver(
    (entries) => {
      const visible = entries
        .filter((entry) => entry.isIntersecting)
        .sort((a, b) => b.intersectionRatio - a.intersectionRatio);

      if (visible.length > 0) {
        const nextId = visible[0].target.id;
        if (nextId && nextId !== state.activeSection) {
          state.activeSection = nextId;
          document.querySelectorAll("[data-nav-link], [data-mobile-link]").forEach((link) => {
            const id = link.getAttribute("data-nav-link") || link.getAttribute("data-mobile-link");
            const active = id === nextId;
            link.classList.toggle("is-active", active);
            if (link.hasAttribute("data-nav-link")) {
              if (active) {
                link.setAttribute("aria-current", "true");
              } else {
                link.removeAttribute("aria-current");
              }
            }
          });
        }
      }
    },
    {
      rootMargin: "-20% 0px -55% 0px",
      threshold: [0.1, 0.35, 0.6]
    }
  );

  elements.forEach((el) => observer.observe(el));
}

function renderLoadError() {
  const main = document.getElementById("app-main");
  if (!main) return;
  main.innerHTML = `
    <div class="container">
      <div class="load-error">
        <h1>Could not load portfolio data</h1>
        <p>Open this website through a local HTTP server (for example, <code>python -m http.server 8080</code> or VS Code Live Server) so the browser can fetch <code>data/portfolio.json</code>.</p>
      </div>
    </div>
  `;
}

async function init() {
  try {
    const response = await fetch(DATA_URL, { cache: "no-cache" });
    if (!response.ok) {
      throw new Error(`HTTP ${response.status}`);
    }
    state.data = await response.json();

    let savedLang = null;
    try {
      savedLang = localStorage.getItem(STORAGE_LANG_KEY);
    } catch {
      savedLang = null;
    }

    if (savedLang && state.data.meta.supportedLangs.includes(savedLang)) {
      state.lang = savedLang;
    } else {
      state.lang = state.data.meta.defaultLang || "en";
    }

    renderAll();
    setupEvents();
    setupScrollSpy();
    setupBackToTop();
  } catch {
    renderLoadError();
  }
}

init();
