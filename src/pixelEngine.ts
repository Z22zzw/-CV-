import {
  GLYPHS,
  GLYPHS_BOLD,
  HERO_CYCLE,
  TOKENS,
  TRACKS,
  TRACK_COLORS,
  TRAIL_COLORS,
} from "./data";
import type { MatrixActivityCell, TrackId } from "./types";

export function esc(str: string | number): string {
  return String(str)
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#39;");
}

export function normText(str: string): string {
  return String(str)
    .normalize("NFD")
    .replace(/\p{Diacritic}/gu, "")
    .toLowerCase();
}

export function hashStr(s: string): number {
  let h = 2166136261;
  for (let i = 0; i < s.length; i++) {
    h ^= s.charCodeAt(i);
    h = Math.imul(h, 16777619);
  }
  return h >>> 0;
}

export function makeRng(seed: number): () => number {
  let a = seed >>> 0;
  return () => {
    a |= 0;
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

function cubicBezier(x1: number, y1: number, x2: number, y2: number): (t: number) => number {
  return (t: number) => {
    if (t <= 0) return 0;
    if (t >= 1) return 1;
    let lo = 0;
    let hi = 1;
    let u = t;
    for (let i = 0; i < 12; i++) {
      u = (lo + hi) * 0.5;
      const mu = 1 - u;
      const x = 3 * mu * mu * u * x1 + 3 * mu * u * u * x2 + u * u * u;
      if (x < t) lo = u;
      else hi = u;
    }
    const mu = 1 - u;
    return 3 * mu * mu * u * y1 + 3 * mu * u * u * y2 + u * u * u;
  };
}

const easeMorph = cubicBezier(0.7, 0, 0.3, 1);
const easeAssemble = cubicBezier(0.2, 0, 0, 1);

// Shared rAF scheduler
export const motionScheduler = (() => {
  const subs = new Set<(now: number) => void>();
  let rafId = 0;

  function tick(now: number) {
    rafId = 0;
    if (document.visibilityState === "hidden" || subs.size === 0) return;
    for (const fn of Array.from(subs)) {
      try {
        fn(now);
      } catch {
        subs.delete(fn);
      }
    }
    if (subs.size > 0) {
      rafId = window.requestAnimationFrame(tick);
    }
  }

  function ensure() {
    if (!rafId && subs.size > 0 && document.visibilityState !== "hidden") {
      rafId = window.requestAnimationFrame(tick);
    }
  }

  document.addEventListener("visibilitychange", () => {
    if (document.visibilityState === "hidden") {
      if (rafId) {
        window.cancelAnimationFrame(rafId);
        rafId = 0;
      }
    } else {
      ensure();
    }
  });

  return {
    add(fn: (now: number) => void) {
      subs.add(fn);
      ensure();
    },
    remove(fn: (now: number) => void) {
      subs.delete(fn);
      if (subs.size === 0 && rafId) {
        window.cancelAnimationFrame(rafId);
        rafId = 0;
      }
    },
  };
})();

// Bitmap glyph layout & SVG generator
export function layoutGlyphLines(
  lines: readonly string[],
  gapRows = 2,
  useBold = false
): { cols: number; rows: number; cells: Array<{ x: number; y: number }> } {
  const set = useBold ? GLYPHS_BOLD : GLYPHS;
  let maxCols = 0;
  const cells: Array<{ x: number; y: number }> = [];
  let rowOffset = 0;
  for (let l = 0; l < lines.length; l++) {
    const str = lines[l].toUpperCase();
    let colOffset = 0;
    for (let i = 0; i < str.length; i++) {
      const ch = str[i];
      const g = set[ch] || GLYPHS[ch] || set[" "];
      const w = g[0].length;
      for (let r = 0; r < 9; r++) {
        for (let c = 0; c < w; c++) {
          if (g[r][c] === "#") {
            cells.push({ x: colOffset + c, y: rowOffset + r });
          }
        }
      }
      colOffset += w + (i < str.length - 1 ? 1 : 0);
    }
    if (colOffset > maxCols) maxCols = colOffset;
    rowOffset += 9 + (l < lines.length - 1 ? gapRows : 0);
  }
  return { cols: maxCols, rows: rowOffset, cells };
}

export function svgBitmapText(
  str: string | readonly string[],
  cellH: number,
  fill = "currentColor",
  opts: {
    bold?: boolean;
    perCell?: boolean;
    fluid?: boolean;
    className?: string;
    ariaHidden?: boolean;
  } = {}
): string {
  const layout = layoutGlyphLines(Array.isArray(str) ? str : [str as string], 2, Boolean(opts.bold));
  const vbW = Math.max(5, layout.cols * 5);
  const vbH = Math.max(4, layout.rows * 4);
  let rects = "";

  if (opts.perCell) {
    for (let i = 0; i < layout.cells.length; i++) {
      const cell = layout.cells[i];
      rects += `<rect x="${cell.x * 5}" y="${cell.y * 4}" width="5" height="4" data-gx="${cell.x}" data-gy="${cell.y}"/>`;
    }
  } else {
    const rowMap = new Map<number, number[]>();
    for (let i = 0; i < layout.cells.length; i++) {
      const cell = layout.cells[i];
      const arr = rowMap.get(cell.y);
      if (arr) arr.push(cell.x);
      else rowMap.set(cell.y, [cell.x]);
    }
    rowMap.forEach((xs, y) => {
      xs.sort((a, b) => a - b);
      let start = xs[0];
      let prev = xs[0];
      for (let k = 1; k <= xs.length; k++) {
        if (k < xs.length && xs[k] === prev + 1) {
          prev = xs[k];
        } else {
          const span = prev - start + 1;
          rects += `<rect x="${start * 5}" y="${y * 4}" width="${span * 5}" height="4.04"/>`;
          if (k < xs.length) {
            start = xs[k];
            prev = xs[k];
          }
        }
      }
    });
  }

  const wAttr = opts.fluid
    ? `width="100%"`
    : `width="${layout.cols * cellH * 1.25}" height="${layout.rows * cellH}"`;
  const cls = opts.className ? ` class="${esc(opts.className)}"` : "";
  const aria = opts.ariaHidden ? ` aria-hidden="true"` : "";
  return `<svg${cls} viewBox="0 0 ${vbW} ${vbH}" ${wAttr} shape-rendering="crispEdges" fill="${fill}"${aria}>${rects}</svg>`;
}

export function svgPixelIcon(
  name: "plus" | "minus" | "check" | "arrow-right" | "tri-up" | "tri-down",
  size = 14
): string {
  const grids: Record<string, string[]> = {
    plus: ["..#..", "..#..", "#####", "..#..", "..#.."],
    minus: [".....", ".....", "#####", ".....", "....."],
    check: ["....#", "...#.", "#.#..", ".#...", "....."],
    "arrow-right": ["..#..", "...#.", "#####", "...#.", "..#.."],
    "tri-up": ["..#..", ".###.", "#####", ".....", "....."],
    "tri-down": [".....", ".....", "#####", ".###.", "..#.."],
  };
  const g = grids[name] || grids.plus;
  let rects = "";
  for (let y = 0; y < 5; y++) {
    for (let x = 0; x < 5; x++) {
      if (g[y][x] === "#") {
        rects += `<rect x="${x}" y="${y}" width="1" height="1"/>`;
      }
    }
  }
  return `<svg width="${size}" height="${size}" viewBox="0 0 5 5" shape-rendering="crispEdges" fill="currentColor" aria-hidden="true">${rects}</svg>`;
}

// Weave patterns shared by Track Cards & Poster Wall
export function weavePattern(
  type: "plus" | "cross" | "tartan" | "basket",
  x: number,
  y: number,
  phase: number
): 0 | 1 {
  if (type === "plus") {
    const px = (x + phase) % 6;
    const py = (y + phase) % 6;
    const inA = (px === 1 && py <= 2) || (py === 1 && px <= 2);
    const inB = (px === 4 && py >= 3) || (py === 4 && px >= 3);
    return inA || inB ? 1 : 0;
  }
  if (type === "cross") {
    const px = (x + phase) % 4;
    const py = (y + phase) % 4;
    return px === 1 || py === 1 ? 1 : 0;
  }
  if (type === "tartan") {
    const px = (x + phase) % 4;
    const py = (y + phase) % 4;
    return (px < 2) !== (py < 2) || (px === 1 && py === 1) ? 1 : 0;
  }
  const px = (x + phase) % 4;
  const py = (y + phase) % 4;
  const block = ((Math.floor((x + phase) / 4) + Math.floor((y + phase) / 4)) % 2) === 0;
  return block ? (py % 2 === 0 ? 1 : 0) : (px % 2 === 0 ? 1 : 0);
}

// Tooltip helper
let tipTimer = 0;

export function showTip(rect: DOMRect, text: string, immediate = false): void {
  const tipEl = document.getElementById("tip");
  if (!tipEl || !text) return;
  window.clearTimeout(tipTimer);
  const run = () => {
    tipEl.textContent = text;
    tipEl.classList.add("is-visible");
    const vw = window.innerWidth;
    const vh = window.innerHeight;
    const tw = tipEl.offsetWidth;
    const th = tipEl.offsetHeight;
    let left = rect.right + 8;
    let top = rect.top - th - 8;
    if (left + tw > vw - 8) left = Math.max(8, rect.left - tw - 8);
    if (top < 8) top = Math.min(vh - th - 8, rect.bottom + 8);
    tipEl.style.left = `${Math.round(left)}px`;
    tipEl.style.top = `${Math.round(top)}px`;
  };
  if (immediate) run();
  else tipTimer = window.setTimeout(run, 90);
}

export function hideTip(): void {
  const tipEl = document.getElementById("tip");
  window.clearTimeout(tipTimer);
  if (tipEl) tipEl.classList.remove("is-visible");
}

// Diagonal pixel wipe transition
let wipeActive = false;

export function playWipe(getMotionOn: () => boolean, onFull: () => void): void {
  const wipeCanvas = document.getElementById("wipe-canvas") as HTMLCanvasElement | null;
  if (!getMotionOn() || wipeActive || !wipeCanvas) {
    onFull();
    return;
  }
  const ctx = wipeCanvas.getContext("2d");
  if (!ctx) {
    onFull();
    return;
  }
  wipeActive = true;
  const w = window.innerWidth;
  const h = window.innerHeight;
  const dpr = Math.min(window.devicePixelRatio || 1, 2);
  wipeCanvas.width = Math.round(w * dpr);
  wipeCanvas.height = Math.round(h * dpr);
  wipeCanvas.classList.add("is-active");
  ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

  const cell = w >= 768 ? 48 : 32;
  const cols = Math.ceil(w / cell);
  const rows = Math.ceil(h / cell);
  const maxDiag = cols + rows - 2 || 1;
  const start = performance.now();
  let swapped = false;

  function step(now: number) {
    if (!ctx || !wipeCanvas) return;
    const elapsed = now - start;
    ctx.clearRect(0, 0, w, h);
    if (elapsed < 220) {
      const prog = elapsed / 220;
      const limit = prog * (maxDiag + 1);
      for (let r = 0; r < rows; r++) {
        for (let c = 0; c < cols; c++) {
          if (c + r <= limit) {
            ctx.fillStyle = TRACK_COLORS[(c + r) % 4];
            ctx.fillRect(c * cell, r * cell, cell, cell);
          }
        }
      }
    } else {
      if (!swapped) {
        swapped = true;
        onFull();
      }
      const prog = Math.min(1, (elapsed - 220) / 220);
      const limit = prog * (maxDiag + 1);
      for (let r = 0; r < rows; r++) {
        for (let c = 0; c < cols; c++) {
          if (c + r > limit) {
            ctx.fillStyle = TRACK_COLORS[(c + r) % 4];
            ctx.fillRect(c * cell, r * cell, cell, cell);
          }
        }
      }
      if (prog >= 1) {
        wipeCanvas.classList.remove("is-active");
        wipeActive = false;
        motionScheduler.remove(step);
      }
    }
  }
  motionScheduler.add(step);
}

// Cursor Pixel Trail
export function initTrail(getMotionOn: () => boolean): void {
  if (!window.matchMedia || !window.matchMedia("(pointer: fine)").matches) return;
  const trailCanvas = document.getElementById("trail-canvas") as HTMLCanvasElement | null;
  if (!trailCanvas) return;

  interface TrailCell {
    gx: number;
    gy: number;
    born: number;
    color: string;
  }

  let trailCells: TrailCell[] = [];
  let trailRunning = false;
  let trailColorIdx = 0;
  let lastTrailCellKey = "";

  function sizeTrailCanvas() {
    if (!trailCanvas) return;
    const w = window.innerWidth;
    const h = window.innerHeight;
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    trailCanvas.width = Math.round(w * dpr);
    trailCanvas.height = Math.round(h * dpr);
    const ctx = trailCanvas.getContext("2d");
    if (ctx) ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  }

  function tickTrail(now: number) {
    if (!trailCanvas) return;
    const ctx = trailCanvas.getContext("2d");
    if (!ctx) {
      trailRunning = false;
      motionScheduler.remove(tickTrail);
      return;
    }
    ctx.clearRect(0, 0, window.innerWidth, window.innerHeight);
    if (!getMotionOn()) {
      trailCells = [];
      trailRunning = false;
      motionScheduler.remove(tickTrail);
      return;
    }
    const alive: TrailCell[] = [];
    for (let i = 0; i < trailCells.length; i++) {
      const c = trailCells[i];
      const age = now - c.born;
      if (age >= 400) continue;
      alive.push(c);
      ctx.fillStyle = c.color;
      if (age < 130) {
        ctx.fillRect(c.gx * 16, c.gy * 16, 16, 16);
      } else if (age < 260) {
        ctx.fillRect(c.gx * 16 + 4, c.gy * 16 + 4, 8, 8);
      } else {
        ctx.fillRect(c.gx * 16 + 6, c.gy * 16 + 6, 4, 4);
      }
    }
    trailCells = alive;
    if (trailCells.length === 0) {
      trailRunning = false;
      motionScheduler.remove(tickTrail);
    }
  }

  sizeTrailCanvas();
  window.addEventListener("resize", sizeTrailCanvas, { passive: true });
  window.addEventListener(
    "pointermove",
    (e) => {
      if (!getMotionOn() || document.documentElement.classList.contains("menu-open")) return;
      const el = document.elementFromPoint(e.clientX, e.clientY);
      const surfEl = el && el.closest ? el.closest("[data-surface]") : null;
      const surf = surfEl ? surfEl.getAttribute("data-surface") : "sodium";
      if (surf === "ink") return;
      const gx = Math.floor(e.clientX / 16);
      const gy = Math.floor(e.clientY / 16);
      const key = `${gx},${gy}`;
      if (key === lastTrailCellKey) return;
      lastTrailCellKey = key;
      const color = TRAIL_COLORS[trailColorIdx % TRAIL_COLORS.length];
      trailColorIdx++;
      trailCells.push({ gx, gy, born: performance.now(), color });
      if (trailCells.length > 14) trailCells.shift();
      if (!trailRunning) {
        trailRunning = true;
        motionScheduler.add(tickTrail);
      }
    },
    { passive: true }
  );
}

// Hero Interactive Particle Canvas
export function initHeroCanvas(
  canvas: HTMLCanvasElement,
  captionEl: HTMLElement,
  wordmarkOverride: string,
  getMotionOn: () => boolean,
  registerCleanup: (fn: () => void) => void
): void {
  const ctx = canvas.getContext("2d");
  if (!ctx) return;

  const customFirst = wordmarkOverride.toUpperCase().replace(/[^A-Z0-9/+-]/g, "").slice(0, 6) || "LIN/26";
  const cycleItems = [
    {
      desktop: customFirst,
      mobile: customFirst.length > 4 ? [customFirst.slice(0, 4), customFirst.slice(4)] : [customFirst],
      caption: HERO_CYCLE[0].caption,
    },
    HERO_CYCLE[1],
    HERO_CYCLE[2],
  ];

  interface Particle {
    sx: number;
    sy: number;
    tx: number;
    ty: number;
    x: number;
    y: number;
    vx: number;
    vy: number;
    delay: number;
    color: string;
    sparkle: boolean;
  }

  let cssW = 0;
  let cssH = 0;
  let dpr = 1;
  let isMobile = window.innerWidth < 768;
  let cycleIdx = 0;
  let particles: Particle[] = [];
  let morphStart = 0;
  let morphDuration = 1100;
  let isAssembling = true;
  let holdTimer = 0;
  let inView = true;
  let running = false;
  let pointerX = -9999;
  let pointerY = -9999;

  function getTargetLayout(idx: number) {
    const item = cycleItems[idx];
    const lines = isMobile ? item.mobile : [item.desktop];
    const layout = layoutGlyphLines(lines, 2, true);
    const totalCols = Math.max(layout.cols, isMobile ? 31 : 39);
    const xPad = Math.floor((totalCols - layout.cols) / 2);
    return {
      totalCols,
      totalRows: isMobile ? 20 : 9,
      cells: layout.cells.map((c) => ({ x: c.x + xPad, y: c.y })),
    };
  }

  function sizeCanvas() {
    const rect = canvas.getBoundingClientRect();
    isMobile = window.innerWidth < 768;
    cssW = rect.width;
    cssH = rect.height;
    if (cssW <= 0 || cssH <= 0) return;
    dpr = Math.min(window.devicePixelRatio || 1, 2);
    canvas.width = Math.round(cssW * dpr);
    canvas.height = Math.round(cssH * dpr);
    ctx?.setTransform(dpr, 0, 0, dpr, 0, 0);
  }

  function buildParticlesForTarget(idx: number, assembleFromRandom: boolean) {
    const t = getTargetLayout(idx);
    const rng = makeRng(hashStr("hero-" + idx + "-" + Date.now()));
    const newParticles: Particle[] = [];
    const targetCells = t.cells;
    const oldParticles = particles;

    if (assembleFromRandom || oldParticles.length === 0) {
      for (let i = 0; i < targetCells.length; i++) {
        const tc = targetCells[i];
        newParticles.push({
          sx: assembleFromRandom ? rng() * t.totalCols : tc.x,
          sy: assembleFromRandom ? rng() * t.totalRows : tc.y,
          tx: tc.x,
          ty: tc.y,
          x: tc.x,
          y: tc.y,
          vx: 0,
          vy: 0,
          delay: assembleFromRandom ? rng() * 360 : 0,
          color: TOKENS.ink,
          sparkle: false,
        });
      }
      isAssembling = assembleFromRandom;
      morphDuration = 1100;
    } else {
      const count = Math.max(oldParticles.length, targetCells.length);
      for (let i = 0; i < count; i++) {
        const src = oldParticles[i % oldParticles.length];
        const dst = targetCells[i % targetCells.length];
        const isSparkle = rng() < 0.14;
        newParticles.push({
          sx: src.x,
          sy: src.y,
          tx: dst.x,
          ty: dst.y,
          x: src.x,
          y: src.y,
          vx: 0,
          vy: 0,
          delay: (dst.x / t.totalCols) * 280,
          color: isSparkle ? TRACK_COLORS[Math.floor(rng() * 4)] : TOKENS.ink,
          sparkle: isSparkle,
        });
      }
      isAssembling = false;
      morphDuration = 850;
    }
    particles = newParticles;
    morphStart = performance.now();
    captionEl.textContent = cycleItems[idx].caption;
  }

  function drawStatic() {
    sizeCanvas();
    if (!ctx || cssW <= 0) return;
    const t = getTargetLayout(0);
    const cellW = cssW / t.totalCols;
    const cellH = Math.min(cssH / t.totalRows, cellW / 1.2);
    const yOff = Math.max(0, (cssH - t.totalRows * cellH) / 2);
    ctx.fillStyle = TOKENS.sodium;
    ctx.fillRect(0, 0, cssW, cssH);
    ctx.fillStyle = TOKENS.ink;
    for (let i = 0; i < t.cells.length; i++) {
      const c = t.cells[i];
      const x0 = Math.round(c.x * cellW * dpr) / dpr;
      const y0 = Math.round((yOff + c.y * cellH) * dpr) / dpr;
      const x1 = Math.round((c.x + 1) * cellW * dpr) / dpr;
      const y1 = Math.round((yOff + (c.y + 1) * cellH) * dpr) / dpr;
      ctx.fillRect(x0, y0, x1 - x0, y1 - y0);
    }
    captionEl.textContent = cycleItems[0].caption;
  }

  function step(now: number) {
    if (!ctx) return;
    if (!getMotionOn()) {
      running = false;
      motionScheduler.remove(step);
      drawStatic();
      return;
    }
    if (cssW <= 0) sizeCanvas();
    if (cssW <= 0) return;

    const t = getTargetLayout(cycleIdx);
    const cellW = cssW / t.totalCols;
    const cellH = Math.min(cssH / t.totalRows, cellW / 1.2);
    const yOff = Math.max(0, (cssH - t.totalRows * cellH) / 2);
    const elapsed = now - morphStart;
    const easeFn = isAssembling ? easeAssemble : easeMorph;
    const repelRadius = cellW * 3.2;
    const maxDisp = 1.6;

    ctx.fillStyle = TOKENS.sodium;
    ctx.fillRect(0, 0, cssW, cssH);

    const buckets = new Map<string, Particle[]>();
    buckets.set(TOKENS.ink, []);

    for (let i = 0; i < particles.length; i++) {
      const p = particles[i];
      const localT = Math.min(1, Math.max(0, (elapsed - p.delay) / morphDuration));
      const e = easeFn(localT);
      const baseX = p.sx + (p.tx - p.sx) * e;
      const baseY = p.sy + (p.ty - p.sy) * e;

      let targetDx = 0;
      let targetDy = 0;
      if (pointerX > -5000) {
        const px = (baseX + 0.5) * cellW;
        const py = yOff + (baseY + 0.5) * cellH;
        const dx = px - pointerX;
        const dy = py - pointerY;
        const dist = Math.hypot(dx, dy);
        if (dist > 0.001 && dist < repelRadius) {
          const push = (1 - dist / repelRadius) * maxDisp;
          targetDx = (dx / dist) * push;
          targetDy = (dy / dist) * push;
        }
      }

      if (localT >= 1 && pointerX < -5000) {
        p.vx = 0;
        p.vy = 0;
        p.x = p.tx;
        p.y = p.ty;
      } else {
        p.vx = (p.vx + (targetDx - (p.x - baseX)) * 0.14) * 0.8;
        p.vy = (p.vy + (targetDy - (p.y - baseY)) * 0.14) * 0.8;
        p.x = baseX + (p.x - baseX) + p.vx;
        p.y = baseY + (p.y - baseY) + p.vy;
      }

      const col = p.sparkle && elapsed < 420 ? p.color : TOKENS.ink;
      const list = buckets.get(col);
      if (list) list.push(p);
      else buckets.set(col, [p]);
    }

    buckets.forEach((list, col) => {
      ctx.fillStyle = col;
      for (let i = 0; i < list.length; i++) {
        const p = list[i];
        const x0 = Math.round(p.x * cellW * dpr) / dpr;
        const y0 = Math.round((yOff + p.y * cellH) * dpr) / dpr;
        const x1 = Math.round((p.x + 1) * cellW * dpr) / dpr;
        const y1 = Math.round((yOff + (p.y + 1) * cellH) * dpr) / dpr;
        ctx.fillRect(x0, y0, x1 - x0, y1 - y0);
      }
    });
  }

  function scheduleNext() {
    window.clearTimeout(holdTimer);
    if (!getMotionOn() || !inView) return;
    holdTimer = window.setTimeout(() => {
      if (!getMotionOn() || !inView || document.hidden) return;
      cycleIdx = (cycleIdx + 1) % cycleItems.length;
      buildParticlesForTarget(cycleIdx, false);
      scheduleNext();
    }, 3600 + morphDuration);
  }

  function startLoop() {
    if (!getMotionOn()) {
      drawStatic();
      return;
    }
    if (!running) {
      running = true;
      motionScheduler.add(step);
    }
    scheduleNext();
  }

  function stopLoop() {
    window.clearTimeout(holdTimer);
    if (running) {
      running = false;
      motionScheduler.remove(step);
    }
  }

  sizeCanvas();
  if (getMotionOn()) {
    buildParticlesForTarget(0, true);
    startLoop();
  } else {
    drawStatic();
  }

  canvas.addEventListener("click", () => {
    cycleIdx = (cycleIdx + 1) % cycleItems.length;
    if (!getMotionOn()) {
      drawStatic();
      return;
    }
    buildParticlesForTarget(cycleIdx, false);
    scheduleNext();
  });

  if (window.matchMedia && window.matchMedia("(pointer: fine)").matches) {
    canvas.addEventListener(
      "pointermove",
      (e) => {
        const r = canvas.getBoundingClientRect();
        pointerX = e.clientX - r.left;
        pointerY = e.clientY - r.top;
      },
      { passive: true }
    );
    canvas.addEventListener("pointerleave", () => {
      pointerX = -9999;
      pointerY = -9999;
    });
  }

  const io = new IntersectionObserver(
    (entries) => {
      for (const entry of entries) {
        inView = entry.intersectionRatio >= 0.1;
        if (inView && getMotionOn()) startLoop();
        else stopLoop();
      }
    },
    { threshold: [0, 0.1] }
  );
  io.observe(canvas);

  let rTimer = 0;
  const ro = new ResizeObserver(() => {
    window.clearTimeout(rTimer);
    rTimer = window.setTimeout(() => {
      const wasMob = isMobile;
      sizeCanvas();
      if (!getMotionOn()) drawStatic();
      else if (wasMob !== isMobile) buildParticlesForTarget(cycleIdx, false);
    }, 150);
  });
  ro.observe(canvas);

  const onMotionChange = () => {
    if (getMotionOn()) {
      cycleIdx = 0;
      buildParticlesForTarget(0, true);
      startLoop();
    } else {
      stopLoop();
      drawStatic();
    }
  };
  window.addEventListener("raster:motionchange", onMotionChange);

  registerCleanup(() => {
    stopLoop();
    io.disconnect();
    ro.disconnect();
    window.clearTimeout(rTimer);
    window.removeEventListener("raster:motionchange", onMotionChange);
  });
}

// 32x32 Pixel Artwork Canvas with Assemble, Hover Palette Swap & Resolution Scrubber
export function initArtworkCanvas(
  canvas: HTMLCanvasElement,
  artworkId: string,
  artwork: { pal: [string, string, string, string]; rows: string[] },
  getMotionOn: () => boolean,
  registerCleanup: (fn: () => void) => void,
  opts: { blockSize?: number; skipAssemble?: boolean } = {}
): { setBlockSize: (size: number) => void } {
  const rows = artwork.rows;
  const pal = artwork.pal;

  let blockSize = opts.blockSize || 1;
  let currentGrid = poolGrid(rows, blockSize);
  let prevGrid = currentGrid;
  let assembled = !getMotionOn() || Boolean(opts.skipAssemble);
  let assembleStart = 0;
  let waveStart = 0;
  let waveDir = 0;
  let swapped = false;
  let sweepActive = false;
  let sweepStart = 0;
  let animActive = false;
  let lastSize = 0;

  const rng = makeRng(hashStr(artworkId));
  const fgIndices: number[] = [];
  for (let y = 0; y < 32; y++) {
    for (let x = 0; x < 32; x++) {
      if (currentGrid[y][x] !== "0") fgIndices.push(y * 32 + x);
    }
  }
  for (let i = fgIndices.length - 1; i > 0; i--) {
    const j = Math.floor(rng() * (i + 1));
    const tmp = fgIndices[i];
    fgIndices[i] = fgIndices[j];
    fgIndices[j] = tmp;
  }
  const orderRank = new Int16Array(1024).fill(-1);
  fgIndices.forEach((pos, idx) => {
    orderRank[pos] = idx;
  });

  function poolGrid(srcRows: string[], bSize: number): string[] {
    if (bSize <= 1) return srcRows;
    const out: string[] = [];
    for (let y = 0; y < 32; y += bSize) {
      const blockRows: string[] = Array.from({ length: bSize }, () => "");
      for (let x = 0; x < 32; x += bSize) {
        const counts = [0, 0, 0, 0];
        for (let dy = 0; dy < bSize; dy++) {
          const r = srcRows[y + dy];
          for (let dx = 0; dx < bSize; dx++) {
            counts[Number(r[x + dx]) || 0]++;
          }
        }
        let bestIdx = 0;
        let bestCount = -1;
        for (let c = 0; c < 4; c++) {
          if (counts[c] > bestCount) {
            bestCount = counts[c];
            bestIdx = c;
          }
        }
        const ch = String(bestIdx);
        for (let dy = 0; dy < bSize; dy++) {
          blockRows[dy] += ch.repeat(bSize);
        }
      }
      for (let dy = 0; dy < bSize; dy++) out.push(blockRows[dy]);
    }
    return out;
  }

  function sizeCanvas(): boolean {
    const rect = canvas.getBoundingClientRect();
    const cssSize = Math.round(rect.width);
    if (cssSize <= 0 || cssSize === lastSize) return cssSize > 0;
    lastSize = cssSize;
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    canvas.width = Math.round(cssSize * dpr);
    canvas.height = Math.round(cssSize * dpr);
    const ctx = canvas.getContext("2d");
    if (ctx) ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    return true;
  }

  function drawFrame(now: number) {
    const ctx = canvas.getContext("2d");
    if (!ctx || lastSize <= 0) return;
    const size = lastSize;
    const cell = Math.floor(size / 32);
    const gridPx = cell * 32;
    const ox = Math.floor((size - gridPx) / 2);
    const oy = Math.floor((size - gridPx) / 2);

    ctx.fillStyle = pal[0];
    ctx.fillRect(0, 0, size, size);

    let assembleLimit = fgIndices.length;
    if (!assembled) {
      const elapsed = now - assembleStart;
      const p = Math.min(1, Math.max(0, elapsed / 600));
      assembleLimit = Math.floor(p * fgIndices.length);
      if (p >= 1) assembled = true;
    }

    let waveElapsed = -1;
    let waveDone = true;
    if (waveDir !== 0) {
      waveElapsed = now - waveStart;
      if (waveElapsed < 320) waveDone = false;
      else {
        swapped = waveDir === 1;
        waveDir = 0;
      }
    }

    let sweepElapsed = -1;
    let sweepDone = true;
    if (sweepActive) {
      sweepElapsed = now - sweepStart;
      if (sweepElapsed < 200) sweepDone = false;
      else sweepActive = false;
    }

    for (let y = 0; y < 32; y++) {
      let runStart = 0;
      let runIdx = -1;
      for (let x = 0; x <= 32; x++) {
        let idx = 0;
        if (x < 32) {
          const useOld = sweepActive && !sweepDone && ((x + y) / 62) * 200 > sweepElapsed;
          const srcGrid = useOld ? prevGrid : currentGrid;
          const raw = Number(srcGrid[y][x]) || 0;
          if (!assembled && raw !== 0) {
            const rank = orderRank[y * 32 + x];
            idx = rank < assembleLimit ? raw : 0;
          } else {
            idx = raw;
          }
          let isSwapped = swapped;
          if (waveDir !== 0) {
            const threshold = ((x + y) / 62) * 320;
            isSwapped = waveDir === 1 ? waveElapsed >= threshold : waveElapsed < threshold;
          }
          if (isSwapped && (idx === 0 || idx === 1)) {
            idx = idx === 0 ? 1 : 0;
          }
        }
        if (x === 0) {
          runIdx = idx;
          runStart = 0;
        } else if (x === 32 || idx !== runIdx) {
          if (runIdx !== 0 || swapped || waveDir !== 0) {
            ctx.fillStyle = pal[runIdx];
            ctx.fillRect(ox + runStart * cell, oy + y * cell, (x - runStart) * cell, cell);
          }
          runStart = x;
          runIdx = idx;
        }
      }
    }

    if (assembled && waveDone && sweepDone) {
      animActive = false;
      motionScheduler.remove(drawFrame);
    }
  }

  function startAnim() {
    if (!animActive) {
      animActive = true;
      motionScheduler.add(drawFrame);
    }
  }

  function renderImmediate() {
    if (sizeCanvas()) drawFrame(performance.now());
  }

  const io = new IntersectionObserver(
    (entries) => {
      for (const entry of entries) {
        if (entry.isIntersecting) {
          io.disconnect();
          sizeCanvas();
          if (!getMotionOn() || opts.skipAssemble) {
            assembled = true;
            drawFrame(performance.now());
          } else {
            assembled = false;
            assembleStart = performance.now();
            startAnim();
          }
        }
      }
    },
    { threshold: 0.25 }
  );
  io.observe(canvas);

  let rTimer = 0;
  const ro = new ResizeObserver(() => {
    window.clearTimeout(rTimer);
    rTimer = window.setTimeout(() => {
      const prev = lastSize;
      sizeCanvas();
      if (lastSize !== prev) drawFrame(performance.now());
    }, 150);
  });
  ro.observe(canvas);

  const hoverTarget = canvas.closest("a") || canvas;
  if (window.matchMedia && window.matchMedia("(hover: hover)").matches) {
    const triggerSwap = (toSwapped: boolean) => {
      if (!getMotionOn()) {
        swapped = toSwapped;
        waveDir = 0;
        drawFrame(performance.now());
        return;
      }
      waveDir = toSwapped ? 1 : -1;
      waveStart = performance.now();
      startAnim();
    };
    hoverTarget.addEventListener("mouseenter", () => triggerSwap(true));
    hoverTarget.addEventListener("mouseleave", () => triggerSwap(false));
    hoverTarget.addEventListener("focusin", () => triggerSwap(true));
    hoverTarget.addEventListener("focusout", () => triggerSwap(false));
  }

  const onMotionChange = () => {
    if (!getMotionOn()) {
      assembled = true;
      sweepActive = false;
      waveDir = 0;
      swapped = false;
      renderImmediate();
    }
  };
  window.addEventListener("raster:motionchange", onMotionChange);

  registerCleanup(() => {
    io.disconnect();
    ro.disconnect();
    window.clearTimeout(rTimer);
    motionScheduler.remove(drawFrame);
    window.removeEventListener("raster:motionchange", onMotionChange);
  });

  window.requestAnimationFrame(renderImmediate);

  return {
    setBlockSize(newSize: number) {
      if (newSize === blockSize) return;
      prevGrid = currentGrid;
      blockSize = newSize;
      currentGrid = poolGrid(rows, blockSize);
      if (!getMotionOn()) {
        sweepActive = false;
        drawFrame(performance.now());
      } else {
        sweepActive = true;
        sweepStart = performance.now();
        startAnim();
      }
    },
  };
}

// 600-cell Annual Engineering & Creative Activity Pixel Matrix
export function buildActivityMatrix(
  container: HTMLElement,
  getMotionOn: () => boolean,
  registerCleanup: (fn: () => void) => void
): void {
  const total = 600;
  const isMobile = window.innerWidth < 768;
  const cols = isMobile ? 20 : 40;
  const rows = Math.ceil(total / cols);
  const gap = window.innerWidth >= 1024 ? 2 : 1;
  const cell = 10;
  const step = cell + gap;
  const vbW = cols * step - gap;
  const vbH = rows * step - gap;

  const breakdown: Array<{ id: TrackId; count: number; color: string; label: string; sample: string }> = [
    { id: "systems", count: 188, color: TOKENS.blue, label: "工程架构与性能治理", sample: "构建提速 · 帧预算监控 · WASM 集成" },
    { id: "render", count: 146, color: TOKENS.pink, label: "图形与 Canvas 渲染", sample: "WebGL2 管线 · 四叉树索引 · 抖动滤镜" },
    { id: "interface", count: 132, color: TOKENS.green, label: "设计系统与无障碍", sample: "Token 同步 · WCAG 审计 · 组件文档" },
    { id: "craft", count: 68, color: TOKENS.lavender, label: "开源维护与技术分享", sample: "GridGlyph 发版 · 内部训练营 · 演讲" },
  ];

  const activeTotal = breakdown.reduce((acc, item) => acc + item.count, 0);
  const restTotal = total - activeTotal;

  const cellsMeta: MatrixActivityCell[] = [];
  let cursor = 0;
  breakdown.forEach((b) => {
    for (let k = 0; k < b.count; k++) {
      const idx = cursor++;
      cellsMeta.push({
        idx,
        track: b.id,
        color: b.color,
        label: `第 ${idx + 1} 单元 / ${total} · ${b.label}（${b.sample}）`,
      });
    }
  });
  while (cursor < total) {
    const idx = cursor++;
    cellsMeta.push({
      idx,
      track: "rest",
      color: TOKENS.sodium,
      label: `第 ${idx + 1} 单元 / ${total} · 休整、阅读与沉淀留白`,
    });
  }

  let rects = "";
  for (let i = 0; i < total; i++) {
    const c = i % cols;
    const r = Math.floor(i / cols);
    const x = c * step;
    const y = r * step;
    rects += `<rect data-ci="${i}" x="${x + 0.5}" y="${y + 0.5}" width="${cell - 1}" height="${cell - 1}" fill="${TOKENS.sodium}" stroke="${TOKENS.ink}" stroke-width="1"/>`;
  }

  container.innerHTML = `
    <figure class="capacity-fig">
      <div class="capacity-svg-wrap" tabindex="0" role="img" aria-label="年度工程投入像素矩阵：共 ${total} 个工作单元，其中 ${activeTotal} 个高密度研发与创作单元，${restTotal} 个休整留白。支持鼠标悬停或键盘方向键逐格查看。">
        <svg class="capacity-svg" viewBox="0 0 ${vbW} ${vbH}" shape-rendering="crispEdges" aria-hidden="true">${rects}<rect id="cap-focus-ring" x="0" y="0" width="${cell}" height="${cell}" fill="none" stroke="${TOKENS.ink}" stroke-width="2" visibility="hidden"/></svg>
      </div>
      <figcaption class="t-micro" style="margin-top:10px;">图 01 · 过去 12 个月工程与创作单元分布（共 ${total} 格，支持悬停与方向键检视）</figcaption>
      <ul class="capacity-legend t-micro">
        ${breakdown.map((b) => `<li class="legend-item"><span class="legend-swatch" style="background:${b.color}"></span>${esc(b.label)} · ${b.count} 单元</li>`).join("")}
        <li class="legend-item"><span class="legend-swatch" style="background:${TOKENS.sodium}"></span>阅读与留白 · ${restTotal} 单元</li>
      </ul>
    </figure>
  `;

  const svg = container.querySelector(".capacity-svg") as SVGSVGElement;
  const wrap = container.querySelector(".capacity-svg-wrap") as HTMLElement;
  const focusRing = svg.querySelector("#cap-focus-ring") as SVGRectElement;
  const rectEls = Array.from(svg.querySelectorAll("rect[data-ci]"));
  let filledCount = 0;

  function paintCell(i: number) {
    const m = cellsMeta[i];
    const el = rectEls[i];
    if (!el) return;
    if (m.track === "rest" || i >= filledCount) {
      el.setAttribute("fill", TOKENS.sodium);
      el.setAttribute("stroke", TOKENS.ink);
      el.setAttribute("stroke-width", "1");
    } else {
      el.setAttribute("fill", m.color);
      el.removeAttribute("stroke");
    }
  }

  function fillImmediate() {
    filledCount = activeTotal;
    for (let i = 0; i < total; i++) paintCell(i);
  }

  let fillRunning = false;
  function tickFill() {
    const nextEnd = Math.min(activeTotal, filledCount + 9);
    for (let i = filledCount; i < nextEnd; i++) {
      filledCount = i + 1;
      paintCell(i);
    }
    if (filledCount >= activeTotal) {
      fillRunning = false;
      motionScheduler.remove(tickFill);
    }
  }

  if (!getMotionOn()) {
    fillImmediate();
  } else {
    const io = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (entry.isIntersecting) {
            io.disconnect();
            if (!getMotionOn()) fillImmediate();
            else if (!fillRunning) {
              fillRunning = true;
              motionScheduler.add(tickFill);
            }
          }
        }
      },
      { threshold: 0.25 }
    );
    io.observe(svg);
    registerCleanup(() => {
      io.disconnect();
      motionScheduler.remove(tickFill);
    });
  }

  svg.addEventListener("pointermove", (e) => {
    const target = e.target as Element | null;
    const rectEl = target?.closest("rect[data-ci]") as SVGRectElement | null;
    if (!rectEl) {
      hideTip();
      return;
    }
    const idx = Number(rectEl.dataset.ci);
    showTip(rectEl.getBoundingClientRect(), cellsMeta[idx].label, false);
  });
  svg.addEventListener("pointerleave", hideTip);

  let keyIdx = 0;
  const showKeyCell = () => {
    const c = keyIdx % cols;
    const r = Math.floor(keyIdx / cols);
    focusRing.setAttribute("x", String(c * step - 1));
    focusRing.setAttribute("y", String(r * step - 1));
    focusRing.setAttribute("width", String(cell + 2));
    focusRing.setAttribute("height", String(cell + 2));
    focusRing.setAttribute("visibility", "visible");
    showTip(rectEls[keyIdx].getBoundingClientRect(), cellsMeta[keyIdx].label, true);
  };

  wrap.addEventListener("focus", showKeyCell);
  wrap.addEventListener("blur", () => {
    focusRing.setAttribute("visibility", "hidden");
    hideTip();
  });
  wrap.addEventListener("keydown", (e) => {
    if (e.key === "ArrowRight") keyIdx = Math.min(total - 1, keyIdx + 1);
    else if (e.key === "ArrowLeft") keyIdx = Math.max(0, keyIdx - 1);
    else if (e.key === "ArrowDown") keyIdx = Math.min(total - 1, keyIdx + cols);
    else if (e.key === "ArrowUp") keyIdx = Math.max(0, keyIdx - cols);
    else return;
    e.preventDefault();
    showKeyCell();
  });
}

// Default 16x16 sprite for Pixel Card Maker (uses Craft heart motif)
export function defaultBadgeGrid(): string {
  const g = new Array(256).fill("1");
  const heart = TRACKS[3].bitmap.slice(5, 14);
  for (let r = 0; r < heart.length; r++) {
    for (let c = 0; c < 9; c++) {
      if (heart[r][c] === "1") {
        g[(r + 4) * 16 + (c + 3)] = "3";
      }
    }
  }
  return g.join("");
}
