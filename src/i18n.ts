export type Language = 'en' | 'it';
export const DEFAULT_LANGUAGE: Language = 'en';
export const LANGUAGE_STORAGE_KEY = 'btpb:language';

const translations = {
  en: {
    appName: 'Baby Ti Porto al Biliardino',
    subtitle: 'Real-Time Foosball Tournament Manager',
    projectStatus: 'Course project · Version 0.1',
    language: 'Language', home: 'Home', admin: 'Admin', player: 'Player', tv: 'TV',
    chooseView: 'Choose a view',
    chooseViewCopy: 'The first prototype separates the platform into three roles. Tournament logic and the shared backend will be added incrementally.',
    adminTitle: 'Admin control',
    adminCopy: 'The organizer will configure teams, groups, tables and rules, manage the queue and supervise results.',
    playerTitle: 'Player phone',
    playerCopy: 'Each team will use a phone to follow its next match, table and queue position and later operate its own match.',
    tvTitle: 'Shared TV',
    tvCopy: 'A read-only screen will show active tables, timers and upcoming matches for everyone at the venue.',
    currentScope: 'Current scope',
    currentScopeCopy: 'This first milestone focuses on the application structure, role separation, responsive layout and bilingual interface.',
    nextMilestone: 'Next milestone',
    nextMilestoneCopy: 'Connect Supabase and define the tournament, team, group, table and match data model.',
    back: 'Back', readOnly: 'Read-only', fullControl: 'Full control', teamInteraction: 'Team interaction', planned: 'Planned', status: 'Status'
  },
  it: {
    appName: 'Baby Ti Porto al Biliardino',
    subtitle: 'Gestore di tornei di biliardino in tempo reale',
    projectStatus: 'Progetto del corso · Versione 0.1',
    language: 'Lingua', home: 'Home', admin: 'Admin', player: 'Giocatore', tv: 'TV',
    chooseView: 'Scegli una vista',
    chooseViewCopy: 'Il primo prototipo separa la piattaforma in tre ruoli. La logica del torneo e il backend condiviso verranno aggiunti progressivamente.',
    adminTitle: 'Controllo admin',
    adminCopy: 'L’organizzatore potrà configurare squadre, gironi, campi e regole, gestire la coda e supervisionare i risultati.',
    playerTitle: 'Telefono giocatore',
    playerCopy: 'Ogni squadra userà un telefono per seguire prossima partita, campo e posizione in coda e, più avanti, gestire la propria partita.',
    tvTitle: 'TV condivisa',
    tvCopy: 'Uno schermo in sola lettura mostrerà campi attivi, timer e prossime partite a tutti i presenti.',
    currentScope: 'Scope attuale',
    currentScopeCopy: 'Questa prima milestone si concentra sulla struttura dell’applicazione, la separazione dei ruoli, il layout responsive e l’interfaccia bilingue.',
    nextMilestone: 'Prossima milestone',
    nextMilestoneCopy: 'Collegare Supabase e definire il modello dati per torneo, squadre, gironi, campi e partite.',
    back: 'Indietro', readOnly: 'Sola lettura', fullControl: 'Controllo completo', teamInteraction: 'Interazione squadra', planned: 'Pianificato', status: 'Stato'
  }
} as const;

export type TranslationKey = keyof typeof translations.en;
export function translate(language: Language, key: TranslationKey) { return translations[language][key]; }
