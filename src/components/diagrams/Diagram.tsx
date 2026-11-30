import { createContext, useContext, useId } from 'react';
import type { DiagramKey } from '../../data/types';

// 페이지에 다이어그램이 여러 개 있어도 marker id 가 겹치지 않도록
const IdCtx = createContext('d');

/*
 * 추상화된 아키텍처 다이어그램 (사내 화면 대신).
 * 색은 CSS 변수만 사용해 라이트/다크 모두 대응.
 * 실제 사내 도메인·IP·DB 이름은 넣지 않습니다.
 */

interface BoxProps {
  x: number;
  y: number;
  w: number;
  h: number;
  label: string;
  sub?: string;
  accent?: boolean;
  dashed?: boolean;
}

function Box({ x, y, w, h, label, sub, accent, dashed }: BoxProps) {
  return (
    <g>
      <rect
        x={x}
        y={y}
        width={w}
        height={h}
        rx={4}
        fill={accent ? 'var(--accent-soft)' : 'var(--surface)'}
        stroke={accent ? 'var(--accent)' : 'var(--line-strong)'}
        strokeDasharray={dashed ? '4 3' : undefined}
      />
      <text x={x + w / 2} y={y + h / 2 + (sub ? -3 : 4)} textAnchor="middle" fontSize="10" fill="var(--ink)">
        {label}
      </text>
      {sub && (
        <text x={x + w / 2} y={y + h / 2 + 11} textAnchor="middle" fontSize="7.5" fill="var(--faint)">
          {sub}
        </text>
      )}
    </g>
  );
}

function Arrow({ d, accent, dashed }: { d: string; accent?: boolean; dashed?: boolean }) {
  const id = useContext(IdCtx);
  return (
    <path
      d={d}
      fill="none"
      stroke={accent ? 'var(--accent)' : 'var(--line-strong)'}
      strokeWidth={1.2}
      strokeDasharray={dashed ? '4 3' : undefined}
      markerEnd={accent ? `url(#${id}-arr-accent)` : `url(#${id}-arr)`}
    />
  );
}

function Defs() {
  const id = useContext(IdCtx);
  return (
    <defs>
      <marker id={`${id}-arr`} viewBox="0 0 8 8" refX="7" refY="4" markerWidth="7" markerHeight="7" orient="auto-start-reverse">
        <path d="M0,0 L8,4 L0,8 z" fill="var(--line-strong)" />
      </marker>
      <marker id={`${id}-arr-accent`} viewBox="0 0 8 8" refX="7" refY="4" markerWidth="7" markerHeight="7" orient="auto-start-reverse">
        <path d="M0,0 L8,4 L0,8 z" fill="var(--accent)" />
      </marker>
    </defs>
  );
}

function GroupLabel({ x, y, children }: { x: number; y: number; children: string }) {
  return (
    <text x={x} y={y} fontSize="9" letterSpacing="0.08em" fill="var(--faint)">
      {children}
    </text>
  );
}

function Itsm() {
  return (
    <>
      <Box x={14} y={46} w={96} h={40} label="Portal SSO" sub="JWT · signed link" />
      <Box x={14} y={130} w={96} h={40} label="Users" sub="web · mobile" />
      <Box x={14} y={214} w={96} h={40} label="Copilot Agent" sub="ITSM·manual·FAQ PDF" dashed />
      <Box x={128} y={130} w={64} h={40} label="Nginx" />

      <rect x={212} y={22} width={156} height={256} rx={6} fill="none" stroke="var(--accent)" strokeDasharray="2 3" />
      <GroupLabel x={222} y={38}>SPRING BOOT</GroupLabel>
      <Box x={222} y={48} w={136} h={44} label="ITSM Inquiry" sub="submit→accept→answer · cc" accent />
      <Box x={222} y={102} w={136} h={44} label="Manuals" sub="PDFBox · Range stream" />
      <Box x={222} y={156} w={136} h={44} label="FAQ" sub="HTML sanitize" />
      <Box x={222} y={210} w={136} h={44} label="Training video" sub="FFmpeg · vtt" />

      <Box x={384} y={48} w={92} h={44} label="PostgreSQL" sub="MyBatis" />
      <Box x={384} y={128} w={92} h={44} label="Mail" sub="submit · answer · cc" accent />
      <Box x={384} y={210} w={92} h={44} label="AWS S3" sub="upload · local cache" />

      <Arrow d="M60,86 L60,126" />
      <Arrow d="M110,150 L124,150" />
      <Arrow d="M192,150 L208,150" />
      {/* 최신 자료를 PDF 로 만들어 에이전트 지식 소스로 제공 */}
      <Arrow d="M208,234 L114,234" dashed />
      <text x={161} y={228} textAnchor="middle" fontSize="7" fill="var(--faint)">latest PDF</text>
      <Arrow d="M358,70 L380,70" />
      <Arrow d="M358,80 C370,80 370,150 380,150" accent dashed />
      <Arrow d="M358,232 L380,232" />
      <text x={240} y={294} fontSize="9" fill="var(--faint)">Docker · Nginx</text>
    </>
  );
}

