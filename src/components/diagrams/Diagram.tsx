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
  itsm: 'ITSM architecture: portal SSO and Nginx in front of a Spring Boot app with inquiry, manual, FAQ and video modules; PostgreSQL, asynchronous mail and Teams notifications after commit, background file cache.',
  platform: 'Data platform architecture: five React apps on a shared FastAPI core (auth, common codes, notification rules, i18n), backed by PostgreSQL with trigger-based history, AWS S3 with signed URLs and the ChatGPT Enterprise API.',
  meeting: 'Meeting room booking architecture: groupware SSO into a Spring MVC module with room hierarchy, booking types, conflict check and a 15-minute reminder scheduler; PostgreSQL, holiday calendar and single-send alerts.',
};

export default function Diagram({
  kind,
  className = '',
  decorative = false,
}: {
  kind: DiagramKey;
  className?: string;
  /** 목록 카드처럼 같은 정보가 상세에도 있을 때 스크린리더에서 숨김 */
  decorative?: boolean;
}) {
  const id = useId().replace(/:/g, '');
  return (
    <IdCtx.Provider value={id}>
    <svg
      viewBox="0 0 480 300"
      role={decorative ? undefined : 'img'}
      aria-label={decorative ? undefined : TITLES[kind]}
      aria-hidden={decorative || undefined}
      className={`diagram w-full h-auto ${className}`}
    >
      <Defs />
      {kind === 'itsm' && <Itsm />}
      {kind === 'platform' && <Platform />}
      {kind === 'meeting' && <Meeting />}
    </svg>
    </IdCtx.Provider>
  );
}
