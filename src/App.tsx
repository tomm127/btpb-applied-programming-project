import { useEffect, useMemo, useState } from 'react';
import { demoMatches, demoPlayer } from './demo.ts';
import {
  DEFAULT_LANGUAGE,
  LANGUAGE_STORAGE_KEY,
  translate,
  type Language,
  type TranslationKey,
} from './i18n.ts';
import { supabaseConfigured } from './lib/supabase.ts';
import {
  loadTournamentDraft,
  saveTournamentDraft,
} from './lib/tournamentDraft.ts';
import type { TournamentDraft, View } from './types.ts';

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

  const t = (key: TranslationKey) => translate(language, key);

  return (
    <main className={`app app-${view}`}>
      <header className="topbar">
        <button className="brand-button" onClick={() => setView('home')}>
          <strong>BTPB</strong>
          <span>{t('projectStatus')}</span>
        </button>

        <div className="language-switch" aria-label={t('language')}>
          <button
            className={language === 'en' ? 'active' : ''}
            onClick={() => setLanguage('en')}
          >
            EN
          </button>
          <button
            className={language === 'it' ? 'active' : ''}
            onClick={() => setLanguage('it')}
          >
            IT
          </button>
        </div>
      </header>

      {view === 'home' ? (
        <Home t={t} onOpen={setView} />
      ) : view === 'admin' ? (
        <AdminView t={t} onBack={() => setView('home')} />
      ) : view === 'player' ? (
        <PlayerView t={t} onBack={() => setView('home')} />
      ) : (
        <TvView t={t} onBack={() => setView('home')} />
      )}
    </main>
  );
}

function Home({
  t,
  onOpen,
}: {
  t: (key: TranslationKey) => string;
  onOpen: (view: View) => void;
}) {
  const roles = [
    {
      view: 'admin' as const,
      label: t('admin'),
      title: t('adminTitle'),
      copy: t('adminCopy'),
      badge: t('fullControl'),
    },
    {
      view: 'player' as const,
      label: t('player'),
      title: t('playerTitle'),
      copy: t('playerCopy'),
      badge: t('teamInteraction'),
    },
    {
      view: 'tv' as const,
      label: t('tv'),
      title: t('tvTitle'),
      copy: t('tvCopy'),
      badge: t('readOnly'),
    },
  ];

  return (
    <section className="shell">
      <div className="hero">
        <span className="eyebrow">{t('subtitle')}</span>
        <h1>{t('appName')}</h1>
        <p>{t('chooseViewCopy')}</p>
      </div>

      <div className="section-heading">
        <h2>{t('chooseView')}</h2>
      </div>

      <div className="role-grid">
        {roles.map((role) => (
          <button
            key={role.view}
            className={`role-card role-${role.view}`}
            onClick={() => onOpen(role.view)}
          >
            <div>
              <span className="role-label">{role.label}</span>
              <span className="role-badge">{role.badge}</span>
            </div>
            <h3>{role.title}</h3>
            <p>{role.copy}</p>
            <strong>→</strong>
          </button>
        ))}
      </div>

      <div className="milestones">
        <article>
          <span>02</span>
          <div>
            <h3>{t('currentScope')}</h3>
            <p>{t('currentScopeCopy')}</p>
          </div>
        </article>
        <article>
          <span>03</span>
          <div>
            <h3>{t('nextMilestone')}</h3>
            <p>{t('nextMilestoneCopy')}</p>
          </div>
        </article>
      </div>
    </section>
  );
}

function PageHeader({
  label,
  title,
  copy,
  badge,
  backLabel,
  onBack,
}: {
  label: string;
  title: string;
  copy: string;
  badge: string;
  backLabel: string;
  onBack: () => void;
}) {
  return (
    <>
      <button className="back-button" onClick={onBack}>
        ← {backLabel}
      </button>
      <div className="page-heading">
        <div className="preview-head">
          <span>{label}</span>
          <strong>{badge}</strong>
        </div>
        <h1>{title}</h1>
        <p>{copy}</p>
      </div>
    </>
  );
}

