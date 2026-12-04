import { DEFAULT_PROFILE, NAV_ITEMS, TOKENS, TRACK_COLORS } from "./data";
import {
  defaultBadgeGrid,
  esc,
  hideTip,
  initTrail,
  makeRng,
  playWipe,
  svgBitmapText,
} from "./pixelEngine";
import {
  buildPrintResumeHtml,
  renderCard,
  renderContact,
  renderExperience,
  renderHome,
  renderNotFound,
  renderProjectDetail,
  renderProjects,
  renderSkills,
  type AppState,
  type ViewContext,
} from "./views";

const STORAGE_KEY = "remix_pixel_resume_v1";

function loadSavedState(): Partial<AppState> {
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) return {};
    return JSON.parse(raw) as Partial<AppState>;
  } catch {
    return {};
  }
}

function persistState(state: AppState): void {
  try {
    window.localStorage.setItem(
      STORAGE_KEY,
      JSON.stringify({
        motionOn: state.motionOn,
        profile: state.profile,
        shortlist: state.shortlist,
        expFilter: state.expFilter,
        badge: state.badge,
      })
    );
  } catch {
    // Ignore storage quota or private mode restrictions
  }
}

const saved = loadSavedState();
const prefersReduce =
  typeof window.matchMedia === "function" &&
  window.matchMedia("(prefers-reduced-motion: reduce)").matches;

const state: AppState = {
  motionOn: saved.motionOn === undefined ? !prefersReduce : Boolean(saved.motionOn),
  profile: { ...DEFAULT_PROFILE, ...(saved.profile || {}) },
  shortlist: Array.isArray(saved.shortlist) ? saved.shortlist : [],
  expFilter: {
    stage: saved.expFilter?.stage || "all",
    tracks: Array.isArray(saved.expFilter?.tracks) ? saved.expFilter.tracks : [],
    shortlistOnly: Boolean(saved.expFilter?.shortlistOnly),
    view: saved.expFilter?.view === "table" ? "table" : "cards",
  },
  projFilter: {
    query: "",
    types: [],
    tracks: [],
    sortCol: "code",
    sortDir: "asc",
    openId: null,
  },
  selectedSkillId: "frontend-arch",
  badge: {
    grid:
      typeof saved.badge?.grid === "string" && saved.badge.grid.length === 256
        ? saved.badge.grid
        : defaultBadgeGrid(),
    name: typeof saved.badge?.name === "string" ? saved.badge.name : DEFAULT_PROFILE.name,
    subtitle: typeof saved.badge?.subtitle === "string" ? saved.badge.subtitle : DEFAULT_PROFILE.title,
  },
  scrollAfterRoute: null,
};

const routeCleanup: Array<() => void> = [];
let surfaceHeaderIO: IntersectionObserver | null = null;
let surfaceBottomIO: IntersectionObserver | null = null;
let revealIO: IntersectionObserver | null = null;
let currentRouteKey: string | null = null;

function setMotionState(on: boolean): void {
  state.motionOn = Boolean(on);
  persistState(state);
  document.documentElement.classList.toggle("motion-on", state.motionOn);
  const label = state.motionOn ? "动效：开启" : "动效：关闭";
  ["motion-toggle-mobile", "footer-motion-toggle", "hero-motion-toggle"].forEach((id) => {
    const btn = document.getElementById(id);
    if (btn) {
      btn.textContent = label;
      btn.setAttribute("aria-pressed", state.motionOn ? "true" : "false");
    }
  });
  window.dispatchEvent(new CustomEvent("raster:motionchange", { detail: { on: state.motionOn } }));
}

function renderPrintSheet(): void {
  const sheet = document.getElementById("print-resume-sheet");
  if (sheet) {
    sheet.innerHTML = buildPrintResumeHtml(state.profile);
  }
}