/* ───────── 상세(개발자용) 다이어그램 공통 ───────── */

interface NodeProps {
  x: number;
  y: number;
  w: number;
  h: number;
  title: string;
  lines?: string[];
  accent?: boolean;
  dashed?: boolean;
}

/** 제목 + 기술 메모 여러 줄 (좌측 정렬) */
function Node({ x, y, w, h, title, lines = [], accent, dashed }: NodeProps) {
  return (
    <g>
      <rect
        x={x}
        y={y}
        width={w}
        height={h}
        rx={4}
        fill={accent ? 'var(--accent-soft)' : 'var(--surface)'}
        stroke={accent ? 'var(--accent)' : 'var(--line-strong)'}
        strokeDasharray={dashed ? '4 3' : undefined}
      />
      <text x={x + 10} y={y + 17} fontSize="10.5" fontWeight="600" fill="var(--ink)">
        {title}
      </text>
      {lines.map((l, i) => (
        <text key={l} x={x + 10} y={y + 33 + i * 12.5} fontSize="8" fill="var(--muted)">
          {l}
        </text>
      ))}
    </g>
  );
}

function TierLabel({ y, children }: { y: number; children: string }) {
  return (
    <text x={14} y={y} fontSize="8.5" letterSpacing="0.12em" fontWeight="600" fill="var(--faint)">
      {children}
    </text>
  );
}

function Dot({ x, y }: { x: number; y: number }) {
  return <circle cx={x} cy={y} r={2.6} fill="var(--accent)" />;
}

/**
 * ITSM 상세 아키텍처 — 개발자 관점.
 * CLIENT → EDGE → APP(Spring Boot, 4개 모듈 + 비동기/배치) → 공유 데이터 계층.
 * PostgreSQL·S3 는 ITSM·매뉴얼·FAQ·교육영상 모두가 같이 쓰므로 전체 폭 버스로 표현.
 */
