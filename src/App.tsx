import { useEffect, useState } from 'react';
import { MotionConfig } from 'framer-motion';
import { Bookmark, Pause, Play, ShieldCheck } from 'lucide-react';
import Navbar from './components/Navbar';
import Footer from './components/Footer';
import SearchModal from './components/SearchModal';
import AuthPage from './components/auth/AuthPage';
import DiagonalHeroCarousel from './components/DiagonalHeroCarousel';
import MultiCardCarousel from './components/MultiCardCarousel';
import CatalogPage from './components/CatalogPage';
import MediaDetailPage from './components/MediaDetailPage';
import InfoPage from './components/InfoPage';
import AccountPage from './components/AccountPage';
import MyListPage, { type MyListTab } from './components/MyListPage';
import NewsPage from './components/NewsPage';
import GenresPage from './components/GenresPage';
import AboutPage from './components/AboutPage';
import HelpPage from './components/HelpPage';
import NotFoundPage from './components/NotFoundPage';
import { CATALOG_TITLES, getMediaById } from './data/catalog';
import { HERO_SHOWCASE_CARDS } from './data/heroShowcase';
import { MULTI_CAROUSEL_SECTIONS } from './data/multiCarousels';
import { toggleCarouselPause, type CarouselCardItem } from './utils/carouselHelpers';
import type { CatalogFilterState } from './utils/catalogFilterHelpers';
import {
  loadWatchlist,
  saveWatchlist,
  toggleWatchlistId,
  type MediaTitle,
} from './utils/catalogHelpers';
import {
  loadCommentsMap,
  loadWatchedEpisodesMap,
  saveCommentsMap,
  saveWatchedEpisodesMap,
  type MediaComment,
} from './utils/mediaDetailHelpers';
import {
  computeAccountStats,
  loadReleaseReminders,
  loadSupportTickets,
  loadUserPreferences,
  saveReleaseReminders,
  saveSupportTickets,
  saveUserPreferences,
  toggleReminderId,
  type SupportTicket,
  type UserPreferences,
} from './utils/sitePagesHelpers';
import type { SelectedNavigation } from './utils/menuHelpers';
import type {
  MultiCarouselCardItem,
  MultiCarouselSectionData,
} from './utils/multiCarouselHelpers';
import { isSearchShortcut, type SearchItem } from './utils/searchHelpers';
import {
  applyThemeToDocument,
  loadStoredTheme,
  saveStoredTheme,
  toggleThemeMode,
  type ThemeMode,
} from './utils/themeHelpers';
import {
  getProviderLabel,
  type AuthSession,
  type LocalUserRecord,
} from './utils/authHelpers';
import {
  loadActiveSession,
  loadLocalUsers,
  saveActiveSession,
  saveLocalUsers,
} from './utils/authStorage';

interface ActiveCatalogView {
  key: string;
  title: string;
  subtitle: string;
  initialFilters?: Partial<CatalogFilterState>;
  defaultFiltersOpen?: boolean;
}