function renderChrome(): void {
  const logoLink = document.getElementById("header-logo-link");
  if (logoLink) {
    logoLink.innerHTML = svgBitmapText(state.profile.wordmark, 3, "currentColor", {
      perCell: true,
      className: "logo-svg",
      ariaHidden: true,
    });
  }

  const headerNav = document.getElementById("header-nav");
  if (headerNav) {
    headerNav.innerHTML = NAV_ITEMS.map(
      (n) => `<a class="nav-link t-small u-anim" href="${esc(n.href)}">${esc(n.label)}</a>`
    ).join("");
  }

  const menuNav = document.getElementById("menu-nav");
  if (menuNav) {
    menuNav.innerHTML = NAV_ITEMS.map(
      (n) => `<a class="t-h1" href="${esc(n.href)}">${esc(n.label)}</a>`
    ).join("");
  }

  const footer = document.getElementById("site-footer");
  if (footer) {
    const stairCells = 96;
    let stairRects = "";
    for (let i = 0; i < stairCells; i++) {
      const col = TRACK_COLORS[Math.floor(i / 4) % 4];
      stairRects += `<rect x="${i}" y="0" width="1" height="1" fill="${col}"/>`;
    }

    footer.innerHTML = `
      <div class="grid">
        <div class="col-full">
          ${svgBitmapText(state.profile.wordmark, 10, TOKENS.sodium, {
            fluid: true,
            className: "footer-logo-svg",
            ariaHidden: true,
          })}
        </div>
      </div>
      <div class="grid footer-cols">
        <div class="footer-block">
          <p class="t-micro footer-block-head">坐标与联系</p>
          <p class="t-small t-paper">
            ${esc(state.profile.name)} · ${esc(state.profile.enName)}<br>
            ${esc(state.profile.city)}<br>
            ${esc(state.profile.email)}<br>
            微信：${esc(state.profile.wechat)}
          </p>
        </div>
        <div class="footer-block">
          <p class="t-micro footer-block-head">求职意向</p>
          <p class="t-small t-paper">
            ${esc(state.profile.targetRole)}<br>
            ${esc(state.profile.availability)}
          </p>
        </div>
        <div class="footer-block">
          <p class="t-micro footer-block-head">站点页面</p>
          <ul class="footer-nav-list">
            ${NAV_ITEMS.map((n) => `<li><a class="btn-text t-small t-paper u-anim" href="${esc(n.href)}">${esc(n.label)}</a></li>`).join("")}
            <li><a class="btn-text t-small t-paper u-anim" href="#/contact">联系与导出 PDF</a></li>
          </ul>
        </div>
        <div class="footer-block">
          <p class="t-micro footer-block-head">排印与交互偏好</p>
          <p class="t-small t-paper">
            中文排版采用 Noto Sans SC 搭配 Plus Jakarta Sans，数字与标识由代码实时渲染为 7×9 位图矢量矩阵。
          </p>
          <div style="margin-top:12px;">
            <button type="button" class="btn-text t-micro u-anim" id="footer-motion-toggle" aria-pressed="${state.motionOn ? "true" : "false"}">
              动效：${state.motionOn ? "开启" : "关闭"}
            </button>
          </div>
        </div>
      </div>
      <div class="grid footer-bottom">
        <p class="footer-honesty t-micro t-paper">本简历站点支持离线打印 A4 PDF 与在线编辑个人信息，所有修改仅保存在你的本地浏览器中。</p>
        <p class="footer-ver t-micro">© ${new Date().getFullYear()} ${esc(state.profile.name)} · 像素个人简历</p>
      </div>
      <svg class="footer-staircase" viewBox="0 0 ${stairCells} 1" preserveAspectRatio="none" shape-rendering="crispEdges" aria-hidden="true">${stairRects}</svg>
    `;

    document.getElementById("footer-motion-toggle")?.addEventListener("click", () => {
      setMotionState(!state.motionOn);
    });
  }
}

