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
    { title: 'ITSM', lines: ['submit→accept→answer', 'multi-CC · status stats', 'publishes commit event'] },
    { title: 'Manuals', lines: ['PDFBox merge · bookmark', 'auto version · rev log', 'HTTP 206 Range stream'] },
    { title: 'FAQ', lines: ['rich-text editor', 'HTML sanitize (XSS)'] },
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
      {[96, 164, 386].map((y) => (
        <line key={y} x1={14} x2={996} y1={y} y2={y} stroke="var(--line)" strokeDasharray="1 4" />
      ))}
      <TierLabel y={58}>CLIENT</TierLabel>
      <TierLabel y={138}>EDGE</TierLabel>
      <TierLabel y={258}>APP</TierLabel>
      <TierLabel y={440}>DATA</TierLabel>

      {/* 오른쪽 레인: 사용자 요청과 무관하게 도는 것들 */}
      <rect x={664} y={12} width={336} height={332} rx={8} fill="var(--line)" opacity={0.45} />
      <line x1={664} x2={664} y1={12} y2={344} stroke="var(--line-strong)" strokeDasharray="2 4" />
      <text x={90} y={24} fontSize="7.5" letterSpacing="0.1em" fill="var(--faint)">USER REQUEST PATH</text>
      <text x={NX} y={24} fontSize="7.5" letterSpacing="0.1em" fill="var(--faint)">OUT-OF-BAND · NOTIFY</text>
      <text x={KX} y={24} fontSize="7.5" letterSpacing="0.1em" fontWeight="600" fill="var(--accent-strong)">
        KNOWLEDGE LOOP
      </text>

      {/* ── CLIENT ── */}
      <Box x={90} y={30} w={270} h={48} label="IT 통합 Portal SSO" sub="JWT issue → redirect" />
      <Box x={380} y={30} w={270} h={48} label="Mail deep link" sub="signed token → auto login" />
      <Box x={NX} y={30} w={CW} h={48} label="Recipients" sub="requester · assignee · CC" />
      <Box x={KX} y={30} w={CW} h={48} label="Copilot Agent" sub="M365 · natural-language Q&A" accent />

      <Arrow d="M225,78 L225,108" />
      <text x={231} y={96} fontSize="7.5" fill="var(--faint)">JWT</text>
      <Arrow d="M515,78 L515,108" />
      <text x={521} y={96} fontSize="7.5" fill="var(--faint)">token</text>

      {/* ── EDGE ── */}
      <Box x={90} y={112} w={560} h={44} label="Nginx · reverse proxy" sub="static assets · /api proxy · Range (206) pass-through" />
      <Box x={NX} y={112} w={70} h={44} label="Mail" sub="SMTP" />
      <Box x={NX + 80} y={112} w={70} h={44} label="Work alert" sub="IT portal" />
      <Box x={KX} y={112} w={CW} h={44} label="SharePoint" sub="ITSM · manual · FAQ PDF" accent />

      {/* ── APP: Spring Boot ── */}
      <rect x={84} y={172} width={572} height={166} rx={6} fill="none" stroke="var(--accent)" strokeDasharray="2 3" />
      <GroupLabel x={96} y={189}>SPRING BOOT · JAVA 17 · MYBATIS</GroupLabel>
      <rect x={672} y={172} width={322} height={166} rx={6} fill="none" stroke="var(--line-strong)" strokeDasharray="4 3" />
      <GroupLabel x={682} y={332}>BACKGROUND JOBS</GroupLabel>

      <Arrow d="M370,156 L370,194" />

      {/* 모듈 4개 → 공유 데이터 계층 (동기 요청: 회색 실선) */}
      {mods.map((_, i) => (
        <Arrow key={i} d={`M${colC(i)},324 L${colC(i)},394`} />
      ))}
      <text x={colC(3) + 6} y={384} fontSize="7.5" fill="var(--faint)">
        MyBatis / JDBC · AWS SDK (S3)
      </text>

      <Box x={90} y={198} w={560} h={30} label="Security filter · JWT verify · signed-link token · role check" />
      {mods.map((_, i) => (
        <Arrow key={i} d={`M${colC(i)},228 L${colC(i)},236`} />
      ))}
      {mods.map((m, i) => (
        <Node key={m.title} x={colX(i)} y={240} w={128} h={84} title={m.title} lines={m.lines} />
      ))}

      {/* 비동기 알림: ITSM 커밋 이벤트만 → Notifier → 메일 + IT 통합 포털 업무 알림 → 문의자·답변자·참조자 */}
      <Node x={NX} y={200} w={CW} h={84} title="Notifier" lines={['ITSM only · after-commit', '@Async · mail + portal alert', 'failure ≠ rollback']} dashed />
      <Arrow d={`M110,324 L110,346 L${NX + 125},346 L${NX + 125},288`} accent dashed />
      <text x={NX + 131} y={318} fontSize="7.5" fill="var(--accent-strong)">
        ITSM commit
      </text>
      <Arrow d={`M${NX + 35},200 L${NX + 35},160`} accent dashed />
      <Arrow d={`M${NX + 115},200 L${NX + 115},160`} accent dashed />
      <Arrow d={`M${NX + 35},112 L${NX + 35},82`} accent dashed />
      <Arrow d={`M${NX + 115},112 L${NX + 115},82`} accent dashed />

      {/* 지식 루프: DATA → Scheduler → SharePoint → Copilot */}
      <Node
        x={KX}
        y={200}
        w={CW}
        h={84}
        title="@Scheduled · daily"
        lines={['ITSM · manual · FAQ', '→ latest PDF each', 'also: leaver perm. · cache']}
        accent
      />
      {/* ITSM · 매뉴얼 · FAQ → @Scheduled (지식 루프: 굵은 초록 점선) */}
      <path
        d={`M${colX(0) + 112},324 L${colX(0) + 112},362 L${KC},362 L${KC},288`}
        className="flow-up"
        fill="none"
        stroke="var(--accent-strong)"
        strokeWidth={2.2}
        strokeDasharray="6 4"
        markerEnd={`url(#${id}-arr-accent)`}
      />
      {[1, 2].map((i) => (
        <g key={i}>
          <path
            d={`M${colX(i) + 112},324 L${colX(i) + 112},362`}
            fill="none"
            stroke="var(--accent-strong)"
            strokeWidth={2.2}
            strokeDasharray="6 4"
          />
          <Dot x={colX(i) + 112} y={362} />
        </g>
      ))}
      {loop(200, 160)}
      {loop(112, 82)}
      {step(330, 1, '3 sources')}
      {step(184, 2, '3 PDFs')}
      {step(100, 3, 'knowledge source')}

      <rect x={84} y={396} width={916} height={84} rx={6} fill="none" stroke="var(--accent)" strokeDasharray="2 3" />
      <GroupLabel x={96} y={409}>SHARED DATA LAYER — ITSM · MANUAL · FAQ · VIDEO</GroupLabel>
      <Node
        x={96}
        y={416}
        w={440}
        h={56}
        title="PostgreSQL"
        lines={['inquiry · CC · comments · manual revisions', 'FAQ · video metadata · users · roles']}
        accent
      />
      <Node
        x={548}
        y={416}
        w={444}
        h={56}
        title="AWS S3"
        lines={['attachments · manual PDF · video MP4 · .vtt', 'local disk cache in front of S3']}
        accent
      />

      {/* 배포 · 범례 */}
      <text x={14} y={502} fontSize="8" fill="var(--faint)">
        DEPLOY ▸ Docker (nginx + app containers) · shell deploy script
      </text>
      <g fontSize="7.5" fill="var(--faint)">
        <line x1={560} x2={584} y1={499} y2={499} stroke="var(--line-strong)" strokeWidth={1.2} />
        <text x={590} y={502}>sync request</text>
        <line x1={664} x2={688} y1={499} y2={499} stroke="var(--accent)" strokeWidth={1.2} strokeDasharray="4 3" />
        <text x={694} y={502}>async / event</text>
        <line x1={772} x2={796} y1={499} y2={499} stroke="var(--line-strong)" strokeWidth={1.2} strokeDasharray="4 3" />
        <text x={802} y={502}>external</text>
        <line x1={862} x2={886} y1={499} y2={499} stroke="var(--accent-strong)" strokeWidth={2.2} strokeDasharray="6 4" />
        <text x={892} y={502}>knowledge loop</text>
      </g>
    </>
  );
}

