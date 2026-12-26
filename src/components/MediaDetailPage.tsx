import { useEffect, useMemo, useState, type FormEvent } from 'react';
import { motion } from 'framer-motion';
import {
  ArrowLeft,
  Award,
  Bookmark,
  Check,
  CheckCircle2,
  Circle,
  Clock,
  Film,
  Globe,
  MessageSquare,
  Pause,
  Play,
  Share2,
  Star,
  Subtitles,
  ThumbsUp,
  Trash2,
  Tv,
  Volume2,
  VolumeX,
  X,
} from 'lucide-react';
import {
  formatMediaKindLabel,
  type MediaTitle,
} from '../utils/catalogHelpers';
import {
  buildEpisodesForMedia,
  buildSeedComments,
  buildTechnicalDetails,
  calculateCommentAverage,
  calculateSeasonProgress,
  getInitials,
  getRelatedTitles,
  loadCommentsMap,
  loadWatchedEpisodesMap,
  saveCommentsMap,
  saveWatchedEpisodesMap,
  toggleCommentLike,
  toggleWatchedEpisode,
  type EpisodeItem,
  type MediaComment,
} from '../utils/mediaDetailHelpers';
import { TAG_LABELS } from '../utils/catalogFilterHelpers';
import { MultiCardItem } from './MultiCardCarousel';

interface MediaDetailPageProps {
  media: MediaTitle;
  allTitles: MediaTitle[];
  watchlistIds?: string[];
  isSaved: boolean;
  backLabel?: string;
  currentUserName?: string | null;
  onBack: () => void;
  onToggleWatchlist: (mediaId: string) => void;
  onSelectMedia: (media: MediaTitle) => void;
  onSelectGenre?: (genre: string) => void;
  onWatchedMapChange?: (next: Record<string, string[]>) => void;
  onCommentsMapChange?: (next: Record<string, MediaComment[]>) => void;
}

type DetailTab = 'visao-geral' | 'episodios' | 'comentarios';

