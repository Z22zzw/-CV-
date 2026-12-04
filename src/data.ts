import type {
  CareerStage,
  ExperienceItem,
  FaqItem,
  PosterChipGroup,
  ProjectItem,
  ResumeProfile,
  SkillZone,
  TrackId,
  TrackItem,
} from "./types";

export const TOKENS = {
  sodium: "#ECEFF4",
  ink: "#090B10",
  paper: "#FFFFFF",
  blue: "#0057FF",
  pink: "#38BDF8",
  green: "#10B981",
  lavender: "#6366F1",
  coral: "#EA580C",
  mint: "#14B8A6",
  gold: "#F59E0B",
  vermilion: "#0EA5E9",
} as const;

export const TRACK_COLORS = [
  TOKENS.blue,
  TOKENS.pink,
  TOKENS.lavender,
  TOKENS.green,
] as const;

export const TRAIL_COLORS = [
  TOKENS.blue,
  TOKENS.pink,
  TOKENS.green,
  TOKENS.lavender,
  TOKENS.vermilion,
  TOKENS.mint,
] as const;

export const BADGE_PALETTE = [
  { id: "0", name: "曜石黑", hex: TOKENS.ink },
  { id: "1", name: "光学白", hex: TOKENS.paper },
  { id: "2", name: "钛银灰", hex: TOKENS.sodium },
  { id: "3", name: "极光蓝", hex: TOKENS.blue },
  { id: "4", name: "量子青", hex: TOKENS.vermilion },
  { id: "5", name: "信号绿", hex: TOKENS.green },
  { id: "6", name: "深空靛", hex: TOKENS.lavender },
  { id: "7", name: "精密琥珀", hex: TOKENS.coral },
  { id: "8", name: "冰川青", hex: TOKENS.pink },
] as const;

export const NAV_ITEMS = [
  { label: "概览", href: "#/" },
  { label: "履历", href: "#/experience" },
  { label: "项目", href: "#/projects" },
  { label: "技能", href: "#/skills" },
  { label: "名片", href: "#/card" },
] as const;

export const DEFAULT_PROFILE: ResumeProfile = {
  wordmark: "LIN/CV",
  name: "林深",
  enName: "LIN SHEN",
  title: "高级前端架构师 · 创意交互工程师",
  city: "上海 · 支持混合办公与远程",
  availability: "开放资深前端架构 / 创意技术负责人机会",
  careerStartISO: "2019-07-01T09:00:00+08:00",
  yearsLabel: "2019 — 2026 · 7 年工程实践",
  email: "linshen.dev@example.com",
  wechat: "LinShen_PixelDev",
  github: "github.com/linshen-raster",
  phone: "+86 138-0000-2026",
  targetRole: "资深前端架构师 / 设计工程负责人 / 创意技术总监",
  aboutLead:
    "我专注于构建克制、锐利且经得起时间检验的界面系统：让每一个像素、每一帧交互动画与每一毫秒的渲染预算都有据可依。",
  aboutP1:
    "过去七年，我始终站在设计与工程的交汇处。既带队落地过服务 48 条业务线的多端设计系统，也手写过 120fps 的 Canvas/WebGL 数据画布与底层性能治理方案。对我而言，优秀的界面不是视觉特效的堆砌，而是信息密度、响应速度与无障碍体验的精密平衡。",
  aboutP2:
    "我习惯先写清架构文档与边界约束，再落笔写代码。热爱用最少的代码解决复杂问题，在团队中积极推动自动化视觉回归测试、性能基线守卫以及前端工程文化建设，希望与同样在意细节的团队共创下一代数字产品。",
  heroSplit: [
    { left: "", right: "从 2019 年写下第一行生产渲染引擎至今，" },
    { left: "专注界面架构、设计系统", right: "与 8.3ms 帧预算内的极致交互" },
    { left: "七年全链路实战", right: "横跨图形渲染、前端基建与创意工具" },
    { left: "服务 180 万+ 活跃用户", right: "把复杂工程沉淀为清晰、可感的体验" },
  ],
  heroFinal: "期待与你共建下一款好产品。",
};

export const HERO_CYCLE = [
  { desktop: "LIN/26", mobile: ["LIN/", "26"], caption: "个人像素简历 · 点击画布切换视角" },
  { desktop: "07+YR", mobile: ["07+", "YRS"], caption: "七年一线前端架构与交互研发" },
  { desktop: "24PRJ", mobile: ["24", "PRJ"], caption: "二十四个商业交付与开源代表作" },
] as const;

