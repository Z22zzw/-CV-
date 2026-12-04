import {
  BADGE_PALETTE,
  ENGINEERING_PRINCIPLES,
  EXPERIENCES,
  POSTER_LEFT,
  POSTER_RIGHT,
  PROJECTS,
  RESUME_FAQ,
  SKILL_ZONES,
  STAGES,
  TOKENS,
  TRACKS,
  TRAIL_COLORS,
  experiencesByStage,
  projectById,
  projectsByTrack,
  stageById,
  trackById,
} from "./data";
import {
  buildActivityMatrix,
  esc,
  initArtworkCanvas,
  initHeroCanvas,
  layoutGlyphLines,
  makeRng,
  normText,
  svgBitmapText,
  svgPixelIcon,
  weavePattern,
} from "./pixelEngine";
import type { PosterChipGroup, ResumeProfile, StageId, TrackId } from "./types";

export interface AppState {
  motionOn: boolean;
  profile: ResumeProfile;
  shortlist: string[];
  expFilter: {
    stage: "all" | StageId;
    tracks: TrackId[];
    shortlistOnly: boolean;
    view: "cards" | "table";
  };
  projFilter: {
    query: string;
    types: string[];
    tracks: TrackId[];
    sortCol: "code" | "year" | "name" | "type";
    sortDir: "asc" | "desc";
    openId: string | null;
  };
  selectedSkillId: string;
  badge: {
    grid: string;
    name: string;
    subtitle: string;
  };
  scrollAfterRoute: string | null;
}

export interface ViewContext {
  state: AppState;
  getMotionOn: () => boolean;
  setMotionState: (on: boolean) => void;
  saveState: () => void;
  resetProfile: () => void;
  refreshChrome: () => void;
  renderPrintSheet: () => void;
  registerCleanup: (fn: () => void) => void;
}

function trackSwatchHtml(trackId: TrackId): string {
  const tr = trackById(trackId);
  return `<span class="track-swatch" style="background:${tr.chipBg};" aria-hidden="true"></span><span>${esc(tr.label)}</span>`;
}

export function buildPrintResumeHtml(profile: ResumeProfile): string {
  return `
    <div class="pr-header">
      <div>
        <div class="pr-name">${esc(profile.name)} <span style="font-size:13pt;font-weight:500;">${esc(profile.enName)}</span></div>
        <div class="pr-title">${esc(profile.title)}</div>
      </div>
      <div class="pr-meta">
        <div>${esc(profile.city)}</div>
        <div>邮箱：${esc(profile.email)} · 微信：${esc(profile.wechat)}</div>
        <div>GitHub：${esc(profile.github)} · 电话：${esc(profile.phone)}</div>
      </div>
    </div>

    <div class="pr-sec">
      <div class="pr-sec-title">个人概述</div>
      <p class="pr-item-body">${esc(profile.aboutLead)}</p>
      <p class="pr-item-body">${esc(profile.aboutP1)}</p>
    </div>

    <div class="pr-sec">
      <div class="pr-sec-title">工作与教育履历</div>
      ${EXPERIENCES.map(
        (e) => `
        <div class="pr-item">
          <div class="pr-item-head">
            <span>${esc(e.org)} · ${esc(e.role)} — ${esc(e.title)}</span>
            <span>${esc(e.period)}</span>
          </div>
          <div class="pr-item-body">${esc(e.summary)}（${esc(e.metrics)}）</div>
          <ul class="pr-list">
            ${e.highlights.map((h) => `<li>${esc(h)}</li>`).join("")}
          </ul>
        </div>
      `
      ).join("")}
    </div>

    <div class="pr-sec">
      <div class="pr-sec-title">代表项目与量化成果</div>
      ${PROJECTS.slice(0, 6)
        .map(
          (p) => `
        <div class="pr-item">
          <div class="pr-item-head">
            <span>${esc(p.code)} ${esc(p.name)}（${esc(p.role)}）</span>
            <span>${esc(p.year)} · ${esc(p.impactMetric)}</span>
          </div>
          <div class="pr-item-body">${esc(p.outcome)} 技术栈：${esc(p.stack.join(" / "))}</div>
        </div>
      `
        )
        .join("")}
    </div>

    <div class="pr-sec">
      <div class="pr-sec-title">核心能力版图</div>
      ${SKILL_ZONES.map(
        (z) => `<div class="pr-item-body"><strong>${esc(z.name)}（${esc(z.level)}）：</strong>${esc(z.tools.join(" / "))}</div>`
      ).join("")}
    </div>
  `;
}

// =========================================================================
// ROUTE 1: HOME (#/) — 8 Swiss-Pixel Sections
// =========================================================================
export function renderHome(main: HTMLElement, ctx: ViewContext): void {
  const { profile } = ctx.state;
  document.title = `${profile.name} — 像素风格个人简历`;

  main.innerHTML = `
    <section class="hero-sec" id="hero" data-surface="sodium">
      <h1 class="visually-hidden">${esc(profile.name)}，${esc(profile.title)}，个人简历与作品档案。</h1>
      <div class="grid" style="padding-inline:0;">
        <div class="hero-top-identity reveal-text">
          <div class="t-lead">${esc(profile.name)} · ${esc(profile.title)}</div>
          <div class="t-small" style="margin-top:4px;">${esc(profile.city)}</div>
        </div>
        <div class="hero-top-meta">
          <div class="t-micro tnum">${esc(profile.yearsLabel)}</div>
          <button type="button" class="btn-text t-micro u-anim" id="hero-motion-toggle" aria-pressed="${ctx.getMotionOn() ? "true" : "false"}">
            动效：${ctx.getMotionOn() ? "开启" : "关闭"}
          </button>
        </div>
      </div>

      <figure class="hero-display-wrap">
        <canvas class="hero-canvas" id="hero-canvas" aria-hidden="true"></canvas>
        <div class="grid hero-sub-row" style="padding-inline:0;">
          <figcaption class="hero-caption t-micro">
            <span id="hero-cycle-caption">个人像素简历 · 点击画布切换视角</span>
            <span>${esc(profile.availability)}</span>
          </figcaption>
        </div>
      </figure>

      <div class="grid hero-bottom-row" style="padding-inline:0;">
        <div class="hero-quick-actions">
          <a class="btn-primary t-small" href="#/experience"><span>浏览完整履历</span></a>
          <button type="button" class="btn-secondary t-small" id="hero-print-btn">导出 A4 PDF</button>
        </div>
        <div class="hero-split-wrap t-lead reveal-text">
          ${profile.heroSplit
            .map((line) => {
              const onlyR = !line.left && line.right ? " only-right" : "";
              return `<div class="split-line${onlyR}"><span>${esc(line.left)}</span><span class="frag-right">${esc(line.right)}</span></div>`;
            })
            .join("")}
          <p class="hero-final-line t-lead">${esc(profile.heroFinal)}</p>
        </div>
      </div>
    </section>

    <section class="sec" id="about" data-surface="sodium">
      <div class="grid">
        <p class="col-1-3 t-micro">01 · 关于我</p>
        <h2 class="col-5-12 t-h2 reveal-text">${esc(profile.aboutLead)}</h2>
      </div>
      <div class="grid about-paras">
        <p class="about-para-1 t-body reveal-text">${esc(profile.aboutP1)}</p>
        <p class="about-para-2 t-body reveal-text">${esc(profile.aboutP2)}</p>
      </div>
    </section>

    <section class="sec" id="numbers" data-surface="ink">
      <h2 class="visually-hidden">关键履历数据与从业时长</h2>
      <div class="grid">
        <p class="col-1-3 t-micro">02 · 关键数据</p>
        <p class="col-5-12 t-small t-paper">用真实交付规模与工程指标度量每一段经历。</p>
      </div>
      <div class="grid stats-grid-row">
        <div class="stats-items" id="stats-items"></div>
      </div>
      <div class="grid countdown-block">
        <div class="col-full">
          <p class="t-micro">自 2019 年 7 月起 · 持续编写生产代码已累计</p>
          <div id="career-clock-wrap"></div>
          <p class="visually-hidden" id="career-clock-sr" aria-live="off"></p>
        </div>
      </div>
    </section>

    <section class="sec" id="tracks" data-surface="ink">
      <div class="grid">
        <p class="col-1-3 t-micro">03 · 能力维度</p>
        <h2 class="col-5-12 t-h2 t-paper reveal-text">四大核心专长方向。点击任意像素织纹卡片，筛选对应实战项目。</h2>
      </div>
      <div class="grid tracks-grid" id="tracks-grid"></div>
    </section>

    <section class="sec" id="stages" data-surface="paper">
      <div class="grid">
        <p class="col-1-3 t-micro">04 · 职业演进</p>
        <h2 class="col-5-12 t-h2 reveal-text">七年三阶段：从像素打磨到规模化系统，再到百万人级渲染引擎。</h2>
      </div>
      <div class="grid days-cols" id="stages-cols"></div>
    </section>

    <section class="sec" id="projects-preview" data-surface="sodium">
      <div class="grid">
        <p class="col-1-3 t-micro">05 · 代表作品</p>
        <h2 class="col-5-12 t-h2 reveal-text">八项精选项目与开源成果。悬停像素画触发波浪换色，点击进入完整案例复盘。</h2>
        <div class="col-full projects-preview-grid" id="projects-preview-grid"></div>
        <div class="col-full projects-footer-link">
          <a class="btn-text t-small u-anim" href="#/projects">检索全部项目索引与详细指标 →</a>
        </div>
      </div>
    </section>

    <section class="sec" id="poster" data-surface="paper">
      <div class="grid">
        <div class="poster-head-left t-small">
          <div>2019 — 2026</div>
          <div class="fw-700">${esc(profile.name)} · 个人像素档案</div>
          <div>教育背景 · 技术栈</div>
          <div>工程信条 · 荣誉记录</div>
        </div>
        <h2 class="poster-head-right t-h2">
          <div>用 40 行纯代码编织的交互履历海报墙</div>
          <div>点击或悬停任意织纹方块，实时切换 6 套高对比配色</div>
        </h2>
      </div>
      <div class="grid">
        <figure class="col-full">
          <div class="poster-wall-wrap" id="poster-wall"></div>
          <figcaption class="poster-caption t-micro">提示：点击任意像素织纹块可切换配色并步进演变；该算法源自开源项目 <a class="u-anim fw-600" href="#/projects/grid-glyph">GridGlyph</a>。</figcaption>
        </figure>
      </div>
    </section>

    <section class="sec" id="activity" data-surface="sodium">
      <div class="grid">
        <p class="col-1-3 t-micro">06 · 投入度矩阵</p>
        <h2 class="col-5-12 t-h2 reveal-text">过去 12 个月，534 个高密度工程与创作单元。</h2>
        <div class="col-full" id="home-matrix-wrap"></div>
        <div class="col-full passes-cta-row">
          <a class="btn-primary t-small" href="#/contact"><span>预约面试 / 在线编辑简历</span></a>
          <button type="button" class="btn-secondary t-small" id="home-print-btn">打印 / 导出 A4 PDF</button>
          <button type="button" class="btn-text t-small u-anim" id="home-read-faq">查看求职与合作 FAQ →</button>
        </div>
      </div>
    </section>
  `;

  // Wire Hero buttons
  const heroMotionBtn = document.getElementById("hero-motion-toggle");
  heroMotionBtn?.addEventListener("click", () => {
    ctx.setMotionState(!ctx.getMotionOn());
    heroMotionBtn.textContent = `动效：${ctx.getMotionOn() ? "开启" : "关闭"}`;
    heroMotionBtn.setAttribute("aria-pressed", ctx.getMotionOn() ? "true" : "false");
  });

  const triggerPrint = () => {
    ctx.renderPrintSheet();
    window.print();
  };
  document.getElementById("hero-print-btn")?.addEventListener("click", triggerPrint);
  document.getElementById("home-print-btn")?.addEventListener("click", triggerPrint);
  document.getElementById("home-read-faq")?.addEventListener("click", () => {
    ctx.state.scrollAfterRoute = "faq";
    window.location.hash = "#/contact";
  });

  // L1 Hero Particle Canvas
  const heroCanvas = document.getElementById("hero-canvas") as HTMLCanvasElement | null;
  const heroCaption = document.getElementById("hero-cycle-caption");
  if (heroCanvas && heroCaption) {
    initHeroCanvas(heroCanvas, heroCaption, profile.wordmark, ctx.getMotionOn, ctx.registerCleanup);
  }

  // L3 Stats & Live Career Uptime Clock
  initStatsAndCareerClock(ctx);

  // L4 Animated Pixel-Weave Capability Track Cards
  initTrackPanels(ctx);

  // L5 3-Stage Career Overview
  initStagesSection(ctx);

  // L6 Featured Projects 32x32 Pixel Gallery
  initProjectsPreview(ctx);

  // L7 Interactive Poster Wall
  initPosterWall(ctx);

  // L8 600-cell Annual Activity Matrix
  const matrixWrap = document.getElementById("home-matrix-wrap");
  if (matrixWrap) {
    buildActivityMatrix(matrixWrap, ctx.getMotionOn, ctx.registerCleanup);
  }
}

