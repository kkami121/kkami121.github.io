import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import './index.css';
import App from './App';
import { PrefsProvider } from './hooks/usePrefs';
import { prefersReducedMotion } from './hooks/motion';

// 모션 허용 시에만 진입 애니메이션용 초기 숨김 클래스 적용
if (!prefersReducedMotion()) document.documentElement.classList.add('js-motion');

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <PrefsProvider>
      <App />
    </PrefsProvider>
  </StrictMode>,
);