export const GLYPHS: Record<string, string[]> = {
  "0": [".#####.", "#.....#", "#....##", "#...#.#", "#..#..#", "#.#...#", "##....#", "#.....#", ".#####."],
  "1": ["...#...", "..##...", ".#.#...", "...#...", "...#...", "...#...", "...#...", "...#...", ".#####."],
  "2": [".#####.", "#.....#", "......#", ".....#.", "...##..", "..#....", ".#.....", "#......", "#######"],
  "3": [".#####.", "#.....#", "......#", "......#", "..####.", "......#", "......#", "#.....#", ".#####."],
  "4": ["....##.", "...#.#.", "..#..#.", ".#...#.", "#....#.", "#######", ".....#.", ".....#.", ".....#."],
  "5": ["#######", "#......", "#......", "######.", "......#", "......#", "......#", "#.....#", ".#####."],
  "6": ["..####.", ".#.....", "#......", "#......", "######.", "#.....#", "#.....#", "#.....#", ".#####."],
  "7": ["#######", "......#", ".....#.", "....#..", "...#...", "...#...", "..#....", "..#....", "..#...."],
  "8": [".#####.", "#.....#", "#.....#", "#.....#", ".#####.", "#.....#", "#.....#", "#.....#", ".#####."],
  "9": [".#####.", "#.....#", "#.....#", "#.....#", ".######", "......#", "......#", ".....#.", ".####.."],
  "/": ["....##", "....#.", "....#.", "...#..", "...#..", "..#...", "..#...", ".#....", "##...."],
  "-": [".....", ".....", ".....", ".....", "#####", ".....", ".....", ".....", "....."],
  "+": [".....", ".....", "..#..", "..#..", "#####", "..#..", "..#..", ".....", "....."],
  ":": [".", ".", "#", ".", ".", ".", "#", ".", "."],
  ".": [".", ".", ".", ".", ".", ".", ".", ".", "#"],
  " ": ["...", "...", "...", "...", "...", "...", "...", "...", "..."],
  A: ["..###..", ".#...#.", "#.....#", "#.....#", "#.....#", "#######", "#.....#", "#.....#", "#.....#"],
  B: ["######.", "#.....#", "#.....#", "#.....#", "######.", "#.....#", "#.....#", "#.....#", "######."],
  C: [".#####.", "#.....#", "#......", "#......", "#......", "#......", "#......", "#.....#", ".#####."],
  D: ["#####..", "#....#.", "#.....#", "#.....#", "#.....#", "#.....#", "#.....#", "#....#.", "#####.."],
  E: ["#######", "#......", "#......", "#......", "######.", "#......", "#......", "#......", "#######"],
  F: ["#######", "#......", "#......", "#......", "######.", "#......", "#......", "#......", "#......"],
  G: [".#####.", "#.....#", "#......", "#......", "#..####", "#.....#", "#.....#", "#.....#", ".#####."],
  H: ["#.....#", "#.....#", "#.....#", "#.....#", "#######", "#.....#", "#.....#", "#.....#", "#.....#"],
  I: [".#####.", "...#...", "...#...", "...#...", "...#...", "...#...", "...#...", "...#...", ".#####."],
  J: ["..#####", ".....#.", ".....#.", ".....#.", ".....#.", ".....#.", "#....#.", "#....#.", ".####.."],
  K: ["#....#.", "#...#..", "#..#...", "#.#....", "##.....", "#.#....", "#..#...", "#...#..", "#....#."],
  L: ["#......", "#......", "#......", "#......", "#......", "#......", "#......", "#......", "#######"],
  M: ["#.....#", "##...##", "#.#.#.#", "#..#..#", "#.....#", "#.....#", "#.....#", "#.....#", "#.....#"],
  N: ["#.....#", "##....#", "#.#...#", "#..#..#", "#...#.#", "#....##", "#.....#", "#.....#", "#.....#"],
  O: [".#####.", "#.....#", "#.....#", "#.....#", "#.....#", "#.....#", "#.....#", "#.....#", ".#####."],
  P: ["######.", "#.....#", "#.....#", "#.....#", "######.", "#......", "#......", "#......", "#......"],
  Q: [".#####.", "#.....#", "#.....#", "#.....#", "#.....#", "#.....#", "#..#..#", "#...#.#", ".####.#"],
  R: ["######.", "#.....#", "#.....#", "#.....#", "######.", "#...#..", "#....#.", "#.....#", "#.....#"],
  S: [".#####.", "#.....#", "#......", "#......", ".#####.", "......#", "......#", "#.....#", ".#####."],
  T: ["#######", "...#...", "...#...", "...#...", "...#...", "...#...", "...#...", "...#...", "...#..."],
  U: ["#.....#", "#.....#", "#.....#", "#.....#", "#.....#", "#.....#", "#.....#", "#.....#", ".#####."],
  V: ["#.....#", "#.....#", "#.....#", "#.....#", "#.....#", ".#...#.", ".#...#.", "..#.#..", "...#..."],
  W: ["#.....#", "#.....#", "#.....#", "#.....#", "#.....#", "#..#..#", "#.#.#.#", "##...##", "#.....#"],
  X: ["#.....#", "#.....#", ".#...#.", "..#.#..", "...#...", "..#.#..", ".#...#.", "#.....#", "#.....#"],
  Y: ["#.....#", "#.....#", ".#...#.", "..#.#..", "...#...", "...#...", "...#...", "...#...", "...#..."],
  Z: ["#######", "......#", ".....#.", "....#..", "...#...", "..#....", ".#.....", "#......", "#######"],
};

export const GLYPHS_BOLD: Record<string, string[]> = {
  "0": [".#####.", "#######", "##...##", "##..###", "##.#.##", "###..##", "##...##", "#######", ".#####."],
  "1": ["...##..", "..###..", ".####..", "...##..", "...##..", "...##..", "...##..", "#######", "#######"],
  "2": [".#####.", "#######", "##...##", "....###", "..####.", ".###...", "##.....", "#######", "#######"],
  "3": [".#####.", "#######", ".....##", "..####.", "..####.", ".....##", "##...##", "#######", ".#####."],
  "4": ["....##.", "...###.", "..####.", ".##.##.", "##..##.", "#######", "#######", "....##.", "....##."],
  "5": ["#######", "#######", "##.....", "######.", "#######", ".....##", "##...##", "#######", ".#####."],
  "6": ["..####.", ".######", "##.....", "######.", "#######", "##...##", "##...##", "#######", ".#####."],
  "7": ["#######", "#######", ".....##", "....##.", "...##..", "..##...", "..##...", "..##...", "..##..."],
  "8": [".#####.", "#######", "##...##", ".#####.", ".#####.", "##...##", "##...##", "#######", ".#####."],
  "9": [".#####.", "#######", "##...##", "##...##", "#######", ".######", ".....##", "######.", ".#####."],
  "/": ["....##", "....##", "...##.", "...##.", "..##..", "..##..", ".##...", "##....", "##...."],
  "-": [".....", ".....", ".....", "#####", "#####", ".....", ".....", ".....", "....."],
  "+": [".....", "..##.", "..##.", "#####", "#####", "..##.", "..##.", ".....", "....."],
  ":": [".", ".", "#", "#", ".", ".", "#", "#", "."],
  ".": [".", ".", ".", ".", ".", ".", ".", "#", "#"],
  " ": ["...", "...", "...", "...", "...", "...", "...", "...", "..."],
  A: ["..###..", ".#####.", "##...##", "##...##", "#######", "#######", "##...##", "##...##", "##...##"],
  C: [".#####.", "#######", "##.....", "##.....", "##.....", "##.....", "##.....", "#######", ".#####."],
  D: ["#####..", "######.", "##...##", "##...##", "##...##", "##...##", "##...##", "######.", "#####.."],
  E: ["#######", "#######", "##.....", "######.", "######.", "##.....", "##.....", "#######", "#######"],
  I: ["#######", "#######", "..###..", "..###..", "..###..", "..###..", "..###..", "#######", "#######"],
  J: ["..#####", "..#####", "....##.", "....##.", "....##.", "....##.", "##..##.", "######.", ".####.."],
  L: ["##.....", "##.....", "##.....", "##.....", "##.....", "##.....", "##.....", "#######", "#######"],
  N: ["##...##", "###..##", "####.##", "##.####", "##..###", "##...##", "##...##", "##...##", "##...##"],
  P: ["######.", "#######", "##...##", "##...##", "#######", "######.", "##.....", "##.....", "##....."],
  R: ["######.", "#######", "##...##", "##...##", "#######", "##.##..", "##..##.", "##...##", "##...##"],
  S: [".#####.", "#######", "##.....", ".#####.", "..#####", ".....##", "##...##", "#######", ".#####."],
  T: ["#######", "#######", "..###..", "..###..", "..###..", "..###..", "..###..", "..###..", "..###.."],
  V: ["##...##", "##...##", "##...##", "##...##", "##...##", ".##.##.", ".##.##.", "..###..", "...#..."],
  Y: ["##...##", "##...##", ".##.##.", "..###..", "..###..", "..###..", "..###..", "..###..", "..###.."],
};