function initStatsAndCareerClock(ctx: ViewContext): void {
  const statsWrap = document.getElementById("stats-items");
  if (!statsWrap) return;

  const statsData = [
    { val: 7, suffix: "+", label: "年一线工程实践" },
    { val: 48, suffix: "", label: "设计系统覆盖业务线" },
    { val: 24, suffix: "", label: "完整交付商业与开源项目" },
    { val: 120, suffix: "", label: "FPS 实时图形画布帧率" },
    { val: 8, suffix: "", label: "毫秒级关键帧预算目标" },
  ];

  statsWrap.innerHTML = statsData
    .map(
      (s, idx) => `
      <div class="stat-item" data-sidx="${idx}">
        <div class="stat-glyph">${svgBitmapText(String(s.val).padStart(2, "0") + s.suffix, 9, TOKENS.paper, {
          className: "stat-svg",
          ariaHidden: true,
          bold: true,
        })}</div>
        <p class="t-small t-sodium stat-label">${esc(s.label)}</p>
      </div>
    `
    )
    .join("");

  if (ctx.getMotionOn()) {
    const io = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (entry.isIntersecting) {
            io.disconnect();
            statsData.forEach((s, idx) => {
              const box = statsWrap.querySelector(`[data-sidx="${idx}"] .stat-glyph`);
              if (!box) return;
              window.setTimeout(() => {
                let step = 0;
                const timer = window.setInterval(() => {
                  step++;
                  const cur = step >= 10 ? s.val : Math.round((s.val * step) / 10);
                  box.innerHTML = svgBitmapText(String(cur).padStart(2, "0") + s.suffix, 9, TOKENS.paper, {
                    className: "stat-svg",
                    ariaHidden: true,
                    bold: true,
                  });
                  if (step >= 10) window.clearInterval(timer);
                }, 75);
              }, idx * 70);
            });
          }
        }
      },
      { threshold: 0.45 }
    );
    io.observe(statsWrap);
    ctx.registerCleanup(() => io.disconnect());
  }

  // Live Career Uptime Clock
  const clockWrap = document.getElementById("career-clock-wrap");
  const srEl = document.getElementById("career-clock-sr");
  if (!clockWrap) return;

  const startMs = Date.parse(ctx.state.profile.careerStartISO) || Date.parse("2019-07-01T09:00:00+08:00");
  let cdTimer = 0;
  let lastMinuteText = "";

  function cdCellH(): number {
    const w = window.innerWidth;
    const avail = clockWrap?.clientWidth || w - 48;
    let target = 5;
    if (w >= 1440) target = 11;
    else if (w >= 1024) target = 9;
    else if (w >= 768) target = 7.5;
    else if (w >= 390) target = 5.5;
    if (w >= 768) {
      const maxFit = Math.floor((avail / (88 * 1.25)) * 2) / 2;
      return Math.max(4, Math.min(target, maxFit));
    }
    return target;
  }

  function renderClock() {
    if (!clockWrap) return;
    const diff = Math.max(0, Date.now() - startMs);
    const totalSec = Math.floor(diff / 1000);
    const d = Math.floor(totalSec / 86400);
    const h = Math.floor((totalSec % 86400) / 3600);
    const m = Math.floor((totalSec % 3600) / 60);
    const s = totalSec % 60;
    const ch = cdCellH();

    const parts = [
      { val: String(d).padStart(4, "0"), label: "天" },
      { val: String(h).padStart(2, "0"), label: "小时" },
      { val: String(m).padStart(2, "0"), label: "分钟" },
      { val: String(s).padStart(2, "0"), label: "秒" },
    ];

    if (window.innerWidth < 768) {
      clockWrap.innerHTML = `
        <div class="countdown-row">
          <div class="cd-pair">
            <div class="cd-group">${svgBitmapText(parts[0].val, ch, TOKENS.pink, { ariaHidden: true, bold: true })}<span class="t-micro cd-group-label">${parts[0].label}</span></div>
            <div style="margin:0 4px;">${svgBitmapText(":", ch, TOKENS.sodium, { ariaHidden: true, bold: true })}</div>
            <div class="cd-group">${svgBitmapText(parts[1].val, ch, TOKENS.pink, { ariaHidden: true, bold: true })}<span class="t-micro cd-group-label">${parts[1].label}</span></div>
          </div>
          <div class="cd-pair" style="width:100%;">
            <div class="cd-group">${svgBitmapText(parts[2].val, ch, TOKENS.pink, { ariaHidden: true, bold: true })}<span class="t-micro cd-group-label">${parts[2].label}</span></div>
            <div style="margin:0 4px;">${svgBitmapText(":", ch, TOKENS.sodium, { ariaHidden: true, bold: true })}</div>
            <div class="cd-group">${svgBitmapText(parts[3].val, ch, TOKENS.pink, { ariaHidden: true, bold: true })}<span class="t-micro cd-group-label">${parts[3].label}</span></div>
          </div>
        </div>
      `;
    } else {
      clockWrap.innerHTML = `
        <div class="countdown-row">
          ${parts
            .map(
              (pt, i) => `
            <div class="cd-pair">
              <div class="cd-group">
                ${svgBitmapText(pt.val, ch, TOKENS.pink, { ariaHidden: true, bold: true })}
                <span class="t-micro cd-group-label">${pt.label}</span>
              </div>
              ${i < 3 ? `<div style="margin:0 ${Math.floor(ch * 0.75)}px;">${svgBitmapText(":", ch, TOKENS.sodium, { ariaHidden: true, bold: true })}</div>` : ""}
            </div>
          `
            )
            .join("")}
        </div>
      `;
    }

    const minText = `从业已累计 ${d} 天 ${h} 小时 ${m} 分钟`;
    if (srEl && minText !== lastMinuteText) {
      lastMinuteText = minText;
      srEl.textContent = minText;
    }

    const msToNext = 1000 - (Date.now() % 1000) + 15;
    cdTimer = window.setTimeout(renderClock, msToNext);
  }

  renderClock();
  const onResize = () => {
    window.clearTimeout(cdTimer);
    renderClock();
  };
  window.addEventListener("resize", onResize, { passive: true });
  ctx.registerCleanup(() => {
    window.clearTimeout(cdTimer);
    window.removeEventListener("resize", onResize);
  });
}

function initTrackPanels(ctx: ViewContext): void {
  const grid = document.getElementById("tracks-grid");
  if (!grid) return;

  grid.innerHTML = TRACKS.map((t) => {
    const count = projectsByTrack(t.id).length;
    return `
      <div class="track-fig">
        <button type="button" class="track-panel-btn" data-track="${esc(t.id)}" style="--track-band:${t.panelBand}" aria-label="${esc(t.label)}方向，共 ${count} 项代表作，点击筛选相关项目">
          <svg class="track-panel-svg" viewBox="0 0 80 72" shape-rendering="crispEdges" aria-hidden="true"></svg>
          <div class="track-card-body">
            <div>
              <p class="track-card-title">${esc(t.label)}</p>
              <p class="t-small track-card-desc">${esc(t.desc)}</p>
            </div>
            <div class="track-card-foot">
              <span class="t-micro">${count} 项代表实战</span>
              <svg class="track-card-arrow" width="14" height="14" viewBox="0 0 14 14" fill="none" aria-hidden="true">
                <path d="M2 12L12 2M12 2H4M12 2V10" stroke="currentColor" stroke-width="1.6" stroke-linecap="square"/>
              </svg>
            </div>
          </div>
        </button>
      </div>
    `;
  }).join("");

  const controllers: Array<() => void> = [];
  TRACKS.forEach((t) => {
    const btn = grid.querySelector(`.track-panel-btn[data-track="${t.id}"]`) as HTMLButtonElement | null;
    const svg = btn?.querySelector(".track-panel-svg");
    if (!btn || !svg) return;

    const cell = 4;
    const cols = 20;
    const rows = 18;
    let busy = false;
    let animTimer = 0;

    function drawGrid(phase: number) {
      let out = `<rect x="0" y="0" width="${cols * cell}" height="${rows * cell}" fill="${t.panelColA}"/>`;
      for (let y = 0; y < rows; y++) {
        for (let x = 0; x < cols; x++) {
          if (weavePattern(t.weaveType, x, y, phase) === 1) {
            out += `<rect x="${x * cell}" y="${y * cell}" width="${cell}" height="${cell}" fill="${t.panelColB}"/>`;
          }
        }
      }
      if (svg) svg.innerHTML = out;
    }

    drawGrid(0);

    function play() {
      if (!ctx.getMotionOn() || busy) return;
      busy = true;
      let step = 0;
      animTimer = window.setInterval(() => {
        step++;
        drawGrid(step % 6);
        if (step >= 6) {
          window.clearInterval(animTimer);
          drawGrid(0);
          busy = false;
        }
      }, 85);
    }

    btn.addEventListener("mouseenter", play);
    btn.addEventListener("focus", play);
    btn.addEventListener("click", () => {
      ctx.state.projFilter.tracks = [t.id];
      ctx.state.projFilter.types = [];
      ctx.state.projFilter.query = "";
      window.location.hash = "#/projects";
    });

    const io = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (entry.isIntersecting) {
            io.disconnect();
            play();
          }
        }
      },
      { threshold: 0.35 }
    );
    io.observe(btn);

    ctx.registerCleanup(() => {
      io.disconnect();
      window.clearInterval(animTimer);
    });

    controllers.push(play);
  });

  const idleTimer = window.setInterval(() => {
    if (!ctx.getMotionOn() || document.hidden) return;
    const fn = controllers[Math.floor(Math.random() * controllers.length)];
    if (fn) fn();
  }, 5500);
  ctx.registerCleanup(() => window.clearInterval(idleTimer));
}

