import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import '../index.css';
import { PrefsProvider } from '../hooks/usePrefs';
import BoardApp from './BoardApp';

// 보드 모드는 항상 어두운 방 (손전등) — 테마는 다크로 고정
document.documentElement.dataset.theme = 'dark';

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <PrefsProvider>
      <BoardApp />
    </PrefsProvider>
  </StrictMode>,
);