function bindStaticChromeEvents(): void {
  const logoLink = document.getElementById("header-logo-link");
  if (logoLink && window.matchMedia && window.matchMedia("(pointer: fine)").matches) {
    let jitterTimer = 0;
    logoLink.addEventListener("mouseenter", () => {
      if (!state.motionOn) return;
      const rects = Array.from(logoLink.querySelectorAll("rect"));
      const dirs = [
        [5, 0],
        [-5, 0],
        [0, 4],
        [0, -4],
        [5, 4],
        [-5, -4],
      ];
      const rng = makeRng(Date.now());
      let step = 0;
      window.clearInterval(jitterTimer);
      const apply = () => {
        step++;
        if (step > 3) {
          rects.forEach((r) => {
            r.setAttribute("x", String(Number(r.dataset.gx) * 5));
            r.setAttribute("y", String(Number(r.dataset.gy) * 4));
          });
          window.clearInterval(jitterTimer);
          return;
        }
        rects.forEach((r) => {
          const bx = Number(r.dataset.gx) * 5;
          const by = Number(r.dataset.gy) * 4;
          if (step === 3) {
            r.setAttribute("x", String(bx));
            r.setAttribute("y", String(by));
          } else {
            const d = dirs[Math.floor(rng() * dirs.length)];
            r.setAttribute("x", String(bx + d[0]));
            r.setAttribute("y", String(by + d[1]));
          }
        });
      };
      apply();
      jitterTimer = window.setInterval(apply, 55);
    });
  }

  document.getElementById("motion-toggle-mobile")?.addEventListener("click", () => {
    setMotionState(!state.motionOn);
  });

  const menuEl = document.getElementById("menu") as HTMLElement;
  const openBtn = document.getElementById("menu-open-btn") as HTMLButtonElement;
  const closeBtn = document.getElementById("menu-close-btn") as HTMLButtonElement;

  function closeMenu(returnFocus: boolean) {
    menuEl.classList.remove("is-open");
    document.documentElement.classList.remove("menu-open");
    openBtn.setAttribute("aria-expanded", "false");
    if (returnFocus) openBtn.focus();
  }

  function openMenu() {
    playWipe(
      () => state.motionOn,
      () => {
        menuEl.classList.add("is-open");
        document.documentElement.classList.add("menu-open");
        openBtn.setAttribute("aria-expanded", "true");
        closeBtn.focus();
      }
    );
  }

  openBtn.addEventListener("click", openMenu);
  closeBtn.addEventListener("click", () => closeMenu(true));
  menuEl.addEventListener("click", (e) => {
    if ((e.target as Element).closest("a")) closeMenu(false);
  });
  menuEl.addEventListener("keydown", (e) => {
    if (e.key === "Escape") {
      e.preventDefault();
      closeMenu(true);
    }
  });

  const topBtn = document.getElementById("top-btn") as HTMLButtonElement;
  topBtn.addEventListener("click", () => {
    window.scrollTo({ top: 0, behavior: state.motionOn ? "smooth" : "auto" });
  });

  document.addEventListener("keydown", (e) => {
    if (e.key === "Escape") hideTip();
  });
}

function setupObservers(): void {
  if (surfaceHeaderIO) surfaceHeaderIO.disconnect();
  if (surfaceBottomIO) surfaceBottomIO.disconnect();
  if (revealIO) revealIO.disconnect();

  const header = document.getElementById("site-header") as HTMLElement;
  const topBtn = document.getElementById("top-btn") as HTMLElement;

  const surfaceEls = Array.from(document.querySelectorAll<HTMLElement>("[data-surface]")).filter(
    (el) => el.id !== "site-header" && el.id !== "menu" && el.id !== "top-btn"
  );

  const setHeaderSurface = (surf: string | null) => {
    if (surf) header.setAttribute("data-surface", surf);
  };
  const setBottomSurface = (surf: string | null) => {
    if (surf) topBtn.setAttribute("data-surface", surf);
  };

  const syncSurfacesAtScroll = () => {
    const hh = header.getBoundingClientRect().height || 64;
    const topY = hh + 4;
    const botY = window.innerHeight - 20;
    for (const el of surfaceEls) {
      const r = el.getBoundingClientRect();
      if (r.top <= topY && r.bottom >= topY) setHeaderSurface(el.getAttribute("data-surface"));
      if (r.top <= botY && r.bottom >= botY) setBottomSurface(el.getAttribute("data-surface"));
    }
    topBtn.classList.toggle("is-visible", window.scrollY >= window.innerHeight * 0.75);
  };

  surfaceHeaderIO = new IntersectionObserver(
    (entries) => {
      for (const entry of entries) {
        if (entry.isIntersecting) {
          setHeaderSurface(entry.target.getAttribute("data-surface"));
        }
      }
    },
    { rootMargin: "-65px 0px -88% 0px" }
  );

  surfaceBottomIO = new IntersectionObserver(
    (entries) => {
      for (const entry of entries) {
        if (entry.isIntersecting) {
          setBottomSurface(entry.target.getAttribute("data-surface"));
        }
      }
    },
    { rootMargin: "-95% 0px -1px 0px" }
  );

  surfaceEls.forEach((el) => {
    surfaceHeaderIO?.observe(el);
    surfaceBottomIO?.observe(el);
  });

  window.addEventListener("scroll", syncSurfacesAtScroll, { passive: true });
  routeCleanup.push(() => window.removeEventListener("scroll", syncSurfacesAtScroll));
  syncSurfacesAtScroll();

  const revealEls = Array.from(document.querySelectorAll<HTMLElement>(".reveal-text, .reveal-block"));
  if (!state.motionOn) {
    revealEls.forEach((el) => {
      el.classList.remove("is-pending");
      el.classList.add("is-shown");
    });
  } else {
    revealEls.forEach((el) => el.classList.add("is-pending"));
    revealIO = new IntersectionObserver(
      (entries) => {
        let batch = 0;
        for (const entry of entries) {
          if (entry.isIntersecting) {
            const el = entry.target as HTMLElement;
            const delay = Math.min(batch, 6) * 38;
            batch++;
            window.setTimeout(() => {
              el.classList.remove("is-pending");
              el.classList.add("is-shown");
            }, delay);
            revealIO?.unobserve(el);
          }
        }
      },
      { threshold: 0.12 }
    );
    revealEls.forEach((el) => revealIO?.observe(el));
  }
}

