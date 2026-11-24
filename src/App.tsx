import { usePrefs } from './hooks/usePrefs';
import Header from './components/layout/Header';
import Footer from './components/layout/Footer';
import SectionRail from './components/layout/SectionRail';
import Hero from './components/sections/Hero';
import About from './components/sections/About';
import Lessons from './components/sections/Lessons';
import Strengths from './components/sections/Strengths';
import Featured from './components/sections/Featured';
import Archive from './components/sections/Archive';
import Lab from './components/sections/Lab';
import Stack from './components/sections/Stack';
import Timeline from './components/sections/Timeline';
import Contact from './components/sections/Contact';

/** 섹션 사이 가로선 + 프레임 교차점의 작은 점 */
function Divider() {
  return (
    <div aria-hidden="true" className="relative mx-auto max-w-6xl">
      <div className="h-px bg-line" />
      <span className="absolute -left-[2px] -top-[2px] hidden h-[5px] w-[5px] rounded-full bg-faint md:block" />
      <span className="absolute -right-[2px] -top-[2px] hidden h-[5px] w-[5px] rounded-full bg-faint md:block" />
    </div>
  );
}

export default function App() {
  const { t } = usePrefs();
  return (
    <>
      <a
        href="#main"
        className="sr-only focus:not-sr-only focus:fixed focus:left-4 focus:top-4 focus:z-50 focus:rounded-full focus:bg-ink focus:px-4 focus:py-2 focus:text-bg"
      >
        {t.ui.skipToContent}
      </a>
      <Header />
      <SectionRail />

      {/* 본문 좌우 세로 가이드선 */}
      <div aria-hidden="true" className="frame-lines pointer-events-none fixed inset-y-0 left-1/2 z-0 hidden w-full max-w-6xl -translate-x-1/2 md:block" />

      <main id="main" className="relative z-10">
        <Hero />
        <Divider />
        <About />
        <Lessons />
        <Strengths />
        <Divider />
        <Featured />
        <Divider />
        <Archive />
        <Divider />
        <Lab />
        <Divider />
        <Stack />
        <Divider />
        <Timeline />
        <Divider />
        <Contact />
      </main>
      <Footer />
    </>
  );
}