function ItsmDetailed() {
  const id = useContext(IdCtx);
  const mods = [
    { title: 'ITSM Inquiry', lines: ['submit→accept→answer', 'multi-CC · status stats', 'publishes commit event'], accent: true },
    { title: 'Manuals', lines: ['PDFBox merge · bookmark', 'auto version · rev log', 'HTTP 206 Range stream'] },
    { title: 'FAQ', lines: ['rich-text editor', 'HTML sanitize (XSS)', 'public viewer (Copilot)'] },
    { title: 'Training Video', lines: ['FFmpeg re-encode (bg)', 'WebVTT multi-lang subs', 'chapter markers'] },
  ];
  const colX = (i: number) => 90 + i * 144; // w128 + gap16
  const colC = (i: number) => colX(i) + 64;
  // 오른쪽 레인: NOTIFY 칸 / KNOWLEDGE LOOP 칸
  const NX = 680; // Notifier · Mail
  const KX = 842; // Scheduler · SharePoint · Copilot
  const CW = 150;
  const KC = KX + CW / 2; // 지식 루프 세로 축

  /** DATA → Copilot 으로 올라가는 지식 루프 선 (흐르는 점선) */
  const loop = (y1: number, y2: number) => (
    <path
      d={`M${KC},${y1} L${KC},${y2}`}
      className="flow-up"
      fill="none"
      stroke="var(--accent-strong)"
      strokeWidth={2.2}
      strokeDasharray="6 4"
      markerEnd={`url(#${id}-arr-accent)`}
    />
  );
  const step = (y: number, n: number, label: string) => (
    <g>
      <circle cx={KC - 14} cy={y - 3} r={6} fill="var(--accent-strong)" />
      <text x={KC - 14} y={y} textAnchor="middle" fontSize="7.5" fontWeight="700" fill="var(--bg)">
        {n}
      </text>
      <text x={KC + 8} y={y} fontSize="7.5" fill="var(--accent-strong)">
        {label}
      </text>
    </g>
  );

  return (
    <>
      {/* 계층 구분선 */}
      {[96, 164, 352].map((y) => (
        <line key={y} x1={14} x2={996} y1={y} y2={y} stroke="var(--line)" strokeDasharray="1 4" />
      ))}
      <TierLabel y={58}>CLIENT</TierLabel>
      <TierLabel y={138}>EDGE</TierLabel>
      <TierLabel y={258}>APP</TierLabel>
      <TierLabel y={420}>DATA</TierLabel>

      {/* 오른쪽 레인: 사용자 요청과 무관하게 도는 것들 */}
      <rect x={664} y={12} width={336} height={332} rx={8} fill="var(--line)" opacity={0.45} />
      <line x1={664} x2={664} y1={12} y2={344} stroke="var(--line-strong)" strokeDasharray="2 4" />
      <text x={90} y={24} fontSize="7.5" letterSpacing="0.1em" fill="var(--faint)">USER REQUEST PATH</text>
      <text x={NX} y={24} fontSize="7.5" letterSpacing="0.1em" fill="var(--faint)">OUT-OF-BAND · NOTIFY</text>
      <text x={KX} y={24} fontSize="7.5" letterSpacing="0.1em" fontWeight="600" fill="var(--accent-strong)">
        KNOWLEDGE LOOP
      </text>

      {/* ── CLIENT ── */}
      <Box x={90} y={30} w={170} h={48} label="Web · Mobile" sub="Vanilla JS · fetch / JSON" />
      <Box x={274} y={30} w={170} h={48} label="Sphere Portal SSO" sub="JWT issue → redirect" />
      <Box x={458} y={30} w={192} h={48} label="Mail deep link" sub="signed token → auto login" />
      <Box x={KX} y={30} w={CW} h={48} label="Copilot Agent" sub="M365 · natural-language Q&A" accent />

      <Arrow d="M175,78 L175,108" />
      <Arrow d="M359,78 L359,108" />
      <text x={365} y={96} fontSize="7.5" fill="var(--faint)">JWT</text>
      <Arrow d="M554,78 L554,108" />
      <text x={560} y={96} fontSize="7.5" fill="var(--faint)">token</text>

      {/* ── EDGE ── */}
      <Box x={90} y={112} w={560} h={44} label="Nginx · reverse proxy" sub="static assets · /api proxy · Range (206) pass-through" />
      <Box x={NX} y={112} w={CW} h={44} label="Mail" sub="SMTP" />
      <Box x={KX} y={112} w={CW} h={44} label="SharePoint" sub="knowledge PDF" accent />

      {/* ── APP: Spring Boot ── */}
      <rect x={84} y={172} width={572} height={166} rx={6} fill="none" stroke="var(--accent)" strokeDasharray="2 3" />
      <GroupLabel x={96} y={189}>SPRING BOOT · JAVA 17 · MYBATIS</GroupLabel>
      <rect x={672} y={172} width={322} height={166} rx={6} fill="none" stroke="var(--line-strong)" strokeDasharray="4 3" />
      <GroupLabel x={682} y={189}>SAME JVM · BACKGROUND</GroupLabel>

      <Arrow d="M370,156 L370,194" />

      {/* 모듈 → 공유 데이터 버스 */}
      {mods.map((_, i) => (
        <line key={i} x1={colC(i)} x2={colC(i)} y1={324} y2={366} stroke="var(--accent)" strokeWidth={1.2} />
      ))}

      <Box x={90} y={198} w={560} h={30} label="Security filter · JWT verify · signed-link token · role check" />
      {mods.map((_, i) => (
        <Arrow key={i} d={`M${colC(i)},228 L${colC(i)},236`} />
      ))}
      {mods.map((m, i) => (
        <Node key={m.title} x={colX(i)} y={240} w={128} h={84} title={m.title} lines={m.lines} accent={m.accent} />
      ))}

      {/* 비동기 알림: 커밋 이벤트 → Notifier → Mail */}
      <Node x={NX} y={200} w={CW} h={84} title="Notifier" lines={['after-commit event', '@Async · mail only', 'failure ≠ rollback']} dashed />
      <Arrow d="M650,282 L676,282" accent dashed />
      {/* 그룹 라벨을 피해 오른쪽으로 */}
      <Arrow d={`M${NX + CW - 18},200 L${NX + CW - 18},160`} accent dashed />

      {/* 지식 루프: DATA → Scheduler → SharePoint → Copilot */}
      <Node
        x={KX}
        y={200}
        w={CW}
        h={84}
        title="@Scheduled · daily"
        lines={['ITSM·manual·FAQ → PDF', 'leaver perm. cleanup', 'cache · FFmpeg (bg)']}
        accent
      />
      {loop(366, 288)}
      {loop(200, 160)}
      {loop(112, 82)}
      {step(330, 1, 'latest data')}
      {step(184, 2, 'upload PDF')}
      {step(100, 3, 'knowledge source')}

      {/* ── 공유 데이터 버스 ── */}
      <line x1={colC(0)} x2={KC} y1={366} y2={366} stroke="var(--accent)" strokeWidth={1.6} />
      {[...mods.map((_, i) => colC(i)), KC].map((x) => (
        <Dot key={x} x={x} y={366} />
      ))}
      <text x={226} y={361} textAnchor="middle" fontSize="7.5" fill="var(--faint)">
        MyBatis / JDBC · AWS SDK (S3)
      </text>
      <Arrow d="M420,366 L420,392" accent />
      <Arrow d="M740,366 L740,392" accent />

      <rect x={84} y={376} width={916} height={84} rx={6} fill="none" stroke="var(--accent)" strokeDasharray="2 3" />
      <GroupLabel x={96} y={389}>SHARED DATA LAYER — ITSM · MANUAL · FAQ · VIDEO</GroupLabel>
      <Node
        x={96}
        y={396}
        w={440}
        h={56}
        title="PostgreSQL"
        lines={['inquiry · CC · comments · manual revisions', 'FAQ · video metadata · users · roles']}
        accent
      />
      <Node
        x={548}
        y={396}
        w={444}
        h={56}
        title="AWS S3"
        lines={['attachments · manual PDF · video MP4 · .vtt', 'local disk cache in front of S3']}
        accent
      />

      {/* 배포 · 범례 */}
      <text x={14} y={482} fontSize="8" fill="var(--faint)">
        DEPLOY ▸ Docker (nginx + app containers) · shell deploy script
      </text>
      <g fontSize="7.5" fill="var(--faint)">
        <line x1={560} x2={584} y1={479} y2={479} stroke="var(--line-strong)" strokeWidth={1.2} />
        <text x={590} y={482}>sync request</text>
        <line x1={664} x2={688} y1={479} y2={479} stroke="var(--accent)" strokeWidth={1.2} strokeDasharray="4 3" />
        <text x={694} y={482}>async / event</text>
        <line x1={772} x2={796} y1={479} y2={479} stroke="var(--line-strong)" strokeWidth={1.2} strokeDasharray="4 3" />
        <text x={802} y={482}>external</text>
        <line x1={862} x2={886} y1={479} y2={479} stroke="var(--accent-strong)" strokeWidth={2.2} strokeDasharray="6 4" />
        <text x={892} y={482}>knowledge loop</text>
      </g>
    </>
  );
}

