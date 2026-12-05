// 포트폴리오 콘텐츠 타입 정의
// 문구는 ko.ts / en.ts, 언어와 무관한 정보(링크 등)는 profile.ts 에서 관리합니다.

export type Lang = 'ko' | 'en';

/** 아카이브 분류 — 메인 구조의 1~5번 */
export type Category = 'work' | 'business' | 'outsource' | 'personal' | 'oss';

/** 진행 상태: 완료 / 진행 중 / 준비 중(자리만) */
export type Status = 'done' | 'wip' | 'planned';

/** 대표 프로젝트 다이어그램 종류 (src/components/diagrams) */
export type DiagramKey = 'itsm' | 'platform' | 'meeting';

/** 실제 화면을 단순화한 목업 종류 (src/components/mockups/ScreenMockup.tsx) */
export type ScreenKey =
  | 'sphere'
  | 'itsm'
  | 'manual'
  | 'faq'
  | 'video'
  | 'meeting'
  | 'ai'
  | 'people'
  | 'orgchart'
  | 'plan'
  | 'cns'
  | 'cnsCheck'
  | 'peopleOrders'
  | 'planDist'
  | 'aiEnterprise';

export interface Metric {
  /** 카운트업 대상 숫자 */
  value: number;
  /** 숫자 뒤 기호. 예: '%', '+' */
  suffix?: string;
  /** 숫자 앞 기호. 예: '↓' 같은 방향 표시는 suffix 권장 */
  prefix?: string;
  label: string;
  /** 출처·맥락 (작게 표시) */
  note?: string;
}

export interface FeaturedProject {
  id: string;
  no: string; // '001'
  title: string;
  summary: string;
  period: string;
  org: string; // 예: '신원 · SAP 전환'
  role: string; // 예: '1인 개발·운영'
  /** 오픈 이후 운영 상태 (있을 때만 카드에 '운영' 줄로 표시) */
  operation?: string;
  diagram: DiagramKey;
  /** 카드·모달에 보여줄 화면 목업 (첫 번째가 대표) */
  screens?: ScreenKey[];
  /** screens 와 짝을 이뤄 각 화면 아래에 함께 보여줄 두 번째 화면 */
  screensBelow?: ScreenKey[];
  /** 나중에 실제 캡처를 넣을 경우 public/images/projects/ 경로 */
  image?: string;
  /** 카드용 한 줄 요약: 문제 · 해결 (긴 배경은 problem 에) */
  challenge: string;
  solution: string;
  /** 여러 플랫폼을 묶은 프로젝트: 플랫폼별 문제 → 해결 (카드·상세보기에서 나눠 표시) */
  platforms?: { name: string; problem: string; solution: string; detail: string }[];
  problem: string;
  roleDetail: string;
  features: string[];
  techPoints: string[];
  results: string[];
  stack: string[];
}

export interface ArchiveItem {
  id: string;
  category: Category;
  status: Status;
  title: string;
  summary: string;
  org: string;
  year?: string;
  stack: string[];
  result?: string;
  /** 데모·GitHub 등 외부 링크 (없으면 표시 안 함) */
  links?: { label: string; href: string }[];
  /** Lab 카드 미디어 (public/ 기준 경로). .mp4/.webm 이면 영상, 그 외 이미지 */
  media?: string;
}

export interface Strength {
  title: string;
  body: string;
  /** 카드 하단에 붙는 근거 칩 (확인된 숫자·사실만) */
  proof?: string[];
}

export interface Lesson {
  title: string;
  body: string;
}

export interface TimelineItem {
  period: string;
  title: string;
  body: string;
  kind: 'work' | 'intern' | 'activity' | 'cert' | 'edu';
}

export interface Content {
  meta: { title: string; description: string };
  nav: { id: string; label: string }[];
  ui: {
    skipToContent: string;
    themeLight: string;
    themeDark: string;
    langSwitch: string;
    viewDetail: string;
    close: string;
    all: string;
    status: Record<Status, string>;
    detail: {
      challenge: string;
      solution: string;
      problem: string;
      role: string;
      period: string;
      operation: string;
      features: string;
      techPoints: string;
      results: string;
      stack: string;
    };
    imagePlaceholder: string;
    archiveCols: { no: string; project: string; org: string; stack: string; result: string };
    backToTop: string;
    home: string;
    contactCta: string;
    menu: string;
    sectionNav: string;
    comingSoon: string;
    year: string;
    architecture: string;
    screens: string;
    mockupNote: string;
    boardMode: string;
  };
  hero: {
    status: string;
    greeting: string;
    name: string;
    role: string;
    headline: string[]; // 줄 단위
    highlight: string; // headline 안에서 강조할 단어
    intro: string;
    /** 가운데 큰 문장: 줄 단위, note 가 있는 조각은 가리키면 사례가 나타나는 키워드 */
    statement: { lines: { t: string; note?: string }[][]; hint: string };
    metrics: Metric[];
    cta: { about: string; work: string; email: string; github: string; resume: string; blog: string };
  };
  about: { label: string; title: string; paragraphs: string[]; facts: { k: string; v: string }[] };
  lessons: { label: string; title: string; intro: string; groups: { title: string; items: Lesson[] }[] };
  strengths: { label: string; title: string; items: Strength[] };
  featured: { label: string; title: string; intro: string; items: FeaturedProject[] };
  archive: {
    label: string;
    title: string;
    intro: string;
    categories: Record<Category, string>;
    items: ArchiveItem[];
  };
  lab: { label: string; title: string; intro: string };
  stack: {
    label: string;
    title: string;
    /** 단계(주력·경험·기타) 안에서 같은 영역끼리 묶은 그룹 */
    tiers: { name: string; caption: string; groups: { label: string; items: string[] }[] }[];
  };
  timeline: { label: string; title: string; items: TimelineItem[] };
  contact: { label: string; title: string; body: string; next: string; footer: string };
  board: BoardText;
}

/** 3D 보드 모드 화면 문구 */
export interface BoardText {
  entry: string; // 일반 사이트 → 보드 모드 버튼
  back: string; // 보드 모드 → 일반 사이트
  title: string;
  hint: string;
  loading: string;
  lightsOn: string;
  lightsOff: string;
  list: string;
  reset: string;
  zoomIn: string;
  zoomOut: string;
  openDetail: string;
  caseLabel: string; // 포스터 상단 'CASE FILE'
  subject: string; // 포스터 '조사 대상'
  photoHint: string; // 사진이 없을 때 안내
  notes: { metrics: string; strengths: string; archive: string; lessons: string; stack: string; contact: string; timeline: string };
}