/* ───────── 상세 다이어그램 공통: 범례 ───────── */

function Legend({ y, loop, note }: { y: number; loop: string; note?: string }) {
  return (
    <>
      {note && (
        <text x={14} y={y + 3} fontSize="8" fill="var(--faint)">
          {note}
        </text>
      )}
      <g fontSize="7.5" fill="var(--faint)">
        <line x1={560} x2={584} y1={y} y2={y} stroke="var(--line-strong)" strokeWidth={1.2} />
        <text x={590} y={y + 3}>sync request</text>
        <line x1={664} x2={688} y1={y} y2={y} stroke="var(--accent)" strokeWidth={1.2} strokeDasharray="4 3" />
        <text x={694} y={y + 3}>scheduled</text>
        <line x1={760} x2={784} y1={y} y2={y} stroke="var(--line-strong)" strokeWidth={1.2} strokeDasharray="4 3" />
        <text x={790} y={y + 3}>external</text>
        <line x1={850} x2={874} y1={y} y2={y} stroke="var(--accent-strong)" strokeWidth={2.2} strokeDasharray="6 4" />
        <text x={880} y={y + 3}>{loop}</text>
      </g>
    </>
  );
}

/**
 * 회의실 예약 · 캘린더 · 업무 알림 상세 — 흐름도.
 * 왼쪽: IT 통합 포털 SSO → 회의실 예약 (들어오는 곳).
 * 가운데: 결국 도착하는 두 곳, 업무 알림과 캘린더 (포털 대시보드에 보임).
 * 오른쪽: 같은 두 곳으로 들어오는 다른 출처 — 업무 알림은 PLM·SAP·SRM·ITSM 등,
 * 캘린더는 개인 입력 · 공유 등록 · 전사 일정 · 공휴일.
 */
