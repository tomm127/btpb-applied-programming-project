import { useEffect, useState } from 'react';
import { DEFAULT_LANGUAGE, LANGUAGE_STORAGE_KEY, translate, type Language } from './i18n.ts';

type View = 'home' | 'admin' | 'player' | 'tv';

function initialLanguage(): Language {
  const saved = window.localStorage.getItem(LANGUAGE_STORAGE_KEY);
  return saved === 'it' || saved === 'en' ? saved : DEFAULT_LANGUAGE;
}

export function App() {
  const [language, setLanguage] = useState<Language>(initialLanguage);
  const [view, setView] = useState<View>('home');

  useEffect(() => {
    document.documentElement.lang = language;
    window.localStorage.setItem(LANGUAGE_STORAGE_KEY, language);
  }, [language]);

  const t = (key: Parameters<typeof translate>[1]) => translate(language, key);

  return <main className={`app app-${view}`}>
    <header className="topbar">
      <button className="brand-button" onClick={() => setView('home')}><strong>BTPB</strong><span>{t('projectStatus')}</span></button>
      <div className="language-switch" aria-label={t('language')}>
        <button className={language === 'en' ? 'active' : ''} onClick={() => setLanguage('en')}>EN</button>
        <button className={language === 'it' ? 'active' : ''} onClick={() => setLanguage('it')}>IT</button>
      </div>
    </header>

    {view === 'home' ? <Home t={t} onOpen={setView} /> : <RoleView view={view} t={t} onBack={() => setView('home')} />}
  </main>;
}

function Home({ t, onOpen }: { t: (key: Parameters<typeof translate>[1]) => string; onOpen: (view: View) => void; }) {
  const roles = [
    { view: 'admin' as const, label: t('admin'), title: t('adminTitle'), copy: t('adminCopy'), badge: t('fullControl') },
    { view: 'player' as const, label: t('player'), title: t('playerTitle'), copy: t('playerCopy'), badge: t('teamInteraction') },
    { view: 'tv' as const, label: t('tv'), title: t('tvTitle'), copy: t('tvCopy'), badge: t('readOnly') },
  ];

  return <section className="shell">
    <div className="hero"><span className="eyebrow">{t('subtitle')}</span><h1>{t('appName')}</h1><p>{t('chooseViewCopy')}</p></div>
    <div className="section-heading"><h2>{t('chooseView')}</h2></div>
    <div className="role-grid">
      {roles.map(role => <button key={role.view} className={`role-card role-${role.view}`} onClick={() => onOpen(role.view)}>
        <div><span className="role-label">{role.label}</span><span className="role-badge">{role.badge}</span></div>
        <h3>{role.title}</h3><p>{role.copy}</p><strong>→</strong>
      </button>)}
    </div>
    <div className="milestones">
      <article><span>01</span><div><h3>{t('currentScope')}</h3><p>{t('currentScopeCopy')}</p></div></article>
      <article><span>02</span><div><h3>{t('nextMilestone')}</h3><p>{t('nextMilestoneCopy')}</p></div></article>
    </div>
  </section>;
}

function RoleView({ view, t, onBack }: { view: Exclude<View, 'home'>; t: (key: Parameters<typeof translate>[1]) => string; onBack: () => void; }) {
  const data = {
    admin: { title: t('adminTitle'), copy: t('adminCopy'), badge: t('fullControl') },
    player: { title: t('playerTitle'), copy: t('playerCopy'), badge: t('teamInteraction') },
    tv: { title: t('tvTitle'), copy: t('tvCopy'), badge: t('readOnly') },
  }[view];

  return <section className="shell role-page">
    <button className="back-button" onClick={onBack}>← {t('back')}</button>
    <div className={`role-preview preview-${view}`}>
      <div className="preview-head"><span>{view.toUpperCase()}</span><strong>{data.badge}</strong></div>
      <h1>{data.title}</h1><p>{data.copy}</p>
      <div className="placeholder-grid"><div><span>{t('status')}</span><strong>{t('planned')}</strong></div><div><span>Milestone</span><strong>0.1</strong></div></div>
    </div>
  </section>;
}