function resolveCatalogFromNav(
  selection: SelectedNavigation,
): ActiveCatalogView | null {
  const { section, item } = selection;
  const key = `${section}::${item ?? 'all'}`;

  if (section === 'Catálogo') {
    return {
      key,
      title: 'Catálogo completo',
      subtitle:
        'Explore todos os filmes, séries e documentários com busca avançada e filtros combináveis.',
      defaultFiltersOpen: true,
    };
  }

  if (section === 'Listas' && (item === 'Minha lista' || item === 'Continuar assistindo')) {
    return null;
  }
  if (section === 'Listas' && item === 'Curadoria do editor') {
    return {
      key,
      title: 'Curadoria do editor',
      subtitle: 'Escolhas da semana selecionadas pela equipe CineArco.',
      initialFilters: { tag: 'editor' },
    };
  }

  if (section === 'Filmes') {
    if (item === 'Lançamentos') {
      return {
        key,
        title: 'Filmes em lançamento',
        subtitle: 'Estreias recentes adicionadas ao catálogo.',
        initialFilters: { kind: 'filme', tag: 'lancamento' },
      };
    }
    if (item === 'Mais assistidos') {
      return {
        key,
        title: 'Filmes mais assistidos',
        subtitle: 'Os longas mais populares da semana no CineArco.',
        initialFilters: { kind: 'filme', tag: 'alta' },
      };
    }
    if (item === 'Premiados') {
      return {
        key,
        title: 'Filmes premiados',
        subtitle: 'Destaques de festivais internacionais e crítica especializada.',
        initialFilters: { kind: 'filme', tag: 'premiado' },
      };
    }
    if (item === 'Clássicos') {
      return {
        key,
        title: 'Clássicos do catálogo',
        subtitle: 'Obras essenciais para ver e rever.',
        initialFilters: { kind: 'filme', tag: 'classico' },
      };
    }
    return {
      key,
      title: 'Filmes',
      subtitle: 'Todo o catálogo de longas-metragens do CineArco.',
      initialFilters: { kind: 'filme' },
    };
  }

  if (section === 'Séries') {
    if (item === 'Originais') {
      return {
        key,
        title: 'Séries originais',
        subtitle: 'Produções exclusivas do CineArco.',
        initialFilters: { kind: 'serie', tag: 'original' },
      };
    }
    if (item === 'Minisséries') {
      return {
        key,
        title: 'Minisséries',
        subtitle: 'Histórias completas em poucos episódios.',
        initialFilters: { tag: 'minisserie' },
      };
    }
    if (item === 'Em alta') {
      return {
        key,
        title: 'Séries em alta',
        subtitle: 'Temporadas mais maratonadas agora.',
        initialFilters: { kind: 'serie', tag: 'alta' },
      };
    }
    if (item === 'Documentários') {
      return {
        key,
        title: 'Documentários',
        subtitle: 'Histórias reais, viagens e investigações visuais.',
        initialFilters: { kind: 'documentario' },
      };
    }
    if (item === 'Ficção Científica' || item === 'Thriller') {
      return {
        key,
        title: item,
        subtitle: `Títulos de ${item.toLowerCase()} disponíveis no catálogo.`,
        initialFilters: { genres: [item] },
      };
    }
    return {
      key,
      title: 'Séries',
      subtitle: 'Todas as séries e minisséries do CineArco.',
      initialFilters: { kind: 'serie' },
    };
  }

  if (section === 'Gêneros' && item && item !== 'Todos os gêneros') {
    return {
      key,
      title: item,
      subtitle: `Seleção de filmes, séries e documentários de ${item.toLowerCase()}.`,
      initialFilters: { genres: [item] },
    };
  }

  if (
    section === 'Novidades' ||
    section === 'Gêneros' ||
    section === 'Minha conta' ||
    section === 'Sobre' ||
    section === 'Central de Ajuda' ||
    section === 'Contato' ||
    section === 'Planos' ||
    section === 'Privacidade' ||
    section === 'Termos de Uso' ||
    section === 'Cookies e Armazenamento'
  ) {
    return null;
  }

  return null;
}

