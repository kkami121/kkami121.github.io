import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { Canvas } from '@react-three/fiber';
import * as THREE from 'three';
import { usePrefs } from '../hooks/usePrefs';
import { prefersReducedMotion } from '../hooks/motion';
import ProjectModal from '../components/ui/ProjectModal';
import { DotsBadge, IconArrowRight, IconSun, IconMoon } from '../components/ui/Icons';
import type { FeaturedProject, ScreenKey } from '../data/types';
import { buildPapers, PX, type Assets, type PaperSpec } from './papers';
import { grainDataURL, loadImage, makeCanvas, mockupImage, woodCanvas } from './canvas';
import { Board, CameraRig, Lights, Paper, Strings, homeGoal, distanceFor, Z_MIN, Z_MAX, type CamGoal } from './Scene';

/** WebGL 지원 여부 */
function hasWebGL() {
  try {
    const c = document.createElement('canvas');
    return !!(c.getContext('webgl2') || c.getContext('webgl'));
  } catch {
    return false;
  }
}

/** 폰트가 준비된 뒤에 캔버스에 글을 써야 글꼴이 맞게 나옴 */
async function waitFonts() {
  const fams = ['700 40px "Pretendard Variable"', '500 40px "Pretendard Variable"', '400 40px "Pretendard Variable"', '500 20px "Geist Mono"', 'italic 400 30px "Instrument Serif"'];
  try {
    await Promise.all(fams.map((f) => document.fonts.load(f, '가A')));
    await document.fonts.ready;
  } catch {
    /* 폰트가 없어도 진행 */
  }
}

