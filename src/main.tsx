import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import './index.css';
import App from './App';
import { PrefsProvider } from './hooks/usePrefs';

// 진입 애니메이션용 초기 숨김 (모션 최소화 설정에서도 드러나는 효과는 재생)
document.documentElement.classList.add('js-motion');

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <PrefsProvider>
      <App />
    </PrefsProvider>
  </StrictMode>,
);
