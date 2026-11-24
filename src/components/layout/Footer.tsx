import { usePrefs } from '../../hooks/usePrefs';

export default function Footer() {
  const { t } = usePrefs();
  return (
    <footer className="border-t border-line">
      <div className="mx-auto flex max-w-6xl flex-col gap-3 px-5 md:px-8 py-8 sm:flex-row sm:items-center sm:justify-between">
        <p className="label">
          © {new Date().getFullYear()} {t.hero.name} ::: {t.contact.footer}
        </p>
        <a href="#top" className="label hover:text-ink transition-colors">
          {t.ui.backToTop} ↑
        </a>
      </div>
    </footer>
  );
}
