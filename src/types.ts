export type TrackId = "render" | "interface" | "systems" | "craft";
export type StageId = "s1" | "s2" | "s3";

export interface ResumeProfile {
  wordmark: string;
  name: string;
  enName: string;
  title: string;
  city: string;
  availability: string;
  careerStartISO: string;
  yearsLabel: string;
  email: string;
  wechat: string;
  github: string;
  phone: string;
  targetRole: string;
  aboutLead: string;
  aboutP1: string;
  aboutP2: string;
  heroSplit: Array<{ left: string; right: string }>;
  heroFinal: string;
}

export interface TrackItem {
  id: TrackId;
  label: string;
  shortEn: string;
  bg: string;
  fg: string;
  chipBg: string;
  chipFg: string;
  desc: string;
  weaveType: "plus" | "cross" | "basket" | "tartan";
  panelColA: string;
  panelColB: string;
  panelBand: string;
  bitmap: string[];
}

export interface CareerStage {
  id: StageId;
  num: string;
  period: string;
  company: string;
  role: string;
  city: string;
  theme: string;
  summary: string;
}

export interface ExperienceItem {
  id: string;
  stage: StageId;
  period: string;
  startYear: number;
  endYear: number;
  org: string;
  role: string;
  type: "全职架构" | "核心项目" | "开源主持" | "教育背景";
  track: TrackId;
  title: string;
  summary: string;
  highlights: string[];
  metrics: string;
  projectId?: string;
}

export interface ProjectItem {
  id: string;
  code: string;
  name: string;
  subtitle: string;
  year: string;
  role: string;
  org: string;
  type: "核心架构" | "设计系统" | "图形渲染" | "开源工具";
  track: TrackId;
  stage: StageId;
  impactMetric: string;
  stack: string[];
  summary: string;
  challenge: string;
  solution: string;
  outcome: string;
  artwork: {
    pal: [string, string, string, string];
    rows: string[];
  };
}

export interface SkillZone {
  id: string;
  name: string;
  code: string;
  level: string;
  years: string;
  x: number;
  y: number;
  w: number;
  h: number;
  fill: string;
  text: string;
  chip?: string;
  summary: string;
  tools: string[];
  proof: string;
  relatedProjects: string[];
}

export interface FaqItem {
  q: string;
  a: string;
}

export interface PosterChipLine {
  text: string;
  indent: 0 | 1 | 2;
}

export interface PosterChipGroup {
  tl: PosterChipLine[];
  mr: PosterChipLine[];
  bl: PosterChipLine[];
}

export interface MatrixActivityCell {
  idx: number;
  track: TrackId | "rest";
  color: string;
  label: string;
}