function initStagesSection(ctx: ViewContext): void {
  const wrap = document.getElementById("stages-cols");
  if (!wrap) return;

  wrap.innerHTML = STAGES.map((st) => {
    const items = experiencesByStage(st.id);
    return `
      <div class="day-col">
        ${svgBitmapText(st.num, 8, TOKENS.ink, { className: "day-num-svg", ariaHidden: true, bold: true })}
        <h3 class="t-lead">${esc(st.company)}</h3>
        <p class="t-micro day-doors">${esc(st.period)} · ${esc(st.role)}</p>
        <div class="day-session-list">
          ${items
            .map((e) => {
              const targetHref = e.projectId ? `#/projects/${esc(e.projectId)}` : `#/experience`;
              return `
                <a class="day-session-row" href="${targetHref}" data-track="${esc(e.track)}">
                  <div class="t-micro tnum">${esc(e.period)} · ${esc(e.type)}</div>
                  <div class="t-small day-session-title">${esc(e.title)}</div>
                  <div class="t-micro day-session-meta">
                    <span>${esc(e.metrics)}</span>
                    <span class="meta-sep">·</span>
                    <span class="meta-inline">${trackSwatchHtml(e.track)}</span>
                  </div>
                </a>
              `;
            })
            .join("")}
        </div>
        <div class="day-col-footer">
          <button type="button" class="btn-text t-micro u-anim" data-fullstage="${esc(st.id)}">查看该阶段完整履历 →</button>
        </div>
      </div>
    `;
  }).join("");

  wrap.querySelectorAll<HTMLButtonElement>("[data-fullstage]").forEach((btn) => {
    btn.addEventListener("click", () => {
      ctx.state.expFilter.stage = btn.dataset.fullstage as StageId;
      ctx.state.expFilter.tracks = [];
      ctx.saveState();
      window.location.hash = "#/experience";
    });
  });
}

function initProjectsPreview(ctx: ViewContext): void {
  const grid = document.getElementById("projects-preview-grid");
  if (!grid) return;

  grid.innerHTML = PROJECTS.map(
    (p) => `
      <figure class="project-card">
        <a class="project-card-link" href="#/projects/${esc(p.id)}">
          <canvas class="portrait-canvas" data-pid="${esc(p.id)}" role="img" aria-label="${esc(p.name)} 像素图形标识"></canvas>
          <figcaption class="project-card-figcap">
            <div class="t-micro meta-inline">
              <span class="t-mono">${esc(p.code)}</span>
              <span class="meta-sep">·</span>
              <span>${esc(p.year)}</span>
              <span class="meta-sep">·</span>
              ${trackSwatchHtml(p.track)}
            </div>
            <h3 class="t-lead project-card-name">${esc(p.name)}</h3>
            <p class="t-micro project-card-role">${esc(p.role)} · ${esc(p.org)}</p>
            <p class="t-small project-card-metric">${esc(p.impactMetric)}</p>
          </figcaption>
        </a>
      </figure>
    `
  ).join("");

  PROJECTS.forEach((p) => {
    const canvas = grid.querySelector<HTMLCanvasElement>(`canvas[data-pid="${p.id}"]`);
    if (canvas) {
      initArtworkCanvas(canvas, p.id, p.artwork, ctx.getMotionOn, ctx.registerCleanup);
    }
  });
}

function initPosterWall(ctx: ViewContext): void {
  const wall = document.getElementById("poster-wall");
  if (!wall) return;

  const chipsHTML = (data: PosterChipGroup) => `
    <div class="poster-chips-layer" aria-hidden="true">
      <div class="chip-group chip-group-tl">
        ${data.tl.map((c) => `<span class="poster-chip-line t-small chip-indent-${c.indent}">${esc(c.text)}</span>`).join("")}
      </div>
      <div class="chip-group chip-group-mr">
        ${data.mr.map((c) => `<span class="poster-chip-line t-small chip-rindent-${c.indent}">${esc(c.text)}</span>`).join("")}
      </div>
      <div class="chip-group chip-group-bl">
        ${data.bl.map((c) => `<span class="poster-chip-line t-small chip-indent-${c.indent}">${esc(c.text)}</span>`).join("")}
      </div>
    </div>
  `;

  wall.innerHTML = `
    <div class="poster-stack poster-stack-left" id="poster-left">
      <button type="button" class="poster-mod" id="mod-m1" aria-label="切换像素织纹配色：十字纹样"></button>
      <button type="button" class="poster-mod" id="mod-m3" aria-label="切换像素织纹配色：编织纹样"></button>
      <button type="button" class="poster-mod" id="mod-m4" aria-label="切换像素织纹配色：格纹纹样"></button>
      ${chipsHTML(POSTER_LEFT)}
    </div>
    <div class="poster-stack poster-stack-right" id="poster-right">
      <button type="button" class="poster-mod" id="mod-m6" aria-label="切换像素织纹配色：斜格纹样"></button>
      <button type="button" class="poster-mod" id="mod-m2" aria-label="切换像素织纹配色：网格纹样"></button>
      <button type="button" class="poster-mod" id="mod-m5" aria-label="切换像素织纹配色：经纬纹样"></button>
      ${chipsHTML(POSTER_RIGHT)}
    </div>
  `;

  const syncU = () => {
    const left = document.getElementById("poster-left");
    if (left) {
      const w = left.getBoundingClientRect().width;
      wall.style.setProperty("--poster-u", `${Math.round(w / 8)}px`);
    }
  };
  syncU();
  window.addEventListener("resize", syncU, { passive: true });
  ctx.registerCleanup(() => window.removeEventListener("resize", syncU));

  const PALETTES: Array<[string, string]> = [
    ["#0F172A", "#38BDF8"],
    ["#090B10", "#0057FF"],
    ["#062C22", "#34D399"],
    ["#E2E8F0", "#0057FF"],
    ["#18181B", "#F59E0B"],
    ["#1E1B4B", "#818CF8"],
  ];

  const MODULES: Array<{
    id: string;
    cols: number;
    rows: number;
    paletteIdx: number;
    weave: "plus" | "cross" | "basket" | "tartan";
    solidMask: (x: number, y: number) => number;
  }> = [
    { id: "mod-m1", cols: 20, rows: 24, paletteIdx: 0, weave: "plus", solidMask: (_x, y) => (y < 6 ? 0 : -1) },
    { id: "mod-m2", cols: 20, rows: 24, paletteIdx: 1, weave: "cross", solidMask: (x) => (x >= 13 ? 1 : -1) },
    { id: "mod-m3", cols: 20, rows: 20, paletteIdx: 2, weave: "basket", solidMask: (_x, y) => (y >= 13 ? 0 : -1) },
    { id: "mod-m4", cols: 20, rows: 20, paletteIdx: 3, weave: "tartan", solidMask: (_x, y) => (y >= 16 ? 1 : -1) },
    { id: "mod-m5", cols: 20, rows: 20, paletteIdx: 4, weave: "basket", solidMask: (x) => (x < 4 ? 0 : -1) },
    { id: "mod-m6", cols: 20, rows: 20, paletteIdx: 5, weave: "tartan", solidMask: (_x, y) => (y < 4 ? 0 : -1) },
  ];

  MODULES.forEach((mod) => {
    const btn = document.getElementById(mod.id);
    if (!btn) return;
    const cell = 4;
    const w = mod.cols * cell;
    const h = mod.rows * cell;
    let palIdx = mod.paletteIdx;
    let phase = 0;
    let timer = 0;

    const draw = () => {
      const [colA, colB] = PALETTES[palIdx];
      let rects = `<rect x="0" y="0" width="${w}" height="${h}" fill="${colA}"/>`;
      for (let y = 0; y < mod.rows; y++) {
        for (let x = 0; x < mod.cols; x++) {
          const mask = mod.solidMask(x, y);
          const tone = mask !== -1 ? mask : weavePattern(mod.weave, x, y, phase);
          if (tone === 1) {
            rects += `<rect x="${x * cell}" y="${y * cell}" width="${cell}" height="${cell}" fill="${colB}"/>`;
          }
        }
      }
      btn.innerHTML = `<svg viewBox="0 0 ${w} ${h}" shape-rendering="crispEdges" aria-hidden="true">${rects}</svg>`;
    };

    draw();

    btn.addEventListener("click", () => {
      palIdx = (palIdx + 1) % PALETTES.length;
      if (!ctx.getMotionOn()) {
        phase = (phase + 1) % 6;
        draw();
        return;
      }
      window.clearInterval(timer);
      let steps = 0;
      draw();
      timer = window.setInterval(() => {
        phase = (phase + 1) % 6;
        draw();
        steps++;
        if (steps >= 4) window.clearInterval(timer);
      }, 65);
    });

    btn.addEventListener("mouseenter", () => {
      if (!ctx.getMotionOn()) return;
      window.clearInterval(timer);
      let steps = 0;
      timer = window.setInterval(() => {
        phase = (phase + 1) % 6;
        draw();
        steps++;
        if (steps >= 3) window.clearInterval(timer);
      }, 80);
    });

    ctx.registerCleanup(() => window.clearInterval(timer));
  });
}

// =========================================================================
// ROUTE 2: EXPERIENCE (#/experience)
// =========================================================================
export function renderExperience(main: HTMLElement, ctx: ViewContext): void {
  const { profile, expFilter } = ctx.state;
  document.title = `完整履历 — ${profile.name}`;

  const stageTabs: Array<{ id: "all" | StageId; label: string }> = [
    { id: "all", label: "全部阶段" },
    { id: "s1", label: "2024 至今 · 极光数字" },
    { id: "s2", label: "2021–2024 · 像素工坊" },
    { id: "s3", label: "2019–2021 · 早期与教育" },
  ];

  main.innerHTML = `
    <section class="sub-sec" data-surface="paper">
      <div class="grid">
        <p class="col-1-3 t-micro">履历档案</p>
        <div class="col-5-12">
          <h1 class="t-h1" tabindex="-1">工作与教育履历</h1>
          <p class="t-body" style="margin-top:14px;">
            按阶段或专业方向筛选我的核心工作成果。招聘方或面试官可勾选任意条目加入「面试重点清单」，并一键导出纯文本摘要。
          </p>
        </div>
      </div>

      <div class="schedule-controls" id="exp-controls">
        <div class="grid">
          <div class="col-full schedule-controls-inner">
            <div class="day-tabs" role="tablist" aria-label="履历阶段" id="exp-stage-tabs">
              ${stageTabs
                .map(
                  (t) => `
                <button type="button" class="day-tab t-small" role="tab" aria-selected="${expFilter.stage === t.id ? "true" : "false"}" tabindex="${expFilter.stage === t.id ? "0" : "-1"}" data-stage="${t.id}">${esc(t.label)}</button>
              `
                )
                .join("")}
            </div>

            <div class="track-toggles-wrap" id="exp-track-toggles">
              ${TRACKS.map((tr) => {
                const pressed = expFilter.tracks.includes(tr.id);
                return `<button type="button" class="chip-toggle t-small" data-track="${esc(tr.id)}" aria-pressed="${pressed ? "true" : "false"}">
                  <span class="track-swatch" style="background:${tr.chipBg};" aria-hidden="true"></span>
                  <span>${esc(tr.label)}</span>
                </button>`;
              }).join("")}
            </div>

            <button type="button" class="chip-toggle t-small" id="exp-shortlist-btn" aria-pressed="${expFilter.shortlistOnly ? "true" : "false"}">
              仅看面试收藏 (${ctx.state.shortlist.length})
            </button>

            <div class="seg-group" role="group" aria-label="视图切换">
              <button type="button" class="chip-toggle t-small" id="exp-view-cards" aria-pressed="${expFilter.view === "cards" ? "true" : "false"}">详述视图</button>
              <button type="button" class="chip-toggle t-small" id="exp-view-table" aria-pressed="${expFilter.view === "table" ? "true" : "false"}">表格视图</button>
            </div>

            <button type="button" class="btn-text t-micro u-anim" id="exp-export-txt">导出摘要 (.txt)</button>
          </div>
        </div>
      </div>

      <div class="grid">
        <p class="col-full t-micro schedule-live-count" id="exp-count" aria-live="polite"></p>
        <div class="col-full" id="exp-body"></div>
      </div>
    </section>
  `;

  const stageBtns = Array.from(document.querySelectorAll<HTMLButtonElement>("#exp-stage-tabs .day-tab"));
  const trackBtns = Array.from(document.querySelectorAll<HTMLButtonElement>("#exp-track-toggles .chip-toggle"));
  const shortlistBtn = document.getElementById("exp-shortlist-btn") as HTMLButtonElement;
  const viewCardsBtn = document.getElementById("exp-view-cards") as HTMLButtonElement;
  const viewTableBtn = document.getElementById("exp-view-table") as HTMLButtonElement;
  const countEl = document.getElementById("exp-count") as HTMLElement;
  const bodyEl = document.getElementById("exp-body") as HTMLElement;

  function getFiltered() {
    return EXPERIENCES.filter((e) => {
      if (ctx.state.expFilter.stage !== "all" && e.stage !== ctx.state.expFilter.stage) return false;
      if (ctx.state.expFilter.tracks.length > 0 && !ctx.state.expFilter.tracks.includes(e.track)) return false;
      if (ctx.state.expFilter.shortlistOnly && !ctx.state.shortlist.includes(e.id)) return false;
      return true;
    });
  }

  function toggleShortlist(id: string) {
    const idx = ctx.state.shortlist.indexOf(id);
    if (idx === -1) ctx.state.shortlist.push(id);
    else ctx.state.shortlist.splice(idx, 1);
    ctx.saveState();
    shortlistBtn.textContent = `仅看面试收藏 (${ctx.state.shortlist.length})`;
  }

  function renderBody() {
    const list = getFiltered();
    countEl.textContent = `当前展示 ${list.length} / ${EXPERIENCES.length} 条履历记录`;

    if (list.length === 0) {
      bodyEl.innerHTML = `
        <div style="padding:48px 0;display:flex;flex-direction:column;align-items:flex-start;gap:16px;">
          <p class="t-lead">当前筛选条件下暂无匹配的履历记录。</p>
          <button type="button" class="btn-secondary t-small" id="exp-reset-btn">清空所有筛选</button>
        </div>
      `;
      document.getElementById("exp-reset-btn")?.addEventListener("click", () => {
        ctx.state.expFilter.stage = "all";
        ctx.state.expFilter.tracks = [];
        ctx.state.expFilter.shortlistOnly = false;
        ctx.saveState();
        renderExperience(main, ctx);
      });
      return;
    }

    if (ctx.state.expFilter.view === "table") {
      bodyEl.innerHTML = `
        <table class="data-table responsive-table">
          <caption class="t-micro">履历总览表 · 共 ${list.length} 项</caption>
          <thead>
            <tr>
              <th class="t-micro">时间段</th>
              <th class="t-micro">组织与角色</th>
              <th class="t-micro">方向</th>
              <th class="t-micro">核心事项</th>
              <th class="t-micro">量化指标</th>
              <th class="t-micro">面试收藏</th>
            </tr>
          </thead>
          <tbody>
            ${list
              .map((e) => {
                const starred = ctx.state.shortlist.includes(e.id);
                return `
                  <tr class="talk-row" data-track="${esc(e.track)}">
                    <td data-label="时间段" class="t-small tnum">${esc(e.period)}</td>
                    <td data-label="组织与角色" class="t-small">
                      <div class="fw-600">${esc(e.org)}</div>
                      <div class="t-micro">${esc(e.role)}</div>
                    </td>
                    <td data-label="方向" class="t-small"><span class="meta-inline">${trackSwatchHtml(e.track)}</span></td>
                    <td data-label="核心事项" class="t-small">
                      <div class="fw-600">${esc(e.title)}</div>
                      ${e.projectId ? `<a class="t-micro u-anim" href="#/projects/${esc(e.projectId)}">查看关联项目复盘 →</a>` : ""}
                    </td>
                    <td data-label="量化指标" class="t-small fw-600">${esc(e.metrics)}</td>
                    <td data-label="面试收藏">
                      <button type="button" class="star-btn t-micro" data-star="${esc(e.id)}" aria-pressed="${starred ? "true" : "false"}">
                        ${svgPixelIcon(starred ? "check" : "plus", 12)}
                        <span>${starred ? "已收藏" : "收藏"}</span>
                      </button>
                    </td>
                  </tr>
                `;
              })
              .join("")}
          </tbody>
        </table>
      `;
    } else {
      bodyEl.innerHTML = `
        <div class="exp-cards-list">
          ${list
            .map((e) => {
              const starred = ctx.state.shortlist.includes(e.id);
              const stage = stageById(e.stage);
              return `
                <article class="exp-card">
                  <div class="exp-card-head">
                    <div>
                      <div class="t-micro meta-inline">
                        <span class="tnum">${esc(e.period)}</span>
                        <span class="meta-sep">·</span>
                        <span>${esc(e.org)}</span>
                        <span class="meta-sep">·</span>
                        <span>${esc(e.role)}</span>
                        <span class="meta-sep">·</span>
                        <span>${esc(e.type)}</span>
                      </div>
                      <h2 class="t-lead" style="margin-top:8px;">${esc(e.title)}</h2>
                    </div>
                    <button type="button" class="star-btn t-micro" data-star="${esc(e.id)}" aria-pressed="${starred ? "true" : "false"}">
                      ${svgPixelIcon(starred ? "check" : "plus", 12)}
                      <span>${starred ? "已加入面试清单" : "加入面试清单"}</span>
                    </button>
                  </div>

                  <p class="t-body" style="margin-top:12px;">${esc(e.summary)}</p>

                  <ul class="exp-card-highlights t-small">
                    ${e.highlights.map((h) => `<li>${esc(h)}</li>`).join("")}
                  </ul>

                  <div class="exp-card-foot">
                    <div class="t-micro meta-inline">
                      ${trackSwatchHtml(e.track)}
                      <span class="meta-sep">·</span>
                      <span class="fw-600">核心产出：${esc(e.metrics)}</span>
                      <span class="meta-sep">·</span>
                      <span>${esc(stage.theme)}</span>
                    </div>
                    ${
                      e.projectId
                        ? `<a class="btn-text t-micro u-anim fw-600" href="#/projects/${esc(e.projectId)}">查看项目深度复盘 →</a>`
                        : ""
                    }
                  </div>
                </article>
              `;
            })
            .join("")}
        </div>
      `;
    }

    bodyEl.querySelectorAll<HTMLButtonElement>("[data-star]").forEach((btn) => {
      btn.addEventListener("click", (ev) => {
        ev.stopPropagation();
        toggleShortlist(btn.dataset.star || "");
        renderBody();
      });
    });
  }

  function selectStage(stageId: "all" | StageId, focusTab: boolean) {
    ctx.state.expFilter.stage = stageId;
    ctx.saveState();
    stageBtns.forEach((b) => {
      const active = b.dataset.stage === stageId;
      b.setAttribute("aria-selected", active ? "true" : "false");
      b.setAttribute("tabindex", active ? "0" : "-1");
      if (active && focusTab) b.focus();
    });
    renderBody();
  }

  stageBtns.forEach((btn, idx) => {
    btn.addEventListener("click", () => selectStage((btn.dataset.stage as "all" | StageId) || "all", false));
    btn.addEventListener("keydown", (e) => {
      let next = -1;
      if (e.key === "ArrowRight") next = (idx + 1) % stageBtns.length;
      else if (e.key === "ArrowLeft") next = (idx - 1 + stageBtns.length) % stageBtns.length;
      if (next >= 0) {
        e.preventDefault();
        selectStage((stageBtns[next].dataset.stage as "all" | StageId) || "all", true);
      }
    });
  });

  trackBtns.forEach((btn) => {
    btn.addEventListener("click", () => {
      const tid = btn.dataset.track as TrackId;
      const i = ctx.state.expFilter.tracks.indexOf(tid);
      if (i === -1) ctx.state.expFilter.tracks.push(tid);
      else ctx.state.expFilter.tracks.splice(i, 1);
      btn.setAttribute("aria-pressed", i === -1 ? "true" : "false");
      ctx.saveState();
      renderBody();
    });
  });

  shortlistBtn.addEventListener("click", () => {
    ctx.state.expFilter.shortlistOnly = !ctx.state.expFilter.shortlistOnly;
    shortlistBtn.setAttribute("aria-pressed", ctx.state.expFilter.shortlistOnly ? "true" : "false");
    ctx.saveState();
    renderBody();
  });

  const setView = (v: "cards" | "table") => {
    ctx.state.expFilter.view = v;
    viewCardsBtn.setAttribute("aria-pressed", v === "cards" ? "true" : "false");
    viewTableBtn.setAttribute("aria-pressed", v === "table" ? "true" : "false");
    ctx.saveState();
    renderBody();
  };
  viewCardsBtn.addEventListener("click", () => setView("cards"));
  viewTableBtn.addEventListener("click", () => setView("table"));

  document.getElementById("exp-export-txt")?.addEventListener("click", () => {
    const items =
      ctx.state.shortlist.length > 0
        ? EXPERIENCES.filter((e) => ctx.state.shortlist.includes(e.id))
        : getFiltered();
    const lines = [
      `${profile.name} — ${profile.title}`,
      `${profile.city} | ${profile.email} | ${profile.github}`,
      "====================================================",
      "",
      ...items.flatMap((e) => [
        `[${e.period}] ${e.org} · ${e.role}`,
        `主题：${e.title}（${e.metrics}）`,
        e.summary,
        ...e.highlights.map((h) => `  - ${h}`),
        "",
      ]),
    ];
    const blob = new Blob([lines.join("\n")], { type: "text/plain;charset=utf-8" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `${profile.name}-履历摘要.txt`;
    document.body.appendChild(a);
    a.click();
    a.remove();
    window.setTimeout(() => URL.revokeObjectURL(url), 1000);
  });

  renderBody();
}

// =========================================================================
// ROUTE 3: PROJECTS INDEX (#/projects)
// =========================================================================
export function renderProjects(main: HTMLElement, ctx: ViewContext): void {
  const { profile, projFilter } = ctx.state;
  document.title = `项目与作品档案 — ${profile.name}`;

  const types = ["图形渲染", "设计系统", "核心架构", "开源工具"];

  main.innerHTML = `
    <section class="sub-sec" data-surface="paper">
      <div class="grid">
        <p class="col-1-3 t-micro">项目索引</p>
        <div class="col-5-12">
          <h1 class="t-h1" tabindex="-1">8 项代表作与深度复盘</h1>
          <p class="t-body" style="margin-top:14px;">
            支持按中文或技术栈关键词实时检索高亮。点击表格任意行展开概要，或点击项目名称进入带像素分辨率滑块的完整 STAR 案例页。
          </p>
        </div>

        <div class="col-full talks-controls">
          <div class="talks-search-row">
            <div class="field-group" style="min-width:240px;flex:1;max-width:340px;">
              <label class="t-micro" for="proj-search">检索项目、技术栈或指标</label>
              <input class="text-input" type="search" id="proj-search" placeholder="例如：WebGL、设计系统、120fps" value="${esc(projFilter.query)}">
            </div>

            <div class="track-toggles-wrap" id="proj-type-toggles">
              ${types
                .map((tp) => {
                  const pressed = projFilter.types.includes(tp);
                  return `<button type="button" class="chip-toggle t-small" data-type="${esc(tp)}" aria-pressed="${pressed ? "true" : "false"}">${esc(tp)}</button>`;
                })
                .join("")}
            </div>

            <div class="track-toggles-wrap" id="proj-track-toggles">
              ${TRACKS.map((tr) => {
                const pressed = projFilter.tracks.includes(tr.id);
                return `<button type="button" class="chip-toggle t-small" data-track="${esc(tr.id)}" aria-pressed="${pressed ? "true" : "false"}">
                  <span class="track-swatch" style="background:${tr.chipBg};" aria-hidden="true"></span>
                  <span>${esc(tr.label)}</span>
                </button>`;
              }).join("")}
            </div>
          </div>
          <p class="t-micro" id="proj-count" aria-live="polite"></p>
        </div>

        <div class="col-full" id="proj-table-wrap"></div>
      </div>
    </section>
  `;

  const searchInput = document.getElementById("proj-search") as HTMLInputElement;
  const typeBtns = Array.from(document.querySelectorAll<HTMLButtonElement>("#proj-type-toggles .chip-toggle"));
  const trackBtns = Array.from(document.querySelectorAll<HTMLButtonElement>("#proj-track-toggles .chip-toggle"));
  const countEl = document.getElementById("proj-count") as HTMLElement;
  const wrapEl = document.getElementById("proj-table-wrap") as HTMLElement;

  function highlightText(text: string, query: string): string {
    const q = query.trim();
    if (!q) return esc(text);
    const nq = normText(q);
    const raw = normText(text);
    const idx = raw.indexOf(nq);
    if (idx === -1) return esc(text);
    return (
      esc(text.slice(0, idx)) +
      `<mark>${esc(text.slice(idx, idx + q.length))}</mark>` +
      esc(text.slice(idx + q.length))
    );
  }

  function renderTable() {
    const q = normText(ctx.state.projFilter.query.trim());
    let list = PROJECTS.filter((p) => {
      if (ctx.state.projFilter.types.length > 0 && !ctx.state.projFilter.types.includes(p.type)) return false;
      if (ctx.state.projFilter.tracks.length > 0 && !ctx.state.projFilter.tracks.includes(p.track)) return false;
      if (q) {
        const hay = normText(
          `${p.code} ${p.name} ${p.subtitle} ${p.role} ${p.org} ${p.impactMetric} ${p.stack.join(" ")} ${p.summary}`
        );
        if (!hay.includes(q)) return false;
      }
      return true;
    });

    const { sortCol, sortDir } = ctx.state.projFilter;
    const mul = sortDir === "asc" ? 1 : -1;
    list = list.slice().sort((a, b) => a[sortCol].localeCompare(b[sortCol], "zh-CN") * mul);

    countEl.textContent = `共找到 ${list.length} / ${PROJECTS.length} 个项目`;

    if (list.length === 0) {
      wrapEl.innerHTML = `
        <div style="padding:48px 0;display:flex;flex-direction:column;align-items:flex-start;gap:16px;">
          <p class="t-lead">未找到匹配的项目记录。</p>
          <button type="button" class="btn-secondary t-small" id="proj-clear-btn">清空检索条件</button>
        </div>
      `;
      document.getElementById("proj-clear-btn")?.addEventListener("click", () => {
        ctx.state.projFilter.query = "";
        ctx.state.projFilter.types = [];
        ctx.state.projFilter.tracks = [];
        renderProjects(main, ctx);
      });
      return;
    }

    const sortIcon = (col: string) => {
      if (sortCol !== col) return "";
      return svgPixelIcon(sortDir === "asc" ? "tri-up" : "tri-down", 10);
    };

    wrapEl.innerHTML = `
      <table class="data-table responsive-table">
        <caption class="t-micro">点击行展开概要，点击「查看完整案例」进入项目详情页</caption>
        <thead>
          <tr>
            <th><button type="button" class="sort-btn t-micro" data-sort="code">编号 ${sortIcon("code")}</button></th>
            <th><button type="button" class="sort-btn t-micro" data-sort="year">年份 ${sortIcon("year")}</button></th>
            <th><button type="button" class="sort-btn t-micro" data-sort="name">项目名称 ${sortIcon("name")}</button></th>
            <th><button type="button" class="sort-btn t-micro" data-sort="type">类别 ${sortIcon("type")}</button></th>
            <th class="t-micro">量化结果</th>
            <th class="t-micro">技术栈</th>
          </tr>
        </thead>
        <tbody>
          ${list
            .map((p) => {
              const isOpen = ctx.state.projFilter.openId === p.id;
              return `
                <tr class="talk-row" data-track="${esc(p.track)}" data-rowpid="${esc(p.id)}" aria-expanded="${isOpen ? "true" : "false"}">
                  <td data-label="编号" class="t-small t-mono">${highlightText(p.code, ctx.state.projFilter.query)}</td>
                  <td data-label="年份" class="t-small tnum">${highlightText(p.year, ctx.state.projFilter.query)}</td>
                  <td data-label="项目名称" class="t-small">
                    <div class="fw-600">${highlightText(p.name, ctx.state.projFilter.query)}</div>
                    <div class="t-micro">${highlightText(p.subtitle, ctx.state.projFilter.query)}</div>
                  </td>
                  <td data-label="类别" class="t-small">
                    <span class="meta-inline">${trackSwatchHtml(p.track)} <span class="meta-sep">/</span> ${esc(p.type)}</span>
                  </td>
                  <td data-label="量化结果" class="t-small fw-600">${highlightText(p.impactMetric, ctx.state.projFilter.query)}</td>
                  <td data-label="技术栈" class="t-micro">${highlightText(p.stack.slice(0, 3).join(" · "), ctx.state.projFilter.query)}</td>
                </tr>
                ${
                  isOpen
                    ? `
                  <tr class="talk-expand-row">
                    <td colspan="6">
                      <p class="t-body">${esc(p.summary)}</p>
                      <p class="t-small" style="margin-top:10px;"><strong>核心方案：</strong>${esc(p.solution)}</p>
                      <div style="margin-top:16px;display:flex;flex-wrap:wrap;align-items:center;gap:16px;">
                        <a class="btn-primary btn-sm t-small" href="#/projects/${esc(p.id)}"><span>进入完整案例复盘与像素画布</span></a>
                        <span class="t-micro">全部技术栈：${esc(p.stack.join(" / "))}</span>
                      </div>
                    </td>
                  </tr>
                `
                    : ""
                }
              `;
            })
            .join("")}
        </tbody>
      </table>
    `;

    wrapEl.querySelectorAll<HTMLButtonElement>("[data-sort]").forEach((btn) => {
      btn.addEventListener("click", () => {
        const col = btn.dataset.sort as "code" | "year" | "name" | "type";
        if (ctx.state.projFilter.sortCol === col) {
          ctx.state.projFilter.sortDir = ctx.state.projFilter.sortDir === "asc" ? "desc" : "asc";
        } else {
          ctx.state.projFilter.sortCol = col;
          ctx.state.projFilter.sortDir = "asc";
        }
        renderTable();
      });
    });

    wrapEl.querySelectorAll<HTMLTableRowElement>("[data-rowpid]").forEach((row) => {
      row.addEventListener("click", () => {
        const pid = row.dataset.rowpid || null;
        ctx.state.projFilter.openId = ctx.state.projFilter.openId === pid ? null : pid;
        renderTable();
      });
    });
  }

  searchInput.addEventListener("input", () => {
    ctx.state.projFilter.query = searchInput.value;
    renderTable();
  });

  typeBtns.forEach((btn) => {
    btn.addEventListener("click", () => {
      const tp = btn.dataset.type || "";
      const i = ctx.state.projFilter.types.indexOf(tp);
      if (i === -1) ctx.state.projFilter.types.push(tp);
      else ctx.state.projFilter.types.splice(i, 1);
      btn.setAttribute("aria-pressed", i === -1 ? "true" : "false");
      renderTable();
    });
  });

  trackBtns.forEach((btn) => {
    btn.addEventListener("click", () => {
      const tid = btn.dataset.track as TrackId;
      const i = ctx.state.projFilter.tracks.indexOf(tid);
      if (i === -1) ctx.state.projFilter.tracks.push(tid);
      else ctx.state.projFilter.tracks.splice(i, 1);
      btn.setAttribute("aria-pressed", i === -1 ? "true" : "false");
      renderTable();
    });
  });

  renderTable();
}

// =========================================================================
// ROUTE 4: PROJECT CASE STUDY DETAIL (#/projects/<id>)
// =========================================================================
export function renderProjectDetail(main: HTMLElement, id: string, ctx: ViewContext): void {
  const idx = PROJECTS.findIndex((p) => p.id === id);
  if (idx === -1) {
    renderNotFound(main, ctx);
    return;
  }
  const p = PROJECTS[idx];
  const prevP = PROJECTS[(idx - 1 + PROJECTS.length) % PROJECTS.length];
  const nextP = PROJECTS[(idx + 1) % PROJECTS.length];
  const resLabels = ["4 × 4", "8 × 8", "16 × 16", "32 × 32"];
  const resSizes = [8, 4, 2, 1];

  document.title = `${p.name} — ${ctx.state.profile.name}`;

  main.innerHTML = `
    <section class="sub-sec" data-surface="paper">
      <div class="grid">
        <div class="col-1-5">
          <figure>
            <canvas class="portrait-canvas" id="detail-artwork" role="img" aria-label="${esc(p.name)} 像素视觉图腾"></canvas>
            <div class="scrubber-wrap">
              <div class="scrubber-head">
                <label class="t-micro" for="res-scrubber">像素分辨率调节</label>
                <output class="t-micro tnum" id="res-output" for="res-scrubber">32 × 32</output>
              </div>
              <input class="scrubber-input" type="range" id="res-scrubber" min="0" max="3" step="1" value="3" aria-valuetext="32 × 32">
            </div>
            <figcaption class="t-micro" style="margin-top:8px;">
              拖动滑块体验不同分辨率下的 4 色像素池化压缩效果，悬停画布触发对角换色波。
            </figcaption>
          </figure>
        </div>

        <div class="col-7-12">
          <div class="t-micro meta-inline">
            <span class="t-mono">项目档案 ${String(idx + 1).padStart(2, "0")} / ${String(PROJECTS.length).padStart(2, "0")}</span>
            <span class="meta-sep">·</span>
            <span>${esc(p.year)}</span>
            <span class="meta-sep">·</span>
            ${trackSwatchHtml(p.track)}
          </div>
          <h1 class="t-h1" tabindex="-1" style="margin-top:10px;">${esc(p.name)}</h1>
          <p class="t-lead" style="margin-top:12px;">${esc(p.subtitle)}</p>
          <p class="t-small" style="margin-top:10px;">
            ${esc(p.role)} · ${esc(p.org)} · <strong>${esc(p.impactMetric)}</strong>
          </p>
          <p class="t-body" style="margin-top:20px;">${esc(p.summary)}</p>

          <div class="case-blocks">
            <div class="case-block">
              <h2 class="t-micro fw-700">背景与挑战</h2>
              <p class="t-body">${esc(p.challenge)}</p>
            </div>
            <div class="case-block">
              <h2 class="t-micro fw-700">核心方案</h2>
              <p class="t-body">${esc(p.solution)}</p>
            </div>
            <div class="case-block">
              <h2 class="t-micro fw-700">量化结果</h2>
              <p class="t-body fw-600">${esc(p.outcome)}</p>
            </div>
            <div class="case-block">
              <h2 class="t-micro fw-700">核心技术栈</h2>
              <p class="t-small">${esc(p.stack.join(" · "))}</p>
            </div>
          </div>

          <div class="speaker-prev-next">
            <a class="btn-text t-small u-anim" href="#/projects/${esc(prevP.id)}">← 上一个：${esc(prevP.name)}</a>
            <a class="btn-text t-small u-anim" href="#/projects">返回项目列表</a>
            <a class="btn-text t-small u-anim" href="#/projects/${esc(nextP.id)}">下一个：${esc(nextP.name)} →</a>
          </div>
        </div>
      </div>
    </section>
  `;

  const canvas = document.getElementById("detail-artwork") as HTMLCanvasElement | null;
  const scrubber = document.getElementById("res-scrubber") as HTMLInputElement | null;
  const out = document.getElementById("res-output");
  if (canvas && scrubber && out) {
    const ctrl = initArtworkCanvas(canvas, p.id, p.artwork, ctx.getMotionOn, ctx.registerCleanup);
    scrubber.addEventListener("input", () => {
      const v = Number(scrubber.value);
      const label = resLabels[v] || "32 × 32";
      out.textContent = label;
      scrubber.setAttribute("aria-valuetext", label);
      ctrl.setBlockSize(resSizes[v] || 1);
    });
  }
}

// =========================================================================
// ROUTE 5: SKILLS INTERACTIVE BLUEPRINT (#/skills)
// =========================================================================
export function renderSkills(main: HTMLElement, ctx: ViewContext): void {
  document.title = `技术架构与能力版图 — ${ctx.state.profile.name}`;

  main.innerHTML = `
    <section class="sub-sec" data-surface="sodium">
      <div class="grid">
        <p class="col-1-3 t-micro">能力版图</p>
        <div class="col-5-12">
          <h1 class="t-h1" tabindex="-1">交互式技术架构平面图</h1>
          <p class="t-body" style="margin-top:14px;">
            将七年积累的技术栈映射为 6 大功能空间。悬停或点击左侧平面图区块（或右侧目录），实时检视掌握深度、工具链与对应量化实战证明。
          </p>
        </div>
      </div>

      <div class="grid venue-grid">
        <div class="col-1-8">
          <svg class="venue-svg" id="skill-plan-svg" viewBox="0 0 40 24" shape-rendering="crispEdges" role="img" aria-label="交互式技术能力空间平面图"></svg>
          <p class="t-micro" style="margin-top:8px;">图 02 · 40×24 像素空间平面图（点击或使用 Tab 键切换各技术区块）</p>
        </div>
        <div class="col-9-12">
          <div class="venue-room-list" id="skill-zone-list">
            ${SKILL_ZONES.map(
              (z) => `
              <button type="button" class="venue-room-btn t-small" data-zone="${esc(z.id)}" aria-pressed="${ctx.state.selectedSkillId === z.id ? "true" : "false"}">
                <span class="fw-600">${esc(z.name)}</span>
                <span class="t-micro tnum">${esc(z.years)}</span>
              </button>
            `
            ).join("")}
          </div>
          <div class="venue-details" id="skill-details" aria-live="polite"></div>
        </div>
      </div>

      <div class="grid venue-info-cols">
        <div class="col-1-5">
          <h2 class="t-lead">教育背景与语言</h2>
          <p class="t-body" style="margin-top:14px;">
            <strong>同济大学 · 计算机科学与技术（工学学士）</strong><br>
            2015.09 — 2019.06 · GPA 3.82 / 4.0（专业前 8%）<br>
            连续三年获校级一等奖学金，本科毕业论文获评校级优秀毕设。英语流利（CET-6 612 分），可直接阅读英文 RFC 规范并参与跨国技术评审。
          </p>
        </div>
        <div class="col-7-12">
          <h2 class="t-lead">工程实践原则</h2>
          <ul class="access-list t-body">
            ${ENGINEERING_PRINCIPLES.map((item) => `<li>${esc(item)}</li>`).join("")}
          </ul>
        </div>
      </div>
    </section>
  `;

  const svgEl = document.getElementById("skill-plan-svg") as unknown as SVGSVGElement;
  const listBtns = Array.from(document.querySelectorAll<HTMLButtonElement>("#skill-zone-list .venue-room-btn"));
  const detailsEl = document.getElementById("skill-details") as HTMLElement;

  function updatePlan(activeId: string) {
    ctx.state.selectedSkillId = activeId;
    const shapes = SKILL_ZONES.map((z) => {
      const isSel = z.id === activeId;
      const fill = isSel ? z.fill : TOKENS.sodium;
      const textCol = isSel ? z.text : TOKENS.ink;
      const chipMarkup = z.chip
        ? `<rect x="${z.x + z.w - 3.6}" y="${z.y + 0.5}" width="3.1" height="1.6" fill="${TOKENS.paper}" stroke="${TOKENS.ink}" stroke-width="0.2"/><text x="${z.x + z.w - 2.05}" y="${z.y + 1.6}" text-anchor="middle" font-size="0.85" font-weight="700" fill="${TOKENS.ink}">${esc(z.chip)}</text>`
        : "";
      return `
        <g class="venue-room-shape" data-zone="${esc(z.id)}" tabindex="0" role="button" aria-label="${esc(z.name)}，${esc(z.level)}">
          <rect x="${z.x}" y="${z.y}" width="${z.w}" height="${z.h}" fill="${fill}" stroke="${TOKENS.ink}" stroke-width="0.35"/>
          <text x="${z.x + 1}" y="${z.y + 2.1}" font-size="1.05" font-weight="700" fill="${textCol}">${esc(z.code)}</text>
          <text x="${z.x + 1}" y="${z.y + 3.5}" font-size="0.82" font-weight="500" fill="${textCol}">${esc(z.name.slice(0, 8))}</text>
          ${chipMarkup}
        </g>
      `;
    }).join("");

    svgEl.innerHTML = `
      <rect x="0" y="0" width="40" height="24" fill="${TOKENS.sodium}"/>
      ${shapes}
      <line x1="0.5" y1="0.5" x2="39.5" y2="0.5" stroke="${TOKENS.ink}" stroke-width="0.4"/>
      <line x1="0.5" y1="0.5" x2="0.5" y2="23.5" stroke="${TOKENS.ink}" stroke-width="0.4"/>
      <line x1="39.5" y1="0.5" x2="39.5" y2="23.5" stroke="${TOKENS.ink}" stroke-width="0.4"/>
      <line x1="0.5" y1="23.5" x2="18" y2="23.5" stroke="${TOKENS.ink}" stroke-width="0.4"/>
      <line x1="20" y1="23.5" x2="39.5" y2="23.5" stroke="${TOKENS.ink}" stroke-width="0.4"/>
      <rect x="18.7" y="23.4" width="0.6" height="0.6" fill="${TOKENS.ink}"/>
      <rect x="18.2" y="22.8" width="1.6" height="0.5" fill="${TOKENS.ink}"/>
      <rect x="18.7" y="22.2" width="0.6" height="0.6" fill="${TOKENS.ink}"/>
    `;

    svgEl.querySelectorAll<SVGGElement>(".venue-room-shape").forEach((g) => {
      const zid = g.dataset.zone || SKILL_ZONES[0].id;
      g.addEventListener("mouseenter", () => updatePlan(zid));
      g.addEventListener("focus", () => updatePlan(zid));
      g.addEventListener("click", () => updatePlan(zid));
      g.addEventListener("keydown", (e) => {
        if (e.key === "Enter" || e.key === " ") {
          e.preventDefault();
          updatePlan(zid);
        }
      });
    });

    listBtns.forEach((b) => b.setAttribute("aria-pressed", b.dataset.zone === activeId ? "true" : "false"));

    const z = SKILL_ZONES.find((item) => item.id === activeId) || SKILL_ZONES[0];
    const relHtml = z.relatedProjects
      .map((pid) => projectById(pid))
      .filter((p): p is NonNullable<typeof p> => Boolean(p))
      .map((p) => `<a class="btn-text t-micro u-anim fw-600" href="#/projects/${esc(p.id)}">${esc(p.name)} →</a>`)
      .join(" ");

    detailsEl.innerHTML = `
      <div class="t-micro">${esc(z.level)} · 深耕 ${esc(z.years)}</div>
      <h2 class="t-lead" style="margin-top:6px;">${esc(z.name)}</h2>
      <p class="t-small" style="margin-top:10px;">${esc(z.summary)}</p>
      <p class="t-micro" style="margin-top:14px;opacity:0.75;">核心工具与技术栈</p>
      <p class="t-small fw-600" style="margin-top:4px;">${esc(z.tools.join(" · "))}</p>
      <p class="t-micro" style="margin-top:14px;opacity:0.75;">实战量化佐证</p>
      <p class="t-small" style="margin-top:4px;">${esc(z.proof)}</p>
      ${relHtml ? `<div style="margin-top:14px;display:flex;flex-wrap:wrap;gap:12px;">${relHtml}</div>` : ""}
    `;
  }

  listBtns.forEach((btn) => {
    const zid = btn.dataset.zone || SKILL_ZONES[0].id;
    btn.addEventListener("mouseenter", () => updatePlan(zid));
    btn.addEventListener("focus", () => updatePlan(zid));
    btn.addEventListener("click", () => updatePlan(zid));
  });

  updatePlan(ctx.state.selectedSkillId || SKILL_ZONES[0].id);
}

// =========================================================================
// ROUTE 6: PIXEL CARD MAKER (#/card)
// =========================================================================
export function renderCard(main: HTMLElement, ctx: ViewContext): void {
  const { profile, badge } = ctx.state;
  document.title = `像素名片工坊 — ${profile.name}`;

  main.innerHTML = `
    <section class="sub-sec" data-surface="ink">
      <div class="grid">
        <p class="col-1-3 t-micro">互动工坊</p>
        <div class="col-5-12">
          <h1 class="t-h1" tabindex="-1">像素个人名片工坊</h1>
          <p class="t-body t-paper" style="margin-top:14px;">
            在左侧 16 × 16 像素网格中手绘专属头像（支持镜像对称、油漆桶填充、随机生成与键盘绘制），实时预览并一键导出高清矢量 SVG 简历名片。
          </p>
        </div>
      </div>

      <div class="grid badge-layout">
        <div class="col-1-6">
          <canvas class="badge-editor-canvas" id="badge-canvas" tabindex="0" role="img" aria-label="16乘16像素名片绘制画板，支持鼠标拖拽或方向键加空格绘制"></canvas>
          <p class="t-micro badge-status" id="badge-status" aria-live="polite">第 1 行，第 1 列 · 光学白</p>
          <div class="palette-group" role="radiogroup" aria-label="九色调色板" id="badge-palette">
            ${BADGE_PALETTE.map(
              (c, idx) => `
              <button type="button" class="palette-swatch" role="radio" aria-checked="${idx === 3 ? "true" : "false"}" aria-label="颜色 ${idx + 1}：${esc(c.name)}" title="${esc(c.name)}" data-col="${esc(c.id)}" style="background-color:${c.hex};"></button>
            `
            ).join("")}
          </div>
          <div class="badge-tools" id="badge-tools">
            <button type="button" class="chip-toggle t-small" data-tool="pen" aria-pressed="true">画笔</button>
            <button type="button" class="chip-toggle t-small" data-tool="erase" aria-pressed="false">橡皮</button>
            <button type="button" class="chip-toggle t-small" data-tool="fill" aria-pressed="false">填充</button>
            <button type="button" class="chip-toggle t-small" data-tool="mirror" aria-pressed="false">左右镜像</button>
            <button type="button" class="chip-toggle t-small" id="badge-random">随机像素兽</button>
            <button type="button" class="chip-toggle t-small" id="badge-clear">清空</button>
            <button type="button" class="chip-toggle t-small" id="badge-undo">撤销</button>
          </div>
        </div>

        <div class="col-8-12">
          <figure>
            <svg class="badge-preview-svg" id="badge-preview" viewBox="0 0 320 480" shape-rendering="crispEdges" role="img" aria-label="${esc(badge.name)} 的像素名片预览"></svg>
            <figcaption class="t-micro" style="margin-top:8px;">实时预览：320 × 480 可打印矢量 SVG 个人名片</figcaption>
          </figure>

          <div class="field-group badge-name-field">
            <label class="t-micro" for="badge-name-input">名片姓名</label>
            <input class="text-input" type="text" id="badge-name-input" maxlength="16" value="${esc(badge.name)}">
          </div>
          <div class="field-group badge-name-field">
            <label class="t-micro" for="badge-sub-input">职位与坐标</label>
            <input class="text-input" type="text" id="badge-sub-input" maxlength="26" value="${esc(badge.subtitle)}">
          </div>

          <div class="badge-dl-wrap">
            <button type="button" class="btn-primary t-small" id="badge-dl-btn"><span>下载高清 SVG 名片</span></button>
          </div>
        </div>
      </div>
    </section>
  `;

  const canvas = document.getElementById("badge-canvas") as HTMLCanvasElement;
  const statusEl = document.getElementById("badge-status") as HTMLElement;
  const previewSvg = document.getElementById("badge-preview") as unknown as SVGSVGElement;
  const nameInput = document.getElementById("badge-name-input") as HTMLInputElement;
  const subInput = document.getElementById("badge-sub-input") as HTMLInputElement;
  const paletteBtns = Array.from(document.querySelectorAll<HTMLButtonElement>("#badge-palette .palette-swatch"));
  const toolBtns = Array.from(document.querySelectorAll<HTMLButtonElement>("#badge-tools [data-tool]"));

  let grid = badge.grid.split("");
  const history: string[] = [];
  let currentColor = "3";
  let mode: "pen" | "erase" | "fill" = "pen";
  let mirror = false;
  let keyR = 0;
  let keyC = 0;
  let canvasFocused = false;
  let painting = false;
  let paintModeOverride: string | null = null;

  function pushHistory() {
    history.push(grid.join(""));
    if (history.length > 24) history.shift();
  }

  function saveGrid() {
    ctx.state.badge.grid = grid.join("");
    ctx.saveState();
  }

  function drawEditor() {
    const rect = canvas.getBoundingClientRect();
    const maxPx = Math.min(rect.width || 320, 560);
    const cell = Math.max(12, Math.floor(maxPx / 16));
    const size = cell * 16;
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    if (canvas.width !== Math.round(size * dpr)) {
      canvas.width = Math.round(size * dpr);
      canvas.height = Math.round(size * dpr);
    }
    const gctx = canvas.getContext("2d");
    if (!gctx) return;
    gctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    gctx.fillStyle = TOKENS.ink;
    gctx.fillRect(0, 0, size, size);

    for (let r = 0; r < 16; r++) {
      for (let c = 0; c < 16; c++) {
        const palObj = BADGE_PALETTE[Number(grid[r * 16 + c])] || BADGE_PALETTE[1];
        gctx.fillStyle = palObj.hex;
        gctx.fillRect(c * cell + 1, r * cell + 1, cell - 1, cell - 1);
      }
    }

    if (canvasFocused) {
      gctx.strokeStyle = TOKENS.sodium;
      gctx.lineWidth = 2;
      gctx.strokeRect(keyC * cell + 2, keyR * cell + 2, cell - 4, cell - 4);
    }
  }

  function updateStatus() {
    const palObj = BADGE_PALETTE[Number(grid[keyR * 16 + keyC])] || BADGE_PALETTE[1];
    statusEl.textContent = `第 ${keyR + 1} 行，第 ${keyC + 1} 列 · ${palObj.name}`;
  }

  function drawPreview() {
    const logoLayout = layoutGlyphLines([profile.wordmark], 2);
    let logoRects = "";
    const lCellH = 2.4;
    const lCellW = lCellH * 1.25;
    const lx0 = 16;
    const ly0 = Math.round((48 - 9 * lCellH) / 2);
    for (let i = 0; i < logoLayout.cells.length; i++) {
      const cell = logoLayout.cells[i];
      logoRects += `<rect x="${(lx0 + cell.x * lCellW).toFixed(2)}" y="${(ly0 + cell.y * lCellH).toFixed(2)}" width="${lCellW}" height="${lCellH}" fill="${TOKENS.pink}"/>`;
    }

    const spriteSize = 16 * 15;
    const sx0 = (320 - spriteSize) / 2;
    const sy0 = 66;
    let spriteRects = "";
    for (let r = 0; r < 16; r++) {
      for (let c = 0; c < 16; c++) {
        const palObj = BADGE_PALETTE[Number(grid[r * 16 + c])] || BADGE_PALETTE[1];
        spriteRects += `<rect x="${sx0 + c * 15}" y="${sy0 + r * 15}" width="15" height="15" fill="${palObj.hex}"/>`;
      }
    }

    let stripRects = "";
    for (let row = 0; row < 2; row++) {
      for (let i = 0; i < 16; i++) {
        stripRects += `<rect x="${i * 20}" y="${432 + row * 24}" width="20" height="24" fill="${TRAIL_COLORS[(i + row * 3) % TRAIL_COLORS.length]}"/>`;
      }
    }

    const bName = ctx.state.badge.name || profile.name;
    const bSub = ctx.state.badge.subtitle || `${profile.title}`;
    previewSvg.innerHTML = `
      <rect x="0" y="0" width="320" height="480" fill="${TOKENS.sodium}"/>
      <rect x="0" y="0" width="320" height="48" fill="${TOKENS.ink}"/>
      ${logoRects}
      ${spriteRects}
      <text x="16" y="352" font-family="Noto Sans SC, Plus Jakarta Sans, sans-serif" font-size="25" font-weight="700" fill="${TOKENS.ink}">${esc(bName)}</text>
      <text x="16" y="382" font-family="Noto Sans SC, Plus Jakarta Sans, sans-serif" font-size="13" font-weight="500" fill="${TOKENS.ink}">${esc(bSub)}</text>
      <text x="16" y="408" font-family="JetBrains Mono, monospace" font-size="11" font-weight="500" fill="${TOKENS.ink}">${esc(profile.email)}</text>
      ${stripRects}
    `;
  }

  function paintAt(r: number, c: number, colorId: string) {
    if (r < 0 || r >= 16 || c < 0 || c >= 16) return;
    grid[r * 16 + c] = colorId;
    if (mirror) grid[r * 16 + (15 - c)] = colorId;
  }

  function floodFill(r: number, c: number, newCol: string) {
    const target = grid[r * 16 + c];
    if (target === newCol) return;
    const queue: Array<[number, number]> = [[r, c]];
    const seen = new Set<number>();
    while (queue.length > 0) {
      const pair = queue.shift();
      if (!pair) break;
      const [cr, cc] = pair;
      const k = cr * 16 + cc;
      if (cr < 0 || cr >= 16 || cc < 0 || cc >= 16 || seen.has(k) || grid[k] !== target) continue;
      seen.add(k);
      grid[k] = newCol;
      queue.push([cr - 1, cc], [cr + 1, cc], [cr, cc - 1], [cr, cc + 1]);
    }
  }

  function coordsFromEvent(e: PointerEvent) {
    const rect = canvas.getBoundingClientRect();
    const c = Math.min(15, Math.max(0, Math.floor(((e.clientX - rect.left) / rect.width) * 16)));
    const r = Math.min(15, Math.max(0, Math.floor(((e.clientY - rect.top) / rect.height) * 16)));
    return { r, c };
  }

  canvas.addEventListener("contextmenu", (e) => e.preventDefault());
  canvas.addEventListener("pointerdown", (e) => {
    e.preventDefault();
    canvas.focus();
    const { r, c } = coordsFromEvent(e);
    keyR = r;
    keyC = c;
    pushHistory();
    if (e.button === 2) {
      painting = true;
      paintModeOverride = "1";
      paintAt(r, c, "1");
    } else if (mode === "fill") {
      floodFill(r, c, currentColor);
    } else {
      painting = true;
      paintModeOverride = mode === "erase" ? "1" : currentColor;
      paintAt(r, c, paintModeOverride);
    }
    try {
      canvas.setPointerCapture(e.pointerId);
    } catch {
      // ignore
    }
    saveGrid();
    drawEditor();
    drawPreview();
    updateStatus();
  });

  canvas.addEventListener("pointermove", (e) => {
    if (!painting || !paintModeOverride) return;
    const { r, c } = coordsFromEvent(e);
    keyR = r;
    keyC = c;
    paintAt(r, c, paintModeOverride);
    saveGrid();
    drawEditor();
    drawPreview();
    updateStatus();
  });

  const stopPaint = () => {
    painting = false;
    paintModeOverride = null;
  };
  canvas.addEventListener("pointerup", stopPaint);
  canvas.addEventListener("pointercancel", stopPaint);

  canvas.addEventListener("focus", () => {
    canvasFocused = true;
    drawEditor();
    updateStatus();
  });
  canvas.addEventListener("blur", () => {
    canvasFocused = false;
    drawEditor();
  });

  function selectColor(colId: string) {
    currentColor = colId;
    paletteBtns.forEach((b) => b.setAttribute("aria-checked", b.dataset.col === colId ? "true" : "false"));
  }

  canvas.addEventListener("keydown", (e) => {
    if (e.key === "ArrowRight") keyC = Math.min(15, keyC + 1);
    else if (e.key === "ArrowLeft") keyC = Math.max(0, keyC - 1);
    else if (e.key === "ArrowDown") keyR = Math.min(15, keyR + 1);
    else if (e.key === "ArrowUp") keyR = Math.max(0, keyR - 1);
    else if (e.key === " " || e.key === "Enter") {
      e.preventDefault();
      pushHistory();
      if (mode === "fill") floodFill(keyR, keyC, currentColor);
      else paintAt(keyR, keyC, mode === "erase" ? "1" : currentColor);
      saveGrid();
      drawPreview();
    } else if (e.key === "Delete" || e.key === "Backspace") {
      e.preventDefault();
      pushHistory();
      paintAt(keyR, keyC, "1");
      saveGrid();
      drawPreview();
    } else if (e.key >= "1" && e.key <= "9") {
      selectColor(String(Number(e.key) - 1));
    } else return;
    e.preventDefault();
    drawEditor();
    updateStatus();
  });

  paletteBtns.forEach((btn) => {
    btn.addEventListener("click", () => selectColor(btn.dataset.col || "3"));
  });

  toolBtns.forEach((btn) => {
    btn.addEventListener("click", () => {
      const t = btn.dataset.tool;
      if (t === "mirror") {
        mirror = !mirror;
        btn.setAttribute("aria-pressed", mirror ? "true" : "false");
        return;
      }
      if (t === "pen" || t === "erase" || t === "fill") {
        mode = t;
        toolBtns.forEach((b) => {
          if (b.dataset.tool !== "mirror") {
            b.setAttribute("aria-pressed", b.dataset.tool === mode ? "true" : "false");
          }
        });
      }
    });
  });

  document.getElementById("badge-random")?.addEventListener("click", () => {
    pushHistory();
    const rng = makeRng(Date.now());
    const accent = String(3 + Math.floor(rng() * 6));
    const g = new Array(256).fill("1");
    for (let r = 2; r <= 13; r++) {
      for (let c = 0; c < 8; c++) {
        if (rng() < 0.42) {
          g[r * 16 + c] = accent;
          g[r * 16 + (15 - c)] = accent;
        }
      }
    }
    const eyeC = 3 + Math.floor(rng() * 4);
    g[6 * 16 + eyeC] = "0";
    g[6 * 16 + (15 - eyeC)] = "0";
    grid = g;
    saveGrid();
    drawEditor();
    drawPreview();
    updateStatus();
  });

  document.getElementById("badge-clear")?.addEventListener("click", () => {
    pushHistory();
    grid = new Array(256).fill("1");
    saveGrid();
    drawEditor();
    drawPreview();
    updateStatus();
  });

  const doUndo = () => {
    const prev = history.pop();
    if (!prev) return;
    grid = prev.split("");
    saveGrid();
    drawEditor();
    drawPreview();
    updateStatus();
  };
  document.getElementById("badge-undo")?.addEventListener("click", doUndo);

  const onKeyUndo = (e: KeyboardEvent) => {
    if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === "z") {
      e.preventDefault();
      doUndo();
    }
  };
  document.addEventListener("keydown", onKeyUndo);

  nameInput.addEventListener("input", () => {
    ctx.state.badge.name = nameInput.value.slice(0, 16);
    ctx.saveState();
    drawPreview();
  });
  subInput.addEventListener("input", () => {
    ctx.state.badge.subtitle = subInput.value.slice(0, 26);
    ctx.saveState();
    drawPreview();
  });

  document.getElementById("badge-dl-btn")?.addEventListener("click", () => {
    const ser = new XMLSerializer();
    const clone = previewSvg.cloneNode(true) as SVGSVGElement;
    clone.setAttribute("xmlns", "http://www.w3.org/2000/svg");
    clone.setAttribute("width", "320");
    clone.setAttribute("height", "480");
    const svgText = `<?xml version="1.0" encoding="UTF-8"?>\n` + ser.serializeToString(clone);
    const blob = new Blob([svgText], { type: "image/svg+xml;charset=utf-8" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `${ctx.state.badge.name || profile.name}-像素名片.svg`;
    document.body.appendChild(a);
    a.click();
    a.remove();
    window.setTimeout(() => URL.revokeObjectURL(url), 1000);
  });

  const ro = new ResizeObserver(drawEditor);
  ro.observe(canvas);
  ctx.registerCleanup(() => {
    ro.disconnect();
    document.removeEventListener("keydown", onKeyUndo);
  });

  drawEditor();
  drawPreview();
  updateStatus();
}

// =========================================================================
// ROUTE 7: CONTACT, EXPORT & ONLINE RESUME EDITOR (#/contact)
// =========================================================================
export function renderContact(main: HTMLElement, ctx: ViewContext): void {
  const { profile } = ctx.state;
  document.title = `联系与导出简历 — ${profile.name}`;

  main.innerHTML = `
    <section class="sub-sec" data-surface="sodium">
      <div class="grid">
        <p class="col-1-3 t-micro">联系与导出</p>
        <div class="col-5-12">
          <h1 class="t-h1" tabindex="-1">联系我、导出 PDF 或自定义简历</h1>
          <p class="t-body" style="margin-top:14px;">
            ${esc(profile.availability)}。你可以一键复制我的联系方式、直接打印导出传统 A4 PDF 简历，或展开下方编辑器将本网站快速替换为你的真实简历内容。
          </p>
          <div style="margin-top:24px;display:flex;flex-wrap:wrap;gap:12px;">
            <button type="button" class="btn-primary t-small" id="contact-print-pdf"><span>打印 / 导出 A4 PDF 简历</span></button>
            <button type="button" class="btn-secondary t-small" id="contact-export-json">导出简历 JSON 备份</button>
            <button type="button" class="btn-secondary t-small" id="toggle-editor-btn" aria-expanded="false">在线编辑我的简历信息</button>
          </div>
        </div>
      </div>

      <div class="grid" id="resume-editor-wrap" hidden>
        <div class="col-full">
          <div class="editor-panel">
            <div style="display:flex;flex-wrap:wrap;justify-content:space-between;align-items:center;gap:12px;">
              <div>
                <h2 class="t-lead">在线自定义简历信息</h2>
                <p class="t-micro" style="margin-top:4px;">修改后将保存在本地浏览器并立即同步至全站首页、页眉、像素名片与 A4 PDF 打印稿。</p>
              </div>
              <button type="button" class="btn-text t-micro u-anim" id="editor-reset-btn">恢复默认示例数据</button>
            </div>

            <form class="editor-fields-grid" id="profile-editor-form">
              <div class="field-group">
                <label class="t-micro" for="ed-name">你的姓名</label>
                <input class="text-input" id="ed-name" type="text" required value="${esc(profile.name)}">
              </div>
              <div class="field-group">
                <label class="t-micro" for="ed-wordmark">像素标识（建议 4–6 位英文/数字，如 LIN/26）</label>
                <input class="text-input" id="ed-wordmark" type="text" maxlength="8" required value="${esc(profile.wordmark)}">
              </div>
              <div class="field-group">
                <label class="t-micro" for="ed-title">头衔与方向</label>
                <input class="text-input" id="ed-title" type="text" required value="${esc(profile.title)}">
              </div>
              <div class="field-group">
                <label class="t-micro" for="ed-city">所在城市与办公偏好</label>
                <input class="text-input" id="ed-city" type="text" required value="${esc(profile.city)}">
              </div>
              <div class="field-group">
                <label class="t-micro" for="ed-email">电子邮箱</label>
                <input class="text-input" id="ed-email" type="email" required value="${esc(profile.email)}">
              </div>
              <div class="field-group">
                <label class="t-micro" for="ed-wechat">微信号</label>
                <input class="text-input" id="ed-wechat" type="text" value="${esc(profile.wechat)}">
              </div>
              <div class="field-group editor-field-full">
                <label class="t-micro" for="ed-availability">当前求职状态</label>
                <input class="text-input" id="ed-availability" type="text" value="${esc(profile.availability)}">
              </div>
              <div class="field-group editor-field-full">
                <label class="t-micro" for="ed-about">一句话核心个人定位</label>
                <textarea class="textarea-input" id="ed-about">${esc(profile.aboutLead)}</textarea>
              </div>
              <div class="editor-field-full" style="display:flex;flex-wrap:wrap;align-items:center;gap:16px;">
                <button type="submit" class="btn-primary t-small"><span>保存并立即应用</span></button>
                <span class="t-micro fw-600" id="editor-save-msg" aria-live="polite"></span>
              </div>
            </form>
          </div>
        </div>
      </div>

      <div class="grid contact-grid">
        <div class="col-1-5">
          <p class="t-micro" style="margin-bottom:12px;">直接联络方式</p>
          <div class="contact-list">
            <div class="contact-row">
              <div>
                <div class="t-micro">电子邮箱</div>
                <div class="t-lead t-mono" style="margin-top:2px;">${esc(profile.email)}</div>
              </div>
              <button type="button" class="chip-toggle t-micro" data-copy="${esc(profile.email)}">复制邮箱</button>
            </div>
            <div class="contact-row">
              <div>
                <div class="t-micro">微信联系</div>
                <div class="t-lead t-mono" style="margin-top:2px;">${esc(profile.wechat)}</div>
              </div>
              <button type="button" class="chip-toggle t-micro" data-copy="${esc(profile.wechat)}">复制微信</button>
            </div>
            <div class="contact-row">
              <div>
                <div class="t-micro">GitHub 主页</div>
                <div class="t-lead t-mono" style="margin-top:2px;">${esc(profile.github)}</div>
              </div>
              <button type="button" class="chip-toggle t-micro" data-copy="https://${esc(profile.github)}">复制地址</button>
            </div>
            <div class="contact-row">
              <div>
                <div class="t-micro">意向岗位</div>
                <div class="t-small fw-600" style="margin-top:4px;">${esc(profile.targetRole)}</div>
              </div>
            </div>
          </div>
        </div>

        <div class="col-7-12">
          <form class="contact-form-box" id="interview-form">
            <div>
              <p class="t-micro">快速邀约</p>
              <h2 class="t-lead" style="margin-top:4px;">发起面试沟通或项目合作意向</h2>
            </div>
            <div class="field-group">
              <label class="t-micro" for="inv-org">你的称呼与所在团队 *</label>
              <input class="text-input" id="inv-org" type="text" required placeholder="例如：张明 · 某某科技设计工程组">
            </div>
            <div class="field-group">
              <label class="t-micro" for="inv-contact">回复邮箱或联系方式 *</label>
              <input class="text-input" id="inv-contact" type="text" required placeholder="name@company.com">
            </div>
            <div class="field-group">
              <label class="t-micro" for="inv-topic">沟通主题</label>
              <select class="select-input" id="inv-topic">
                <option value="全职岗位面试邀约">全职岗位面试邀约</option>
                <option value="设计系统 / 前端架构顾问">设计系统 / 前端架构顾问</option>
                <option value="技术分享与峰会演讲邀请">技术分享与峰会演讲邀请</option>
                <option value="开源项目交流与合作">开源项目交流与合作</option>
              </select>
            </div>
            <div class="field-group">
              <label class="t-micro" for="inv-note">补充说明（可选）</label>
              <textarea class="textarea-input" id="inv-note" placeholder="可简单介绍岗位方向、项目背景或方便沟通的时间段"></textarea>
            </div>
            <div>
              <button type="submit" class="btn-primary t-small"><span>生成沟通确认回执</span></button>
            </div>
          </form>
        </div>
      </div>

      <div class="grid faq-sec" id="faq">
        <p class="col-1-3 t-micro">常见问题</p>
        <div class="col-5-12">
          <h2 class="t-h2">关于我的求职与定制说明</h2>
          <div class="faq-list">
            ${RESUME_FAQ.map(
              (item) => `
              <details class="faq-item">
                <summary class="faq-summary t-lead">
                  <span>${esc(item.q)}</span>
                  <span class="faq-icon-plus">${svgPixelIcon("plus", 16)}</span>
                  <span class="faq-icon-minus">${svgPixelIcon("minus", 16)}</span>
                </summary>
                <p class="faq-answer t-body">${esc(item.a)}</p>
              </details>
            `
            ).join("")}
          </div>
        </div>
      </div>

      <dialog class="raster-dialog" id="contact-dialog" aria-labelledby="dlg-title">
        <h2 class="t-h2" id="dlg-title">沟通回执已生成</h2>
        <p class="t-body" id="dlg-body" style="margin-top:16px;"></p>
        <div style="margin-top:24px;display:flex;gap:16px;align-items:center;">
          <button type="button" class="btn-primary btn-sm t-small" id="dlg-copy-mail"><span>复制沟通摘要</span></button>
          <button type="button" class="btn-text t-small u-anim" id="dlg-close">关闭窗口</button>
        </div>
      </dialog>
    </section>
  `;

  // Print PDF
  document.getElementById("contact-print-pdf")?.addEventListener("click", () => {
    ctx.renderPrintSheet();
    window.print();
  });

  // Export JSON
  document.getElementById("contact-export-json")?.addEventListener("click", () => {
    const payload = {
      profile: ctx.state.profile,
      stages: STAGES,
      experiences: EXPERIENCES,
      projects: PROJECTS.map(({ artwork: _art, ...rest }) => rest),
      skills: SKILL_ZONES,
    };
    const blob = new Blob([JSON.stringify(payload, null, 2)], { type: "application/json;charset=utf-8" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `${ctx.state.profile.name}-简历数据.json`;
    document.body.appendChild(a);
    a.click();
    a.remove();
    window.setTimeout(() => URL.revokeObjectURL(url), 1000);
  });

  // Copy buttons
  main.querySelectorAll<HTMLButtonElement>("[data-copy]").forEach((btn) => {
    btn.addEventListener("click", async () => {
      const val = btn.dataset.copy || "";
      const orig = btn.textContent || "复制";
      try {
        await navigator.clipboard.writeText(val);
        btn.textContent = "已复制";
        btn.setAttribute("aria-pressed", "true");
      } catch {
        btn.textContent = val;
      }
      window.setTimeout(() => {
        btn.textContent = orig;
        btn.setAttribute("aria-pressed", "false");
      }, 1800);
    });
  });

  // Toggle Resume Online Editor
  const editorWrap = document.getElementById("resume-editor-wrap") as HTMLElement;
  const toggleEditorBtn = document.getElementById("toggle-editor-btn") as HTMLButtonElement;
  toggleEditorBtn.addEventListener("click", () => {
    const nextHidden = !editorWrap.hidden;
    editorWrap.hidden = nextHidden;
    toggleEditorBtn.setAttribute("aria-expanded", nextHidden ? "false" : "true");
    toggleEditorBtn.textContent = nextHidden ? "在线编辑我的简历信息" : "收起简历编辑器";
  });

  const editorForm = document.getElementById("profile-editor-form") as HTMLFormElement;
  const saveMsg = document.getElementById("editor-save-msg") as HTMLElement;
  editorForm.addEventListener("submit", (e) => {
    e.preventDefault();
    const getVal = (id: string) => (document.getElementById(id) as HTMLInputElement | HTMLTextAreaElement).value.trim();
    ctx.state.profile = {
      ...ctx.state.profile,
      name: getVal("ed-name") || ctx.state.profile.name,
      wordmark: (getVal("ed-wordmark") || "LIN/CV").toUpperCase(),
      title: getVal("ed-title") || ctx.state.profile.title,
      city: getVal("ed-city") || ctx.state.profile.city,
      email: getVal("ed-email") || ctx.state.profile.email,
      wechat: getVal("ed-wechat") || ctx.state.profile.wechat,
      availability: getVal("ed-availability") || ctx.state.profile.availability,
      aboutLead: getVal("ed-about") || ctx.state.profile.aboutLead,
    };
    ctx.state.badge.name = ctx.state.profile.name;
    ctx.state.badge.subtitle = ctx.state.profile.title;
    ctx.saveState();
    ctx.refreshChrome();
    ctx.renderPrintSheet();
    saveMsg.textContent = "已保存并同步至全站！返回首页即可查看最新效果。";
  });

  document.getElementById("editor-reset-btn")?.addEventListener("click", () => {
    ctx.resetProfile();
    renderContact(main, ctx);
  });

  // Interview invitation dialog
  const invForm = document.getElementById("interview-form") as HTMLFormElement;
  const dlg = document.getElementById("contact-dialog") as HTMLDialogElement;
  const dlgBody = document.getElementById("dlg-body") as HTMLElement;
  const dlgClose = document.getElementById("dlg-close") as HTMLButtonElement;
  const dlgCopy = document.getElementById("dlg-copy-mail") as HTMLButtonElement;
  let lastSummary = "";

  invForm.addEventListener("submit", (e) => {
    e.preventDefault();
    const org = (document.getElementById("inv-org") as HTMLInputElement).value.trim();
    const contact = (document.getElementById("inv-contact") as HTMLInputElement).value.trim();
    const topic = (document.getElementById("inv-topic") as HTMLSelectElement).value;
    const note = (document.getElementById("inv-note") as HTMLTextAreaElement).value.trim();
    lastSummary = `收件人：${profile.name} (${profile.email})\n发起方：${org} (${contact})\n主题：${topic}\n备注：${note || "无"}`;
    dlgBody.textContent = `感谢 ${org}！本网站为纯前端静态个人简历，不会自动外发邮件。已为你整理好「${topic}」沟通摘要，你可以点击下方按钮复制摘要并直接发送至 ${profile.email}。`;
    if (typeof dlg.showModal === "function") dlg.showModal();
    else dlg.setAttribute("open", "");
    dlgClose.focus();
  });

  dlgCopy.addEventListener("click", async () => {
    try {
      await navigator.clipboard.writeText(lastSummary);
      dlgCopy.innerHTML = "<span>已复制摘要</span>";
    } catch {
      dlgCopy.innerHTML = "<span>请手动复制邮箱</span>";
    }
  });

  dlgClose.addEventListener("click", () => {
    if (typeof dlg.close === "function") dlg.close();
    else dlg.removeAttribute("open");
  });
}

// =========================================================================
// ROUTE 8: 404
// =========================================================================
export function renderNotFound(main: HTMLElement, ctx: ViewContext): void {
  document.title = `页面未找到 — ${ctx.state.profile.name}`;
  const ch = window.innerWidth >= 768 ? 14 : 8;
  main.innerHTML = `
    <section class="sub-sec" data-surface="sodium">
      <div class="grid">
        <div class="col-full">
          ${svgBitmapText("404", ch, TOKENS.ink, { className: "notfound-bitmap", ariaHidden: true, bold: true })}
          <h1 class="t-h1" tabindex="-1">该路径下暂无简历内容。</h1>
          <div style="margin-top:32px;">
            <a class="btn-primary t-small" href="#/"><span>返回简历首页</span></a>
          </div>
        </div>
      </div>
    </section>
  `;
}