export const TRACKS: TrackItem[] = [
  {
    id: "render",
    label: "图形渲染",
    shortEn: "RENDER",
    bg: TOKENS.pink,
    fg: TOKENS.ink,
    chipBg: TOKENS.pink,
    chipFg: TOKENS.ink,
    desc: "WebGL / Canvas 120fps 高帧率渲染、可视化引擎、像素抖动算法与实时图形编辑器。",
    weaveType: "plus",
    panelColA: "#0F172A",
    panelColB: "#38BDF8",
    panelBand: "#E0F2FE",
    bitmap: [
      "000000000", "000000000", "000000000", "000000000",
      "001111100", "010000010", "100000001", "000000000",
      "000000000", "000000000", "100000001", "010000010",
      "001111100", "000000000", "000000000", "000000000", "000000000",
    ],
  },
  {
    id: "interface",
    label: "界面系统",
    shortEn: "INTERFACE",
    bg: TOKENS.green,
    fg: TOKENS.ink,
    chipBg: TOKENS.green,
    chipFg: TOKENS.ink,
    desc: "跨端设计系统、Design Tokens 治理、中文字体排印、WCAG AA 无障碍与微交互规范。",
    weaveType: "cross",
    panelColA: "#062C22",
    panelColB: "#34D399",
    panelBand: "#D1FAE5",
    bitmap: [
      "000000000", "001111100", "010000010", "100000001",
      "001111100", "011111110", "110111011", "110111011",
      "111111111", "101111101", "110111011", "111000111",
      "011111110", "001111100", "100000001", "010000010", "001111100",
    ],
  },
  {
    id: "systems",
    label: "工程架构",
    shortEn: "SYSTEMS",
    bg: TOKENS.blue,
    fg: TOKENS.paper,
    chipBg: TOKENS.blue,
    chipFg: TOKENS.paper,
    desc: "前端性能治理、8.3ms 帧预算优化、Monorepo 基建、WebAssembly 与跨端渲染架构。",
    weaveType: "tartan",
    panelColA: "#0B1633",
    panelColB: "#3B82F6",
    panelBand: "#DBEAFE",
    bitmap: [
      "111111111", "012222210", "012222210", "001222100",
      "001222100", "000121000", "000121000", "000010000",
      "000010000", "000010000", "000101000", "001000100",
      "001000100", "010000010", "010000010", "100000001", "111111111",
    ],
  },
  {
    id: "craft",
    label: "创意与开源",
    shortEn: "CRAFT",
    bg: TOKENS.lavender,
    fg: TOKENS.paper,
    chipBg: TOKENS.lavender,
    chipFg: TOKENS.paper,
    desc: "生成式图形工具、AI 协作工作流、开源组件维护、内部技术布道与设计工程文化。",
    weaveType: "basket",
    panelColA: "#18181B",
    panelColB: "#F59E0B",
    panelBand: "#ECEFF4",
    bitmap: [
      "110000011", "001000100", "000101000", "000010000",
      "000000000", "011000110", "111101111", "111111111",
      "111111111", "111111111", "011111110", "001111100",
      "000111000", "000010000", "100000001", "010000010", "001000100",
    ],
  },
];

export const STAGES: CareerStage[] = [
  {
    id: "s1",
    num: "24",
    period: "2024.03 — 至今",
    company: "极光数字实验室（上海）",
    role: "首席前端与交互架构师",
    city: "上海",
    theme: "架构主导与图形引擎",
    summary: "主导核心创意协作平台渲染引擎重构与前端架构治理，带领 12 人前端与设计工程团队。",
  },
  {
    id: "s2",
    num: "21",
    period: "2021.05 — 2024.02",
    company: "像素工坊科技（上海）",
    role: "资深前端工程师 · 设计系统负责人",
    city: "上海",
    theme: "设计系统与规模化提效",
    summary: "从 0 到 1 建立企业级多端设计系统并落地至 48 条业务线，主导核心数据产品性能优化。",
  },
  {
    id: "s3",
    num: "19",
    period: "2019.07 — 2021.04",
    company: "字节流创意工作室（杭州）",
    role: "前端开发工程师",
    city: "杭州",
    theme: "交互打磨与工程夯实",
    summary: "负责高交互品牌官网、可视化大屏与 Web 创意实验，奠定扎实的图形学与工程底座。",
  },
];

