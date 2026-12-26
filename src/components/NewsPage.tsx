import { useMemo, useState } from 'react';
import {
  ArrowLeft,
  Bell,
  BellRing,
  Bookmark,
  Check,
  Play,
  Star,
} from 'lucide-react';
import {
  formatMediaKindLabel,
  type MediaKind,
  type MediaTitle,
} from '../utils/catalogHelpers';
import { UPCOMING_RELEASES } from '../utils/sitePagesHelpers';
import { MultiCardItem } from './MultiCardCarousel';

interface NewsPageProps {
  titles: MediaTitle[];
  watchlistIds: string[];
  reminderIds: string[];
  onBack: () => void;
  onSelectMedia: (media: MediaTitle) => void;
  onToggleWatchlist: (mediaId: string) => void;
  onToggleReminder: (releaseId: string) => void;
  onOpenEditorPicks: () => void;
}

type ReleaseFilter = 'todos' | MediaKind;

const FILTER_OPTIONS: Array<{ id: ReleaseFilter; label: string }> = [
  { id: 'todos', label: 'Todos' },
  { id: 'filme', label: 'Filmes' },
  { id: 'serie', label: 'Séries' },
  { id: 'documentario', label: 'Documentários' },
];

export default function NewsPage({
  titles,
  watchlistIds,
  reminderIds,
  onBack,
  onSelectMedia,
  onToggleWatchlist,
  onToggleReminder,
  onOpenEditorPicks,
}: NewsPageProps) {
  const [filter, setFilter] = useState<ReleaseFilter>('todos');

  const recentReleases = useMemo(() => {
    const base = titles
      .filter((item) => item.tags.includes('lancamento') || item.year >= 2026)
      .sort(
        (a, b) =>
          b.year - a.year ||
          (Number.parseFloat(b.rating) || 0) - (Number.parseFloat(a.rating) || 0),
      );
    return base;
  }, [titles]);

  const spotlight = recentReleases[0] ?? titles[0];

  const filteredReleases = useMemo(
    () =>
      filter === 'todos'
        ? recentReleases
        : recentReleases.filter((item) => item.kind === filter),
    [recentReleases, filter],
  );

  const editorPicks = useMemo(
    () => titles.filter((item) => item.tags.includes('editor')).slice(0, 6),
    [titles],
  );

  const isSpotlightSaved = watchlistIds.includes(spotlight.id);

  return (
    <main className="pt-16 flex-1 min-h-[calc(100vh-4rem)] bg-[#F8F9FB] dark:bg-[#0D0E12] transition-colors duration-300">
      <div className="max-w-7xl 2xl:max-w-[1440px] mx-auto px-4 sm:px-6 lg:px-8 py-10 sm:py-14 space-y-16">
        {/* Header + Spotlight */}
        <section className="space-y-6">
          <button
            type="button"
            onClick={onBack}
            className="inline-flex items-center gap-2 text-sm font-medium text-neutral-600 hover:text-neutral-950 dark:text-gray-400 dark:hover:text-white transition-colors cursor-pointer py-1"
          >
            <ArrowLeft size={16} aria-hidden="true" />
            <span>Voltar ao início</span>
          </button>

          <div className="space-y-2 max-w-2xl">
            <p className="text-xs font-medium text-neutral-500 dark:text-gray-400">
              Temporada 2026–2027 · Estreias e calendário
            </p>
            <h1 className="text-3xl sm:text-4xl font-semibold tracking-tight text-neutral-950 dark:text-white">
              Novidades no CineArco
            </h1>
            <p className="text-[15px] leading-relaxed text-neutral-600 dark:text-gray-400">
              Os lançamentos mais recentes, escolhas da semana e o calendário das próximas estreias para ativar lembretes.
            </p>
          </div>

          {spotlight && (
            <div className="relative rounded-2xl overflow-hidden bg-[#0E121A] min-h-[340px] sm:min-h-[390px] flex items-end border border-neutral-200/40 dark:border-white/[0.08]">
              <img
                src={spotlight.imageSrc}
                alt={spotlight.imageAlt}
                referrerPolicy="no-referrer"
                className="absolute inset-0 h-full w-full object-cover"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-black/90 via-black/50 to-black/15" />
              <div className="absolute inset-0 bg-gradient-to-r from-black/80 via-black/35 to-transparent" />

              <div className="relative z-10 p-6 sm:p-10 max-w-2xl space-y-4">
                <p className="text-xs font-medium text-rose-400 tabular-nums">
                  Estreia em destaque · {formatMediaKindLabel(spotlight.kind)} ·{' '}
                  {spotlight.year} · {spotlight.genre}
                </p>
                <h2 className="text-3xl sm:text-4xl font-semibold tracking-tight text-white text-balance">
                  {spotlight.title}
                </h2>
                <p className="text-[15px] leading-relaxed text-slate-200 line-clamp-3">
                  {spotlight.synopsis}
                </p>
                <div className="flex flex-wrap items-center gap-3 pt-1">
                  <button
                    type="button"
                    onClick={() => onSelectMedia(spotlight)}
                    className="h-10 px-5 rounded-lg bg-rose-600 hover:bg-rose-500 text-white text-sm font-medium inline-flex items-center gap-2 transition-colors cursor-pointer"
                  >
                    <Play size={14} fill="currentColor" aria-hidden="true" />
                    <span>Ver detalhes</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => onToggleWatchlist(spotlight.id)}
                    className="h-10 px-4 rounded-lg bg-white/15 hover:bg-white/25 text-white border border-white/20 text-sm font-medium inline-flex items-center gap-2 backdrop-blur-sm transition-colors cursor-pointer"
                  >
                    {isSpotlightSaved ? (
                      <Check size={15} aria-hidden="true" />
                    ) : (
                      <Bookmark size={15} aria-hidden="true" />
                    )}
                    <span>
                      {isSpotlightSaved ? 'Na sua lista' : 'Salvar na lista'}
                    </span>
                  </button>
                  <span className="inline-flex items-center gap-1 text-sm font-medium text-amber-300 tabular-nums ml-1">
                    <Star size={14} fill="currentColor" aria-hidden="true" />
                    {spotlight.rating}
                  </span>
                </div>
              </div>
            </div>
          )}
        </section>

        {/* Recent Releases Grid */}
        <section className="space-y-6">
          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
            <div className="space-y-1">
              <h2 className="text-2xl font-semibold tracking-tight text-neutral-950 dark:text-white">
                Recém-chegados ao catálogo
              </h2>
              <p className="text-sm text-neutral-600 dark:text-gray-400 tabular-nums">
                {filteredReleases.length}{' '}
                {filteredReleases.length === 1 ? 'estreia' : 'estreias'} nesta seleção
              </p>
            </div>

            <div
              role="group"
              aria-label="Filtrar lançamentos por formato"
              className="flex items-center gap-1 p-1 rounded-xl bg-neutral-200/70 dark:bg-[#151820] border border-neutral-200/80 dark:border-white/[0.06] overflow-x-auto no-scrollbar self-start sm:self-auto"
            >
              {FILTER_OPTIONS.map((option) => {
                const isActive = filter === option.id;
                return (
                  <button
                    key={option.id}
                    type="button"
                    aria-pressed={isActive}
                    onClick={() => setFilter(option.id)}
                    className={`h-8 px-3 rounded-lg text-xs font-medium whitespace-nowrap transition-colors cursor-pointer ${
                      isActive
                        ? 'bg-white text-neutral-950 shadow-sm dark:bg-rose-600 dark:text-white'
                        : 'text-neutral-600 hover:text-neutral-950 dark:text-gray-400 dark:hover:text-white'
                    }`}
                  >
                    {option.label}
                  </button>
                );
              })}
            </div>
          </div>

          <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5 2xl:grid-cols-6 gap-3 sm:gap-4 lg:gap-5">
            {filteredReleases.map((media) => (
              <MultiCardItem
                key={media.id}
                card={{
                  id: media.id,
                  mediaId: media.id,
                  title: media.title,
                  imageSrc: media.posterSrc ?? media.imageSrc,
                  imageAlt: media.imageAlt,
                  selection: {
                    section: formatMediaKindLabel(media.kind),
                    item: media.title,
                    desc: media.synopsis,
                  },
                  accentTone: media.accentTone,
                }}
                meta={`${formatMediaKindLabel(media.kind)} · ${media.year} · ★ ${media.rating}`}
                isSaved={watchlistIds.includes(media.id)}
                cardClassName="bg-white dark:bg-[#151820] border-neutral-200/90 dark:border-white/[0.08] hover:border-neutral-400/80 dark:hover:border-white/25"
                titleClassName="text-neutral-900 dark:text-gray-100"
                onSelect={() => onSelectMedia(media)}
                onCardClick={() => onSelectMedia(media)}
                onToggleWatchlist={onToggleWatchlist}
              />
            ))}
          </div>
        </section>

        {/* Upcoming Release Calendar */}
        <section className="space-y-6 pt-2">
          <div className="space-y-1">
            <h2 className="text-2xl font-semibold tracking-tight text-neutral-950 dark:text-white">
              Em breve no CineArco
            </h2>
            <p className="text-sm text-neutral-600 dark:text-gray-400">
              Ative um lembrete local para acompanhar as próximas estreias previstas.
            </p>
          </div>

          <div className="divide-y divide-neutral-200 dark:divide-white/[0.08] border-y border-neutral-200 dark:border-white/[0.08]">
            {UPCOMING_RELEASES.map((release) => {
              const hasReminder = reminderIds.includes(release.id);
              return (
                <article
                  key={release.id}
                  className="py-6 grid grid-cols-1 md:grid-cols-[120px_220px_1fr_auto] gap-4 md:gap-6 items-center"
                >
                  <div className="space-y-0.5">
                    <p className="font-display text-base font-bold text-neutral-950 dark:text-white tabular-nums">
                      {release.releaseDateLabel}
                    </p>
                    <p className="text-xs text-neutral-500 dark:text-gray-400">
                      {release.monthGroup}
                    </p>
                  </div>

                  <div className="aspect-[16/9] rounded-xl overflow-hidden bg-neutral-900">
                    <img
                      src={release.backdropSrc}
                      alt={release.backdropAlt}
                      referrerPolicy="no-referrer"
                      className="h-full w-full object-cover"
                    />
                  </div>

                  <div className="space-y-1.5 min-w-0">
                    <p className="text-xs text-neutral-500 dark:text-gray-400">
                      {release.kindLabel} · {release.genre}
                    </p>
                    <h3 className="text-lg font-semibold text-neutral-950 dark:text-white">
                      {release.title}
                    </h3>
                    <p className="text-sm leading-relaxed text-neutral-600 dark:text-gray-400">
                      {release.summary}
                    </p>
                  </div>

                  <button
                    type="button"
                    aria-pressed={hasReminder}
                    onClick={() => onToggleReminder(release.id)}
                    className={`h-10 px-4 rounded-lg text-xs font-medium inline-flex items-center justify-center gap-2 transition-colors cursor-pointer whitespace-nowrap shrink-0 ${
                      hasReminder
                        ? 'bg-emerald-600 hover:bg-emerald-500 text-white'
                        : 'bg-neutral-900 hover:bg-neutral-800 text-white dark:bg-white/[0.08] dark:hover:bg-white/[0.14] dark:text-white dark:border dark:border-white/[0.1]'
                    }`}
                  >
                    {hasReminder ? (
                      <>
                        <BellRing size={14} aria-hidden="true" />
                        <span>Lembrete ativo</span>
                      </>
                    ) : (
                      <>
                        <Bell size={14} aria-hidden="true" />
                        <span>Lembrar-me</span>
                      </>
                    )}
                  </button>
                </article>
              );
            })}
          </div>
        </section>

        {/* Editorial Picks */}
        {editorPicks.length > 0 && (
          <section className="space-y-6">
            <div className="flex flex-wrap items-end justify-between gap-4">
              <div className="space-y-1">
                <h2 className="text-2xl font-semibold tracking-tight text-neutral-950 dark:text-white">
                  Curadoria da semana
                </h2>
                <p className="text-sm text-neutral-600 dark:text-gray-400">
                  Escolhas da equipe editorial para assistir com calma.
                </p>
              </div>
              <button
                type="button"
                onClick={onOpenEditorPicks}
                className="text-sm font-medium text-rose-600 hover:text-rose-500 dark:text-rose-400 dark:hover:text-rose-300 transition-colors cursor-pointer"
              >
                Ver seleção completa
              </button>
            </div>

            <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5 2xl:grid-cols-6 gap-3 sm:gap-4 lg:gap-5">
              {editorPicks.map((media) => (
                <MultiCardItem
                  key={media.id}
                  card={{
                    id: media.id,
                    mediaId: media.id,
                    title: media.title,
                    imageSrc: media.posterSrc ?? media.imageSrc,
                    imageAlt: media.imageAlt,
                    selection: {
                      section: formatMediaKindLabel(media.kind),
                      item: media.title,
                      desc: media.synopsis,
                    },
                    accentTone: media.accentTone,
                  }}
                  meta={`${formatMediaKindLabel(media.kind)} · ${media.year} · ★ ${media.rating}`}
                  isSaved={watchlistIds.includes(media.id)}
                  cardClassName="bg-white dark:bg-[#151820] border-neutral-200/90 dark:border-white/[0.08] hover:border-neutral-400/80 dark:hover:border-white/25"
                  titleClassName="text-neutral-900 dark:text-gray-100"
                  onSelect={() => onSelectMedia(media)}
                  onCardClick={() => onSelectMedia(media)}
                  onToggleWatchlist={onToggleWatchlist}
                />
              ))}
            </div>
          </section>
        )}
      </div>
    </main>
  );
}