function MeetingDetailed() {
  const HX = 380; // 허브 x
  const HW = 300;
  const SX = 780; // 출처 x
  const SW = 180;
  const alertSrc = ['PLM', 'SAP', 'SRM', 'ITSM'];
  const calSrc = [
    { label: 'Personal input', sub: 'events I enter myself' },
    { label: 'Shared events', sub: 'registered as shared · team · dept' },
    { label: 'Company schedule', sub: 'company-wide events' },
  ];

  return (
    <>
      {/* 열 제목 */}
      <text x={40} y={26} fontSize="7.5" letterSpacing="0.1em" fill="var(--faint)">ENTRY</text>
      <text x={HX} y={26} fontSize="7.5" letterSpacing="0.1em" fontWeight="600" fill="var(--accent-strong)">
        WHERE IT LANDS · IT 통합 PORTAL DASHBOARD
      </text>
      <text x={SX} y={26} fontSize="7.5" letterSpacing="0.1em" fill="var(--faint)">ALSO FLOWS IN FROM</text>

      {/* ── 왼쪽: SSO → 회의실 예약 ── */}
      <Box x={40} y={44} w={190} h={48} label="IT 통합 Portal SSO" sub="the only way in · no separate login" />
      <Arrow d="M135,92 L135,138" />
      <Node
        x={40}
        y={142}
        w={190}
        h={122}
        title="Meeting room booking"
        lines={['Factory › Zone › Room', 'regular · buyer · recurring', 'attendees: team · person', 'conflict check → save']}
      />

      {/* 예약 → 15분 전 알림 → 업무 알림 + 메일 */}
      <Arrow d="M230,170 L244,170 L244,95 L254,95" accent dashed />
      <Node x={258} y={60} w={100} h={70} title="T-15 reminder" lines={['every server', 'DB lock → once']} accent />
      <Arrow d={`M358,95 L${HX - 4},95`} accent dashed />
      <Arrow d="M308,130 L308,146" accent dashed />
      <Box x={258} y={150} w={100} h={34} label="Mail" sub="to attendees" />

      {/* 예약 → 캘린더 자동 표시 */}
      <Arrow d={`M230,250 L${HX - 4},250`} accent />
      <text x={303} y={244} textAnchor="middle" fontSize="7.5" fill="var(--accent-strong)">
        auto event
      </text>

      {/* ── 가운데: 도착하는 두 곳 ── */}
      <Node
        x={HX}
        y={40}
        w={HW}
        h={164}
        title="Work alerts"
        lines={[
          'my alerts from every IT system, in one inbox',
          'meeting reminders 15 minutes before',
          'read · unread · deep link back to each system',
          'shown on the IT 통합 Portal dashboard',
        ]}
        accent
      />
      <Node
        x={HX}
        y={226}
        w={HW}
        h={164}
        title="Calendar"
        lines={[
          'personal events entered by each user',
          'events shared with a team or department',
          'company schedule · holidays',
          'meeting bookings appear automatically',
          'shown on the IT 통합 Portal dashboard',
        ]}
        accent
      />

      {/* ── 오른쪽: 업무 알림으로 들어오는 다른 IT 시스템 ── */}
      {alertSrc.map((name, k) => {
        const y = 44 + k * 38;
        return (
          <g key={name}>
            <Box x={SX} y={y} w={SW} h={30} label={name} dashed />
            <Arrow d={`M${SX},${y + 15} L${HX + HW + 4},${y + 15}`} dashed />
          </g>
        );
      })}
      <text x={SX + SW / 2} y={204} textAnchor="middle" fontSize="7.5" fill="var(--faint)">
        + every other IT system
      </text>

      {/* ── 오른쪽: 캘린더로 들어오는 곳 ── */}
      {calSrc.map((c, k) => {
        const y = 230 + k * 42;
        return (
          <g key={c.label}>
            <Box x={SX} y={y} w={SW} h={34} label={c.label} sub={c.sub} />
            <Arrow d={`M${SX},${y + 17} L${HX + HW + 4},${y + 17}`} />
          </g>
        );
      })}
      <Box x={SX} y={356} w={SW} h={30} label="Holidays" sub="9 countries · auto sync" dashed />
      <Arrow d={`M${SX},371 L${HX + HW + 4},371`} dashed />

      {/* 저장 · 범례 */}
      <text x={40} y={420} fontSize="8" fill="var(--faint)">
        STORE ▸ PostgreSQL — bookings · calendar events · work alerts (per user) · reminder send log
      </text>
      <g fontSize="7.5" fill="var(--faint)">
        <line x1={640} x2={664} y1={417} y2={417} stroke="var(--line-strong)" strokeWidth={1.2} />
        <text x={670} y={420}>user action</text>
        <line x1={730} x2={754} y1={417} y2={417} stroke="var(--accent)" strokeWidth={1.2} />
        <text x={760} y={420}>automatic</text>
        <line x1={812} x2={836} y1={417} y2={417} stroke="var(--accent)" strokeWidth={1.2} strokeDasharray="4 3" />
        <text x={842} y={420}>scheduled</text>
        <line x1={896} x2={920} y1={417} y2={417} stroke="var(--line-strong)" strokeWidth={1.2} strokeDasharray="4 3" />
        <text x={926} y={420}>other system</text>
      </g>
    </>
  );
}