export const EXPERIENCES: ExperienceItem[] = [
  {
    id: "e01",
    stage: "s1",
    period: "2024.03 — 至今",
    startYear: 2024,
    endYear: 2026,
    org: "极光数字实验室",
    role: "首席前端与交互架构师",
    type: "全职架构",
    track: "render",
    title: "主导下一代多人协作矢量与像素画布引擎",
    summary: "面向 180 万创作者的浏览器端实时创作引擎，采用 WebGL2 + OffscreenCanvas 分片光栅化架构，实现万级图元稳定 120fps 缩放与拖拽。",
    highlights: [
      "重构渲染管线与空间四叉树索引，大画布平移帧耗时由 28ms 降至 6.4ms。",
      "引入 Rust + WebAssembly 图像抖动与滤镜内核，导出速度提升 4.8 倍。",
      "建立前端性能守卫门禁，将核心版本主线程长任务降低 74%。",
    ],
    metrics: "120fps 稳定渲染 · 导出提速 4.8×",
    projectId: "aurora-canvas",
  },
  {
    id: "e02",
    stage: "s1",
    period: "2024.09 — 至今",
    startYear: 2024,
    endYear: 2026,
    org: "极光数字实验室",
    role: "前端架构负责人",
    type: "核心项目",
    track: "systems",
    title: "AI 辅助界面生成工作台与低延迟流式渲染层",
    summary: "设计并实现面向设计师与开发者的流式组件预览沙箱，支持毫秒级增量 AST 渲染与实时无障碍对比度体检。",
    highlights: [
      "自研沙箱增量补丁协议，将实时预览首帧反馈缩短至 180ms 内。",
      "主导 Monorepo + Rspack 构建体系升级，全量 CI 构建耗时从 14 分钟压缩至 2.6 分钟。",
    ],
    metrics: "构建提速 81% · 预览延迟 <180ms",
    projectId: "flux-sandbox",
  },
  {
    id: "e03",
    stage: "s1",
    period: "2025.01 — 至今",
    startYear: 2025,
    endYear: 2026,
    org: "开源社区 / 个人维护",
    role: "发起人与核心维护者",
    type: "开源主持",
    track: "craft",
    title: "GridGlyph 零依赖点阵字体与像素织纹引擎",
    summary: "开源轻量级浏览器端位图排印与 SVG/Canvas 像素织纹库，已被 300+ 创意网站与独立游戏官网采用，GitHub 获 2.8k Stars。",
    highlights: [
      "纯矢量矩形合并算法，自动合并同行像素 run-length，DOM 节点减少 68%。",
      "提供完整的键盘导航、高对比度与 prefers-reduced-motion 无障碍规范。",
    ],
    metrics: "2.8k GitHub Stars · 3.4KB Gzip",
    projectId: "grid-glyph",
  },
  {
    id: "e04",
    stage: "s2",
    period: "2022.02 — 2024.02",
    startYear: 2022,
    endYear: 2024,
    org: "像素工坊科技",
    role: "设计系统负责人",
    type: "全职架构",
    track: "interface",
    title: "Prism-8 企业级多端设计系统（覆盖 48 条业务线）",
    summary: "将历史遗留的 112 个混乱色值收敛为 8 组语义色彩与完整 Token 体系，统一 Web、桌面客户端与移动端组件规范。",
    highlights: [
      "与设计团队共建 Figma Variables 到 CSS/TS Token 自动化同步流水线。",
      "全量组件通过 WCAG 2.2 AA 键盘与读屏审计，客户关于界面可读性的工单下降 37%。",
      "新需求 UI 还原研发周期平均缩短 42%，内部 NPS 达 91 分。",
    ],
    metrics: "覆盖 48 业务线 · 研发周期 -42%",
    projectId: "prism-design-system",
  },
  {
    id: "e05",
    stage: "s2",
    period: "2021.05 — 2022.10",
    startYear: 2021,
    endYear: 2022,
    org: "像素工坊科技",
    role: "资深前端工程师",
    type: "核心项目",
    track: "systems",
    title: "亿级日志实时观测台前端性能深度治理",
    summary: "负责高频刷新的云端监控与日志检索平台前端重构，攻克十万行表格卡顿与内存泄漏难题。",
    highlights: [
      "实现虚拟滚动 + Web Worker 增量分词检索，10 万行日志检索响应稳定在 16ms 内。",
      "移除 1.9MB 冗余依赖，弱网环境下首屏可交互时间（TTI）优化 62%。",
    ],
    metrics: "首屏提速 62% · 10 万行零卡顿",
    projectId: "pulse-telemetry",
  },
  {
    id: "e06",
    stage: "s2",
    period: "2023.04 — 2023.12",
    startYear: 2023,
    endYear: 2023,
    org: "像素工坊科技",
    role: "技术布道师",
    type: "开源主持",
    track: "craft",
    title: "策划并主讲公司「设计工程训练营」与外部峰会演讲",
    summary: "面向 200+ 研发与设计师系统分享浏览器渲染机制、颜色对比度数学与交互动画节奏控制。",
    highlights: [
      "受邀在 GMTC 与稀土掘金技术大会发表《把 8.3ms 当作设计约束》主题演讲。",
      "沉淀 18 篇内部前端工程最佳实践文档，成为新人入职必修手册。",
    ],
    metrics: "200+ 学员 · 2 场行业峰会演讲",
    projectId: "craft-handbook",
  },
  {
    id: "e07",
    stage: "s3",
    period: "2020.03 — 2021.04",
    startYear: 2020,
    endYear: 2021,
    org: "字节流创意工作室",
    role: "核心前端开发",
    type: "核心项目",
    track: "render",
    title: "大型艺术双年展交互式数字展馆与像素海报生成器",
    summary: "为上海国际设计双年展打造沉浸式线上展厅与观众互动像素海报墙，活动期间累计生成 14 万张分享海报。",
    highlights: [
      "利用程序化像素织纹与 Ordered Dithering 算法，单页体积控制在 180KB 内。",
      "作品入选年度数字设计年鉴，并获得 Awwwards Honorable Mention。",
    ],
    metrics: "14 万张互动海报 · 单页 <180KB",
    projectId: "biennale-poster",
  },
  {
    id: "e08",
    stage: "s3",
    period: "2019.07 — 2020.02",
    startYear: 2019,
    endYear: 2020,
    org: "字节流创意工作室",
    role: "前端开发工程师",
    type: "全职架构",
    track: "interface",
    title: "高转化率数字出版物与长文阅读排印引擎",
    summary: "负责独立出版品牌的 Web 阅读器与电子刊物系统，深度打磨中英文混排、注脚定位与打印样式导出。",
    highlights: [
      "构建自定义网格排版组件库，显著提升长文完读率（+29%）与移动端停留时长。",
      "封装一键 A4 排版打印引擎，支持用户将数字专刊无损导出为 PDF 册子。",
    ],
    metrics: "长文完读率 +29% · 全端适配",
    projectId: "monograph-reader",
  },
  {
    id: "e09",
    stage: "s3",
    period: "2015.09 — 2019.06",
    startYear: 2015,
    endYear: 2019,
    org: "同济大学",
    role: "计算机科学与技术 · 工学学士",
    type: "教育背景",
    track: "systems",
    title: "本科主修计算机图形学、人机交互与操作系统",
    summary: "辅修数字媒体交互设计课程，本科毕业论文《面向低带宽终端的渐进式矢量与位图混合渲染研究》获评校级优秀毕业设计。",
    highlights: [
      "GPA 3.82 / 4.0（专业前 8%），连续三年获校级一等奖学金。",
      "曾任校极客与设计社团技术负责人，组织 4 届 48 小时校园黑客松。",
    ],
    metrics: "GPA 3.82/4.0 · 校级优秀毕设",
  },
];

