(() => {
  "use strict";

  const PRESET_CATEGORIES = ["Websites for", "Services", "Hire", "Guides"];
  const UPWORK_URL = "https://www.upwork.com/freelancers/~015e4632bd4fc2b79e";
  const CORE_10_SERVICES = [
    { num: 1, slug: "hire-react-developer", name: "Hire React Developer", desc: "custom React web apps and UI" },
    { num: 2, slug: "hire-remote-react-developer", name: "Hire Remote React Developer", desc: "async remote product builds" },
    { num: 3, slug: "remote-frontend-developer", name: "Remote Frontend Developer", desc: "responsive websites and UI polish" },
    { num: 4, slug: "frontend-developer-in-karachi", name: "Frontend Developer in Karachi", desc: "local and worldwide web builds" },
    { num: 5, slug: "react-dashboard-development", name: "React Dashboard Development", desc: "admin panels and data views" },
    { num: 6, slug: "landing-page-design", name: "Landing Page Design", desc: "focused conversion pages" },
    { num: 7, slug: "website-redesign", name: "Website Redesign", desc: "modernize slow or dated sites" },
    { num: 8, slug: "business-website-development", name: "Business Website Development", desc: "multi-page business websites" },
    { num: 9, slug: "remote-web-developer-for-startups", name: "Remote Web Developer for Startups", desc: "fast MVP and launch websites" },
    { num: 10, slug: "hire-remote-developer-in-pakistan", name: "Hire Remote Developer in Pakistan", desc: "direct remote collaboration" },
  ];

  const state = {
    mode: "live",
    hasMainRepo: false,
    pages: [],
    selectedSlug: null,
    isEdit: false,
    originalSlug: "",
    slugManuallyEdited: false,
    currentTestingAt: null,
    currentMainAt: null,
    currentStatus: null,
    pendingMainPayload: null,
  };

  const el = {
    loginView: document.getElementById("login-view"),
    dashboardView: document.getElementById("dashboard-view"),
    loginForm: document.getElementById("login-form"),
    passwordInput: document.getElementById("admin-password"),
    loginSubmit: document.getElementById("login-submit"),
    loginError: document.getElementById("login-error"),
    loginEnvNotice: document.getElementById("login-env-notice"),
    previewModeBox: document.getElementById("preview-mode-box"),
    previewModeBtn: document.getElementById("preview-mode-btn"),

    modePill: document.getElementById("mode-pill"),
    modeBanner: document.getElementById("mode-banner"),
    logoutBtn: document.getElementById("logout-btn"),
    pageCount: document.getElementById("page-count"),
    newPageBtn: document.getElementById("new-page-btn"),
    searchInput: document.getElementById("search-input"),
    categoryFilter: document.getElementById("category-filter"),
    pagesList: document.getElementById("pages-list"),

    editorMicro: document.getElementById("editor-micro"),
    editorHeading: document.getElementById("editor-heading"),
    viewPageLink: document.getElementById("view-page-link"),
    formFeedback: document.getElementById("form-feedback"),
    pageForm: document.getElementById("page-form"),

    fieldCategory: document.getElementById("field-category"),
    customCategoryWrap: document.getElementById("custom-category-wrap"),
    fieldCustomCategory: document.getElementById("field-custom-category"),
    stageBadge: document.getElementById("stage-badge"),
    stageTimestamps: document.getElementById("stage-timestamps"),
    fieldHeading: document.getElementById("field-heading"),
    fieldSlug: document.getElementById("field-slug"),
    slugStatus: document.getElementById("slug-status"),
    fieldQuestion: document.getElementById("field-question"),
    fieldAnswer: document.getElementById("field-answer"),
    answerCount: document.getElementById("answer-count"),
    fieldMainContent: document.getElementById("field-main-content"),
    fieldPriceMin: document.getElementById("field-price-min"),
    fieldPriceMax: document.getElementById("field-price-max"),
    fieldCurrency: document.getElementById("field-currency"),
    pricePreview: document.getElementById("price-preview"),
    fieldFeatures: document.getElementById("field-features"),
    faqRows: document.getElementById("faq-rows"),
    addFaqBtn: document.getElementById("add-faq-btn"),
    resetBtn: document.getElementById("reset-btn"),
    previewBtn: document.getElementById("preview-btn"),
    previewBtnBottom: document.getElementById("preview-btn-bottom"),
    publishTestingBtn: document.getElementById("publish-testing-btn"),
    publishMainBtn: document.getElementById("publish-main-btn"),
    mainPublishNote: document.getElementById("main-publish-note"),

    confirmMainModal: document.getElementById("confirm-main-modal"),
    confirmMainHeading: document.getElementById("confirm-main-heading"),
    confirmMainSlug: document.getElementById("confirm-main-slug"),
    cancelMainBtn: document.getElementById("cancel-main-btn"),
    confirmMainSubmitBtn: document.getElementById("confirm-main-submit-btn"),

    previewModal: document.getElementById("preview-modal"),
    previewModalTitle: document.getElementById("preview-modal-title"),
    previewIframe: document.getElementById("preview-iframe"),
    closePreviewBtn: document.getElementById("close-preview-btn"),
  };

  function escapeHtml(str) {
    return String(str ?? "")
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;")
      .replace(/'/g, "&#39;");
  }

  function normalizeSlug(raw) {
    return String(raw ?? "")
      .toLowerCase()
      .trim()
      .replace(/^\/+|\/+$/g, "")
      .replace(/[^a-z0-9-]+/g, "-")
      .replace(/-{2,}/g, "-")
      .replace(/^-+|-+$/g, "");
  }

  function formatPriceRange(minVal, maxVal, currency) {
    const cur = String(currency || "USD").toUpperCase();
    const min = Number(minVal);
    const max = Number(maxVal);
    if (!Number.isFinite(min) || !Number.isFinite(max) || min <= 0 || max <= 0) {
      return "Enter min–max range";
    }
    const fmt = (n) => n.toLocaleString("en-US");
    if (cur === "USD") return `$${fmt(min)}–$${fmt(max)}`;
    if (cur === "EUR") return `€${fmt(min)}–€${fmt(max)}`;
    if (cur === "GBP") return `£${fmt(min)}–£${fmt(max)}`;
    return `${cur} ${fmt(min)}–${fmt(max)}`;
  }

  function parseRangeFromText(text) {
    const raw = String(text || "");
    const nums = raw.match(/\d[\d,]*/g);
    if (nums && nums.length >= 2) {
      const a = Number(nums[0].replace(/,/g, ""));
      const b = Number(nums[1].replace(/,/g, ""));
      if (Number.isFinite(a) && Number.isFinite(b) && a > 0 && b > a) {
        return { min: a, max: b };
      }
    }
    if (nums && nums.length === 1) {
      const a = Number(nums[0].replace(/,/g, ""));
      if (Number.isFinite(a) && a > 0) {
        return { min: a, max: Math.round(a * 1.6) };
      }
    }
    return { min: 200, max: 450 };
  }

  async function apiFetch(url, options = {}) {
    const headers = {
      "X-Requested-With": "XMLHttpRequest",
      ...(options.body ? { "Content-Type": "application/json" } : {}),
      ...(options.headers || {}),
    };
    const res = await fetch(url, {
      credentials: "same-origin",
      ...options,
      headers,
    });
    const data = await res.json().catch(() => ({}));
    return { ok: res.ok, status: res.status, data };
  }

  function showNotice(node, type, message, extraLink) {
    node.textContent = "";
    node.className = `notice notice-${type}`;
    const span = document.createElement("span");
    span.textContent = message;
    node.appendChild(span);

    if (extraLink && extraLink.href) {
      node.appendChild(document.createTextNode(" "));
      const a = document.createElement("a");
      a.href = extraLink.href;
      a.target = "_blank";
      a.rel = "noopener noreferrer";
      a.textContent = extraLink.label || extraLink.href;
      node.appendChild(a);
    }
    node.classList.remove("hidden");
  }

  function hideNotice(node) {
    node.classList.add("hidden");
    node.textContent = "";
  }

  function applyModeUI(mode, hasMainRepo) {
    state.mode = mode === "preview" ? "preview" : "live";
    if (typeof hasMainRepo === "boolean") {
      state.hasMainRepo = hasMainRepo;
    }
    if (state.mode === "preview") {
      el.modePill.textContent = "Preview Mode";
      el.modePill.classList.add("is-preview");
      el.modeBanner.classList.remove("hidden");
    } else {
      el.modePill.textContent = "Live Mode";
      el.modePill.classList.remove("is-preview");
      el.modeBanner.classList.add("hidden");
    }

    if (state.hasMainRepo) {
      el.mainPublishNote.textContent =
        "Main repo configured: Approve & Publish to Main will update the live site, sitemap.xml, and llms.txt after confirmation.";
      el.mainPublishNote.classList.add("is-ready");
    } else {
      el.mainPublishNote.textContent =
        "Main publish setup required: GITHUB_REPO_MAIN (aur token ko us repo ki Contents write permission) set karen";
      el.mainPublishNote.classList.remove("is-ready");
    }
  }

  function formatShortDate(iso) {
    if (!iso) return "";
    try {
      const d = new Date(iso);
      if (Number.isNaN(d.getTime())) return "";
      return d.toLocaleDateString("en-US", { month: "short", day: "numeric", year: "numeric" });
    } catch {
      return "";
    }
  }

  function updateStageDisplay(source, status, testingAt, mainAt) {
    el.stageBadge.className = "mini-tag";
    if (!source) {
      el.stageBadge.textContent = "New Page";
      el.stageTimestamps.textContent = "Publish to Testing (Omega) first";
      return;
    }
    if (source === "dashboard" && status === "live") {
      el.stageBadge.classList.add("is-live");
      el.stageBadge.textContent = "Live · Main";
    } else if (source === "dashboard") {
      el.stageBadge.classList.add("is-testing");
      el.stageBadge.textContent = "Testing · Omega";
    } else {
      el.stageBadge.classList.add("is-existing");
      el.stageBadge.textContent = "Existing";
    }

    const parts = [];
    if (testingAt) parts.push(`Testing: ${formatShortDate(testingAt)}`);
    if (mainAt) parts.push(`Main: ${formatShortDate(mainAt)}`);
    el.stageTimestamps.textContent = parts.length ? parts.join(" · ") : "Existing static page";
  }

  function showDashboard() {
    el.loginView.classList.add("hidden");
    el.dashboardView.classList.remove("hidden");
  }

  function showLogin() {
    el.dashboardView.classList.add("hidden");
    el.loginView.classList.remove("hidden");
  }

  // FAQ BUILDER
  function addFaqRow(question = "", answer = "") {
    const row = document.createElement("div");
    row.className = "faq-row";

    const head = document.createElement("div");
    head.className = "faq-row-head";
    const label = document.createElement("span");
    label.className = "faq-row-index";
    const removeBtn = document.createElement("button");
    removeBtn.type = "button";
    removeBtn.className = "faq-remove-btn";
    removeBtn.textContent = "Remove";
    removeBtn.addEventListener("click", () => {
      if (el.faqRows.children.length <= 1) {
        qInput.value = "";
        aInput.value = "";
        return;
      }
      row.remove();
      renumberFaqRows();
    });
    head.appendChild(label);
    head.appendChild(removeBtn);

    const qInput = document.createElement("input");
    qInput.type = "text";
    qInput.className = "faq-q";
    qInput.maxLength = 220;
    qInput.placeholder = "FAQ question (e.g. How long does delivery take?)";
    qInput.value = question;

    const aInput = document.createElement("textarea");
    aInput.className = "faq-a";
    aInput.rows = 2;
    aInput.maxLength = 900;
    aInput.placeholder = "Clear, direct answer for this FAQ...";
    aInput.value = answer;

    row.appendChild(head);
    row.appendChild(qInput);
    row.appendChild(aInput);
    el.faqRows.appendChild(row);
    renumberFaqRows();
  }

  function renumberFaqRows() {
    const rows = el.faqRows.querySelectorAll(".faq-row");
    rows.forEach((row, idx) => {
      const idxEl = row.querySelector(".faq-row-index");
      if (idxEl) idxEl.textContent = `FAQ #${idx + 1}`;
    });
  }

  function readFaqsFromForm() {
    const rows = el.faqRows.querySelectorAll(".faq-row");
    const list = [];
    rows.forEach((row) => {
      const q = row.querySelector(".faq-q")?.value.trim() || "";
      const a = row.querySelector(".faq-a")?.value.trim() || "";
      if (q || a) list.push({ question: q, answer: a });
    });
    return list;
  }

  function getSelectedCategory() {
    if (el.fieldCategory.value === "__custom__") {
      return el.fieldCustomCategory.value.trim();
    }
    return el.fieldCategory.value;
  }

  function setCategoryInForm(cat) {
    const clean = String(cat || "Websites for").trim();
    if (PRESET_CATEGORIES.includes(clean)) {
      el.fieldCategory.value = clean;
      el.customCategoryWrap.classList.add("hidden");
      el.fieldCustomCategory.value = "";
    } else {
      el.fieldCategory.value = "__custom__";
      el.customCategoryWrap.classList.remove("hidden");
      el.fieldCustomCategory.value = clean;
    }
  }

  function updatePricePreview() {
    el.pricePreview.textContent = formatPriceRange(
      el.fieldPriceMin.value,
      el.fieldPriceMax.value,
      el.fieldCurrency.value
    );
  }

  function updateAnswerCounter() {
    el.answerCount.textContent = `${el.fieldAnswer.value.length} / 900`;
  }

  function updateSlugStatus() {
    const slug = normalizeSlug(el.fieldSlug.value);
    if (!slug) {
      el.slugStatus.textContent = "";
      el.slugStatus.className = "slug-hint";
      return;
    }
    const taken = state.pages.some(
      (p) => p.slug === slug && (!state.isEdit || slug !== state.originalSlug)
    );
    if (taken) {
      el.slugStatus.textContent = "Slug already exists";
      el.slugStatus.className = "slug-hint warn";
    } else {
      el.slugStatus.textContent = state.isEdit && slug === state.originalSlug ? "Editing existing" : "Available";
      el.slugStatus.className = "slug-hint ok";
    }
  }

  function collectFormPayload() {
    const features = el.fieldFeatures.value
      .split(/\r?\n/)
      .map((line) => line.trim())
      .filter(Boolean);

    return {
      category: getSelectedCategory(),
      heading: el.fieldHeading.value.trim(),
      slug: normalizeSlug(el.fieldSlug.value),
      question: el.fieldQuestion.value.trim(),
      answer: el.fieldAnswer.value.trim(),
      mainContent: el.fieldMainContent.value.trim(),
      priceMin: Number(el.fieldPriceMin.value),
      priceMax: Number(el.fieldPriceMax.value),
      currency: el.fieldCurrency.value,
      features,
      faqs: readFaqsFromForm().filter((f) => f.question && f.answer),
      status: state.currentStatus || "testing",
      testingPublishedAt: state.currentTestingAt,
      mainPublishedAt: state.currentMainAt,
      isEdit: state.isEdit,
      originalSlug: state.originalSlug,
    };
  }

  function validatePayloadClient(p) {
    const errs = [];
    if (!p.category || p.category.length < 2) errs.push("Please select or enter a category.");
    if (!p.heading || p.heading.length < 3) errs.push("Heading (H1) must be at least 3 characters.");
    if (!p.slug || !/^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(p.slug)) {
      errs.push("Slug must contain lowercase letters, numbers, and hyphens only.");
    }
    if (!p.question || p.question.length < 5) errs.push("Primary question is required.");
    if (!p.answer || p.answer.length < 15) errs.push("Direct answer must be at least 15 characters.");
    if (!p.mainContent || p.mainContent.length < 20) errs.push("Main content must be at least 20 characters.");
    if (!Number.isFinite(p.priceMin) || !Number.isFinite(p.priceMax) || p.priceMin <= 0 || p.priceMax <= 0) {
      errs.push("Price minimum and maximum must be positive numbers.");
    } else if (p.priceMin >= p.priceMax) {
      errs.push("Price must be a range: Maximum price must be greater than Minimum price.");
    }
    if (!p.features.length) errs.push("Add at least 1 feature (one per line).");
    if (!p.faqs.length) errs.push("Add at least 1 complete FAQ (both question and answer).");

    const duplicate = state.pages.some(
      (existing) => existing.slug === p.slug && (!state.isEdit || p.slug !== state.originalSlug)
    );
    if (duplicate) {
      errs.push(`Slug "/${p.slug}" already exists. Choose a unique slug or edit that page from the sidebar.`);
    }
    return errs;
  }

  function resetFormToNew() {
    state.selectedSlug = null;
    state.isEdit = false;
    state.originalSlug = "";
    state.slugManuallyEdited = false;
    state.currentStatus = null;
    state.currentTestingAt = null;
    state.currentMainAt = null;

    el.editorMicro.textContent = "Create Page";
    el.editorHeading.textContent = "Add a New Static SEO Page";
    el.viewPageLink.classList.add("hidden");
    hideNotice(el.formFeedback);

    setCategoryInForm("Websites for");
    updateStageDisplay(null, null, null, null);
    el.fieldHeading.value = "";
    el.fieldSlug.value = "";
    el.fieldQuestion.value = "";
    el.fieldAnswer.value = "";
    el.fieldMainContent.value = "";
    el.fieldPriceMin.value = "200";
    el.fieldPriceMax.value = "450";
    el.fieldCurrency.value = "USD";
    el.fieldFeatures.value = "";

    el.faqRows.textContent = "";
    addFaqRow();
    addFaqRow();
    updatePricePreview();
    updateAnswerCounter();
    updateSlugStatus();
    renderPagesList();
  }

  function loadPageIntoForm(page) {
    if (!page.slug) {
      showNotice(
        el.formFeedback,
        "info",
        "The portfolio homepage (/) is managed separately and stays untouched. Select an inner page to edit or click '+ New Page' to publish a new static page.",
        { href: "/", label: "Open Homepage" }
      );
      return;
    }

    state.selectedSlug = page.slug;
    state.isEdit = true;
    state.originalSlug = page.slug;
    state.slugManuallyEdited = true;
    state.currentStatus = page.status || "testing";
    state.currentTestingAt = page.testingPublishedAt || null;
    state.currentMainAt = page.mainPublishedAt || null;

    el.editorMicro.textContent = page.source === "dashboard" ? "Edit Dashboard Page" : "Edit Existing Page";
    el.editorHeading.textContent = page.heading || page.title || `/${page.slug}`;
    el.viewPageLink.href = `/${page.slug}`;
    el.viewPageLink.classList.remove("hidden");
    hideNotice(el.formFeedback);

    setCategoryInForm(page.category || "Services");
    updateStageDisplay(page.source || "static", page.status, page.testingPublishedAt, page.mainPublishedAt);
    el.fieldHeading.value = page.heading || "";
    el.fieldSlug.value = page.slug || "";
    el.fieldQuestion.value = page.question || `What is included in ${page.heading || page.slug}?`;
    el.fieldAnswer.value = page.answer || page.metaDescription || "";
    el.fieldMainContent.value =
      page.mainContent ||
      page.answer ||
      page.metaDescription ||
      "";

    if (page.priceMin && page.priceMax && Number(page.priceMax) > Number(page.priceMin)) {
      el.fieldPriceMin.value = String(page.priceMin);
      el.fieldPriceMax.value = String(page.priceMax);
    } else {
      const parsed = parseRangeFromText(page.priceText);
      el.fieldPriceMin.value = String(parsed.min);
      el.fieldPriceMax.value = String(parsed.max);
    }
    el.fieldCurrency.value = page.currency || "USD";

    const featuresList = Array.isArray(page.features) ? page.features : [];
    el.fieldFeatures.value = featuresList.join("\n");

    el.faqRows.textContent = "";
    const faqs = Array.isArray(page.faqs) && page.faqs.length ? page.faqs : [{ question: "", answer: "" }];
    faqs.forEach((f) => addFaqRow(f.question || "", f.answer || ""));

    if (page.source === "static") {
      showNotice(
        el.formFeedback,
        "info",
        "Loaded from existing static page. Saving will add an editable version in content/pages.json and regenerate this route on the next build."
      );
    }

    updatePricePreview();
    updateAnswerCounter();
    updateSlugStatus();
    renderPagesList();
  }

  function syncCategoryFilterOptions() {
    const current = el.categoryFilter.value;
    const cats = new Set(PRESET_CATEGORIES);
    state.pages.forEach((p) => {
      if (p.category) cats.add(p.category);
    });

    el.categoryFilter.textContent = "";
    const allOpt = document.createElement("option");
    allOpt.value = "all";
    allOpt.textContent = "All Categories";
    el.categoryFilter.appendChild(allOpt);

    Array.from(cats).forEach((cat) => {
      const opt = document.createElement("option");
      opt.value = cat;
      opt.textContent = cat;
      el.categoryFilter.appendChild(opt);
    });
    el.categoryFilter.value = cats.has(current) || current === "all" ? current : "all";
  }

  function renderPagesList() {
    const query = el.searchInput.value.trim().toLowerCase();
    const cat = el.categoryFilter.value;

    const filtered = state.pages.filter((p) => {
      if (cat !== "all" && p.category !== cat) return false;
      if (!query) return true;
      const haystack = `${p.heading || ""} ${p.title || ""} ${p.slug || ""} ${p.category || ""} ${p.question || ""}`.toLowerCase();
      return haystack.includes(query);
    });

    el.pageCount.textContent = String(state.pages.length);
    el.pagesList.textContent = "";

    if (!filtered.length) {
      const empty = document.createElement("div");
      empty.className = "empty-state";
      empty.textContent = "No pages match your search.";
      el.pagesList.appendChild(empty);
      return;
    }

    filtered.forEach((page) => {
      const btn = document.createElement("button");
      btn.type = "button";
      btn.className = "page-item" + (state.selectedSlug === page.slug && page.slug ? " is-active" : "");
      btn.setAttribute("role", "listitem");

      const top = document.createElement("div");
      top.className = "page-item-top";

      const title = document.createElement("span");
      title.className = "page-item-title";
      title.textContent = page.heading || page.title || "(Untitled)";
      top.appendChild(title);

      const slugLine = document.createElement("span");
      slugLine.className = "page-item-slug";
      slugLine.textContent = page.slug ? `/${page.slug}` : "/";

      const meta = document.createElement("div");
      meta.className = "page-item-meta";

      const catTag = document.createElement("span");
      catTag.className = "mini-tag";
      catTag.textContent = page.category || "Page";
      meta.appendChild(catTag);

      const srcTag = document.createElement("span");
      srcTag.className = "mini-tag";
      if (page.source === "dashboard" && page.status === "live") {
        srcTag.classList.add("is-live");
        srcTag.textContent = "Live · Main";
      } else if (page.source === "dashboard") {
        srcTag.classList.add("is-testing");
        srcTag.textContent = "Testing · Omega";
      } else {
        srcTag.classList.add("is-existing");
        srcTag.textContent = "Existing";
      }
      meta.appendChild(srcTag);

      btn.appendChild(top);
      btn.appendChild(slugLine);
      btn.appendChild(meta);
      btn.addEventListener("click", () => loadPageIntoForm(page));
      el.pagesList.appendChild(btn);
    });
  }

  async function loadPages() {
    const res = await apiFetch("/api/pages");
    if (res.status === 401) {
      showLogin();
      return;
    }
    if (!res.ok) {
      showNotice(el.formFeedback, "error", res.data.error || "Could not load pages.");
      return;
    }
    applyModeUI(res.data.mode, res.data.hasMainRepo);
    state.pages = Array.isArray(res.data.pages) ? res.data.pages : [];
    syncCategoryFilterOptions();
    renderPagesList();
    updateSlugStatus();
  }

  // LIVE PREVIEW BUILDER (mirrors scripts/generate-pages.mjs template with full HTML escaping)
  function buildPreviewHtml(p) {
    const priceRange = formatPriceRange(p.priceMin, p.priceMax, p.currency);
    const paragraphs = (p.mainContent || "")
      .split(/\n{2,}/)
      .map((s) => s.trim())
      .filter(Boolean);
    const bodyHtml = paragraphs
      .map((para) => `<p class="body-para">${escapeHtml(para).replace(/\n/g, "<br />")}</p>`)
      .join("\n");

    const featuresHtml = (p.features || [])
      .map((feat, idx) => {
        const num = String(idx + 1).padStart(2, "0");
        const colonIdx = feat.indexOf(":");
        const title = colonIdx > 0 && colonIdx < 65 ? feat.slice(0, colonIdx).trim() : feat;
        const desc = colonIdx > 0 && colonIdx < 65 ? feat.slice(colonIdx + 1).trim() : "";
        const tone = idx % 2 === 0 ? "tone-coral" : "tone-green";
        return `<article class="card"><span class="badge-num ${tone}">${num}</span><h3>${escapeHtml(title)}</h3>${
          desc ? `<p>${escapeHtml(desc)}</p>` : ""
        }</article>`;
      })
      .join("");

    const faqsHtml = (p.faqs || [])
      .map(
        (faq, idx) =>
          `<details class="faq-item"${idx === 0 ? " open" : ""}><summary><span>${escapeHtml(
            faq.question
          )}</span><span class="faq-plus">+</span></summary><p>${escapeHtml(faq.answer)}</p></details>`
      )
      .join("");

    const servicesList = CORE_10_SERVICES.map(
      (s) =>
        `<span class="svc-pill">${s.num}. ${escapeHtml(s.name)}</span>`
    ).join("");

    return `<!DOCTYPE html>
<html lang="en">
<head>
<meta charset="UTF-8" />
<meta name="viewport" content="width=device-width, initial-scale=1.0" />
<link rel="preconnect" href="https://fonts.googleapis.com" />
<link rel="preconnect" href="https://fonts.gstatic.com" crossorigin />
<link href="https://fonts.googleapis.com/css2?family=Playfair+Display:wght@500;600;700&family=Poppins:wght@400;500;600;700&display=swap" rel="stylesheet" />
<style>
  :root {
    --bg: #FDF9F3; --low: #F7F2E8; --card: #FFFFFF; --green: #002E27;
    --green-mid: #14453D; --green-light: #B8CECB; --green-tint: #E4F0EE;
    --coral: #FF6D53; --coral-deep: #AD321E; --coral-tint: #FFEAE6;
    --ink: #1D1B18; --muted: #4C5B57;
    --display: "Playfair Display", Georgia, serif; --body: "Poppins", sans-serif;
  }
  *, *::before, *::after { box-sizing: border-box; }
  body { margin: 0; background: var(--bg); color: var(--ink); font-family: var(--body); line-height: 1.65; }
  .wrap { max-width: 1080px; margin: 0 auto; padding: 0 20px; }
  .nav-wrap { padding: 14px 16px; position: sticky; top: 0; background: rgba(253,249,243,0.94); z-index: 10; }
  .nav-pill { max-width: 1040px; margin: 0 auto; background: var(--bg); border: 1px solid rgba(192,200,197,0.85); border-radius: 9999px; padding: 8px 10px 8px 18px; display: flex; align-items: center; justify-content: space-between; gap: 12px; box-shadow: 0 12px 28px -18px rgba(0,46,39,0.28); }
  .brand { font-family: var(--display); font-weight: 700; color: var(--green); font-size: 1.1rem; display: flex; align-items: center; gap: 8px; }
  .dot { width: 9px; height: 9px; border-radius: 9999px; background: var(--coral); }
  .nav-links { display: none; gap: 18px; font-size: 0.86rem; font-weight: 500; color: var(--green); }
  @media (min-width: 768px) { .nav-links { display: flex; align-items: center; } }
  .btn { display: inline-flex; align-items: center; justify-content: center; padding: 10px 20px; border-radius: 9999px; font-weight: 600; font-size: 0.88rem; text-decoration: none; }
  .btn-coral { background: var(--coral); color: var(--green); }
  .btn-outline { border: 1.5px solid rgba(0,46,39,0.25); color: var(--green); background: var(--card); }
  .hero { padding: 36px 0 42px; }
  .micro { display: inline-block; font-size: 0.72rem; font-weight: 600; text-transform: uppercase; letter-spacing: 0.13em; color: var(--coral-deep); margin-bottom: 10px; }
  h1 { font-family: var(--display); font-size: clamp(2rem, 5vw, 3.2rem); line-height: 1.1; color: var(--green); margin: 0 0 18px; }
  h2 { font-family: var(--display); font-size: clamp(1.45rem, 3.5vw, 2.1rem); line-height: 1.2; color: var(--green); margin: 0 0 10px; }
  .answer-box { background: var(--card); border: 1px solid rgba(0,46,39,0.14); border-left: 4px solid var(--coral); border-radius: 18px; padding: 20px 22px; max-width: 780px; margin-bottom: 22px; }
  .answer-box h2 { font-size: 1.15rem; margin-bottom: 6px; }
  .answer-box p { margin: 0; color: var(--muted); font-size: 0.96rem; }
  .actions { display: flex; flex-wrap: wrap; gap: 10px; }
  section { padding: 42px 0; }
  .band { background: var(--low); }
  .body-para { max-width: 760px; color: var(--ink); font-size: 0.96rem; margin: 0 0 14px; }
  .grid { display: grid; grid-template-columns: repeat(auto-fit, minmax(240px, 1fr)); gap: 14px; }
  .card { background: var(--card); border: 1px solid rgba(192,200,197,0.7); border-radius: 20px; padding: 20px; }
  .card h3 { font-family: var(--display); font-size: 1.1rem; color: var(--green); margin: 10px 0 6px; }
  .card p { margin: 0; font-size: 0.88rem; color: var(--muted); }
  .badge-num { width: 32px; height: 32px; border-radius: 10px; display: inline-flex; align-items: center; justify-content: center; font-size: 0.78rem; font-weight: 700; }
  .tone-coral { background: var(--coral-tint); color: var(--coral-deep); }
  .tone-green { background: var(--green-tint); color: var(--green); }
  .pricing { background: var(--card); border: 1.5px solid rgba(0,46,39,0.16); border-radius: 24px; padding: 28px; display: flex; flex-wrap: wrap; justify-content: space-between; align-items: center; gap: 20px; }
  .price-fig { font-family: var(--display); font-size: clamp(1.8rem, 4vw, 2.6rem); color: var(--green); margin: 0 0 8px; }
  .faq-list { display: grid; gap: 10px; max-width: 780px; }
  details.faq-item { background: var(--card); border: 1px solid rgba(192,200,197,0.75); border-radius: 16px; padding: 14px 18px; }
  details.faq-item summary { list-style: none; cursor: pointer; font-family: var(--display); font-weight: 600; color: var(--green); display: flex; justify-content: space-between; gap: 10px; }
  details.faq-item p { margin: 10px 0 0; font-size: 0.9rem; color: var(--muted); }
  .cta { background: var(--green); color: #fff; border-radius: 24px; padding: 32px 26px; display: flex; flex-wrap: wrap; align-items: center; justify-content: space-between; gap: 18px; }
  .cta h2 { color: #fff; margin: 0 0 6px; }
  .cta p { color: var(--green-light); margin: 0; max-width: 52ch; font-size: 0.92rem; }
  .footer { background: var(--green); color: var(--green-light); padding: 28px 0; font-size: 0.84rem; margin-top: 20px; }
  .svc-strip { display: none; }
</style>
</head>
<body>
  <div class="nav-wrap">
    <div class="nav-pill">
      <div class="brand"><span class="dot"></span>Emad Khan</div>
      <div class="nav-links">
        <span>Home</span><span>Services &#9662;</span><span>Projects</span><span>Contact</span>
      </div>
      <span class="btn btn-coral">Start a Project</span>
    </div>
    <div class="svc-strip">${servicesList}</div>
  </div>
  <main>
    <section class="hero">
      <div class="wrap">
        <span class="micro">${escapeHtml(p.category || "Category")}</span>
        <h1>${escapeHtml(p.heading || "Untitled Page Heading")}</h1>
        <div class="answer-box">
          <h2>${escapeHtml(p.question || "Primary question preview")}</h2>
          <p>${escapeHtml(p.answer || "Your direct answer appears here.")}</p>
        </div>
        <div class="actions">
          <span class="btn btn-coral">Start a Project</span>
          <span class="btn btn-outline">See Included Features</span>
        </div>
      </div>
    </section>
    <section class="band">
      <div class="wrap">
        <span class="micro">Overview</span>
        <h2>Practical scope and honest execution.</h2>
        ${bodyHtml || '<p class="body-para">Main content paragraphs will render here.</p>'}
      </div>
    </section>
    <section>
      <div class="wrap">
        <span class="micro">Key Deliverables</span>
        <h2>What is included in this build.</h2>
        <div class="grid">${featuresHtml || '<article class="card"><h3>Add features</h3><p>Features appear as cards here.</p></article>'}</div>
      </div>
    </section>
    <section class="band">
      <div class="wrap">
        <div class="pricing">
          <div>
            <span class="micro">Estimated Price Range</span>
            <div class="price-fig">${escapeHtml(priceRange)}</div>
            <p style="margin:0;color:var(--muted);max-width:52ch;font-size:0.9rem;">Final pricing depends on page count, custom interactions, and timeline.</p>
          </div>
          <div class="actions">
            <span class="btn btn-coral">Request Your Exact Quote</span>
            <span class="btn btn-outline">View Profile on Upwork</span>
          </div>
        </div>
      </div>
    </section>
    <section>
      <div class="wrap">
        <span class="micro">Questions &amp; Answers</span>
        <h2>Frequently asked questions.</h2>
        <div class="faq-list">${faqsHtml || '<details class="faq-item" open><summary><span>FAQ question preview</span><span>+</span></summary><p>FAQ answer preview.</p></details>'}</div>
      </div>
    </section>
    <section>
      <div class="wrap">
        <div class="cta">
          <div>
            <span class="micro" style="color:var(--coral);">Ready to Build?</span>
            <h2>Let's discuss your project clearly.</h2>
            <p>Share your goals for a clear milestone quote — directly or through Upwork.</p>
          </div>
          <div class="actions">
            <span class="btn btn-coral">Start a Project</span>
            <a class="btn btn-outline" style="background:transparent;color:#fff;border-color:rgba(255,255,255,0.45);" href="${UPWORK_URL}">Hire me on Upwork</a>
          </div>
        </div>
      </div>
    </section>
  </main>
  <footer class="footer">
    <div class="wrap">Emad Khan &middot; Frontend &amp; React Developer &middot; Karachi, Pakistan (Remote Worldwide)</div>
  </footer>
</body>
</html>`;
  }

  function openPreviewModal() {
    const payload = collectFormPayload();
    el.previewModalTitle.textContent = `/${payload.slug || "preview"} — ${payload.heading || "Untitled"}`;
    el.previewIframe.srcdoc = buildPreviewHtml(payload);
    el.previewModal.classList.remove("hidden");
  }

  function closePreviewModal() {
    el.previewModal.classList.add("hidden");
    el.previewIframe.srcdoc = "";
  }

  // EVENT LISTENERS
  el.loginForm.addEventListener("submit", async (e) => {
    e.preventDefault();
    hideNotice(el.loginError);
    const password = el.passwordInput.value;
    if (!password) {
      showNotice(el.loginError, "error", "Please enter the admin password.");
      return;
    }
    el.loginSubmit.disabled = true;
    el.loginSubmit.textContent = "Signing in...";
    const res = await apiFetch("/api/login", {
      method: "POST",
      body: JSON.stringify({ password }),
    });
    el.loginSubmit.disabled = false;
    el.loginSubmit.textContent = "Sign In to Dashboard";

    if (!res.ok) {
      showNotice(el.loginError, "error", res.data.error || "Sign in failed.");
      return;
    }
    el.passwordInput.value = "";
    applyModeUI(res.data.mode);
    showDashboard();
    resetFormToNew();
    await loadPages();
  });

  el.previewModeBtn.addEventListener("click", async () => {
    hideNotice(el.loginError);
    el.previewModeBtn.disabled = true;
    el.previewModeBtn.textContent = "Opening Preview Mode...";
    const res = await apiFetch("/api/login", {
      method: "POST",
      body: JSON.stringify({ previewMode: true }),
    });
    el.previewModeBtn.disabled = false;
    el.previewModeBtn.textContent = "Open in Preview Mode";

    if (!res.ok) {
      showNotice(el.loginError, "error", res.data.error || "Could not start preview mode.");
      return;
    }
    applyModeUI("preview");
    showDashboard();
    resetFormToNew();
    await loadPages();
  });

  el.logoutBtn.addEventListener("click", async () => {
    await apiFetch("/api/logout", { method: "POST", body: JSON.stringify({}) });
    state.pages = [];
    showLogin();
    await initSession();
  });

  el.newPageBtn.addEventListener("click", resetFormToNew);
  el.resetBtn.addEventListener("click", resetFormToNew);
  el.searchInput.addEventListener("input", renderPagesList);
  el.categoryFilter.addEventListener("change", renderPagesList);

  el.fieldCategory.addEventListener("change", () => {
    if (el.fieldCategory.value === "__custom__") {
      el.customCategoryWrap.classList.remove("hidden");
      el.fieldCustomCategory.focus();
    } else {
      el.customCategoryWrap.classList.add("hidden");
    }
  });

  el.fieldHeading.addEventListener("input", () => {
    if (!state.slugManuallyEdited) {
      el.fieldSlug.value = normalizeSlug(el.fieldHeading.value);
      updateSlugStatus();
    }
  });

  el.fieldSlug.addEventListener("input", () => {
    state.slugManuallyEdited = true;
    updateSlugStatus();
  });

  el.fieldSlug.addEventListener("blur", () => {
    el.fieldSlug.value = normalizeSlug(el.fieldSlug.value);
    updateSlugStatus();
  });

  el.fieldAnswer.addEventListener("input", updateAnswerCounter);
  el.fieldPriceMin.addEventListener("input", updatePricePreview);
  el.fieldPriceMax.addEventListener("input", updatePricePreview);
  el.fieldCurrency.addEventListener("change", updatePricePreview);
  el.addFaqBtn.addEventListener("click", () => addFaqRow());

  el.previewBtn.addEventListener("click", openPreviewModal);
  el.previewBtnBottom.addEventListener("click", openPreviewModal);
  el.closePreviewBtn.addEventListener("click", closePreviewModal);
  el.previewModal.addEventListener("click", (e) => {
    if (e.target === el.previewModal) closePreviewModal();
  });

  document.querySelectorAll(".vp-btn").forEach((btn) => {
    btn.addEventListener("click", () => {
      document.querySelectorAll(".vp-btn").forEach((b) => b.classList.remove("active"));
      btn.classList.add("active");
      if (btn.dataset.vp === "mobile") {
        el.previewIframe.classList.add("is-mobile");
      } else {
        el.previewIframe.classList.remove("is-mobile");
      }
    });
  });

  function openConfirmMainModal(payload) {
    state.pendingMainPayload = payload;
    el.confirmMainHeading.textContent = payload.heading || "Untitled Page";
    el.confirmMainSlug.textContent = `/${payload.slug}`;
    el.confirmMainModal.classList.remove("hidden");
  }

  function closeConfirmMainModal() {
    state.pendingMainPayload = null;
    el.confirmMainModal.classList.add("hidden");
  }

  async function executePublish(target, payload) {
    hideNotice(el.formFeedback);
    el.publishTestingBtn.disabled = true;
    el.publishMainBtn.disabled = true;
    el.confirmMainSubmitBtn.disabled = true;

    if (target === "main") {
      el.publishMainBtn.textContent = "Publishing to Main...";
      el.confirmMainSubmitBtn.textContent = "Publishing to Main...";
    } else {
      el.publishTestingBtn.textContent =
        state.mode === "preview" ? "Saving to Testing Preview..." : "Publishing to Testing...";
    }

    const res = await apiFetch("/api/publish", {
      method: "POST",
      body: JSON.stringify({ ...payload, target }),
    });

    el.publishTestingBtn.disabled = false;
    el.publishMainBtn.disabled = false;
    el.confirmMainSubmitBtn.disabled = false;
    el.publishTestingBtn.textContent = "Publish to Testing (Omega)";
    el.publishMainBtn.textContent = "Approve & Publish to Main";
    el.confirmMainSubmitBtn.textContent = "Yes, Publish to Main";
    closeConfirmMainModal();

    if (res.status === 401) {
      showLogin();
      showNotice(el.loginError, "error", res.data.error || "Session expired. Please sign in again.");
      return;
    }

    if (!res.ok) {
      showNotice(el.formFeedback, "error", res.data.error || "Publish failed.");
      return;
    }

    const saved = res.data.page || {};
    state.isEdit = true;
    state.selectedSlug = saved.slug || payload.slug;
    state.originalSlug = state.selectedSlug;
    state.currentStatus = saved.status || (target === "main" ? "live" : "testing");
    state.currentTestingAt = saved.testingPublishedAt || state.currentTestingAt;
    state.currentMainAt = saved.mainPublishedAt || state.currentMainAt;

    el.editorMicro.textContent = "Edit Dashboard Page";
    el.editorHeading.textContent = payload.heading;
    el.viewPageLink.href = res.data.pageUrl || `/${state.selectedSlug}`;
    el.viewPageLink.classList.remove("hidden");
    updateStageDisplay("dashboard", state.currentStatus, state.currentTestingAt, state.currentMainAt);

    const shaInfo = res.data.commitSha ? ` (commit ${String(res.data.commitSha).slice(0, 7)})` : "";
    const warningInfo = res.data.warning ? ` Warning: ${res.data.warning}` : "";
    const statusText = `${res.data.message || "Published successfully."}${shaInfo}${warningInfo}`;
    showNotice(el.formFeedback, "success", statusText, {
      href: res.data.pageUrl || `/${state.selectedSlug}`,
      label: `Open /${state.selectedSlug} ↗`,
    });

    await loadPages();
  }

  el.pageForm.addEventListener("submit", async (e) => {
    e.preventDefault();
    hideNotice(el.formFeedback);

    const payload = collectFormPayload();
    const errors = validatePayloadClient(payload);
    if (errors.length) {
      showNotice(el.formFeedback, "error", errors[0]);
      return;
    }

    await executePublish("testing", payload);
  });

  el.publishMainBtn.addEventListener("click", () => {
    hideNotice(el.formFeedback);
    const payload = collectFormPayload();
    const errors = validatePayloadClient(payload);
    if (errors.length) {
      showNotice(el.formFeedback, "error", errors[0]);
      return;
    }
    openConfirmMainModal(payload);
  });

  el.cancelMainBtn.addEventListener("click", closeConfirmMainModal);
  el.confirmMainModal.addEventListener("click", (e) => {
    if (e.target === el.confirmMainModal) closeConfirmMainModal();
  });

  el.confirmMainSubmitBtn.addEventListener("click", async () => {
    if (!state.pendingMainPayload) return;
    await executePublish("main", state.pendingMainPayload);
  });

  async function initSession() {
    hideNotice(el.loginError);
    hideNotice(el.loginEnvNotice);
    el.previewModeBox.classList.add("hidden");

    const res = await apiFetch("/api/login");
    if (!res.ok) {
      showLogin();
      showNotice(el.loginError, "error", "Could not connect to admin API.");
      return;
    }

    const { authenticated, mode, previewAvailable, configured, envStatus } = res.data;
    applyModeUI(mode, Boolean(envStatus?.hasMainRepo));

    if (authenticated) {
      showDashboard();
      resetFormToNew();
      await loadPages();
      return;
    }

    showLogin();
    if (previewAvailable) {
      el.previewModeBox.classList.remove("hidden");
    } else if (!configured) {
      showNotice(
        el.loginEnvNotice,
        "info",
        "Setup required: Set ADMIN_PASSWORD, ADMIN_SECRET, and GITHUB_TOKEN in Vercel Environment Variables to enable live dashboard sign-in and GitHub publishing."
      );
    }
  }

  initSession();
})();