function AdminView({
  t,
  onBack,
}: {
  t: (key: TranslationKey) => string;
  onBack: () => void;
}) {
  const [draft, setDraft] = useState<TournamentDraft>(loadTournamentDraft);
  const [savedFlash, setSavedFlash] = useState(false);

  const savedLabel = useMemo(() => {
    if (!draft.updatedAt) return t('notSaved');
    return new Date(draft.updatedAt).toLocaleString();
  }, [draft.updatedAt, t]);

  function updateNumber(
    key: 'expectedTeams' | 'tableCount' | 'matchDurationMinutes',
    value: string,
  ) {
    const parsed = Number(value);
    setDraft((current) => ({
      ...current,
      [key]: Number.isFinite(parsed) ? parsed : 0,
      updatedAt: null,
    }));
    setSavedFlash(false);
  }

  function handleSave() {
    const saved = saveTournamentDraft(draft);
    setDraft(saved);
    setSavedFlash(true);
  }

  return (
    <section className="shell role-page">
      <PageHeader
        label="ADMIN"
        title={t('adminTitle')}
        copy={t('adminCopy')}
        badge={t('fullControl')}
        backLabel={t('back')}
        onBack={onBack}
      />

      <div className="content-grid admin-grid">
        <article className="panel">
          <div className="panel-heading">
            <div>
              <span className="eyebrow">v0.2</span>
              <h2>{t('adminSetup')}</h2>
            </div>
            <span className="status-chip neutral">{savedFlash ? t('saved') : savedLabel}</span>
          </div>
          <p className="panel-copy">{t('adminSetupHint')}</p>

          <div className="form-grid">
            <label className="field full">
              <span>{t('tournamentName')}</span>
              <input
                value={draft.name}
                onChange={(event) =>
                  setDraft((current) => ({
                    ...current,
                    name: event.target.value,
                    updatedAt: null,
                  }))
                }
              />
            </label>

            <label className="field">
              <span>{t('expectedTeams')}</span>
              <input
                type="number"
                min="2"
                max="128"
                value={draft.expectedTeams}
                onChange={(event) => updateNumber('expectedTeams', event.target.value)}
              />
            </label>

            <label className="field">
              <span>{t('tables')}</span>
              <input
                type="number"
                min="1"
                max="20"
                value={draft.tableCount}
                onChange={(event) => updateNumber('tableCount', event.target.value)}
              />
            </label>

            <label className="field">
              <span>{t('matchDuration')}</span>
              <input
                type="number"
                min="1"
                max="60"
                value={draft.matchDurationMinutes}
                onChange={(event) =>
                  updateNumber('matchDurationMinutes', event.target.value)
                }
              />
            </label>
          </div>

          <div className="panel-actions">
            <button className="primary-button" onClick={handleSave}>
              {t('saveDraft')}
            </button>
            <span>{t('saveNote')}</span>
          </div>
        </article>

        <div className="stack">
          <article className="panel compact-panel">
            <span className="eyebrow">{t('backendFoundation')}</span>
            <div className="connection-row">
              <span className={`connection-dot ${supabaseConfigured ? 'online' : ''}`} />
              <strong>
                {supabaseConfigured ? t('supabaseReady') : t('supabaseMissing')}
              </strong>
            </div>
            <p>{t('schemaReady')}</p>
          </article>

          <article className="panel compact-panel">
            <span className="eyebrow">{t('architecture')}</span>
            <p className="architecture-line">{t('architectureCopy')}</p>
          </article>
        </div>
      </div>
    </section>
  );
}

function PlayerView({
  t,
  onBack,
}: {
  t: (key: TranslationKey) => string;
  onBack: () => void;
}) {
  return (
    <section className="shell role-page">
      <PageHeader
        label="PLAYER"
        title={t('playerTitle')}
        copy={t('playerCopy')}
        badge={t('teamInteraction')}
        backLabel={t('back')}
        onBack={onBack}
      />

      <article className="phone-preview panel">
        <div className="demo-ribbon">{t('demoData')}</div>
        <span className="eyebrow">{t('playerDemo')}</span>
        <h2>{demoPlayer.team}</h2>

        <div className="next-match-card">
          <span>{t('nextMatch')}</span>
          <strong>{demoPlayer.team} <small>vs</small> {demoPlayer.opponent}</strong>
        </div>

        <div className="metrics">
          <div>
            <span>{t('assignedTable')}</span>
            <strong>{demoPlayer.field}</strong>
          </div>
          <div>
            <span>{t('queuePosition')}</span>
            <strong>{demoPlayer.queuePosition}</strong>
          </div>
        </div>

        <div className="mock-actions">
          <button disabled>{t('startTimer')} · {t('laterMilestone')}</button>
          <button disabled>{t('submitResult')} · {t('laterMilestone')}</button>
        </div>
      </article>
    </section>
  );
}

function TvView({
  t,
  onBack,
}: {
  t: (key: TranslationKey) => string;
  onBack: () => void;
}) {
  const playing = demoMatches.filter((match) => match.status === 'playing');
  const queued = demoMatches.filter((match) => match.status === 'queued');

  return (
    <section className="shell role-page tv-page">
      <PageHeader
        label="TV"
        title={t('tvTitle')}
        copy={t('tvCopy')}
        badge={t('readOnly')}
        backLabel={t('back')}
        onBack={onBack}
      />

      <article className="tv-board">
        <div className="board-title">
          <div>
            <span className="eyebrow">{t('tvDemo')}</span>
            <h2>{t('activeTables')}</h2>
          </div>
          <span className="status-chip neutral">{t('demoData')}</span>
        </div>

        <div className="field-grid">
          {playing.map((match) => (
            <div className="field-card" key={match.id}>
              <span>{match.field}</span>
              <strong>{match.home}</strong>
              <small>VS</small>
              <strong>{match.away}</strong>
              <em>{t('playing')}</em>
            </div>
          ))}
        </div>

        <div className="queue-preview">
          <h3>{t('upcoming')}</h3>
          {queued.map((match) => (
            <div className="queue-row" key={match.id}>
              <span>#{match.queuePosition}</span>
              <strong>{match.home} vs {match.away}</strong>
              <em>{t('waiting')}</em>
            </div>
          ))}
        </div>
      </article>
    </section>
  );
}
