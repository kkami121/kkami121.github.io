import { usePrefs } from './hooks/usePrefs';
import Header from './components/layout/Header';
import Footer from './components/layout/Footer';
import Hero from './components/sections/Hero';
import About from './components/sections/About';
import Lessons from './components/sections/Lessons';
import Strengths from './components/sections/Strengths';
import Featured from './components/sections/Featured';
import Archive from './components/sections/Archive';
import Stack from './components/sections/Stack';
import Timeline from './components/sections/Timeline';
import Contact from './components/sections/Contact';

export default function App() {
  const { t } = usePrefs();
  return (
    <>
      <a
        href="#main"
        className="sr-only focus:not-sr-only focus:fixed focus:left-4 focus:top-4 focus:z-50 focus:rounded focus:bg-ink focus:px-4 focus:py-2 focus:text-bg"
      >
        {t.ui.skipToContent}
      </a>
      <Header />
      <main id="main">
        <Hero />
        <About />
        <Lessons />
        <Strengths />
        <Featured />
        <Archive />
        <Stack />
        <Timeline />
        <Contact />
      </main>
      <Footer />
    </>
  );
}