interface ParsedRoute {
  view: "home" | "experience" | "projects" | "project" | "skills" | "card" | "contact" | "404";
  param?: string;
  key: string;
}

function parseRoute(hash: string): ParsedRoute {
  const clean = (hash || "#/").replace(/^#/, "");
  if (clean === "" || clean === "/") return { view: "home", key: "home" };
  const parts = clean.split("/").filter(Boolean);
  if (parts[0] === "experience" && parts.length === 1) return { view: "experience", key: "experience" };
  if (parts[0] === "projects" && parts.length === 1) return { view: "projects", key: "projects" };
  if (parts[0] === "projects" && parts.length === 2) {
    return { view: "project", param: parts[1], key: "project:" + parts[1] };
  }
  if (parts[0] === "skills" && parts.length === 1) return { view: "skills", key: "skills" };
  if (parts[0] === "card" && parts.length === 1) return { view: "card", key: "card" };
  if (parts[0] === "contact" && parts.length === 1) return { view: "contact", key: "contact" };
  return { view: "404", key: "404" };
}

function updateActiveNav(route: ParsedRoute): void {
  const mapHref: Record<string, string> = {
    home: "#/",
    experience: "#/experience",
    projects: "#/projects",
    project: "#/projects",
    skills: "#/skills",
    card: "#/card",
  };
  const target = mapHref[route.view] || "";
  document.querySelectorAll<HTMLAnchorElement>("#header-nav a, #menu-nav a").forEach((a) => {
    if (a.getAttribute("href") === target) a.setAttribute("aria-current", "page");
    else a.removeAttribute("aria-current");
  });
}

const viewContext: ViewContext = {
  state,
  getMotionOn: () => state.motionOn,
  setMotionState,
  saveState: () => persistState(state),
  resetProfile: () => {
    state.profile = { ...DEFAULT_PROFILE };
    state.badge.name = DEFAULT_PROFILE.name;
    state.badge.subtitle = DEFAULT_PROFILE.title;
    persistState(state);
    renderChrome();
    renderPrintSheet();
  },
  refreshChrome: () => {
    renderChrome();
    updateActiveNav(parseRoute(window.location.hash));
  },
  renderPrintSheet,
  registerCleanup: (fn) => routeCleanup.push(fn),
};

function mountRoute(route: ParsedRoute, skipWipe: boolean): void {
  const main = document.getElementById("main");
  if (!main) return;

  const doSwap = () => {
    while (routeCleanup.length > 0) {
      const fn = routeCleanup.pop();
      try {
        fn?.();
      } catch {
        // ignore cleanup errors
      }
    }
    hideTip();

    if (route.view === "home") renderHome(main, viewContext);
    else if (route.view === "experience") renderExperience(main, viewContext);
    else if (route.view === "projects") renderProjects(main, viewContext);
    else if (route.view === "project" && route.param) renderProjectDetail(main, route.param, viewContext);
    else if (route.view === "skills") renderSkills(main, viewContext);
    else if (route.view === "card") renderCard(main, viewContext);
    else if (route.view === "contact") renderContact(main, viewContext);
    else renderNotFound(main, viewContext);

    updateActiveNav(route);
    setupObservers();

    if (state.scrollAfterRoute) {
      const target = document.getElementById(state.scrollAfterRoute);
      state.scrollAfterRoute = null;
      if (target) target.scrollIntoView({ behavior: state.motionOn ? "smooth" : "auto" });
    } else {
      window.scrollTo(0, 0);
    }

    if (!skipWipe) {
      const h1 = main.querySelector<HTMLElement>("h1");
      if (h1) h1.focus({ preventScroll: true });
    }
  };

  if (skipWipe) doSwap();
  else playWipe(() => state.motionOn, doSwap);
}

function init(): void {
  renderChrome();
  bindStaticChromeEvents();
  setMotionState(state.motionOn);
  renderPrintSheet();
  initTrail(() => state.motionOn);

  const initial = parseRoute(window.location.hash);
  currentRouteKey = initial.key;
  mountRoute(initial, true);

  window.addEventListener("hashchange", () => {
    const next = parseRoute(window.location.hash);
    if (next.key === currentRouteKey) return;
    currentRouteKey = next.key;
    mountRoute(next, false);
  });
}

if (document.readyState === "loading") {
  document.addEventListener("DOMContentLoaded", init);
} else {
  init();
}
