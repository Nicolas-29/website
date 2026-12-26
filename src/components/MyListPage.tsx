import { useEffect, useMemo, useState } from 'react';
import {
  ArrowLeft,
  Bookmark,
  MessageSquare,
  Play,
  Star,
  Trash2,
} from 'lucide-react';
import {
  formatMediaKindLabel,
  type MediaTitle,
} from '../utils/catalogHelpers';
import type { MediaComment } from '../utils/mediaDetailHelpers';
import {
  buildInProgressItems,
  buildUserCommentsFeed,
} from '../utils/sitePagesHelpers';
import { MultiCardItem } from './MultiCardCarousel';

export type MyListTab = 'salvos' | 'andamento' | 'comentarios';

interface MyListPageProps {
  titles: MediaTitle[];
  watchlistIds: string[];
  watchedEpisodesMap: Record<string, string[]>;
  commentsMap: Record<string, MediaComment[]>;
  initialTab?: MyListTab;
  onBack: () => void;
  onSelectMedia: (media: MediaTitle) => void;
  onToggleWatchlist: (mediaId: string) => void;
  onDeleteComment: (mediaId: string, commentId: string) => void;
  onExploreCatalog: () => void;
}

export default function MyListPage({
  titles,
  watchlistIds,
  watchedEpisodesMap,
  commentsMap,
  initialTab = 'salvos',
  onBack,
  onSelectMedia,
  onToggleWatchlist,
  onDeleteComment,
  onExploreCatalog,
}: MyListPageProps) {
  const [activeTab, setActiveTab] = useState<MyListTab>(initialTab);

  useEffect(() => {
    setActiveTab(initialTab);
  }, [initialTab]);

  const savedTitles = useMemo(
    () => titles.filter((item) => watchlistIds.includes(item.id)),
    [titles, watchlistIds],
  );

  const inProgress = useMemo(
    () => buildInProgressItems(titles, watchedEpisodesMap),
    [titles, watchedEpisodesMap],
  );

  const userComments = useMemo(
    () => buildUserCommentsFeed(titles, commentsMap),
    [titles, commentsMap],
  );

  const tabs: Array<{ id: MyListTab; label: string; count: number }> = [
    { id: 'salvos', label: 'Salvos', count: savedTitles.length },
    { id: 'andamento', label: 'Continuar assistindo', count: inProgress.length },
    { id: 'comentarios', label: 'Meus comentários', count: userComments.length },
  ];

  return (
    <main className="pt-16 flex-1 min-h-[calc(100vh-4rem)] bg-[#F8F9FB] dark:bg-[#0D0E12] transition-colors duration-300">
      <section className="max-w-7xl 2xl:max-w-[1440px] mx-auto px-4 sm:px-6 lg:px-8 py-10 sm:py-14 space-y-8">
        <div className="space-y-4">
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
              Biblioteca pessoal · Salva neste navegador
            </p>
            <h1 className="text-3xl sm:text-4xl font-semibold tracking-tight text-neutral-950 dark:text-white">
              Minha lista e progresso
            </h1>
            <p className="text-[15px] leading-relaxed text-neutral-600 dark:text-gray-400">
              Acompanhe seus títulos salvos, retome séries em andamento e reveja suas avaliações publicadas.
            </p>
          </div>
        </div>

        {/* Underline Tabs */}
        <div
          role="tablist"
          aria-label="Abas da biblioteca pessoal"
          className="flex items-center gap-6 border-b border-neutral-200 dark:border-white/[0.08] overflow-x-auto no-scrollbar"
        >
          {tabs.map((tab) => {
            const isActive = activeTab === tab.id;
            return (
              <button
                key={tab.id}
                type="button"
                role="tab"
                aria-selected={isActive}
                onClick={() => setActiveTab(tab.id)}
                className={`relative pb-3 text-sm font-medium whitespace-nowrap transition-colors cursor-pointer inline-flex items-center gap-2 ${
                  isActive
                    ? 'text-neutral-950 dark:text-white'
                    : 'text-neutral-500 hover:text-neutral-900 dark:text-gray-400 dark:hover:text-white'
                }`}
              >
                <span>{tab.label}</span>
                <span className="text-xs text-neutral-400 dark:text-gray-500 tabular-nums">
                  {tab.count}
                </span>
                {isActive && (
                  <span
                    aria-hidden="true"
                    className="absolute inset-x-0 bottom-0 h-[2px] bg-rose-600 dark:bg-rose-500 rounded-full"
                  />
                )}
              </button>
            );
          })}
        </div>

        {activeTab === 'salvos' && (
          savedTitles.length === 0 ? (
            <div className="rounded-2xl border border-neutral-200 dark:border-white/[0.08] bg-white dark:bg-[#14171F] px-6 py-16 text-center space-y-4">
              <div className="mx-auto size-11 rounded-full bg-neutral-100 dark:bg-white/[0.06] flex items-center justify-center text-neutral-500 dark:text-gray-400">
                <Bookmark size={20} aria-hidden="true" />
              </div>
              <div className="space-y-1 max-w-md mx-auto">
                <h2 className="text-base font-semibold text-neutral-950 dark:text-white">
                  Sua lista ainda está vazia
                </h2>
                <p className="text-sm text-neutral-600 dark:text-gray-400">
                  Use o ícone de marcador nas capas ou clique em “Salvar na lista” na página de qualquer filme ou série.
                </p>
              </div>
              <button
                type="button"
                onClick={onExploreCatalog}
                className="h-10 px-5 rounded-lg bg-rose-600 hover:bg-rose-500 text-white text-sm font-medium transition-colors cursor-pointer"
              >
                Explorar catálogo
              </button>
            </div>
          ) : (
            <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5 2xl:grid-cols-6 gap-3 sm:gap-4 lg:gap-5">
              {savedTitles.map((media) => (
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
                  isSaved
                  cardClassName="bg-white dark:bg-[#151820] border-neutral-200/90 dark:border-white/[0.08] hover:border-neutral-400/80 dark:hover:border-white/25"
                  titleClassName="text-neutral-900 dark:text-gray-100"
                  onSelect={() => onSelectMedia(media)}
                  onCardClick={() => onSelectMedia(media)}
                  onToggleWatchlist={onToggleWatchlist}
                />
              ))}
            </div>
          )
        )}

        {activeTab === 'andamento' && (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
            {inProgress.map((entry) => (
              <button
                key={entry.media.id}
                type="button"
                onClick={() => onSelectMedia(entry.media)}
                className="group text-left rounded-2xl overflow-hidden bg-white dark:bg-[#14171F] border border-neutral-200/90 dark:border-white/[0.08] hover:border-neutral-400 dark:hover:border-white/25 transition-colors cursor-pointer flex flex-col"
              >
                <div className="relative aspect-[16/9] w-full overflow-hidden bg-neutral-900">
                  <img
                    src={entry.media.imageSrc}
                    alt={entry.media.imageAlt}
                    referrerPolicy="no-referrer"
                    className="h-full w-full object-cover transition-transform duration-300 group-hover:scale-105"
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-black/75 via-black/20 to-transparent" />
                  <span className="absolute bottom-3 left-3 size-9 rounded-full bg-rose-600 text-white flex items-center justify-center shadow-lg">
                    <Play size={14} fill="currentColor" aria-hidden="true" />
                  </span>
                  <div className="absolute inset-x-0 bottom-0 h-1 bg-white/20">
                    <div
                      className="h-full bg-rose-500 transition-[width] duration-300"
                      style={{ width: `${entry.percent}%` }}
                    />
                  </div>
                </div>
                <div className="p-4 space-y-1.5 flex-1">
                  <h2 className="text-[15px] font-semibold text-neutral-950 dark:text-white line-clamp-1">
                    {entry.media.title}
                  </h2>
                  <p className="text-xs text-neutral-500 dark:text-gray-400 tabular-nums">
                    {entry.isStartedByUser
                      ? `${entry.watched} de ${entry.total} episódios vistos (${entry.percent}%)`
                      : `Sugestão para retomar · ${entry.media.durationOrSeasons}`}
                  </p>
                </div>
              </button>
            ))}
          </div>
        )}

        {activeTab === 'comentarios' && (
          userComments.length === 0 ? (
            <div className="rounded-2xl border border-neutral-200 dark:border-white/[0.08] bg-white dark:bg-[#14171F] px-6 py-16 text-center space-y-4">
              <div className="mx-auto size-11 rounded-full bg-neutral-100 dark:bg-white/[0.06] flex items-center justify-center text-neutral-500 dark:text-gray-400">
                <MessageSquare size={20} aria-hidden="true" />
              </div>
              <div className="space-y-1 max-w-md mx-auto">
                <h2 className="text-base font-semibold text-neutral-950 dark:text-white">
                  Você ainda não publicou comentários
                </h2>
                <p className="text-sm text-neutral-600 dark:text-gray-400">
                  Abra qualquer filme ou série, vá até a aba Comentários e compartilhe sua nota e impressão.
                </p>
              </div>
              <button
                type="button"
                onClick={onExploreCatalog}
                className="h-10 px-5 rounded-lg bg-rose-600 hover:bg-rose-500 text-white text-sm font-medium transition-colors cursor-pointer"
              >
                Escolher um título
              </button>
            </div>
          ) : (
            <div className="divide-y divide-neutral-200 dark:divide-white/[0.08] border-y border-neutral-200 dark:border-white/[0.08]">
              {userComments.map(({ media, comment }) => (
                <article
                  key={comment.id}
                  className="py-6 flex flex-col sm:flex-row sm:items-start gap-4"
                >
                  <button
                    type="button"
                    onClick={() => onSelectMedia(media)}
                    className="w-16 aspect-[2/3] rounded-lg overflow-hidden shrink-0 bg-neutral-900 cursor-pointer"
                  >
                    <img
                      src={media.posterSrc ?? media.imageSrc}
                      alt={media.imageAlt}
                      referrerPolicy="no-referrer"
                      className="w-full h-full object-cover"
                    />
                  </button>

                  <div className="flex-1 min-w-0 space-y-2">
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <button
                        type="button"
                        onClick={() => onSelectMedia(media)}
                        className="text-base font-semibold text-neutral-950 dark:text-white hover:text-rose-600 dark:hover:text-rose-400 transition-colors cursor-pointer text-left"
                      >
                        {media.title}
                      </button>
                      <button
                        type="button"
                        onClick={() => onDeleteComment(media.id, comment.id)}
                        aria-label={`Excluir comentário em ${media.title}`}
                        className="inline-flex items-center gap-1 text-xs text-neutral-500 hover:text-rose-600 dark:text-gray-400 dark:hover:text-rose-400 cursor-pointer transition-colors"
                      >
                        <Trash2 size={13} aria-hidden="true" />
                        <span>Excluir</span>
                      </button>
                    </div>
                    <div className="flex items-center gap-2 text-xs text-neutral-500 dark:text-gray-400 tabular-nums">
                      <span className="inline-flex items-center gap-1 text-amber-600 dark:text-amber-400 font-medium">
                        <Star size={12} fill="currentColor" aria-hidden="true" />
                        {comment.rating}/5
                      </span>
                      <span aria-hidden="true">·</span>
                      <span>{comment.createdAtLabel}</span>
                    </div>
                    <p className="text-[15px] leading-relaxed text-neutral-700 dark:text-gray-300">
                      {comment.text}
                    </p>
                  </div>
                </article>
              ))}
            </div>
          )
        )}
      </section>
    </main>
  );
}