// Deterministic procedural 32x32 pixel-art generator for crisp bespoke project motifs
function buildProjectMatrix(
  kind: "canvas" | "prism" | "sandbox" | "glyph" | "telemetry" | "poster" | "reader" | "handbook"
): string[] {
  const grid: string[][] = Array.from({ length: 32 }, () => Array(32).fill("0"));
  const set = (x: number, y: number, v: string) => {
    if (x >= 0 && x < 32 && y >= 0 && y < 32) grid[y][x] = v;
  };
  const rect = (x0: number, y0: number, w: number, h: number, v: string) => {
    for (let y = y0; y < y0 + h; y++) {
      for (let x = x0; x < x0 + w; x++) set(x, y, v);
    }
  };

  if (kind === "canvas") {
    // Isometric layered frames + pixel cursor
    rect(4, 4, 18, 16, "2");
    rect(5, 5, 16, 14, "1");
    rect(8, 8, 18, 16, "2");
    rect(9, 9, 16, 14, "3");
    for (let y = 11; y < 21; y += 2) {
      for (let x = 11; x < 23; x += 2) set(x, y, "1");
    }
    // Crisp arrow cursor bottom-right
    for (let i = 0; i < 8; i++) {
      set(20 + i, 18 + i, "2");
      set(20, 18 + i, "2");
      if (i < 6) set(20 + i, 24, "2");
    }
    rect(21, 20, 3, 4, "3");
  } else if (kind === "prism") {
    // 8-color architectural grid blocks & Swiss cross
    rect(3, 3, 12, 12, "1");
    rect(17, 3, 12, 12, "2");
    rect(3, 17, 12, 12, "2");
    rect(17, 17, 12, 12, "3");
    rect(7, 7, 4, 4, "3");
    rect(21, 7, 4, 4, "3");
    rect(7, 21, 4, 4, "1");
    rect(21, 21, 4, 4, "2");
    // Center hairline lock
    rect(13, 13, 6, 6, "2");
    rect(14, 14, 4, 4, "3");
  } else if (kind === "sandbox") {
    // Split IDE window + live streaming bars
    rect(3, 4, 26, 24, "2");
    rect(4, 8, 11, 19, "1");
    rect(16, 8, 12, 19, "3");
    rect(5, 5, 2, 2, "3");
    rect(8, 5, 2, 2, "1");
    // Left code lines
    rect(6, 10, 6, 2, "3");
    rect(6, 14, 8, 2, "2");
    rect(6, 18, 5, 2, "3");
    rect(6, 22, 7, 2, "2");
    // Right live preview blocks
    rect(18, 10, 8, 6, "2");
    rect(19, 11, 6, 4, "1");
    rect(18, 18, 8, 2, "2");
    rect(18, 22, 5, 2, "1");
  } else if (kind === "glyph") {
    // Giant crisp pixel letter "A" on baseline grid
    for (let x = 3; x < 29; x += 4) {
      for (let y = 3; y < 29; y++) {
        if (y % 4 === 0) set(x, y, "3");
      }
    }
    rect(12, 5, 8, 3, "2");
    rect(9, 8, 4, 19, "2");
    rect(19, 8, 4, 19, "2");
    rect(12, 16, 8, 3, "2");
    rect(13, 6, 6, 1, "1");
    rect(10, 9, 2, 17, "1");
    rect(20, 9, 2, 17, "1");
  } else if (kind === "telemetry") {
    // Precision stepped waveform & histogram bars
    rect(3, 26, 26, 2, "2");
    rect(3, 4, 2, 24, "2");
    const heights = [6, 10, 8, 15, 19, 13, 21, 16, 12, 18, 22, 14];
    heights.forEach((h, i) => {
      const bx = 6 + i * 2;
      rect(bx, 26 - h, 1, h, i % 3 === 0 ? "3" : "1");
      set(bx, 26 - h, "2");
    });
    rect(7, 6, 10, 2, "2");
    rect(7, 9, 6, 1, "3");
  } else if (kind === "poster") {
    // Generative checkerboard weave with diagonal accent band
    for (let y = 3; y < 29; y++) {
      for (let x = 3; x < 29; x++) {
        const block = (Math.floor(x / 4) + Math.floor(y / 4)) % 2 === 0;
        const weave = block ? (y % 2 === 0 ? "1" : "0") : (x % 2 === 0 ? "1" : "0");
        set(x, y, weave);
      }
    }
    rect(6, 6, 13, 5, "3");
    rect(7, 7, 11, 3, "2");
    rect(13, 20, 13, 5, "3");
    rect(14, 21, 11, 3, "2");
  } else if (kind === "reader") {
    // Open editorial monograph spread
    rect(4, 5, 24, 22, "2");
    rect(5, 6, 10, 20, "3");
    rect(17, 6, 10, 20, "3");
    rect(7, 9, 6, 2, "2");
    rect(7, 13, 6, 1, "1");
    rect(7, 15, 5, 1, "1");
    rect(7, 17, 6, 1, "1");
    rect(19, 9, 6, 7, "1");
    rect(19, 18, 6, 1, "2");
    rect(19, 20, 4, 1, "2");
  } else {
    // Craft handbook: concentric pixel heart + compass diamond
    for (let y = 4; y < 28; y++) {
      for (let x = 4; x < 28; x++) {
        const d = Math.abs(x - 16) + Math.abs(y - 16);
        if (d === 11 || d === 10) set(x, y, "2");
        else if (d < 10 && d > 5) set(x, y, "1");
        else if (d <= 5) set(x, y, (x + y) % 2 === 0 ? "3" : "2");
      }
    }
  }

  return grid.map((r) => r.join(""));
}