/**
 * 데이터 플랫폼 상세.
 * 임직원은 IT 통합 포털 SSO 로 모든 업무 플랫폼에 바로 접속(아래 버스),
 * System 은 IT 관리자가 각 플랫폼의 공통코드·메뉴·권한·외부 계정을 관리하는 관리 콘솔(위 띠).
 * 외부 ID 로그인은 C&S 만, People 은 SAP HR, AI 는 Compliance API 에서 데이터를 가져옴.
 */
function PlatformDetailed() {
  const id = useContext(IdCtx);
  const plats = [
    { title: 'C&S', lines: ['factory profile', 'doc vault · audit', 'own + outsourced factories'] },
    { title: 'Planning', lines: ['plan templates', 'round → submit → review', '9-step workflow'] },
    { title: 'AI', lines: ['subscriptions · ROI', 'cases · likes · stats', 'usage per user'] },
    { title: 'People', lines: ['org chart · staff', 'HR moves · history', 'SAP · PLM · SRM accounts'] },
  ];
  const px = (i: number) => 240 + i * 132; // w124 + gap8
  const pc = (i: number) => px(i) + 62;
  const PY = 150;
  const PH = 84;
  const PB = PY + PH; // 234
  const BUS = 250;
  const EX = 800;
  const EW = 190;

  return (
    <>
      {/* 열 제목 */}
      <text x={20} y={24} fontSize="7.5" letterSpacing="0.1em" fill="var(--faint)">WHO SIGNS IN</text>
      <text x={240} y={24} fontSize="7.5" letterSpacing="0.1em" fontWeight="600" fill="var(--accent-strong)">
        PLATFORMS · REACT + FASTAPI
      </text>
      <text x={EX} y={24} fontSize="7.5" letterSpacing="0.1em" fill="var(--faint)">EXTERNAL DATA · HOURLY</text>

      {/* ── IT 관리자 → System 관리 콘솔 → 각 플랫폼 관리 ── */}
      <Box x={20} y={46} w={180} h={40} label="IT admin" sub="manages the platforms" />
      <Arrow d="M200,66 L236,66" accent />
      <Node
        x={240}
        y={36}
        w={520}
        h={64}
        title="System — IT admin console"
        lines={['common codes · menus · roles & access · external user accounts', 'notify rules · i18n ko / en — set per platform']}
        accent
      />
      {plats.map((_, i) => (
        <Arrow key={i} d={`M${pc(i)},100 L${pc(i)},${PY - 4}`} accent dashed />
      ))}
      <text x={pc(0) + 6} y={128} fontSize="7.5" fill="var(--accent-strong)">manages</text>

      {/* ── 업무 플랫폼 4개 ── */}
      {plats.map((pl, i) => (
        <Node key={pl.title} x={px(i)} y={PY} w={124} h={PH} title={pl.title} lines={pl.lines} />
      ))}

      {/* ── 임직원: SSO 로 모든 플랫폼에 ── */}
      <Box x={20} y={120} w={180} h={40} label="Employees" sub="internal users" />
      <Arrow d="M110,160 L110,172" />
      <Box x={20} y={176} w={180} h={44} label="IT 통합 Portal SSO" sub="one login → every platform" />
      <path d={`M200,198 L220,198 L220,${BUS} L${pc(3)},${BUS}`} fill="none" stroke="var(--line-strong)" strokeWidth={1.2} />
      {plats.map((_, i) => (
        <Arrow key={i} d={`M${pc(i)},${BUS} L${pc(i)},${PB + 4}`} />
      ))}

      {/* ── 외부 ID 로그인: C&S 만 ── */}
      <Box x={20} y={260} w={180} h={44} label="Browser login" sub="external ID · C&S only" dashed />
      <Arrow d={`M200,282 L${pc(0) + 38},282 L${pc(0) + 38},${PB + 4}`} dashed />
      <text x={260} y={278} textAnchor="middle" fontSize="7.5" fill="var(--faint)">
        C&amp;S only
      </text>

      {/* ── 외부 데이터 ── */}
      <Box x={EX} y={170} w={EW} h={44} label="SAP HR" sub="hourly sync · lock · leavers off SSO" accent />
      <path
        d={`M${EX},192 L${px(3) + 128},192`}
        className="flow-up"
        fill="none"
        stroke="var(--accent-strong)"
        strokeWidth={2.2}
        strokeDasharray="6 4"
        markerEnd={`url(#${id}-arr-accent)`}
      />
      <Box x={EX} y={244} w={EW} h={44} label="Compliance API" sub="ChatGPT Enterprise · usage data" dashed />
      <Arrow d={`M${EX},266 L${pc(2) + 34},266 L${pc(2) + 34},${PB + 4}`} dashed />

      {/* ── 공유 데이터 ── */}
      <Arrow d="M450,254 L450,300" />
      <rect x={230} y={304} width={760} height={64} rx={6} fill="none" stroke="var(--accent)" strokeDasharray="2 3" />
      <GroupLabel x={242} y={318}>SHARED DATA — EVERY PLATFORM</GroupLabel>
      <Node x={470} y={310} w={320} h={52} title="PostgreSQL" lines={['plans · people · AI usage · C&S · codes · users', 'DB triggers → change history']} accent />
      <Node x={EX} y={310} w={EW - 6} h={52} title="AWS S3" lines={['attachments · signed URL']} accent />

      <Legend y={392} loop="HR sync" note="DEPLOY ▸ Docker" />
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
      <Box x={322} y={214} w={142} h={48} label="ChatGPT Enterprise" sub="Compliance API" dashed />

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
      <GroupLabel x={14} y={26}>IT 통합 PORTAL</GroupLabel>
      <Box x={14} y={34} w={96} h={40} label="Portal SSO" sub="the only way in" />
      <Box x={14} y={92} w={96} h={40} label="Dashboard" sub="calendar · alerts" />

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
  platform: 'Data platform architecture: employees reach every platform through portal SSO and external IDs reach C&S only; IT admins manage each platform from the System console (codes, access, roles); People pulls from SAP HR and AI from the ChatGPT Enterprise Compliance API; PostgreSQL with trigger-based history and AWS S3.',
  meeting: 'Room booking, calendar and work alerts inside the integrated IT portal: reached only through portal SSO; bookings appear on the calendar automatically, a reminder sends mail and a work alert 15 minutes before, and the work-alert inbox collects alerts from every IT system such as SRM, PLM, SAP and ITSM.',
};

const DETAILED_TITLES: Partial<Record<DiagramKey, string>> = {
  meeting: 'Meeting room booking, calendar and work alerts as a flow. Users enter only through integrated IT portal SSO and book a room (factory, zone, room; regular, buyer and recurring bookings with attendees and a conflict check). Every booking ends up in two places shown on the IT portal dashboard: a reminder running on every server takes a database lock and, 15 minutes before the meeting, sends one work alert and one mail to attendees, and the booking is added to the calendar automatically. Work alerts also flow in from PLM, SAP, SRM, ITSM and every other IT system, so each user has one inbox. The calendar also takes events each user enters, events registered as shared with a team or department, the company schedule and holidays for 9 countries (synced automatically). Everything is stored in PostgreSQL.',
  platform: 'Data platform technical architecture. Employees sign in once through integrated IT portal SSO and reach every business platform directly: C&S, Planning, AI and People, each a React and TypeScript app with its own FastAPI module. Users with an external ID sign in from a browser and can reach only C&S. The System platform is the IT admin console: IT administrators use it to manage common codes, menus, roles and access, external user accounts, notification rules and Korean/English i18n for each platform. People pulls HR master data from SAP HR every hour under an advisory lock and removes leavers from SSO; AI pulls usage data from the ChatGPT Enterprise Compliance API. Every platform shares PostgreSQL, where database triggers record change history, and AWS S3 for attachments behind signed URLs.',
  itsm: 'ITSM technical architecture. Clients (integrated IT portal SSO issuing JWT, signed-token mail links, Copilot agent) reach Nginx, which proxies to a Spring Boot / Java 17 / MyBatis application. A security filter verifies JWT and signed-link tokens and checks roles in front of four modules: ITSM inquiry workflow, manuals (PDFBox merge, auto versioning, HTTP Range streaming), FAQ (server-side HTML sanitizing) and training video (background FFmpeg re-encode, WebVTT subtitles). Outside the request path, an after-commit async notifier fires only for ITSM inquiries and sends both mail and an IT portal work alert to the requester, assignee and CC recipients, and a knowledge loop runs from the shared data layer through a daily scheduled job that exports the latest ITSM, manual and FAQ content as three PDFs, uploads it to SharePoint and feeds the Copilot agent as its knowledge source; the same jobs clean up leaver permissions and rebuild caches. All modules share one data layer: PostgreSQL and AWS S3. Deployed with Docker containers for Nginx and the app.',
};

/** 상세 다이어그램이 있는 종류는 모달에서 더 넓은 캔버스로 */
const DETAILED_VIEWBOX: Partial<Record<DiagramKey, string>> = {
  itsm: '0 0 1004 514',
  meeting: '0 0 1004 432',
  platform: '0 0 1004 404',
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
      {kind === 'platform' && (useDetailed ? <PlatformDetailed /> : <Platform />)}
      {kind === 'meeting' && (useDetailed ? <MeetingDetailed /> : <Meeting />)}
    </svg>
    </IdCtx.Provider>
  );
}