export default function BoardApp() {
  const { t, lang, toggleLang } = usePrefs();
  const b = t.board;
  const reduced = useMemo(() => prefersReducedMotion(), []);
  const webgl = useMemo(() => hasWebGL(), []);

  const [assets, setAssets] = useState<Assets | null>(null);
  const [progress, setProgress] = useState(0);
  const [lightsOn, setLightsOn] = useState(false);
  const [listOpen, setListOpen] = useState(false);
  const [selected, setSelected] = useState<PaperSpec | null>(null);
  const [modalId, setModalId] = useState<string | null>(null);
  const goal = useRef<CamGoal>(homeGoal(window.innerWidth / window.innerHeight));

  // 에셋: 폰트 → 사진 → 목업 이미지
  useEffect(() => {
    let alive = true;
    (async () => {
      await waitFonts();
      if (!alive) return;
      setProgress(25);
      const photo = await loadImage('/images/profile.jpg');
      setProgress(40);
      const keys = t.featured.items.map((f) => f.screens?.[0]).filter(Boolean) as ScreenKey[];
      const mockups: Record<string, HTMLImageElement | null> = {};
      for (const k of keys) {
        mockups[k] = await mockupImage(k, lang);
        if (!alive) return;
        setProgress((p) => Math.min(90, p + 15));
      }
      setAssets({ photo, mockups });
      setProgress(100);
    })();
    return () => {
      alive = false;
    };
  }, [lang, t]);

  const { papers, links } = useMemo(() => buildPapers(t, lang), [t, lang]);
  const wood = useMemo(() => woodCanvas(), []);

  // 종이 텍스처 (언어·에셋이 바뀌면 다시 그림)
  const textures = useMemo(() => {
    if (!assets) return null;
    const map = new Map<string, THREE.CanvasTexture>();
    papers.forEach((p) => {
      const W = Math.round(p.w * PX);
      const H = Math.round(p.h * PX);
      const { c, ctx } = makeCanvas(W, H);
      p.draw(ctx, W, H, assets);
      const tex = new THREE.CanvasTexture(c);
      tex.colorSpace = THREE.SRGBColorSpace;
      tex.anisotropy = 8;
      map.set(p.id, tex);
    });
    return map;
  }, [assets, papers]);

  useEffect(() => () => textures?.forEach((tx) => tx.dispose()), [textures]);

  const grain = useMemo(() => grainDataURL(), []);

  const focus = useCallback((p: PaperSpec) => {
    setSelected(p);
    goal.current = { x: p.x, y: p.y, z: distanceFor(p.h, window.innerWidth / window.innerHeight, p.w) };
    setListOpen(false);
  }, []);

  const reset = useCallback(() => {
    setSelected(null);
    goal.current = homeGoal(window.innerWidth / window.innerHeight);
  }, []);

  const zoom = (f: number) => {
    goal.current.z = THREE.MathUtils.clamp(goal.current.z * f, Z_MIN, Z_MAX);
  };

  // Esc 로 전체 보기
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape' && !modalId) reset();
      if (e.key === '+' || e.key === '=') zoom(0.85);
      if (e.key === '-') zoom(1.18);
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [modalId, reset]);

  const activeProject: FeaturedProject | null = t.featured.items.find((f) => f.id === modalId) ?? null;
  const closeModal = useCallback(() => setModalId(null), []);
  const ready = !!textures;

  const btn =
    'inline-flex h-11 items-center gap-2 rounded-full border border-line-strong bg-pill px-4 text-sm font-medium backdrop-blur-md transition-colors hover:border-ink';

  if (!webgl) {
    return (
      <main className="flex min-h-dvh flex-col items-center justify-center gap-6 p-8 text-center">
        <p className="text-muted">{lang === 'ko' ? '이 브라우저에서는 3D 보드를 표시할 수 없어요.' : 'This browser cannot display the 3D board.'}</p>
        <a href="/" className="btn-cta">
          <DotsBadge />
          {b.back}
        </a>
      </main>
    );
  }

  return (
    <div className="fixed inset-0 overflow-hidden bg-[#070707] text-ink">
      <h1 className="sr-only">{b.title}</h1>

      <Canvas
        shadows
        dpr={[1, 1.75]}
        camera={{ fov: 40, near: 0.1, far: 100, position: [goal.current.x, goal.current.y, goal.current.z] }}
        gl={{ antialias: true, toneMapping: THREE.ACESFilmicToneMapping }}
        onPointerMissed={() => setSelected(null)}
        aria-hidden="true"
      >
        <color attach="background" args={['#070707']} />
        <CameraRig goal={goal} reduced={reduced} />
        <Lights lightsOn={lightsOn} reduced={reduced} />
        <Board wood={wood} />
        {ready &&
          papers.map((p, i) => (
            <Paper key={p.id + lang} spec={p} texture={textures!.get(p.id)!} z={0.03 + (i % 5) * 0.012} onSelect={focus} selected={selected?.id === p.id} />
          ))}
        {ready && <Strings papers={papers} links={links} />}
      </Canvas>

      {/* 비네트 + 필름 그레인 */}
      <div aria-hidden="true" className="pointer-events-none absolute inset-0" style={{ background: 'radial-gradient(120% 90% at 50% 45%, transparent 55%, rgba(0,0,0,0.75) 100%)' }} />
      <div
        aria-hidden="true"
        className={`pointer-events-none absolute inset-0 opacity-60 mix-blend-overlay ${reduced ? '' : 'motion-safe:animate-[grain_0.6s_steps(3)_infinite]'}`}
        style={{ backgroundImage: `url(${grain})` }}
      />

      {/* 상단 바 */}
      <header className="pointer-events-none absolute inset-x-0 top-0 flex items-start justify-between gap-3 p-4 md:p-6 [&>*]:pointer-events-auto">
        <div className="flex flex-col gap-2">
          <a href="/" className={btn}>
            <IconArrowRight width={16} height={16} className="rotate-180" />
            {b.back}
          </a>
          <p className="label hidden pl-2 md:block">{b.title}</p>
        </div>
        <div className="flex gap-2">
          <button type="button" onClick={toggleLang} className={`${btn} !px-3 font-mono text-xs`} aria-label={`${lang === 'ko' ? 'EN' : 'KO'} — ${t.ui.langSwitch}`}>
            {lang === 'ko' ? 'EN' : 'KO'}
          </button>
          <button type="button" onClick={() => setLightsOn((v) => !v)} className={btn} aria-pressed={lightsOn}>
            {lightsOn ? <IconMoon width={16} height={16} /> : <IconSun width={16} height={16} />}
            <span className="hidden sm:inline">{lightsOn ? b.lightsOff : b.lightsOn}</span>
          </button>
        </div>
      </header>

      {/* 선택된 종이 정보 */}
      {selected && (
        <div className="pointer-events-none absolute inset-x-0 bottom-20 z-10 flex justify-center px-4 md:bottom-6">
          <div className="pointer-events-auto flex max-w-[min(100%,520px)] items-center gap-3 rounded-full border border-line-strong bg-pill py-1.5 pl-5 pr-1.5 backdrop-blur-md md:max-w-[40vw]">
            <span className="truncate text-sm font-medium">{selected.name}</span>
            {selected.featuredId && (
              <button type="button" className="btn-cta !h-10 shrink-0 !pl-1 !pr-4 text-sm" onClick={() => setModalId(selected.featuredId!)} aria-haspopup="dialog">
                <DotsBadge className="!h-8 !w-8" />
                {b.openDetail}
              </button>
            )}
          </div>
        </div>
      )}

      {/* 하단 컨트롤 */}
      <nav aria-label={b.list} className="pointer-events-none absolute inset-x-0 bottom-0 flex flex-wrap items-end justify-between gap-3 p-4 md:p-6 [&>*]:pointer-events-auto">
        <p className="label hidden max-w-xs md:block">{b.hint}</p>
        <div className="ml-auto flex gap-2">
          <button type="button" className={`${btn} !px-0 w-11 justify-center`} onClick={() => zoom(0.82)} aria-label={b.zoomIn}>
            +
          </button>
          <button type="button" className={`${btn} !px-0 w-11 justify-center`} onClick={() => zoom(1.2)} aria-label={b.zoomOut}>
            −
          </button>
          <button type="button" className={btn} onClick={reset}>
            {b.reset}
          </button>
          <button type="button" className={btn} onClick={() => setListOpen((v) => !v)} aria-expanded={listOpen} aria-controls="evidence-list">
            {b.list}
          </button>
        </div>
      </nav>

      {/* 자료 목록 (키보드·스크린리더용 이동 경로) */}
      {listOpen && (
        <div id="evidence-list" className="absolute bottom-20 right-4 max-h-[60dvh] w-[min(340px,calc(100vw-32px))] overflow-auto rounded-[var(--radius-card)] border border-line-strong bg-bg/95 p-2 backdrop-blur-md md:right-6">
          <ul>
            {papers.map((p, i) => (
              <li key={p.id}>
                <button type="button" onClick={() => focus(p)} className="flex w-full items-baseline gap-3 rounded-xl px-3 py-2.5 text-left text-sm hover:bg-card">
                  <span className="font-mono text-xs text-faint">{String(i + 1).padStart(2, '0')}</span>
                  <span>{p.name}</span>
                </button>
              </li>
            ))}
          </ul>
        </div>
      )}

      {/* 로딩 */}
      {!ready && (
        <div className="absolute inset-0 flex flex-col items-center justify-center gap-4 bg-[#070707]" role="status" aria-live="polite">
          <p className="label">{b.caseLabel}</p>
          <p className="text-lg font-semibold">{b.loading}</p>
          <p className="font-mono text-4xl text-accent">{progress}%</p>
        </div>
      )}

      <ProjectModal project={activeProject} onClose={closeModal} />
    </div>
  );
}