export const PROJECTS: ProjectItem[] = [
  {
    id: "aurora-canvas",
    code: "P01",
    name: "Aurora Canvas 多人协同画布",
    subtitle: "WebGL2 + WASM 浏览器端百万人级图形引擎",
    year: "2024 — 2026",
    role: "首席架构师 · 渲染引擎负责人",
    org: "极光数字实验室",
    type: "图形渲染",
    track: "render",
    stage: "s1",
    impactMetric: "万级图元稳定 120fps · 导出提速 4.8×",
    stack: ["TypeScript", "WebGL2", "Rust WASM", "OffscreenCanvas", "CRDT"],
    summary:
      "面向专业设计师与前端创意开发者的在线矢量/像素混合画布，支持 50 人同屏实时编辑、非破坏性抖动滤镜与矢量导出。",
    challenge:
      "旧版 DOM/SVG 画布在超过 1,500 个图层时出现严重掉帧（<20fps），且多人协同冲突合并经常触发全量重排，影响创作者手感。",
    solution:
      "设计基于四叉树的空间裁切管线，将静态图层合批光栅化到纹理图集（Texture Atlas），动态编辑层交由 WebGL2 实例化绘制；同时将图像降色与 Floyd-Steinberg 抖动逻辑下沉至 Rust WASM。",
    outcome:
      "10,000+ 图元场景下平移缩放稳定保持在 120fps（帧耗时 6.4ms），大尺寸作品导出速度提升 4.8 倍，带动核心付费转化率增长 23%。",
    artwork: {
      pal: ["#0F172A", "#38BDF8", "#0057FF", "#FFFFFF"],
      rows: buildProjectMatrix("canvas"),
    },
  },
  {
    id: "prism-design-system",
    code: "P02",
    name: "Prism-8 企业级多端设计系统",
    subtitle: "8 组语义色彩驱动 48 条业务线统一体验",
    year: "2022 — 2024",
    role: "设计系统负责人",
    org: "像素工坊科技",
    type: "设计系统",
    track: "interface",
    stage: "s2",
    impactMetric: "覆盖 48 条业务线 · UI 研发周期 -42%",
    stack: ["React", "Vue 3", "CSS Variables", "Figma API", "Playwright"],
    summary:
      "一套强调高对比度、无障碍与零冗余的跨框架设计系统，打通设计 Token 自动发布与自动化视觉回归测试。",
    challenge:
      "公司高速扩张后沉淀了 4 套互不兼容的组件库与 112 个非标色值，暗色模式对比度普遍低于 WCAG 标准，跨团队维护成本极高。",
    solution:
      "用 3 个月完成全站视觉盘点，建立 8 组高对比语义色盘与三层 Token 映射；编写 Figma 插件自动生成 PR 同步前端变量，并引入 600+ 视觉截图用例守卫发版。",
    outcome:
      "12 个月内完成 48 条核心业务线迁移，页面样式包体积平均下降 54%，客服关于界面可读性投诉下降 37%，研发交付周期缩短 42%。",
    artwork: {
      pal: ["#0057FF", "#10B981", "#090B10", "#FFFFFF"],
      rows: buildProjectMatrix("prism"),
    },
  },
  {
    id: "flux-sandbox",
    code: "P03",
    name: "Flux Live 流式界面编译沙箱",
    subtitle: "180ms 增量预编译与无障碍体检工作台",
    year: "2024 — 2025",
    role: "核心架构师",
    org: "极光数字实验室",
    type: "核心架构",
    track: "systems",
    stage: "s1",
    impactMetric: "首帧预览 <180ms · CI 耗时 -81%",
    stack: ["TypeScript", "Rspack", "Service Worker", "AST", "BroadcastChannel"],
    summary:
      "为内部产品原型与 AI 生成代码打造的纯浏览器端极速运行沙箱，内置自动对比度检测与键盘焦点顺序可视化。",
    challenge:
      "传统云端容器预览启动需要 6–12 秒，设计师频繁调整文案或配色时等待成本过高，严重打断创作心流。",
    solution:
      "基于浏览器 Service Worker 拦截模块请求，结合增量 AST 差异分析实现无刷新热更新；同时同步推进主仓库由 Webpack 迁移至 Rspack。",
    outcome:
      "代码变更到预览渲染中位耗时压缩至 180ms，全团队日均调试次数提升 3.1 倍；CI 全量构建从 14 分钟缩短至 2.6 分钟。",
    artwork: {
      pal: ["#1E1B4B", "#6366F1", "#38BDF8", "#FFFFFF"],
      rows: buildProjectMatrix("sandbox"),
    },
  },
  {
    id: "grid-glyph",
    code: "P04",
    name: "GridGlyph 点阵排印与织纹引擎",
    subtitle: "3.4KB 零依赖像素字体与生成式织纹开源库",
    year: "2025 — 2026",
    role: "开源作者与维护者",
    org: "开源社区",
    type: "开源工具",
    track: "craft",
    stage: "s1",
    impactMetric: "2.8k Stars · 节点数缩减 68%",
    stack: ["TypeScript", "SVG", "Canvas 2D", "Vite", "Vitest"],
    summary:
      "本简历网站底层亦采用该思路：通过声明式 7×9 位图矩阵与同行矩形合并算法，在任意 DPR 屏幕下零锯齿渲染超大像素标题与动态织纹。",
    challenge:
      "传统像素字体（WOFF2）在非整数倍缩放时经常出现亚像素模糊，而逐像素绘制 SVG 矩形在长文本下会导致数千个 DOM 节点拖慢渲染。",
    solution:
      "实现 Run-Length 同行合并器与 DPR 像素对齐绘制器，将连续横向像素合并为单个矢量矩形，并支持粒子形变动画与无障碍 `aria-label` 自动回退。",
    outcome:
      "发布 10 个月获得 GitHub 2.8k Stars 与每周 1.4 万次 NPM 下载，广泛应用于独立作品集、黑客松与技术大会官网。",
    artwork: {
      pal: ["#090B10", "#F59E0B", "#38BDF8", "#FFFFFF"],
      rows: buildProjectMatrix("glyph"),
    },
  },
  {
    id: "pulse-telemetry",
    code: "P05",
    name: "Pulse 亿级日志观测平台",
    subtitle: "10 万行实时日志流与 16ms 极速检索",
    year: "2021 — 2022",
    role: "资深前端工程师",
    org: "像素工坊科技",
    type: "核心架构",
    track: "systems",
    stage: "s2",
    impactMetric: "首屏提速 62% · 10 万行零卡顿",
    stack: ["TypeScript", "Web Worker", "Virtual List", "Canvas Chart", "IndexedDB"],
    summary:
      "高并发云端运维观测台的日志检索与时序指标面板，确保 SRE 在故障应急时毫秒级定位异常堆栈。",
    challenge:
      "故障突发时每秒涌入上千条结构化 JSON 日志，页面在 3 分钟内内存飙升至 2GB 甚至触发浏览器崩溃。",
    solution:
      "将日志索引与高亮分词移入独立 Web Worker，主线程采用定高环形缓冲区 + Canvas 缩略时间轴渲染，并裁剪 1.9MB 历史冗余依赖。",
    outcome:
      "连续运行 8 小时内存稳定在 140MB 以内，10 万行关键词检索耗时稳定 <16ms，弱网 TTI 缩短 62%。",
    artwork: {
      pal: ["#062C22", "#10B981", "#090B10", "#E2E8F0"],
      rows: buildProjectMatrix("telemetry"),
    },
  },
  {
    id: "biennale-poster",
    code: "P06",
    name: "设计双年展互动数字海报墙",
    subtitle: "程序化像素织纹与 14 万张观众共创作品",
    year: "2020 — 2021",
    role: "创意前端主程",
    org: "字节流创意工作室",
    type: "图形渲染",
    track: "render",
    stage: "s3",
    impactMetric: "14 万张分享海报 · 首屏 <180KB",
    stack: ["Canvas 2D", "SVG Export", "GLSL", "Vanilla TS"],
    summary:
      "为上海国际设计双年展打造的轻量级数字海报工坊，观众可在线编织像素纹样并即时生成专属纪念海报。",
    challenge:
      "展馆现场 Wi-Fi 拥堵且移动端机型复杂，同时策展方要求保留极高锐度的印刷级视觉质感。",
    solution:
      "完全摒弃重型图片素材，用 40 行程序化像素织纹算法实时绘制图形并支持纯矢量 SVG 导出，整站首屏资源控制在 180KB。",
    outcome:
      "展期 45 天内累计产生 14.2 万张观众自发传播海报，弱网打开成功率达 99.4%，获国际设计奖项认可。",
    artwork: {
      pal: ["#E2E8F0", "#0057FF", "#090B10", "#38BDF8"],
      rows: buildProjectMatrix("poster"),
    },
  },
  {
    id: "monograph-reader",
    code: "P07",
    name: "Monograph 独立出版数字阅读器",
    subtitle: "中英混排网格引擎与无损 A4 PDF 排版打印",
    year: "2019 — 2020",
    role: "前端工程师",
    org: "字节流创意工作室",
    type: "设计系统",
    track: "interface",
    stage: "s3",
    impactMetric: "完读率 +29% · 印刷级 PDF 输出",
    stack: ["TypeScript", "CSS Grid", "Paged Media", "PWA"],
    summary:
      "服务独立人文与建筑杂志的深度阅读器，专注解决中文标点挤压、侧边注脚联动与离线阅读体验。",
    challenge:
      "深度文章动辄 1.5 万字且包含大量图文对照与参考文献，移动端阅读跳出率高，读者强烈希望保留离线打印版。",
    solution:
      "设计基于 12 列网格的响应式图文穿插版式，编写精细的 `@media print` 印刷级分页样式表，结合 PWA 缓存实现离线即开即读。",
    outcome:
      "改版后长文平均完读率提升 29%，订阅会员续费率提升 18%，成为多家独立出版机构的标杆阅读体验。",
    artwork: {
      pal: ["#0C4A6E", "#14B8A6", "#090B10", "#FFFFFF"],
      rows: buildProjectMatrix("reader"),
    },
  },
  {
    id: "craft-handbook",
    code: "P08",
    name: "《8.3ms 帧预算》前端工程手册",
    subtitle: "设计工程文化、性能剖析与团队赋能体系",
    year: "2023 — 2025",
    role: "作者与主讲人",
    org: "开源文档 · 内部训练营",
    type: "开源工具",
    track: "craft",
    stage: "s2",
    impactMetric: "200+ 工程师参训 · 18 篇深度指南",
    stack: ["Performance API", "DevTools", "Accessibility", "Design Ops"],
    summary:
      "系统梳理浏览器合成层优化、无障碍键盘测试清单与设计师-工程师协作契约，将个人经验沉淀为可复用的组织能力。",
    challenge:
      "团队扩张后前端代码质量参差不齐，设计师与研发常在动效还原与性能损耗之间陷入反复拉锯。",
    solution:
      "编写包含可交互对照案例的在线手册，并主导 6 期实战工作坊，用 Chrome Performance 火焰图直观示范每一项优化收益。",
    outcome:
      "覆盖 200+ 内部工程师与设计师，核心业务评审返工率降低 35%，受邀在两场全国技术峰会公开分享。",
    artwork: {
      pal: ["#18181B", "#EA580C", "#F59E0B", "#FFFFFF"],
      rows: buildProjectMatrix("handbook"),
    },
  },
];