function Platform() {
  const apps = ['C&S', 'Planning', 'People', 'AI', 'System'];
  return (
    <>
      <GroupLabel x={14} y={26}>REACT · TYPESCRIPT</GroupLabel>
      {apps.map((a, i) => (
        <Box key={a} x={14 + i * 92} y={34} w={82} h={40} label={a} accent={i === 0} />
      ))}
      {apps.map((a, i) => (
        <Arrow key={a} d={`M${55 + i * 92},74 L${55 + i * 92},104`} />
      ))}

      <rect x={14} y={108} width={450} height={70} rx={6} fill="none" stroke="var(--accent)" strokeDasharray="2 3" />
      <GroupLabel x={24} y={124}>FASTAPI · SHARED CORE</GroupLabel>
      <Box x={24} y={132} w={104} h={36} label="Auth · RBAC" />
      <Box x={136} y={132} w={104} h={36} label="Common codes" />
      <Box x={248} y={132} w={104} h={36} label="Notify rules" />
      <Box x={360} y={132} w={94} h={36} label="i18n ko/en" />

      <Box x={14} y={214} w={128} h={48} label="PostgreSQL" sub="trigger-based history" accent />
      <Box x={168} y={214} w={128} h={48} label="AWS S3" sub="signed URL" />
      <Box x={322} y={214} w={142} h={48} label="ChatGPT Enterprise" sub="API" dashed />

      <Arrow d="M78,178 L78,210" />
      <Arrow d="M232,178 L232,210" />
      <Arrow d="M393,178 L393,210" dashed />
      <Box x={14} y={274} w={128} h={20} label="↻ HR sync · hourly" />
    </>
  );
}

