import { useEffect, useRef } from 'react';
import { animate, stagger } from 'animejs';
import type { Lang } from '../../data/types';
import { prefersReducedMotion } from '../../hooks/motion';

/*
 * Hero 가운데: 스케줄러·배포 로그 카드.
 * 직접 만들고 운영 중인 자동화 작업이 한 줄씩 조용히 쌓임 (한 번 재생 후 커서만 깜빡임).
 * 시각은 예시이며, 작업 내용과 주기는 실제 운영 중인 것.
 */

type Line = { time: string; ko: string; en: string; status: 'ok' | 'sent' | 'deploy' };

const LINES: Line[] = [
  { time: '00:00', ko: '퇴사자 권한 회수', en: 'Revoke leaver access', status: 'ok' },
  { time: '00:30', ko: '답변완료 문의 PDF 보관', en: 'Archive closed tickets (PDF)', status: 'ok' },
  { time: '03:00', ko: '공휴일 동기화 · 9개국', en: 'Sync holidays · 9 countries', status: 'ok' },
  { time: '09:00', ko: '인사 데이터 동기화', en: 'Sync HR data', status: 'ok' },
  { time: '09:00', ko: '마감·만료 알림 발송', en: 'Send due & expiry alerts', status: 'sent' },
  { time: '09:45', ko: '회의 15분 전 알림', en: 'Meeting reminder (15 min)', status: 'sent' },
  { time: '10:12', ko: 'ITSM 배포 · Jenkins → Docker', en: 'Deploy ITSM · Jenkins → Docker', status: 'deploy' },
];

const STATUS = {
  ok: { ko: '완료', en: 'done' },
  sent: { ko: '발송', en: 'sent' },
  deploy: { ko: '배포', en: 'live' },
} as const;

export default function OpsLog({ lang }: { lang: Lang }) {
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const root = ref.current;
    if (!root) return;
    const rows = root.querySelectorAll<HTMLElement>('[data-log]');
    if (prefersReducedMotion()) {
      rows.forEach((el) => (el.style.opacity = '1'));
      return;
    }
    const a = animate(rows, {
      opacity: [0, 1],
      translateY: [6, 0],
      duration: 380,
      ease: 'outCubic',
      delay: stagger(420, { start: 700 }),
    });
    return () => {
      a.revert();
    };
  }, []);

  const ko = lang === 'ko';

  return (
    <div
      ref={ref}
      role="img"
      aria-label={
        ko
          ? '직접 만든 스케줄러와 배포 작업이 차례로 실행되는 운영 로그'
          : 'An operations log of the schedulers and deployments I built, running one after another'
      }
      className="w-full max-w-[420px] overflow-hidden rounded-[var(--radius-card)] border border-line-strong bg-card font-mono text-[0.72rem] shadow-[0_8px_30px_rgba(0,0,0,0.12)]"
    >
      {/* 창 상단 */}
      <div aria-hidden="true" className="flex items-center gap-1.5 border-b border-line px-4 py-3">
        <span className="h-2.5 w-2.5 rounded-full bg-line-strong" />
        <span className="h-2.5 w-2.5 rounded-full bg-line-strong" />
        <span className="h-2.5 w-2.5 rounded-full bg-line-strong" />
        <span className="ml-3 text-faint">scheduler.log</span>
      </div>

      <ul aria-hidden="true" className="space-y-2.5 px-4 py-4">
        {LINES.map((l, i) => (
          <li key={i} data-log style={{ opacity: 0 }} className="flex items-baseline gap-3">
            <span className="shrink-0 text-faint">{l.time}</span>
            <span className="min-w-0 flex-1 truncate text-ink">{l[lang]}</span>
            <span className={`shrink-0 ${l.status === 'deploy' ? 'font-semibold text-accent-strong' : 'text-accent'}`}>
              ✓ {STATUS[l.status][lang]}
            </span>
          </li>
        ))}
        <li data-log style={{ opacity: 0 }} className="flex items-center gap-3 pt-1 text-faint">
          <span className="shrink-0">10:13</span>
          <span className="inline-block h-[1.05em] w-[0.55em] bg-accent motion-safe:animate-pulse" />
        </li>
      </ul>
    </div>
  );
}