export default function App() {
  const [selected, setSelected] = useState<SelectedNavigation | null>(null);
  const [users, setUsers] = useState<LocalUserRecord[]>(() => loadLocalUsers());
  const [session, setSession] = useState<AuthSession | null>(() =>
    loadActiveSession(),
  );
  const [theme, setTheme] = useState<ThemeMode>(() => loadStoredTheme());
  const [watchlistIds, setWatchlistIds] = useState<string[]>(() =>
    loadWatchlist(),
  );
  const [watchedEpisodesMap, setWatchedEpisodesMap] = useState<
    Record<string, string[]>
  >(() => loadWatchedEpisodesMap());
  const [commentsMap, setCommentsMap] = useState<
    Record<string, MediaComment[]>
  >(() => loadCommentsMap());
  const [preferences, setPreferences] = useState<UserPreferences>(() =>
    loadUserPreferences(),
  );
  const [reminderIds, setReminderIds] = useState<string[]>(() =>
    loadReleaseReminders(),
  );
  const [supportTickets, setSupportTickets] = useState<SupportTicket[]>(() =>
    loadSupportTickets(),
  );
  const [isAuthOpen, setIsAuthOpen] = useState(false);
  const [isSearchOpen, setIsSearchOpen] = useState(false);
  const [isCarouselPaused, setIsCarouselPaused] = useState(false);
  const [activeCatalog, setActiveCatalog] =
    useState<ActiveCatalogView | null>(null);
  const [activeMedia, setActiveMedia] = useState<MediaTitle | null>(null);
  const [authInitialView, setAuthInitialView] = useState<'login' | 'signup'>(
    'login',
  );

  useEffect(() => {
    applyThemeToDocument(theme);
    saveStoredTheme(theme);
  }, [theme]);

  useEffect(() => {
    saveLocalUsers(users);
  }, [users]);

  useEffect(() => {
    saveActiveSession(session);
  }, [session]);

  useEffect(() => {
    saveWatchlist(watchlistIds);
  }, [watchlistIds]);

  useEffect(() => {
    saveUserPreferences(preferences);
  }, [preferences]);

  useEffect(() => {
    saveReleaseReminders(reminderIds);
  }, [reminderIds]);

  useEffect(() => {
    saveSupportTickets(supportTickets);
  }, [supportTickets]);

  useEffect(() => {
    const handleKeyDown = (event: KeyboardEvent) => {
      if (isSearchShortcut(event)) {
        event.preventDefault();
        setIsSearchOpen((prev) => !prev);
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, []);

  const handleToggleTheme = () => {
    setTheme((prev) => toggleThemeMode(prev));
  };

  const handleToggleWatchlist = (mediaId: string) => {
    setWatchlistIds((prev) => toggleWatchlistId(prev, mediaId));
  };

  const openMediaDetail = (media: MediaTitle) => {
    setIsAuthOpen(false);
    setActiveMedia(media);
    window.scrollTo(0, 0);
  };

  const handleOpenAuth = (mode: 'login' | 'signup') => {
    setAuthInitialView(mode);
    setActiveMedia(null);
    setActiveCatalog(null);
    setIsAuthOpen(true);
  };

  const handleSelectNav = (selection: SelectedNavigation | null) => {
    setSelected(selection);
    setActiveMedia(null);
    setIsAuthOpen(false);

    if (!selection) {
      setActiveCatalog(null);
      window.scrollTo(0, 0);
      return;
    }

    const catalogView = resolveCatalogFromNav(selection);
    setActiveCatalog(catalogView);
    window.scrollTo(0, 0);
  };

  const handleOpenWatchlist = (tab: MyListTab = 'salvos') => {
    setIsAuthOpen(false);
    setActiveMedia(null);
    setActiveCatalog(null);
    setSelected({
      section: 'Listas',
      item: tab === 'andamento' ? 'Continuar assistindo' : 'Minha lista',
    });
    window.scrollTo(0, 0);
  };

  const handleOpenAccount = () => {
    setIsAuthOpen(false);
    setActiveMedia(null);
    setActiveCatalog(null);
    setSelected({ section: 'Minha conta' });
    window.scrollTo(0, 0);
  };

  const handleUpdateUserName = (nextName: string) => {
    if (!session) return;
    setUsers((prev) =>
      prev.map((u) => (u.id === session.userId ? { ...u, name: nextName } : u)),
    );
    setSession({ ...session, name: nextName });
  };

  const handleToggleReminder = (releaseId: string) => {
    setReminderIds((prev) => toggleReminderId(prev, releaseId));
  };

  const handleDeleteUserComment = (mediaId: string, commentId: string) => {
    setCommentsMap((prev) => {
      const next = {
        ...prev,
        [mediaId]: (prev[mediaId] ?? []).filter((c) => c.id !== commentId),
      };
      saveCommentsMap(next);
      return next;
    });
  };

  const handleSubmitTicket = (
    ticket: Omit<SupportTicket, 'id' | 'createdAtLabel'>,
  ) => {
    const newEntry: SupportTicket = {
      ...ticket,
      id: `ticket-${Date.now()}`,
      createdAtLabel: 'Registrada agora neste navegador',
    };
    setSupportTickets((prev) => [newEntry, ...prev]);
  };

  const handleClearLocalData = () => {
    setWatchlistIds([]);
    setWatchedEpisodesMap({});
    setCommentsMap({});
    setReminderIds([]);
    saveWatchedEpisodesMap({});
    saveCommentsMap({});
    saveReleaseReminders([]);
  };

  const handleSeeAllCollection = (section: MultiCarouselSectionData) => {
    setIsAuthOpen(false);
    setActiveMedia(null);
    const preset: Partial<CatalogFilterState> =
      section.id === 'filmes-em-alta'
        ? { kind: 'filme', tag: 'alta' }
        : section.id === 'series-originais'
          ? { kind: 'serie', tag: 'original' }
          : { kind: 'documentario' };
    setSelected({ section: 'Catálogo', item: section.title });
    setActiveCatalog({
      key: `collection::${section.id}`,
      title: section.title,
      subtitle: section.subtitle,
      initialFilters: preset,
    });
    window.scrollTo(0, 0);
  };

  const handleOpenHeroCard = (card: CarouselCardItem) => {
    const media = getMediaById(card.mediaId);
    if (media) {
      openMediaDetail(media);
    } else {
      handleSelectNav(card.selection);
    }
  };

  const handleOpenCarouselCard = (card: MultiCarouselCardItem) => {
    const media = getMediaById(card.mediaId);
    if (media) {
      openMediaDetail(media);
    } else {
      handleSelectNav(card.selection);
    }
  };

  const handleAuthenticated = (nextSession: AuthSession) => {
    setSession(nextSession);
    setActiveMedia(null);
    setActiveCatalog(null);
    setIsAuthOpen(false);
  };

  const handleSignOut = () => {
    setSession(null);
  };

  const handleToggleTwoFactor = () => {
    if (!session) return;
    const nextValue = !session.twoFactorEnabled;
    setUsers((prev) =>
      prev.map((u) =>
        u.id === session.userId ? { ...u, twoFactorEnabled: nextValue } : u,
      ),
    );
    setSession({ ...session, twoFactorEnabled: nextValue });
  };

  const handleExecuteSearch = (item: SearchItem) => {
    if (item.actionType === 'media') {
      const media = getMediaById(item.mediaId);
      if (media) openMediaDetail(media);
      return;
    }

    switch (item.actionType) {
      case 'nav':
        if (item.selection) handleSelectNav(item.selection);
        break;
      case 'auth-login':
        handleOpenAuth('login');
        window.scrollTo({ top: 0, behavior: 'smooth' });
        break;
      case 'auth-signup':
        handleOpenAuth('signup');
        window.scrollTo({ top: 0, behavior: 'smooth' });
        break;
      case 'sign-out':
        handleSignOut();
        break;
      case 'scroll-top':
        window.scrollTo({ top: 0, behavior: 'smooth' });
        break;
      case 'scroll-footer':
        document
          .querySelector('footer')
          ?.scrollIntoView({ behavior: 'smooth' });
        break;
    }
  };

  const handleExploreCatalog = () => {
    setIsAuthOpen(false);
    setActiveMedia(null);
    setSelected({ section: 'Catálogo' });
    setActiveCatalog({
      key: 'catalog-full',
      title: 'Catálogo completo',
      subtitle:
        'Explore todos os filmes, séries e documentários com busca avançada e filtros combináveis.',
      defaultFiltersOpen: true,
    });
    window.scrollTo(0, 0);
  };

  const handleOpenCatalogQuery = (query: string) => {
    setIsAuthOpen(false);
    setActiveMedia(null);
    setSelected({ section: 'Catálogo' });
    setActiveCatalog({
      key: `catalog-search::${query}::${Date.now()}`,
      title: query ? `Resultados para “${query}”` : 'Catálogo completo',
      subtitle: query
        ? 'Refine os resultados usando os filtros combináveis abaixo.'
        : 'Explore todos os filmes, séries e documentários com busca avançada e filtros combináveis.',
      initialFilters: query ? { query } : undefined,
      defaultFiltersOpen: true,
    });
    window.scrollTo(0, 0);
  };

  const activeInfoSection:
    | 'Planos'
    | 'Privacidade'
    | 'Termos de Uso'
    | 'Cookies e Armazenamento'
    | null =
    selected &&
    (selected.section === 'Planos' ||
      selected.section === 'Privacidade' ||
      selected.section === 'Termos de Uso' ||
      selected.section === 'Cookies e Armazenamento')
      ? selected.section
      : null;

  const accountStats = computeAccountStats({
    watchlistIds,
    watchedMap: watchedEpisodesMap,
    commentsMap,
    reminderIds,
  });

  const activeMyListTab: MyListTab | null =
    selected?.section === 'Listas' && selected.item === 'Minha lista'
      ? 'salvos'
      : selected?.section === 'Listas' &&
          selected.item === 'Continuar assistindo'
        ? 'andamento'
        : null;

  const isKnownNonHomeSection =
    activeMyListTab !== null ||
    selected?.section === 'Novidades' ||
    selected?.section === 'Gêneros' ||
    selected?.section === 'Minha conta' ||
    selected?.section === 'Sobre' ||
    selected?.section === 'Central de Ajuda' ||
    selected?.section === 'Contato' ||
    activeInfoSection !== null;

  const isUnknownRoute = Boolean(
    selected && !activeCatalog && !activeMedia && !isKnownNonHomeSection,
  );

  return (
    <MotionConfig reducedMotion="user">
      <div className="min-h-screen flex flex-col bg-[#F8F9FB] text-neutral-800 dark:bg-[#0D0E12] dark:text-gray-300 transition-colors duration-300">
        <Navbar
          selected={selected}
          signedInEmail={session?.email ?? null}
          signedInName={session?.name ?? null}
          theme={theme}
          onToggleTheme={handleToggleTheme}
          onSelect={handleSelectNav}
          onOpenSearch={() => setIsSearchOpen(true)}
          onOpenSignIn={() => handleOpenAuth('login')}
          onOpenAccount={handleOpenAccount}
          onSignOut={handleSignOut}
        />

        <div className="flex-1 flex flex-col">
          {isAuthOpen ? (
            <AuthPage
              initialView={authInitialView}
              users={users}
              onUsersChange={setUsers}
              onAuthenticated={handleAuthenticated}
              onBack={() => setIsAuthOpen(false)}
            />
          ) : activeMedia ? (
            <MediaDetailPage
              media={activeMedia}
              allTitles={CATALOG_TITLES}
              watchlistIds={watchlistIds}
              isSaved={watchlistIds.includes(activeMedia.id)}
              backLabel={
                activeCatalog ? `Voltar para ${activeCatalog.title}` : 'Voltar ao início'
              }
              currentUserName={session?.name ?? null}
              onBack={() => {
                setActiveMedia(null);
                window.scrollTo(0, 0);
              }}
              onToggleWatchlist={handleToggleWatchlist}
              onSelectMedia={(nextMedia) => openMediaDetail(nextMedia)}
              onSelectGenre={(genre) =>
                handleSelectNav({ section: 'Gêneros', item: genre })
              }
              onWatchedMapChange={setWatchedEpisodesMap}
              onCommentsMapChange={setCommentsMap}
            />
          ) : activeCatalog ? (
            <CatalogPage
              titles={CATALOG_TITLES}
              watchlistIds={watchlistIds}
              headingTitle={activeCatalog.title}
              headingSubtitle={activeCatalog.subtitle}
              initialFilters={activeCatalog.initialFilters}
              initialFiltersKey={activeCatalog.key}
              defaultFiltersOpen={activeCatalog.defaultFiltersOpen}
              onSelectMedia={(media) => openMediaDetail(media)}
              onToggleWatchlist={handleToggleWatchlist}
              onBack={() => {
                setActiveCatalog(null);
                setSelected(null);
                window.scrollTo(0, 0);
              }}
            />
          ) : activeMyListTab ? (
            <MyListPage
              titles={CATALOG_TITLES}
              watchlistIds={watchlistIds}
              watchedEpisodesMap={watchedEpisodesMap}
              commentsMap={commentsMap}
              initialTab={activeMyListTab}
              onBack={() => {
                setSelected(null);
                window.scrollTo(0, 0);
              }}
              onSelectMedia={(media) => openMediaDetail(media)}
              onToggleWatchlist={handleToggleWatchlist}
              onDeleteComment={handleDeleteUserComment}
              onExploreCatalog={handleExploreCatalog}
            />
          ) : selected?.section === 'Novidades' ? (
            <NewsPage
              titles={CATALOG_TITLES}
              watchlistIds={watchlistIds}
              reminderIds={reminderIds}
              onBack={() => {
                setSelected(null);
                window.scrollTo(0, 0);
              }}
              onSelectMedia={(media) => openMediaDetail(media)}
              onToggleWatchlist={handleToggleWatchlist}
              onToggleReminder={handleToggleReminder}
              onOpenEditorPicks={() =>
                handleSelectNav({
                  section: 'Listas',
                  item: 'Curadoria do editor',
                })
              }
            />
          ) : selected?.section === 'Gêneros' ? (
            <GenresPage
              titles={CATALOG_TITLES}
              onBack={() => {
                setSelected(null);
                window.scrollTo(0, 0);
              }}
              onSelectGenre={(genre) =>
                handleSelectNav({ section: 'Gêneros', item: genre })
              }
              onSelectMedia={(media) => openMediaDetail(media)}
              onOpenCollection={(collection) => {
                setActiveMedia(null);
                setSelected({ section: 'Catálogo', item: collection.title });
                setActiveCatalog({
                  key: `curated::${collection.id}`,
                  title: collection.title,
                  subtitle: collection.subtitle,
                  initialFilters: { tag: collection.tag },
                });
                window.scrollTo(0, 0);
              }}
            />
          ) : selected?.section === 'Minha conta' ? (
            <AccountPage
              session={session}
              theme={theme}
              preferences={preferences}
              stats={accountStats}
              onBack={() => {
                setSelected(null);
                window.scrollTo(0, 0);
              }}
              onOpenAuth={(mode) => handleOpenAuth(mode)}
              onSignOut={handleSignOut}
              onUpdateName={handleUpdateUserName}
              onToggleTwoFactor={handleToggleTwoFactor}
              onToggleTheme={handleToggleTheme}
              onUpdatePreferences={setPreferences}
              onOpenMyList={(tab) => handleOpenWatchlist(tab)}
              onOpenNews={() => handleSelectNav({ section: 'Novidades' })}
              onClearLocalData={handleClearLocalData}
            />
          ) : selected?.section === 'Sobre' ? (
            <AboutPage
              titles={CATALOG_TITLES}
              onBack={() => {
                setSelected(null);
                window.scrollTo(0, 0);
              }}
              onExploreCatalog={handleExploreCatalog}
              onOpenPlans={() => handleSelectNav({ section: 'Planos' })}
              onOpenHelp={() =>
                handleSelectNav({ section: 'Central de Ajuda' })
              }
            />
          ) : selected?.section === 'Central de Ajuda' ||
            selected?.section === 'Contato' ? (
            <HelpPage
              defaultName={session?.name ?? ''}
              defaultEmail={session?.email ?? ''}
              focusContact={selected.section === 'Contato'}
              tickets={supportTickets}
              onSubmitTicket={handleSubmitTicket}
              onBack={() => {
                setSelected(null);
                window.scrollTo(0, 0);
              }}
            />
          ) : activeInfoSection ? (
            <InfoPage
              section={activeInfoSection}
              isSignedIn={Boolean(session)}
              onBack={() => {
                setSelected(null);
                window.scrollTo(0, 0);
              }}
              onOpenSignUp={() => {
                handleOpenAuth('signup');
                window.scrollTo(0, 0);
              }}
              onExploreCatalog={handleExploreCatalog}
            />
          ) : isUnknownRoute ? (
            <NotFoundPage
              onGoHome={() => {
                setSelected(null);
                window.scrollTo(0, 0);
              }}
              onExploreCatalog={handleExploreCatalog}
            />
          ) : (
            <main className="pt-16 flex-1 overflow-x-clip">
              <section className="relative max-w-[1440px] mx-auto grid grid-cols-1 lg:grid-cols-[minmax(0,0.84fr)_minmax(0,1.22fr)] items-stretch min-h-[calc(100vh-4rem)]">
                {/* Subtle ambient glow behind hero copy */}
                <div
                  aria-hidden="true"
                  className="pointer-events-none absolute -top-24 -left-24 size-[460px] rounded-full bg-rose-500/[0.06] dark:bg-rose-600/[0.09] blur-3xl"
                />
                <div className="relative flex flex-col justify-center px-6 sm:px-10 lg:pl-14 lg:pr-8 py-12 lg:py-16">
                  <div className="max-w-md w-full mx-auto lg:mx-0 text-center lg:text-left space-y-5">
                    <p className="text-xs font-medium tracking-wide text-neutral-500 dark:text-gray-400">
                      Filmes · Séries · Documentários · Originais
                    </p>

                    <h1 className="text-[clamp(2.35rem,4.2vw,3.65rem)] leading-[1.06] font-bold tracking-tight text-neutral-950 dark:text-white text-balance transition-colors duration-200">
                      Cinema em cartaz e séries para maratonar.
                    </h1>

                    <p className="text-[15px] leading-relaxed text-neutral-600 dark:text-gray-400 transition-colors duration-200">
                      Explore estreias, produções originais e documentários em destaque. Clique em qualquer capa para ver sinopse, episódios, avaliações e salvar na sua lista.
                    </p>

                    <div className="pt-2 flex flex-wrap items-center justify-center lg:justify-start gap-3">
                      <button
                        type="button"
                        onClick={handleExploreCatalog}
                        className="h-10 px-5 rounded-lg bg-rose-600 hover:bg-rose-500 text-white text-sm font-medium inline-flex items-center gap-2 transition-colors cursor-pointer whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-rose-500"
                      >
                        <Play size={14} fill="currentColor" aria-hidden="true" />
                        <span>Explorar catálogo</span>
                      </button>

                      <button
                        type="button"
                        onClick={() => handleOpenWatchlist('salvos')}
                        className="h-10 px-5 rounded-lg bg-white hover:bg-neutral-100 border border-neutral-300 text-neutral-900 dark:bg-white/[0.06] dark:hover:bg-white/[0.12] dark:border-white/10 dark:text-white text-sm font-medium inline-flex items-center gap-2 transition-colors cursor-pointer whitespace-nowrap shrink-0"
                      >
                        <Bookmark size={14} aria-hidden="true" />
                        <span>
                          Minha lista
                          {watchlistIds.length > 0
                            ? ` (${watchlistIds.length})`
                            : ''}
                        </span>
                      </button>
                    </div>

                    {session && (
                      <div className="mt-6 rounded-xl bg-white dark:bg-[#18181A] border border-neutral-200 dark:border-white/[0.08] p-5 text-left space-y-4 shadow-sm dark:shadow-none transition-colors duration-300">
                        <div className="flex flex-wrap items-center justify-between gap-3">
                          <div className="min-w-0">
                            <p className="text-sm font-semibold text-neutral-950 dark:text-white truncate">
                              {session.name}
                            </p>
                            <p className="text-xs text-neutral-500 dark:text-gray-400 truncate">
                              {session.email} ·{' '}
                              {getProviderLabel(session.provider)}
                            </p>
                          </div>
                          <span className="text-xs text-emerald-700 dark:text-emerald-400 font-medium whitespace-nowrap">
                            {session.emailVerified
                              ? 'Conta verificada'
                              : 'Aguardando verificação'}
                          </span>
                        </div>

                        {session.provider === 'email' && (
                          <div className="pt-3 border-t border-neutral-200 dark:border-white/[0.06] flex items-center justify-between gap-4">
                            <div className="flex items-start gap-2.5 min-w-0">
                              <ShieldCheck
                                size={16}
                                aria-hidden="true"
                                className="text-neutral-500 dark:text-gray-400 mt-0.5 shrink-0"
                              />
                              <div>
                                <p className="text-sm text-neutral-900 dark:text-gray-200">
                                  Verificação em 2 etapas
                                </p>
                                <p className="text-xs text-neutral-500 dark:text-gray-500">
                                  Exigir código de 6 dígitos no próximo login.
                                </p>
                              </div>
                            </div>
                            <button
                              type="button"
                              role="switch"
                              aria-checked={session.twoFactorEnabled}
                              aria-label="Ativar ou desativar verificação em 2 etapas"
                              onClick={handleToggleTwoFactor}
                              className={`relative h-6 w-11 rounded-full transition-colors cursor-pointer shrink-0 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-neutral-500 dark:focus-visible:outline-white/40 ${
                                session.twoFactorEnabled
                                  ? 'bg-emerald-500'
                                  : 'bg-neutral-300 dark:bg-white/15'
                              }`}
                            >
                              <span
                                className={`block size-4 rounded-full bg-white shadow-sm transition-transform ${
                                  session.twoFactorEnabled
                                    ? 'translate-x-6'
                                    : 'translate-x-1'
                                }`}
                              />
                            </button>
                          </div>
                        )}

                        <div className="pt-3 border-t border-neutral-200 dark:border-white/[0.06] flex items-center justify-between gap-4">
                          <button
                            type="button"
                            onClick={handleOpenAccount}
                            className="text-xs font-medium text-rose-600 hover:text-rose-500 dark:text-rose-400 dark:hover:text-rose-300 transition-colors cursor-pointer"
                          >
                            Gerenciar conta
                          </button>
                          <button
                            type="button"
                            onClick={handleSignOut}
                            className="text-xs text-neutral-500 hover:text-neutral-900 dark:text-gray-400 dark:hover:text-white transition-colors cursor-pointer"
                          >
                            Sair
                          </button>
                        </div>
                      </div>
                    )}

                    <div className="pt-4 flex flex-wrap items-center justify-center lg:justify-start gap-4 text-xs text-neutral-500 dark:text-gray-400">
                      <button
                        type="button"
                        onClick={() =>
                          setIsCarouselPaused((prev) =>
                            toggleCarouselPause(prev),
                          )
                        }
                        aria-pressed={isCarouselPaused}
                        className="inline-flex items-center gap-1.5 text-neutral-700 hover:text-neutral-950 dark:text-gray-300 dark:hover:text-white transition-colors cursor-pointer whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-neutral-500 dark:focus-visible:outline-white/50 rounded-sm"
                      >
                        {isCarouselPaused ? (
                          <Play size={13} aria-hidden="true" />
                        ) : (
                          <Pause size={13} aria-hidden="true" />
                        )}
                        <span>
                          {isCarouselPaused
                            ? 'Retomar carrossel'
                            : 'Pausar carrossel'}
                        </span>
                      </button>
                      <span aria-hidden="true">·</span>
                      <span className="tabular-nums">
                        {CATALOG_TITLES.length} títulos no catálogo
                      </span>
                    </div>
                  </div>
                </div>

                <DiagonalHeroCarousel
                  cards={HERO_SHOWCASE_CARDS}
                  selected={selected}
                  isPaused={isCarouselPaused}
                  onSelect={handleSelectNav}
                  onSelectCard={handleOpenHeroCard}
                />
              </section>

              {MULTI_CAROUSEL_SECTIONS.map((section) => (
                <MultiCardCarousel
                  key={section.id}
                  section={section}
                  watchlistIds={watchlistIds}
                  onSelect={handleSelectNav}
                  onCardClick={handleOpenCarouselCard}
                  onToggleWatchlist={handleToggleWatchlist}
                  onSeeAll={handleSeeAllCollection}
                />
              ))}
            </main>
          )}
        </div>

        <Footer onSelect={handleSelectNav} onOpenAuth={handleOpenAuth} />

        <SearchModal
          isOpen={isSearchOpen}
          isSignedIn={Boolean(session)}
          onClose={() => setIsSearchOpen(false)}
          onExecute={handleExecuteSearch}
          onOpenCatalogQuery={handleOpenCatalogQuery}
        />
      </div>
    </MotionConfig>
  );
}