function Meeting() {
  return (
    <>
      <GroupLabel x={14} y={26}>SPHERE PORTAL</GroupLabel>
      <Box x={14} y={34} w={96} h={40} label="Groupware SSO" />
      <Box x={14} y={92} w={96} h={40} label="Web · Mobile" />

      <rect x={136} y={22} width={190} height={196} rx={6} fill="none" stroke="var(--accent)" strokeDasharray="2 3" />
      <GroupLabel x={146} y={38}>SPRING MVC · JSP</GroupLabel>
      <Box x={146} y={46} w={170} h={36} label="Factory › Zone › Room" />
      <Box x={146} y={90} w={170} h={36} label="Booking" sub="regular·buyer·recurring" accent />
      <Box x={146} y={134} w={170} h={36} label="Conflict check" />
      <Box x={146} y={176} w={170} h={34} label="Scheduler · T-15min" accent />

      <Box x={350} y={46} w={116} h={40} label="PostgreSQL" />
      <Box x={350} y={110} w={116} h={40} label="Calendar" sub="9-country holidays" />
      <Box x={350} y={174} w={116} h={40} label="Alert + Mail" sub="send once (lock)" accent />

      <Arrow d="M110,54 L142,64" />
      <Arrow d="M110,112 L142,108" />
      <Arrow d="M316,64 L346,64" />
      <Arrow d="M316,108 C332,108 332,130 346,130" />
      <Arrow d="M316,193 L346,193" accent />

      <Box x={136} y={238} w={190} h={40} label="Legacy bookings" sub="migrated" dashed />
      <Arrow d="M231,238 L231,214" dashed />
    </>
  );
}

const TITLES: Record<DiagramKey, string> = {
  itsm: 'ITSM architecture: portal SSO and Nginx in front of a Spring Boot app with inquiry, manual, FAQ and video modules; PostgreSQL, asynchronous mail notifications after commit, background file cache.',
  platform: 'Data platform architecture: five React apps on a shared FastAPI core (auth, common codes, notification rules, i18n), backed by PostgreSQL with trigger-based history, AWS S3 with signed URLs and the ChatGPT Enterprise API.',
  meeting: 'Meeting room booking architecture: groupware SSO into a Spring MVC module with room hierarchy, booking types, conflict check and a 15-minute reminder scheduler; PostgreSQL, holiday calendar and single-send alerts.',
};

const DETAILED_TITLES: Partial<Record<DiagramKey, string>> = {
  itsm: 'ITSM technical architecture. Clients (web/mobile in Vanilla JS, Sphere portal SSO issuing JWT, signed-token mail links, Copilot agent) reach Nginx, which proxies to a Spring Boot / Java 17 / MyBatis application. A security filter verifies JWT and signed-link tokens and checks roles in front of four modules: ITSM inquiry workflow, manuals (PDFBox merge, auto versioning, HTTP Range streaming), FAQ (server-side HTML sanitizing) and training video (background FFmpeg re-encode, WebVTT subtitles). Outside the request path, an after-commit async notifier sends mail, and a knowledge loop runs from the shared data layer through a daily scheduled job that exports the latest ITSM, manual and FAQ content to PDF, uploads it to SharePoint and feeds the Copilot agent as its knowledge source; the same jobs clean up leaver permissions and rebuild caches. All modules share one data layer: PostgreSQL and AWS S3. Deployed with Docker containers for Nginx and the app.',
};

/** 상세 다이어그램이 있는 종류는 모달에서 더 넓은 캔버스로 */
const DETAILED_VIEWBOX: Partial<Record<DiagramKey, string>> = {
  itsm: '0 0 1004 494',
};

export function hasDetailedDiagram(kind: DiagramKey) {
  return kind in DETAILED_VIEWBOX;
}

export default function Diagram({
  kind,
  className = '',
  decorative = false,
  detailed = false,
}: {
  kind: DiagramKey;
  className?: string;
  /** 목록 카드처럼 같은 정보가 상세에도 있을 때 스크린리더에서 숨김 */
  decorative?: boolean;
  /** 프로젝트 상세(모달)용 기술 스택 중심 다이어그램 */
  detailed?: boolean;
}) {
  const id = useId().replace(/:/g, '');
  const useDetailed = detailed && hasDetailedDiagram(kind);
  const label = useDetailed ? DETAILED_TITLES[kind] : TITLES[kind];
  return (
    <IdCtx.Provider value={id}>
    <svg
      viewBox={useDetailed ? DETAILED_VIEWBOX[kind] : '0 0 480 300'}
      role={decorative ? undefined : 'img'}
      aria-label={decorative ? undefined : label}
      aria-hidden={decorative || undefined}
      className={`diagram w-full h-auto ${className}`}
    >
      <Defs />
      {kind === 'itsm' && (useDetailed ? <ItsmDetailed /> : <Itsm />)}
      {kind === 'platform' && <Platform />}
      {kind === 'meeting' && <Meeting />}
    </svg>
    </IdCtx.Provider>
  );
}
