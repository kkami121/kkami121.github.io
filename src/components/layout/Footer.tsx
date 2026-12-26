import { usePrefs } from '../../hooks/usePrefs';

export default function Footer() {
  const { t } = usePrefs();
  return (
    // 모바일은 하단 알약 내비에 가리지 않도록 여백
    <footer className="pb-24 md:pb-0">
      <div aria-hidden="true" className="rule" />
      <div className="mx-auto flex max-w-6xl flex-col gap-3 px-5 py-8 sm:flex-row sm:items-center sm:justify-between md:px-10">
        <p className="label">
          © {new Date().getFullYear()} {t.hero.name} ::: {t.contact.footer}
        </p>
        <a href="#top" className="label transition-colors hover:text-ink">
          {t.ui.backToTop} ↑
        </a>
      </div>
    </footer>
  );
}