export const SKILL_ZONES: SkillZone[] = [
  {
    id: "frontend-arch",
    name: "前端工程与架构大厅",
    code: "CORE",
    level: "精通 · 主导级",
    years: "7 年",
    x: 1,
    y: 1,
    w: 22,
    h: 14,
    fill: TOKENS.blue,
    text: TOKENS.paper,
    summary: "擅长复杂单页应用架构设计、Monorepo 工程化治理、极致性能剖析与浏览器底层渲染调优。",
    tools: ["TypeScript 5", "React 19", "Vue 3", "Vite / Rspack", "Web Worker", "Performance Profiling"],
    proof: "主导 48 业务线构建提速 81%；单页日志平台实现 10 万行 16ms 极速检索。",
    relatedProjects: ["flux-sandbox", "pulse-telemetry"],
  },
  {
    id: "graphics-engine",
    name: "图形与像素渲染室",
    code: "GPU",
    level: "精通 · 专精方向",
    years: "6 年",
    x: 24,
    y: 1,
    w: 15,
    h: 9,
    fill: TOKENS.pink,
    text: TOKENS.ink,
    summary: "深耕浏览器端 2D/3D 渲染管线、空间索引算法、像素抖动处理与高帧率交互画布开发。",
    tools: ["Canvas 2D", "WebGL2 / GLSL", "SVG 矢量优化", "Rust + WASM", "粒子与弹簧物理"],
    proof: "自研多人协作画布支持万级图元 120fps 流畅操作，导出提速 4.8 倍。",
    relatedProjects: ["aurora-canvas", "biennale-poster"],
  },
  {
    id: "ai-workflow",
    name: "AI 交互舱",
    code: "AI",
    chip: "NEW",
    level: "熟练 · 落地中",
    years: "2 年",
    x: 24,
    y: 11,
    w: 7,
    h: 4,
    fill: TOKENS.lavender,
    text: TOKENS.paper,
    summary: "专注流式生成式 UI、低延迟代码预览沙箱与人机协作创意工具交互范式探索。",
    tools: ["流式渲染协议", "AST 增量编译", "结构化输出交互", "Prompt 工具链"],
    proof: "打造 180ms 极速流式预览沙箱，大幅缩短 AI 辅助原型验证闭环。",
    relatedProjects: ["flux-sandbox"],
  },
  {
    id: "open-source",
    name: "开源工坊",
    code: "OSS",
    level: "活跃维护",
    years: "5 年",
    x: 32,
    y: 11,
    w: 7,
    h: 4,
    fill: TOKENS.coral,
    text: TOKENS.paper,
    summary: "持续输出轻量零依赖前端工具库，重视文档质量、单元测试覆盖率与语义化版本演进。",
    tools: ["Vitest", "Playwright", "GitHub Actions", "NPM 生态", "技术写作"],
    proof: "开源点阵引擎 GridGlyph 累计 2.8k Stars，两场全国技术峰会讲师。",
    relatedProjects: ["grid-glyph", "craft-handbook"],
  },
  {
    id: "design-systems",
    name: "设计系统与无障碍长廊",
    code: "UI",
    level: "精通 · 体系化",
    years: "6 年",
    x: 1,
    y: 16,
    w: 28,
    h: 7,
    fill: TOKENS.green,
    text: TOKENS.ink,
    summary: "以工程师精度落地设计语言：Design Tokens、严谨中英文排印、WCAG 2.2 AA 无障碍与克制动效。",
    tools: ["CSS Grid / Subgrid", "Design Tokens", "WCAG 2.2 AA", "Figma API", "视觉回归测试"],
    proof: "从 0 到 1 建成 Prism-8 设计系统，落地 48 条业务线，研发周期缩短 42%。",
    relatedProjects: ["prism-design-system", "monograph-reader"],
  },
  {
    id: "fullstack-ops",
    name: "全栈与交付台",
    code: "NODE",
    chip: "L2",
    level: "熟练 · 独立交付",
    years: "5 年",
    x: 30,
    y: 16,
    w: 9,
    h: 7,
    fill: TOKENS.mint,
    text: TOKENS.ink,
    summary: "具备独立全栈交付能力，熟悉 Node.js 中间层、实时协同同步、边缘部署与可观测性建设。",
    tools: ["Node.js / Express", "PostgreSQL", "WebSocket / CRDT", "Docker", "CI/CD"],
    proof: "能够独立完成从架构设计、接口联调、自动化测试到上线监控的全链路闭环。",
    relatedProjects: ["aurora-canvas", "pulse-telemetry"],
  },
];