export default function MediaDetailPage({
  media,
  allTitles,
  watchlistIds = [],
  isSaved,
  backLabel = 'Voltar',
  currentUserName = null,
  onBack,
  onToggleWatchlist,
  onSelectMedia,
  onSelectGenre,
  onWatchedMapChange,
  onCommentsMapChange,
}: MediaDetailPageProps) {
  const seasons = useMemo(() => buildEpisodesForMedia(media), [media]);
  const hasEpisodes = seasons.length > 0;
  const technical = useMemo(() => buildTechnicalDetails(media), [media]);
  const relatedTitles = useMemo(
    () => getRelatedTitles(media, allTitles, 6),
    [media, allTitles],
  );

  const [activeTab, setActiveTab] = useState<DetailTab>('visao-geral');
  const [selectedSeasonNumber, setSelectedSeasonNumber] = useState<number>(1);
  const [isPlayingPreview, setIsPlayingPreview] = useState(false);
  const [isMuted, setIsMuted] = useState(false);
  const [playingLabel, setPlayingLabel] = useState<string>('');
  const [progress, setProgress] = useState(0);
  const [shareCopied, setShareCopied] = useState(false);
  const [backdropFailed, setBackdropFailed] = useState(false);
  const [posterFailed, setPosterFailed] = useState(false);

  // Watched episodes persisted in localStorage per mediaId
  const [watchedMap, setWatchedMap] = useState<Record<string, string[]>>(() =>
    loadWatchedEpisodesMap(),
  );
  const watchedIds = watchedMap[media.id] ?? [];

  // Comments persisted in localStorage per mediaId
  const [commentsMap, setCommentsMap] = useState<
    Record<string, MediaComment[]>
  >(() => loadCommentsMap());
  const comments = useMemo(
    () => commentsMap[media.id] ?? buildSeedComments(media),
    [commentsMap, media],
  );

  // Comment composer state
  const [commentAuthor, setCommentAuthor] = useState(currentUserName ?? '');
  const [commentRating, setCommentRating] = useState<number>(5);
  const [commentText, setCommentText] = useState('');
  const [commentError, setCommentError] = useState<string | null>(null);
  const [commentSubmitted, setCommentSubmitted] = useState(false);

  useEffect(() => {
    setActiveTab('visao-geral');
    setSelectedSeasonNumber(1);
    setIsPlayingPreview(false);
    setPlayingLabel('');
    setProgress(0);
    setShareCopied(false);
    setBackdropFailed(false);
    setPosterFailed(false);
    setCommentError(null);
    setCommentSubmitted(false);
  }, [media.id]);

  useEffect(() => {
    if (currentUserName && !commentAuthor) {
      setCommentAuthor(currentUserName);
    }
  }, [currentUserName]); // eslint-disable-line react-hooks/exhaustive-deps

  useEffect(() => {
    saveWatchedEpisodesMap(watchedMap);
    onWatchedMapChange?.(watchedMap);
  }, [watchedMap]); // eslint-disable-line react-hooks/exhaustive-deps

  useEffect(() => {
    saveCommentsMap(commentsMap);
    onCommentsMapChange?.(commentsMap);
  }, [commentsMap]); // eslint-disable-line react-hooks/exhaustive-deps

  useEffect(() => {
    if (!isPlayingPreview) return;
    const timer = window.setInterval(() => {
      setProgress((prev) => {
        if (prev >= 100) {
          setIsPlayingPreview(false);
          return 0;
        }
        return Math.min(100, prev + 2);
      });
    }, 180);
    return () => window.clearInterval(timer);
  }, [isPlayingPreview]);

  const currentSeason =
    seasons.find((s) => s.number === selectedSeasonNumber) ?? seasons[0];
  const seasonProgress = useMemo(
    () =>
      currentSeason
        ? calculateSeasonProgress(currentSeason.episodes, watchedIds)
        : { watched: 0, total: 0, percent: 0 },
    [currentSeason, watchedIds],
  );

  const totalEpisodesCount = useMemo(
    () => seasons.reduce((acc, s) => acc + s.episodes.length, 0),
    [seasons],
  );

  const commentAverage = useMemo(
    () => calculateCommentAverage(comments),
    [comments],
  );

  const PREVIEW_DURATION_SEC = 135; // 02:15 demo trailer
  const formatTime = (seconds: number) => {
    const mins = Math.floor(seconds / 60);
    const secs = Math.floor(seconds % 60);
    return `${String(mins).padStart(2, '0')}:${String(secs).padStart(2, '0')}`;
  };
  const elapsedSec = (progress / 100) * PREVIEW_DURATION_SEC;

  const handleTogglePlay = (label?: string) => {
    const nextLabel = label ?? `Prévia oficial · ${media.title}`;
    if (isPlayingPreview && playingLabel === nextLabel) {
      setIsPlayingPreview(false);
      return;
    }
    if (playingLabel !== nextLabel) {
      setProgress(0);
    }
    setPlayingLabel(nextLabel);
    setIsPlayingPreview(true);
  };

  const handleClosePreview = () => {
    setIsPlayingPreview(false);
    setProgress(0);
    setPlayingLabel('');
  };

  const handleShare = async () => {
    const shareText = `${media.title} (${media.year}) — CineArco`;
    try {
      if (navigator.clipboard?.writeText) {
        await navigator.clipboard.writeText(shareText);
      }
    } catch {
      // Clipboard may be restricted; still confirm inline
    }
    setShareCopied(true);
    window.setTimeout(() => setShareCopied(false), 2200);
  };

  const handleToggleEpisodeWatched = (episodeId: string) => {
    setWatchedMap((prev) => ({
      ...prev,
      [media.id]: toggleWatchedEpisode(prev[media.id] ?? [], episodeId),
    }));
  };

  const handleMarkSeasonWatched = () => {
    if (!currentSeason) return;
    const epIds = currentSeason.episodes.map((ep) => ep.id);
    const allWatched = epIds.every((id) => watchedIds.includes(id));

    setWatchedMap((prev) => {
      const current = prev[media.id] ?? [];
      const next = allWatched
        ? current.filter((id) => !epIds.includes(id))
        : Array.from(new Set([...current, ...epIds]));
      return { ...prev, [media.id]: next };
    });
  };

  const handlePlayEpisode = (episode: EpisodeItem) => {
    handleTogglePlay(
      `T${episode.seasonNumber}:E${episode.episodeNumber} · ${episode.title}`,
    );
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleSubmitComment = (event: FormEvent) => {
    event.preventDefault();
    const trimmedText = commentText.trim();
    if (trimmedText.length < 5) {
      setCommentError('Escreva pelo menos 5 caracteres para publicar.');
      return;
    }

    const authorName =
      commentAuthor.trim() || currentUserName || 'Espectador CineArco';
    const newComment: MediaComment = {
      id: `user-${Date.now()}`,
      author: authorName,
      avatarInitials: getInitials(authorName),
      rating: commentRating,
      text: trimmedText,
      createdAtLabel: 'Agora mesmo',
      likes: 0,
      likedByUser: false,
      isUserComment: true,
    };

    setCommentsMap((prev) => ({
      ...prev,
      [media.id]: [newComment, ...(prev[media.id] ?? buildSeedComments(media))],
    }));
    setCommentText('');
    setCommentRating(5);
    setCommentError(null);
    setCommentSubmitted(true);
    window.setTimeout(() => setCommentSubmitted(false), 2600);
  };

  const handleLikeComment = (commentId: string) => {
    setCommentsMap((prev) => ({
      ...prev,
      [media.id]: toggleCommentLike(
        prev[media.id] ?? buildSeedComments(media),
        commentId,
      ),
    }));
  };

  const handleDeleteComment = (commentId: string) => {
    setCommentsMap((prev) => ({
      ...prev,
      [media.id]: (prev[media.id] ?? buildSeedComments(media)).filter(
        (entry) => entry.id !== commentId,
      ),
    }));
  };

  const posterSrc = media.posterSrc ?? media.imageSrc;

  return (
    <main className="pt-16 flex-1 min-h-[calc(100vh-4rem)] bg-[#F8F9FB] dark:bg-[#0D0E12] transition-colors duration-300">
      {/* Immersive Backdrop Hero */}
      <section
        className={`relative w-full overflow-hidden bg-gradient-to-br ${media.accentTone}`}
      >
        {!backdropFailed && (
          <img
            src={media.imageSrc}
            alt={media.imageAlt}
            referrerPolicy="no-referrer"
            onError={() => setBackdropFailed(true)}
            className={`absolute inset-0 w-full h-full object-cover object-center transition-transform duration-1000 ease-out ${
              isPlayingPreview ? 'scale-[1.06]' : 'scale-100'
            }`}
          />
        )}

        {/* Scrims for strong legibility in both light and dark themes */}
        <div
          aria-hidden="true"
          className="absolute inset-0 bg-gradient-to-r from-[#0B0C10]/95 via-[#0B0C10]/80 to-[#0B0C10]/45"
        />
        <div
          aria-hidden="true"
          className="absolute inset-0 bg-gradient-to-t from-[#0B0C10] via-[#0B0C10]/35 to-[#0B0C10]/60"
        />

        <div className="relative max-w-7xl 2xl:max-w-[1440px] mx-auto px-4 sm:px-6 lg:px-8 py-8 sm:py-12 lg:py-14 space-y-6 sm:space-y-8">
          <button
            type="button"
            onClick={onBack}
            className="inline-flex items-center gap-2 text-sm font-medium text-white/80 hover:text-white transition-colors cursor-pointer rounded-sm py-1 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white"
          >
            <ArrowLeft size={16} aria-hidden="true" />
            <span>{backLabel}</span>
          </button>

          <div className="flex flex-col sm:flex-row gap-6 lg:gap-9 items-start">
            {/* Vertical 2:3 Poster Cover */}
            <div className="w-40 sm:w-48 lg:w-60 shrink-0 aspect-[2/3] rounded-xl overflow-hidden border border-white/15 bg-neutral-900 shadow-2xl">
              {!posterFailed ? (
                <img
                  src={posterSrc}
                  alt={`Capa de ${media.title}`}
                  referrerPolicy="no-referrer"
                  onError={() => setPosterFailed(true)}
                  className="w-full h-full object-cover"
                />
              ) : (
                <div className="w-full h-full flex items-center justify-center p-4 text-center text-sm text-white/70">
                  {media.title}
                </div>
              )}
            </div>

            {/* Hero Metadata & Actions */}
            <div className="flex-1 min-w-0 space-y-4 text-white">
              <div className="flex flex-wrap items-center gap-x-2.5 gap-y-1.5 text-xs sm:text-[13px] text-white/85">
                <span className="inline-flex items-center gap-1.5 font-medium text-white">
                  {media.kind === 'serie' ? (
                    <Tv size={13} aria-hidden="true" />
                  ) : (
                    <Film size={13} aria-hidden="true" />
                  )}
                  {formatMediaKindLabel(media.kind)}
                </span>
                <span aria-hidden="true">·</span>
                <span className="tabular-nums">{media.year}</span>
                <span aria-hidden="true">·</span>
                <span>{media.durationOrSeasons}</span>
                <span aria-hidden="true">·</span>
                {onSelectGenre ? (
                  <button
                    type="button"
                    onClick={() => onSelectGenre(media.genre)}
                    className="underline decoration-white/30 underline-offset-4 hover:decoration-white hover:text-white transition-colors cursor-pointer"
                  >
                    {media.genre}
                  </button>
                ) : (
                  <span>{media.genre}</span>
                )}
                <span aria-hidden="true">·</span>
                <span className="px-1.5 py-0.5 rounded bg-white/15 border border-white/20 text-[11px] font-semibold tracking-wide text-white">
                  {technical.ageRating}
                </span>
                <span aria-hidden="true">·</span>
                <span className="inline-flex items-center gap-1 tabular-nums text-amber-300 font-semibold">
                  <Star size={13} fill="currentColor" aria-hidden="true" />
                  {media.rating}
                </span>
              </div>

              <h1 className="text-3xl sm:text-4xl lg:text-5xl font-semibold tracking-tight text-white leading-[1.08] text-balance">
                {media.title}
              </h1>

              <p className="max-w-2xl text-[15px] sm:text-base leading-relaxed text-white/80">
                {media.synopsis}
              </p>

              {/* Action buttons */}
              <div className="pt-2 flex flex-wrap items-center gap-3">
                <button
                  type="button"
                  onClick={() => handleTogglePlay()}
                  className="h-11 px-6 rounded-lg bg-rose-600 hover:bg-rose-500 text-white text-sm font-medium inline-flex items-center gap-2 transition-colors cursor-pointer whitespace-nowrap focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-rose-400"
                >
                  {isPlayingPreview ? (
                    <Pause size={16} aria-hidden="true" />
                  ) : (
                    <Play size={16} fill="currentColor" aria-hidden="true" />
                  )}
                  <span>
                    {isPlayingPreview
                      ? 'Pausar prévia'
                      : hasEpisodes
                        ? 'Assistir episódio 1'
                        : 'Assistir prévia'}
                  </span>
                </button>

                <button
                  type="button"
                  onClick={() => onToggleWatchlist(media.id)}
                  aria-pressed={isSaved}
                  className={`h-11 px-5 rounded-lg text-sm font-medium inline-flex items-center gap-2 border transition-colors cursor-pointer whitespace-nowrap focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white ${
                    isSaved
                      ? 'bg-white text-neutral-950 border-white hover:bg-neutral-100'
                      : 'bg-white/10 hover:bg-white/20 text-white border-white/20 backdrop-blur-sm'
                  }`}
                >
                  {isSaved ? (
                    <Check size={16} aria-hidden="true" />
                  ) : (
                    <Bookmark size={16} aria-hidden="true" />
                  )}
                  <span>{isSaved ? 'Na minha lista' : 'Salvar na lista'}</span>
                </button>

                <button
                  type="button"
                  onClick={handleShare}
                  className="h-11 px-4 rounded-lg text-sm font-medium inline-flex items-center gap-2 border border-white/20 bg-white/10 hover:bg-white/20 text-white backdrop-blur-sm transition-colors cursor-pointer whitespace-nowrap focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white"
                >
                  {shareCopied ? (
                    <Check size={16} aria-hidden="true" />
                  ) : (
                    <Share2 size={16} aria-hidden="true" />
                  )}
                  <span>{shareCopied ? 'Link copiado' : 'Compartilhar'}</span>
                </button>
              </div>

              {/* Quick Director / Cast line */}
              <div className="pt-2 flex flex-wrap gap-x-6 gap-y-2 text-xs sm:text-sm text-white/75">
                <span>
                  <span className="text-white/50">Direção: </span>
                  <span className="text-white font-medium">
                    {media.director}
                  </span>
                </span>
                <span>
                  <span className="text-white/50">Qualidade: </span>
                  <span className="text-white font-medium">
                    {technical.videoQuality}
                  </span>
                </span>
              </div>

              {/* Interactive inline preview player bar */}
              {(isPlayingPreview || progress > 0) && (
                <div
                  role="status"
                  aria-live="polite"
                  className="max-w-xl rounded-xl bg-black/75 border border-white/15 backdrop-blur-md p-4 space-y-3"
                >
                  <div className="flex items-center justify-between gap-3">
                    <div className="flex items-center gap-3 min-w-0">
                      <button
                        type="button"
                        onClick={() => setIsPlayingPreview((prev) => !prev)}
                        aria-label={isPlayingPreview ? 'Pausar' : 'Reproduzir'}
                        className="size-8 rounded-full bg-rose-600 hover:bg-rose-500 text-white flex items-center justify-center shrink-0 cursor-pointer transition-colors"
                      >
                        {isPlayingPreview ? (
                          <Pause size={14} aria-hidden="true" />
                        ) : (
                          <Play size={14} fill="white" className="translate-x-[1px]" aria-hidden="true" />
                        )}
                      </button>
                      <div className="min-w-0">
                        <p className="text-[11px] text-rose-300 font-medium">
                          {isPlayingPreview
                            ? 'Reproduzindo prévia'
                            : 'Prévia pausada'}
                        </p>
                        <p className="text-sm text-white font-medium truncate">
                          {playingLabel || media.title}
                        </p>
                      </div>
                    </div>
                    <div className="flex items-center gap-1.5 shrink-0">
                      <span className="text-xs text-white/80 tabular-nums mr-1">
                        {formatTime(elapsedSec)} / {formatTime(PREVIEW_DURATION_SEC)}
                      </span>
                      <button
                        type="button"
                        onClick={() => setIsMuted((prev) => !prev)}
                        aria-label={isMuted ? 'Ativar áudio' : 'Silenciar áudio'}
                        className="size-7 rounded-full hover:bg-white/15 flex items-center justify-center text-white/75 hover:text-white transition-colors cursor-pointer"
                      >
                        {isMuted ? (
                          <VolumeX size={14} aria-hidden="true" />
                        ) : (
                          <Volume2 size={14} aria-hidden="true" />
                        )}
                      </button>
                      <button
                        type="button"
                        onClick={handleClosePreview}
                        aria-label="Fechar prévia"
                        className="size-7 rounded-full hover:bg-white/15 flex items-center justify-center text-white/75 hover:text-white transition-colors cursor-pointer"
                      >
                        <X size={14} aria-hidden="true" />
                      </button>
                    </div>
                  </div>
                  <div className="flex items-center gap-3">
                    <input
                      type="range"
                      min={0}
                      max={100}
                      value={progress}
                      aria-label="Posição da prévia"
                      onChange={(event) => setProgress(Number(event.target.value))}
                      className="w-full h-1.5 accent-rose-500 bg-white/20 rounded-full cursor-pointer"
                    />
                  </div>
                </div>
              )}
            </div>
          </div>
        </div>
      </section>

      {/* Section Navigation Tabs */}
      <div className="sticky top-16 z-30 border-b border-neutral-200 dark:border-white/[0.08] bg-[#F8F9FB]/95 dark:bg-[#0D0E12]/95 backdrop-blur-md transition-colors duration-300">
        <div className="max-w-7xl 2xl:max-w-[1440px] mx-auto px-4 sm:px-6 lg:px-8">
          <div
            role="tablist"
            aria-label="Seções de detalhes do título"
            className="flex items-center gap-6 overflow-x-auto no-scrollbar"
          >
            <TabButton
              isActive={activeTab === 'visao-geral'}
              onClick={() => setActiveTab('visao-geral')}
              label="Visão geral"
            />
            {hasEpisodes && (
              <TabButton
                isActive={activeTab === 'episodios'}
                onClick={() => setActiveTab('episodios')}
                label={`Episódios (${totalEpisodesCount})`}
              />
            )}
            <TabButton
              isActive={activeTab === 'comentarios'}
              onClick={() => setActiveTab('comentarios')}
              label={`Comentários (${comments.length})`}
            />
          </div>
        </div>
      </div>

      {/* Main Content Container */}
      <section className="max-w-7xl 2xl:max-w-[1440px] mx-auto px-4 sm:px-6 lg:px-8 py-10 sm:py-12 space-y-14">
        <motion.div
          key={activeTab}
          initial={{ opacity: 0, y: 8 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.2, ease: [0.16, 1, 0.3, 1] }}
        >
          {/* TAB 1: VISÃO GERAL */}
          {activeTab === 'visao-geral' && (
            <div className="grid grid-cols-1 lg:grid-cols-[minmax(0,1.45fr)_minmax(0,1fr)] gap-10 lg:gap-12">
              <div className="space-y-8 min-w-0">
                <div className="space-y-3">
                  <h2 className="text-xl sm:text-2xl font-semibold tracking-tight text-neutral-950 dark:text-white">
                    Sinopse
                  </h2>
                  <p className="text-[15px] leading-relaxed text-neutral-700 dark:text-gray-300">
                    {media.synopsis}
                  </p>
                  <p className="text-sm leading-relaxed text-neutral-600 dark:text-gray-400">
                    Dirigido por {media.director}, este título integra a seleção{' '}
                    <span className="font-medium text-neutral-900 dark:text-gray-200">
                      {media.genre}
                    </span>{' '}
                    do CineArco e conta com imagem masterizada em{' '}
                    {technical.videoQuality} e som espacial
                    otimizado para fones ou home theater.
                  </p>
                </div>

                {/* Highlights / Awards */}
                {technical.awards.length > 0 && (
                  <div className="space-y-3 pt-6 border-t border-neutral-200 dark:border-white/[0.08]">
                    <h3 className="text-base font-semibold text-neutral-950 dark:text-white">
                      Reconhecimentos e destaques
                    </h3>
                    <ul className="space-y-2.5">
                      {technical.awards.map((award) => (
                        <li
                          key={award}
                          className="flex items-center gap-2.5 text-sm text-neutral-700 dark:text-gray-300"
                        >
                          <Award
                            size={16}
                            aria-hidden="true"
                            className="text-amber-500 shrink-0"
                          />
                          <span>{award}</span>
                        </li>
                      ))}
                    </ul>
                  </div>
                )}

                {/* Quick episode preview for episodic titles */}
                {hasEpisodes && currentSeason && (
                  <div className="space-y-4 pt-6 border-t border-neutral-200 dark:border-white/[0.08]">
                    <div className="flex items-center justify-between gap-3">
                      <div>
                        <h3 className="text-base font-semibold text-neutral-950 dark:text-white">
                          Primeiros episódios · {currentSeason.label}
                        </h3>
                        <p className="text-xs text-neutral-500 dark:text-gray-400 mt-0.5 tabular-nums">
                          {seasonProgress.watched} de {seasonProgress.total}{' '}
                          episódios assistidos
                        </p>
                      </div>
                      <button
                        type="button"
                        onClick={() => setActiveTab('episodios')}
                        className="text-sm font-medium text-rose-600 hover:text-rose-500 dark:text-rose-400 dark:hover:text-rose-300 transition-colors cursor-pointer whitespace-nowrap"
                      >
                        Ver todos
                      </button>
                    </div>

                    <div className="space-y-2.5">
                      {currentSeason.episodes.slice(0, 3).map((episode) => {
                        const isWatched = watchedIds.includes(episode.id);
                        return (
                          <button
                            key={episode.id}
                            type="button"
                            onClick={() => handlePlayEpisode(episode)}
                            className="w-full text-left flex items-center gap-4 p-3 rounded-xl bg-white dark:bg-[#181A20] border border-neutral-200 dark:border-white/[0.08] hover:border-neutral-400 dark:hover:border-white/25 transition-colors cursor-pointer group"
                          >
                            <div className="relative w-24 sm:w-28 aspect-video rounded-lg overflow-hidden bg-neutral-900 shrink-0">
                              <img
                                src={episode.thumbnailSrc}
                                alt={episode.thumbnailAlt}
                                className="w-full h-full object-cover"
                              />
                              <div className="absolute inset-0 bg-black/35 group-hover:bg-black/50 flex items-center justify-center transition-colors">
                                <Play
                                  size={16}
                                  fill="white"
                                  className="text-white"
                                  aria-hidden="true"
                                />
                              </div>
                            </div>
                            <div className="flex-1 min-w-0">
                              <p className="text-sm font-medium text-neutral-950 dark:text-white truncate">
                                {episode.episodeNumber}. {episode.title}
                              </p>
                              <p className="text-xs text-neutral-500 dark:text-gray-400 line-clamp-1 mt-0.5">
                                {episode.synopsis}
                              </p>
                              <div className="mt-1 flex items-center gap-2 text-[11px] text-neutral-500 dark:text-gray-400 tabular-nums">
                                <span>{episode.duration}</span>
                                {isWatched && (
                                  <span className="inline-flex items-center gap-1 text-emerald-600 dark:text-emerald-400 font-medium">
                                    <CheckCircle2 size={12} aria-hidden="true" />
                                    Visto
                                  </span>
                                )}
                              </div>
                            </div>
                          </button>
                        );
                      })}
                    </div>
                  </div>
                )}

                {/* Balanced production notes for standalone movies/docs */}
                {!hasEpisodes && (
                  <div className="space-y-3 pt-6 border-t border-neutral-200 dark:border-white/[0.08]">
                    <h3 className="text-base font-semibold text-neutral-950 dark:text-white">
                      Sobre a produção
                    </h3>
                    <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 pt-1">
                      <div className="space-y-1">
                        <p className="text-xs text-neutral-500 dark:text-gray-400">
                          Estúdio
                        </p>
                        <p className="text-sm font-medium text-neutral-900 dark:text-gray-100">
                          {technical.studio}
                        </p>
                      </div>
                      <div className="space-y-1">
                        <p className="text-xs text-neutral-500 dark:text-gray-400">
                          Origem
                        </p>
                        <p className="text-sm font-medium text-neutral-900 dark:text-gray-100">
                          {technical.country}
                        </p>
                      </div>
                      <div className="space-y-1">
                        <p className="text-xs text-neutral-500 dark:text-gray-400">
                          Avaliação editorial
                        </p>
                        <p className="text-sm font-medium text-neutral-900 dark:text-gray-100 tabular-nums">
                          {media.rating} / 10
                        </p>
                      </div>
                    </div>
                  </div>
                )}

                {/* Mood & Tags */}
                <div className="space-y-3 pt-6 border-t border-neutral-200 dark:border-white/[0.08]">
                  <h3 className="text-base font-semibold text-neutral-950 dark:text-white">
                    Atmosfera e categorias
                  </h3>
                  <div className="flex flex-wrap gap-x-5 gap-y-2 text-sm text-neutral-700 dark:text-gray-300">
                    {technical.moodKeywords.map((keyword) => (
                      <span
                        key={keyword}
                        className="border-b border-neutral-300 dark:border-white/20 pb-0.5"
                      >
                        {keyword}
                      </span>
                    ))}
                    {media.tags.map((tag) => (
                      <span
                        key={tag}
                        className="text-neutral-500 dark:text-gray-400 pb-0.5"
                      >
                        {TAG_LABELS[tag] ?? tag}
                      </span>
                    ))}
                  </div>
                </div>
              </div>

              {/* Technical Info Sidebar */}
              <aside className="space-y-6">
                <div className="rounded-2xl bg-white dark:bg-[#14171F] border border-neutral-200 dark:border-white/[0.08] p-5 sm:p-6 space-y-5 shadow-sm dark:shadow-none">
                  <h2 className="text-base font-semibold text-neutral-950 dark:text-white">
                    Ficha técnica
                  </h2>

                  <dl className="space-y-3.5 text-sm">
                    <TechRow
                      label="Direção"
                      value={media.director}
                    />
                    <TechRow
                      label="Lançamento"
                      value={String(media.year)}
                      tabular
                    />
                    <TechRow
                      label="Duração / Formato"
                      value={media.durationOrSeasons}
                    />
                    <TechRow
                      label="Classificação"
                      value={technical.ageRating}
                    />
                    <TechRow
                      icon={<Globe size={14} aria-hidden="true" />}
                      label="País / Origem"
                      value={technical.country}
                    />
                    <TechRow
                      label="Idioma original"
                      value={technical.originalLanguage}
                    />
                    <TechRow
                      icon={<Volume2 size={14} aria-hidden="true" />}
                      label="Áudio"
                      value={technical.audioOptions}
                    />
                    <TechRow
                      icon={<Subtitles size={14} aria-hidden="true" />}
                      label="Legendas"
                      value={technical.subtitles}
                    />
                    <TechRow
                      label="Estúdio / Selo"
                      value={technical.studio}
                    />
                  </dl>
                </div>

                <div className="rounded-2xl bg-white dark:bg-[#181A20] border border-neutral-200 dark:border-white/[0.08] p-5 sm:p-6 space-y-4 shadow-sm dark:shadow-none">
                  <h2 className="text-base font-semibold text-neutral-950 dark:text-white">
                    Elenco principal
                  </h2>
                  <ul className="divide-y divide-neutral-200/80 dark:divide-white/[0.06]">
                    {technical.castList.map((person) => (
                      <li
                        key={person}
                        className="py-2.5 first:pt-0 last:pb-0 flex items-center gap-3"
                      >
                        <span
                          aria-hidden="true"
                          className="size-8 rounded-full bg-neutral-200 dark:bg-white/[0.08] text-neutral-700 dark:text-gray-200 text-xs font-semibold flex items-center justify-center shrink-0"
                        >
                          {getInitials(person)}
                        </span>
                        <span className="text-sm text-neutral-900 dark:text-gray-200 font-medium">
                          {person}
                        </span>
                      </li>
                    ))}
                  </ul>
                </div>
              </aside>
            </div>
          )}

          {/* TAB 2: EPISÓDIOS */}
          {activeTab === 'episodios' && hasEpisodes && currentSeason && (
            <div className="space-y-6">
              <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
                <div className="space-y-1">
                  <h2 className="text-xl sm:text-2xl font-semibold tracking-tight text-neutral-950 dark:text-white">
                    Episódios · {currentSeason.label}
                  </h2>
                  <p className="text-sm text-neutral-600 dark:text-gray-400 tabular-nums">
                    {currentSeason.episodes.length} episódios ·{' '}
                    {currentSeason.year} · {seasonProgress.watched} de{' '}
                    {seasonProgress.total} assistidos ({seasonProgress.percent}
                    %)
                  </p>
                </div>

                <div className="flex flex-wrap items-center gap-3">
                  {seasons.length > 1 && (
                    <div>
                      <label htmlFor="season-select" className="sr-only">
                        Selecionar temporada
                      </label>
                      <select
                        id="season-select"
                        value={currentSeason.number}
                        onChange={(event) =>
                          setSelectedSeasonNumber(Number(event.target.value))
                        }
                        className="h-10 rounded-lg bg-white dark:bg-[#181A20] border border-neutral-300 dark:border-white/[0.12] px-3 text-sm text-neutral-900 dark:text-gray-100 focus:outline-none focus:border-rose-500 cursor-pointer"
                      >
                        {seasons.map((season) => (
                          <option key={season.number} value={season.number}>
                            {season.label} ({season.year})
                          </option>
                        ))}
                      </select>
                    </div>
                  )}

                  <button
                    type="button"
                    onClick={handleMarkSeasonWatched}
                    className="h-10 px-4 rounded-lg border border-neutral-300 dark:border-white/[0.12] bg-white dark:bg-[#181A20] hover:border-neutral-400 dark:hover:border-white/25 text-xs font-medium text-neutral-800 dark:text-gray-200 transition-colors cursor-pointer whitespace-nowrap"
                  >
                    {seasonProgress.watched === seasonProgress.total
                      ? 'Desmarcar temporada'
                      : 'Marcar temporada como vista'}
                  </button>
                </div>
              </div>

              {/* Season progress bar */}
              <div className="h-1.5 w-full rounded-full bg-neutral-200 dark:bg-white/10 overflow-hidden">
                <div
                  className="h-full rounded-full bg-rose-600 transition-[width] duration-300 ease-out"
                  style={{ width: `${seasonProgress.percent}%` }}
                />
              </div>

              {/* Episode list */}
              <div className="space-y-4">
                {currentSeason.episodes.map((episode) => {
                  const isWatched = watchedIds.includes(episode.id);
                  return (
                    <article
                      key={episode.id}
                      className="flex flex-col md:flex-row gap-4 sm:gap-5 p-4 rounded-2xl bg-white dark:bg-[#181A20] border border-neutral-200 dark:border-white/[0.08] hover:border-neutral-300 dark:hover:border-white/20 transition-colors"
                    >
                      <button
                        type="button"
                        onClick={() => handlePlayEpisode(episode)}
                        className="relative w-full md:w-56 aspect-video rounded-xl overflow-hidden bg-neutral-900 shrink-0 cursor-pointer group focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-rose-500"
                      >
                        <img
                          src={episode.thumbnailSrc}
                          alt={episode.thumbnailAlt}
                          className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-105"
                        />
                        <div className="absolute inset-0 bg-black/30 group-hover:bg-black/45 flex items-center justify-center transition-colors">
                          <span className="size-11 rounded-full bg-black/65 border border-white/25 flex items-center justify-center text-white">
                            <Play size={18} fill="white" aria-hidden="true" />
                          </span>
                        </div>
                        <span className="absolute bottom-2 right-2 px-2 py-0.5 rounded bg-black/75 text-[11px] font-medium text-white tabular-nums">
                          {episode.duration}
                        </span>
                      </button>

                      <div className="flex-1 min-w-0 flex flex-col justify-between gap-3">
                        <div className="space-y-1.5">
                          <div className="flex flex-wrap items-center gap-2 text-xs text-neutral-500 dark:text-gray-400">
                            <span className="font-semibold text-neutral-900 dark:text-gray-200 tabular-nums">
                              Episódio {episode.episodeNumber}
                            </span>
                            <span aria-hidden="true">·</span>
                            <span className="inline-flex items-center gap-1 tabular-nums">
                              <Clock size={12} aria-hidden="true" />
                              {episode.duration}
                            </span>
                            <span aria-hidden="true">·</span>
                            <span>{episode.airDate}</span>
                          </div>
                          <h3 className="text-base sm:text-lg font-semibold text-neutral-950 dark:text-white">
                            {episode.title}
                          </h3>
                          <p className="text-sm leading-relaxed text-neutral-600 dark:text-gray-400">
                            {episode.synopsis}
                          </p>
                        </div>

                        <div className="flex flex-wrap items-center gap-3 pt-1">
                          <button
                            type="button"
                            onClick={() => handlePlayEpisode(episode)}
                            className="h-9 px-4 rounded-lg bg-rose-600 hover:bg-rose-500 text-white text-xs font-medium inline-flex items-center gap-1.5 transition-colors cursor-pointer"
                          >
                            <Play size={12} fill="white" aria-hidden="true" />
                            <span>Assistir</span>
                          </button>

                          <button
                            type="button"
                            aria-pressed={isWatched}
                            onClick={() =>
                              handleToggleEpisodeWatched(episode.id)
                            }
                            className={`h-9 px-3.5 rounded-lg border text-xs font-medium inline-flex items-center gap-1.5 transition-colors cursor-pointer ${
                              isWatched
                                ? 'bg-emerald-50 border-emerald-200 text-emerald-700 dark:bg-emerald-500/10 dark:border-emerald-500/30 dark:text-emerald-300'
                                : 'bg-transparent border-neutral-300 text-neutral-700 hover:border-neutral-400 dark:border-white/[0.12] dark:text-gray-300 dark:hover:border-white/25'
                            }`}
                          >
                            {isWatched ? (
                              <CheckCircle2 size={14} aria-hidden="true" />
                            ) : (
                              <Circle size={14} aria-hidden="true" />
                            )}
                            <span>
                              {isWatched ? 'Assistido' : 'Marcar como visto'}
                            </span>
                          </button>
                        </div>
                      </div>
                    </article>
                  );
                })}
              </div>
            </div>
          )}

          {/* TAB 3: COMENTÁRIOS */}
          {activeTab === 'comentarios' && (
            <div className="grid grid-cols-1 lg:grid-cols-[minmax(0,1.4fr)_minmax(0,1fr)] gap-8 lg:gap-12 items-start">
              {/* Comments list */}
              <div className="space-y-6 order-2 lg:order-1">
                <div className="flex flex-wrap items-center justify-between gap-3">
                  <div>
                    <h2 className="text-xl sm:text-2xl font-semibold tracking-tight text-neutral-950 dark:text-white">
                      Comentários da comunidade
                    </h2>
                    <p className="text-sm text-neutral-600 dark:text-gray-400 mt-0.5 tabular-nums">
                      {comments.length}{' '}
                      {comments.length === 1 ? 'avaliação' : 'avaliações'} ·
                      Média{' '}
                      <span className="font-semibold text-neutral-900 dark:text-white">
                        {commentAverage.toFixed(1)}
                      </span>{' '}
                      de 5
                    </p>
                  </div>

                  <div
                    aria-label={`Nota média ${commentAverage} de 5`}
                    className="inline-flex items-center gap-1 text-amber-500"
                  >
                    {[1, 2, 3, 4, 5].map((star) => (
                      <Star
                        key={star}
                        size={16}
                        fill={
                          star <= Math.round(commentAverage)
                            ? 'currentColor'
                            : 'none'
                        }
                        aria-hidden="true"
                      />
                    ))}
                  </div>
                </div>

                <div className="space-y-4">
                  {comments.map((comment) => (
                    <article
                      key={comment.id}
                      className="rounded-2xl bg-white dark:bg-[#181A20] border border-neutral-200 dark:border-white/[0.08] p-5 space-y-3"
                    >
                      <div className="flex items-start justify-between gap-3">
                        <div className="flex items-center gap-3 min-w-0">
                          <span
                            aria-hidden="true"
                            className="size-9 rounded-full bg-rose-100 text-rose-700 dark:bg-rose-500/15 dark:text-rose-300 text-xs font-semibold flex items-center justify-center shrink-0"
                          >
                            {comment.avatarInitials}
                          </span>
                          <div className="min-w-0">
                            <p className="text-sm font-semibold text-neutral-950 dark:text-white truncate">
                              {comment.author}
                              {comment.isUserComment && (
                                <span className="ml-2 text-[11px] font-medium text-rose-600 dark:text-rose-400">
                                  Você
                                </span>
                              )}
                            </p>
                            <p className="text-xs text-neutral-500 dark:text-gray-400">
                              {comment.createdAtLabel}
                            </p>
                          </div>
                        </div>

                        <div
                          aria-label={`Nota ${comment.rating} de 5`}
                          className="flex items-center gap-0.5 text-amber-500 shrink-0"
                        >
                          {[1, 2, 3, 4, 5].map((star) => (
                            <Star
                              key={star}
                              size={13}
                              fill={
                                star <= comment.rating ? 'currentColor' : 'none'
                              }
                              aria-hidden="true"
                            />
                          ))}
                        </div>
                      </div>

                      <p className="text-sm leading-relaxed text-neutral-700 dark:text-gray-300">
                        {comment.text}
                      </p>

                      <div className="pt-1 flex items-center justify-between gap-3">
                        <button
                          type="button"
                          onClick={() => handleLikeComment(comment.id)}
                          aria-pressed={Boolean(comment.likedByUser)}
                          className={`inline-flex items-center gap-1.5 text-xs font-medium transition-colors cursor-pointer ${
                            comment.likedByUser
                              ? 'text-rose-600 dark:text-rose-400'
                              : 'text-neutral-500 hover:text-neutral-900 dark:text-gray-400 dark:hover:text-white'
                          }`}
                        >
                          <ThumbsUp
                            size={13}
                            fill={comment.likedByUser ? 'currentColor' : 'none'}
                            aria-hidden="true"
                          />
                          <span className="tabular-nums">
                            Útil ({comment.likes})
                          </span>
                        </button>

                        {comment.isUserComment && (
                          <button
                            type="button"
                            onClick={() => handleDeleteComment(comment.id)}
                            className="inline-flex items-center gap-1 text-xs text-neutral-500 hover:text-rose-600 dark:text-gray-400 dark:hover:text-rose-400 transition-colors cursor-pointer"
                          >
                            <Trash2 size={13} aria-hidden="true" />
                            <span>Excluir</span>
                          </button>
                        )}
                      </div>
                    </article>
                  ))}
                </div>
              </div>

              {/* Comment Composer */}
              <form
                onSubmit={handleSubmitComment}
                className="order-1 lg:order-2 rounded-2xl bg-white dark:bg-[#181A20] border border-neutral-200 dark:border-white/[0.08] p-5 sm:p-6 space-y-4 lg:sticky lg:top-32 shadow-sm dark:shadow-none"
              >
                <div className="flex items-center gap-2">
                  <MessageSquare
                    size={17}
                    aria-hidden="true"
                    className="text-rose-600 dark:text-rose-400"
                  />
                  <h3 className="text-base font-semibold text-neutral-950 dark:text-white">
                    Deixe sua avaliação
                  </h3>
                </div>

                <div className="space-y-1.5">
                  <span className="block text-xs font-medium text-neutral-600 dark:text-gray-400">
                    Sua nota
                  </span>
                  <div
                    role="radiogroup"
                    aria-label="Escolher nota de 1 a 5 estrelas"
                    className="flex items-center gap-1.5"
                  >
                    {[1, 2, 3, 4, 5].map((star) => (
                      <button
                        key={star}
                        type="button"
                        role="radio"
                        aria-checked={commentRating === star}
                        aria-label={`${star} ${star === 1 ? 'estrela' : 'estrelas'}`}
                        onClick={() => setCommentRating(star)}
                        className="p-1 text-amber-500 hover:scale-110 transition-transform cursor-pointer focus-visible:outline-2 focus-visible:outline-rose-500 rounded"
                      >
                        <Star
                          size={22}
                          fill={star <= commentRating ? 'currentColor' : 'none'}
                          aria-hidden="true"
                        />
                      </button>
                    ))}
                    <span className="ml-2 text-xs text-neutral-500 dark:text-gray-400 tabular-nums">
                      {commentRating}/5
                    </span>
                  </div>
                </div>

                <div className="space-y-1.5">
                  <label
                    htmlFor="comment-author-input"
                    className="block text-xs font-medium text-neutral-600 dark:text-gray-400"
                  >
                    Seu nome
                  </label>
                  <input
                    id="comment-author-input"
                    type="text"
                    value={commentAuthor}
                    onChange={(event) => setCommentAuthor(event.target.value)}
                    placeholder="Ex.: Mariana Silva"
                    className="w-full h-10 px-3 rounded-lg bg-neutral-50 dark:bg-[#121419] border border-neutral-300 dark:border-white/[0.12] text-sm text-neutral-900 dark:text-white placeholder:text-neutral-400 dark:placeholder:text-gray-500 focus:outline-none focus:border-rose-500 transition-colors"
                  />
                </div>

                <div className="space-y-1.5">
                  <label
                    htmlFor="comment-text-input"
                    className="block text-xs font-medium text-neutral-600 dark:text-gray-400"
                  >
                    Comentário
                  </label>
                  <textarea
                    id="comment-text-input"
                    rows={4}
                    value={commentText}
                    onChange={(event) => {
                      setCommentText(event.target.value);
                      if (commentError) setCommentError(null);
                    }}
                    placeholder="Conte o que você achou da história, direção ou fotografia..."
                    className="w-full p-3 rounded-lg bg-neutral-50 dark:bg-[#121419] border border-neutral-300 dark:border-white/[0.12] text-sm text-neutral-900 dark:text-white placeholder:text-neutral-400 dark:placeholder:text-gray-500 focus:outline-none focus:border-rose-500 transition-colors resize-none"
                  />
                </div>

                {commentError && (
                  <p role="alert" className="text-xs text-rose-600 dark:text-rose-400">
                    {commentError}
                  </p>
                )}

                {commentSubmitted && (
                  <p
                    role="status"
                    className="text-xs text-emerald-700 dark:text-emerald-400 font-medium"
                  >
                    Comentário publicado com sucesso.
                  </p>
                )}

                <button
                  type="submit"
                  className="w-full h-10 rounded-lg bg-rose-600 hover:bg-rose-500 text-white text-sm font-medium transition-colors cursor-pointer"
                >
                  Publicar comentário
                </button>
              </form>
            </div>
          )}
        </motion.div>

        {/* Related Titles — progressive 2 -> 3 -> 4 -> 5 -> 6 vertical 2:3 poster grid */}
        {relatedTitles.length > 0 && (
          <div className="pt-10 border-t border-neutral-200 dark:border-white/[0.08] space-y-6">
            <div className="space-y-1">
              <h2 className="text-xl sm:text-2xl font-semibold tracking-tight text-neutral-950 dark:text-white">
                Títulos relacionados
              </h2>
              <p className="text-sm text-neutral-600 dark:text-gray-400">
                Outras obras de {media.genre.toLowerCase()} e destaques parecidos
                no catálogo.
              </p>
            </div>

            <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5 2xl:grid-cols-6 gap-3 sm:gap-4 lg:gap-5">
              {relatedTitles.map((item) => (
                <MultiCardItem
                  key={item.id}
                  card={{
                    id: item.id,
                    mediaId: item.id,
                    title: item.title,
                    imageSrc: item.posterSrc ?? item.imageSrc,
                    imageAlt: item.imageAlt,
                    selection: {
                      section: formatMediaKindLabel(item.kind),
                      item: item.title,
                      desc: item.synopsis,
                    },
                    accentTone: item.accentTone,
                  }}
                  meta={`${formatMediaKindLabel(item.kind)} · ${item.year} · ★ ${item.rating}`}
                  isSaved={watchlistIds.includes(item.id)}
                  cardClassName="bg-white dark:bg-[#151820] border-neutral-200/90 dark:border-white/[0.08] hover:border-neutral-400/80 dark:hover:border-white/25"
                  titleClassName="text-neutral-900 dark:text-gray-100"
                  onSelect={() => onSelectMedia(item)}
                  onCardClick={() => onSelectMedia(item)}
                  onToggleWatchlist={onToggleWatchlist}
                />
              ))}
            </div>
          </div>
        )}
      </section>
    </main>
  );
}

function TabButton({
  isActive,
  label,
  onClick,
}: {
  isActive: boolean;
  label: string;
  onClick: () => void;
}) {
  return (
    <button
      type="button"
      role="tab"
      aria-selected={isActive}
      onClick={onClick}
      className={`relative py-3.5 text-sm font-medium whitespace-nowrap transition-colors cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-[-2px] focus-visible:outline-rose-500 ${
        isActive
          ? 'text-neutral-950 dark:text-white'
          : 'text-neutral-500 hover:text-neutral-900 dark:text-gray-400 dark:hover:text-gray-200'
      }`}
    >
      {label}
      {isActive && (
        <motion.span
          layoutId="detail-tab-indicator"
          transition={{ duration: 0.22, ease: [0.16, 1, 0.3, 1] }}
          aria-hidden="true"
          className="absolute inset-x-0 bottom-0 h-0.5 bg-rose-600 dark:bg-rose-500 rounded-full"
        />
      )}
    </button>
  );
}

function TechRow({
  label,
  value,
  icon,
  tabular,
}: {
  label: string;
  value: string;
  icon?: React.ReactNode;
  tabular?: boolean;
}) {
  return (
    <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-1 sm:gap-4 border-b border-neutral-100 dark:border-white/[0.05] pb-2.5 last:border-b-0 last:pb-0">
      <dt className="text-xs text-neutral-500 dark:text-gray-400 inline-flex items-center gap-1.5 shrink-0">
        {icon}
        <span>{label}</span>
      </dt>
      <dd
        className={`text-sm text-neutral-900 dark:text-gray-200 font-medium sm:text-right ${
          tabular ? 'tabular-nums' : ''
        }`}
      >
        {value}
      </dd>
    </div>
  );
}