export const POSTER_LEFT: PosterChipGroup = {
  tl: [
    { text: "教育背景 · 同济大学", indent: 0 },
    { text: "计算机科学与技术 · 工学学士", indent: 1 },
    { text: "GPA 3.82 / 4.0 · 专业前 8%", indent: 0 },
    { text: "校级优秀毕业设计论文", indent: 2 },
  ],
  mr: [
    { text: "工程信条 · 像素与毫秒", indent: 1 },
    { text: "把 8.3ms 当作设计边界", indent: 0 },
    { text: "先写清契约，再落笔代码", indent: 2 },
    { text: "零无障碍死角 · 键盘全可达", indent: 1 },
  ],
  bl: [
    { text: "荣誉与影响力", indent: 1 },
    { text: "GMTC / 掘金峰会受邀讲师", indent: 0 },
    { text: "Awwwards Honorable Mention", indent: 2 },
    { text: "开源项目累计 3.5k+ Stars", indent: 1 },
  ],
};

export const POSTER_RIGHT: PosterChipGroup = {
  tl: [
    { text: "核心技术栈全景", indent: 0 },
    { text: "TypeScript · React · Vue 3", indent: 1 },
    { text: "WebGL2 · Canvas · Rust WASM", indent: 0 },
    { text: "Design Tokens · Rspack · Node", indent: 2 },
  ],
  mr: [
    { text: "互动彩蛋 · 点击任意织纹", indent: 1 },
    { text: "40 行纯代码生成像素织纹", indent: 0 },
    { text: "支持实时切换 6 套高对比配色", indent: 2 },
    { text: "亦可在名片页手绘专属像素头像", indent: 1 },
  ],
  bl: [
    { text: "当前求职与合作状态", indent: 1 },
    { text: "上海 · 支持远程或混合办公", indent: 0 },
    { text: "资深前端架构 / 设计工程负责人", indent: 2 },
    { text: "最快 2 周内可到岗", indent: 1 },
  ],
};

export const RESUME_FAQ: FaqItem[] = [
  {
    q: "这份简历网站如何定制成我自己的真实信息？",
    a: "点击本页上方的「在线编辑简历信息」，即可直接修改姓名、头衔、所在城市、联系方式与个人简介，修改会自动保存在本地浏览器并实时更新全站与 PDF 打印版。",
  },
  {
    q: "如何导出方便投递的传统 A4 PDF 简历？",
    a: "点击页面上的「打印 / 导出 A4 PDF 简历」按钮，网站内置了专门优化的印刷级黑白中文排版样式表（@media print），自动隐藏网页装饰并输出清爽专业的单页/双页 PDF。",
  },
  {
    q: "你目前倾向哪些类型的团队与岗位？",
    a: "优先关注对产品体验与工程质量有极高要求的团队，例如创意工具、设计协作软件、AI 交互产品、数据可视化平台或核心前端基础设施团队，岗位方向为资深前端架构师或设计工程负责人。",
  },
  {
    q: "是否支持远程办公或跨城市协作？",
    a: "常驻上海，支持上海本地全职或混合办公，也非常欢迎高效异步协作的全远程团队（英语可作为工作文档与会议沟通语言）。",
  },
  {
    q: "面试流程中可以现场演示项目与源码吗？",
    a: "非常欢迎。对于非涉密的自研开源项目（如 GridGlyph 点阵引擎与在线沙箱）我可以直接展示仓库代码、性能火焰图与架构演进记录；商业项目可脱敏复盘关键技术取舍。",
  },
  {
    q: "最快什么时间可以安排沟通或入职？",
    a: "工作日午间及晚间均可安排线上技术初面，周末时间灵活；如双方匹配，办理完规范交接后最快 2 至 4 周可正式到岗。",
  },
];

export const ENGINEERING_PRINCIPLES = [
  "性能即体验：把 60/120fps 帧预算与弱网首屏耗时当作不可妥协的设计约束。",
  "无障碍内建：从第一行 HTML 开始保证语义化、键盘全链路可达与 WCAG AA 对比度。",
  "设计工程融合：打通 Figma 变量到代码 Token 的自动化链路，消灭低效的像素对齐内耗。",
  "简洁克制架构：优先使用浏览器原生能力，不为不存在的复杂度引入沉重依赖。",
  "量化复盘习惯：每一项重构都建立上线前后的性能与业务指标基线，用真实数据说话。",
];

export function trackById(id: TrackId): TrackItem {
  return TRACKS.find((t) => t.id === id) || TRACKS[0];
}

export function stageById(id: string): CareerStage {
  return STAGES.find((s) => s.id === id) || STAGES[0];
}

export function projectById(id: string): ProjectItem | undefined {
  return PROJECTS.find((p) => p.id === id);
}

export function projectsByTrack(id: TrackId): ProjectItem[] {
  return PROJECTS.filter((p) => p.track === id);
}

export function experiencesByStage(id: string): ExperienceItem[] {
  return EXPERIENCES.filter((e) => e.stage === id);
}
