import { useEffect, useRef, useState, type KeyboardEvent, type TouchEvent } from 'react';
import { ArrowUpRight, Bookmark, Check, ChevronLeft, ChevronRight, Play } from 'lucide-react';
import type { SelectedNavigation } from '../utils/menuHelpers';
import {
  clampCarouselIndex,
  formatStepCounter,
  getIndicatorCount,
  getMaxStartIndex,
  getVisibleCardsCount,
  stepCarouselIndex,
  type CarouselBandTone,
  type MultiCarouselCardItem,
  type MultiCarouselSectionData,
} from '../utils/multiCarouselHelpers';

interface MultiCardCarouselProps {
  section: MultiCarouselSectionData;
  watchlistIds?: string[];
  onSelect: (selection: SelectedNavigation) => void;
  onCardClick?: (card: MultiCarouselCardItem) => void;
  onToggleWatchlist?: (mediaId: string) => void;
  onSeeAll: (section: MultiCarouselSectionData) => void;
}

const BAND_STYLES: Record<
  CarouselBandTone,
  {
    sectionBg: string;
    heading: string;
    subtitle: string;
    seeAll: string;
    arrow: string;
    arrowDisabled: string;
    card: string;
    cardTitle: string;
    indicatorActive: string;
    indicatorInactive: string;
    counter: string;
  }
> = {
  soft: {
    sectionBg:
      'bg-[#EEF1F5] dark:bg-[#13161D] border-t border-neutral-200/80 dark:border-white/[0.06]',
    heading: 'text-neutral-950 dark:text-white',
    subtitle: 'text-neutral-600 dark:text-gray-400',
    seeAll:
      'text-neutral-800 hover:text-neutral-950 dark:text-gray-200 dark:hover:text-white',
    arrow:
      'border-neutral-300 text-neutral-800 hover:bg-neutral-900 hover:text-white hover:border-neutral-900 dark:border-white/15 dark:text-gray-200 dark:hover:bg-white dark:hover:text-neutral-950 dark:hover:border-white',
    arrowDisabled:
      'border-neutral-300/60 text-neutral-400 dark:border-white/[0.08] dark:text-gray-600',
    card:
      'bg-white dark:bg-[#1B1F29] border-black/[0.06] dark:border-white/[0.07] hover:border-neutral-400/70 dark:hover:border-white/25',
    cardTitle: 'text-neutral-900 dark:text-gray-100',
    indicatorActive: 'bg-rose-600 dark:bg-rose-500',
    indicatorInactive:
      'bg-neutral-400/55 hover:bg-neutral-600 dark:bg-white/20 dark:hover:bg-white/45',
    counter: 'text-neutral-500 dark:text-gray-400',
  },
  contrast: {
    sectionBg:
      'bg-[#0E121A] dark:bg-[#080A0E] border-t border-black/15 dark:border-white/[0.05]',
    heading: 'text-white',
    subtitle: 'text-slate-300',
    seeAll: 'text-slate-200 hover:text-white',
    arrow:
      'border-white/20 text-white hover:bg-white hover:text-[#0E121A] hover:border-white',
    arrowDisabled: 'border-white/10 text-slate-600',
    card:
      'bg-[#171C27] dark:bg-[#12161E] border-white/[0.08] hover:border-white/30',
    cardTitle: 'text-slate-100',
    indicatorActive: 'bg-rose-500',
    indicatorInactive: 'bg-white/20 hover:bg-white/50',
    counter: 'text-slate-400',
  },
  surface: {
    sectionBg:
      'bg-white dark:bg-[#151820] border-t border-neutral-200/80 dark:border-white/[0.06]',
    heading: 'text-neutral-950 dark:text-white',
    subtitle: 'text-neutral-600 dark:text-gray-400',
    seeAll:
      'text-neutral-800 hover:text-neutral-950 dark:text-gray-200 dark:hover:text-white',
    arrow:
      'border-neutral-300 text-neutral-800 hover:bg-neutral-900 hover:text-white hover:border-neutral-900 dark:border-white/15 dark:text-gray-200 dark:hover:bg-white dark:hover:text-neutral-950 dark:hover:border-white',
    arrowDisabled:
      'border-neutral-200 text-neutral-400 dark:border-white/[0.08] dark:text-gray-600',
    card:
      'bg-[#F8F9FB] dark:bg-[#1E222D] border-neutral-200/80 dark:border-white/[0.07] hover:border-neutral-400/80 dark:hover:border-white/25',
    cardTitle: 'text-neutral-900 dark:text-gray-100',
    indicatorActive: 'bg-rose-600 dark:bg-rose-500',
    indicatorInactive:
      'bg-neutral-300 hover:bg-neutral-500 dark:bg-white/20 dark:hover:bg-white/45',
    counter: 'text-neutral-500 dark:text-gray-400',
  },
};

export interface MultiCardItemProps {
  card: MultiCarouselCardItem;
  cardClassName: string;
  titleClassName: string;
  meta?: string;
  metaClassName?: string;
  isSaved?: boolean;
  onSelect: (selection: SelectedNavigation) => void;
  onCardClick?: (card: MultiCarouselCardItem) => void;
  onToggleWatchlist?: (mediaId: string) => void;
}

export function MultiCardItem({
  card,
  cardClassName,
  titleClassName,
  meta,
  metaClassName = 'text-neutral-500 dark:text-gray-400',
  isSaved = false,
  onSelect,
  onCardClick,
  onToggleWatchlist,
}: MultiCardItemProps) {
  const [imageFailed, setImageFailed] = useState(false);

  return (
    <div
      className={`group relative w-full h-full flex flex-col rounded-xl overflow-hidden border shadow-sm hover:shadow-xl dark:shadow-[0_10px_28px_rgba(0,0,0,0.32)] dark:hover:shadow-[0_18px_40px_rgba(0,0,0,0.55)] transition-[transform,border-color,box-shadow] duration-250 ease-out hover:-translate-y-1 ${cardClassName}`}
    >
      <button
        type="button"
        onClick={() => (onCardClick ? onCardClick(card) : onSelect(card.selection))}
        className="w-full h-full flex flex-col text-left cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-[-2px] focus-visible:outline-rose-500"
      >
        <div
          className={`relative w-full aspect-[2/3] overflow-hidden shrink-0 bg-gradient-to-br ${card.accentTone}`}
        >
          {!imageFailed && (
            <img
              src={card.imageSrc}
              alt={card.imageAlt}
              referrerPolicy="no-referrer"
              loading="eager"
              decoding="async"
              onError={() => setImageFailed(true)}
              className="w-full h-full object-cover transition-transform duration-500 ease-out group-hover:scale-[1.05]"
            />
          )}
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-0 bg-gradient-to-t from-black/55 via-black/10 to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-250"
          />
          <span
            aria-hidden="true"
            className="pointer-events-none absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2 size-11 rounded-full bg-black/65 border border-white/25 backdrop-blur-sm flex items-center justify-center text-white opacity-0 scale-90 group-hover:opacity-100 group-hover:scale-100 transition-[opacity,transform] duration-250 ease-out"
          >
            <Play size={16} fill="white" className="translate-x-[1px]" />
          </span>
        </div>

        {/* Flush title directly beneath the cover, strictly capped at 2 lines with consistent card alignment */}
        <div className="px-2.5 sm:px-3.5 py-2.5 sm:py-3 flex flex-col justify-start gap-1 flex-1">
          <span
            className={`text-[13px] sm:text-[14px] font-medium leading-[1.35] line-clamp-2 min-h-[2.7em] ${titleClassName}`}
          >
            {card.title}
          </span>
          {meta && (
            <span
              className={`text-[11px] sm:text-xs tabular-nums truncate ${metaClassName}`}
            >
              {meta}
            </span>
          )}
        </div>
      </button>

      {onToggleWatchlist && card.mediaId && (
        <button
          type="button"
          aria-pressed={isSaved}
          aria-label={
            isSaved
              ? `Remover ${card.title} da minha lista`
              : `Salvar ${card.title} na minha lista`
          }
          onClick={() => onToggleWatchlist(card.mediaId!)}
          className={`absolute top-2.5 right-2.5 z-10 size-8 rounded-full border backdrop-blur-md flex items-center justify-center transition-[opacity,transform,background-color,border-color,color] duration-200 cursor-pointer focus-visible:opacity-100 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white ${
            isSaved
              ? 'opacity-100 bg-rose-600 border-rose-500 text-white hover:bg-rose-500'
              : 'opacity-0 group-hover:opacity-100 bg-black/55 border-white/25 text-white hover:bg-black/80'
          }`}
        >
          {isSaved ? (
            <Check size={14} aria-hidden="true" />
          ) : (
            <Bookmark size={14} aria-hidden="true" />
          )}
        </button>
      )}
    </div>
  );
}

export default function MultiCardCarousel({
  section,
  watchlistIds = [],
  onSelect,
  onCardClick,
  onToggleWatchlist,
  onSeeAll,
}: MultiCardCarouselProps) {
  const [visibleCount, setVisibleCount] = useState<number>(() =>
    typeof window === 'undefined' ? 4 : getVisibleCardsCount(window.innerWidth),
  );
  const [currentIndex, setCurrentIndex] = useState(0);
  const touchStartX = useRef<number | null>(null);

  const maxIndex = getMaxStartIndex(section.cards.length, visibleCount);
  const indicatorCount = getIndicatorCount(section.cards.length, visibleCount);
  const clampedIndex = clampCarouselIndex(currentIndex, maxIndex);
  const styles = BAND_STYLES[section.tone];

  useEffect(() => {
    const handleResize = () => {
      const nextVisible = getVisibleCardsCount(window.innerWidth);
      setVisibleCount(nextVisible);
      setCurrentIndex((prev) =>
        clampCarouselIndex(prev, getMaxStartIndex(section.cards.length, nextVisible)),
      );
    };

    window.addEventListener('resize', handleResize);
    return () => window.removeEventListener('resize', handleResize);
  }, [section.cards.length]);

  const handlePrev = () => {
    setCurrentIndex((prev) => stepCarouselIndex(prev, -1, maxIndex));
  };

  const handleNext = () => {
    setCurrentIndex((prev) => stepCarouselIndex(prev, 1, maxIndex));
  };

  const handleKeyDown = (event: KeyboardEvent<HTMLElement>) => {
    if (event.key === 'ArrowLeft') {
      event.preventDefault();
      handlePrev();
    } else if (event.key === 'ArrowRight') {
      event.preventDefault();
      handleNext();
    }
  };

  const handleTouchStart = (event: TouchEvent<HTMLDivElement>) => {
    touchStartX.current = event.touches[0]?.clientX ?? null;
  };

  const handleTouchEnd = (event: TouchEvent<HTMLDivElement>) => {
    if (touchStartX.current === null) return;
    const endX = event.changedTouches[0]?.clientX ?? touchStartX.current;
    const deltaX = touchStartX.current - endX;
    touchStartX.current = null;
    if (Math.abs(deltaX) > 40) {
      if (deltaX > 0) handleNext();
      else handlePrev();
    }
  };

  const canPrev = clampedIndex > 0;
  const canNext = clampedIndex < maxIndex;

  return (
    <section
      id={`carousel-${section.id}`}
      aria-labelledby={`heading-${section.id}`}
      onKeyDown={handleKeyDown}
      data-carousel-index={clampedIndex}
      className={`w-full transition-colors duration-300 ${styles.sectionBg}`}
    >
      <div className="max-w-7xl 2xl:max-w-[1440px] mx-auto px-4 sm:px-6 lg:px-8 py-14 sm:py-16 lg:py-20">
        {/* Header with title, "Ver todos" link button, and prev/next arrows */}
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-5 mb-8">
          <div className="space-y-1.5 min-w-0">
            <h2
              id={`heading-${section.id}`}
              className={`text-2xl sm:text-[1.75rem] font-semibold tracking-tight leading-tight text-balance ${styles.heading}`}
            >
              {section.title}
            </h2>
            <p className={`text-sm leading-relaxed ${styles.subtitle}`}>
              {section.subtitle}
            </p>
          </div>

          <div className="flex items-center justify-between sm:justify-end gap-4 shrink-0">
            <button
              type="button"
              onClick={() => onSeeAll(section)}
              className={`inline-flex items-center gap-1.5 text-sm font-medium transition-colors cursor-pointer whitespace-nowrap shrink-0 underline-offset-4 hover:underline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-neutral-500 rounded-sm py-1 ${styles.seeAll}`}
            >
              <span>Ver todos</span>
              <ArrowUpRight size={15} aria-hidden="true" />
            </button>

            <div className="flex items-center gap-2 shrink-0">
              <button
                type="button"
                onClick={handlePrev}
                disabled={!canPrev}
                aria-label={`Voltar em ${section.title}`}
                className={`size-10 rounded-full border flex items-center justify-center transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-neutral-500 ${
                  canPrev
                    ? `${styles.arrow} cursor-pointer`
                    : `${styles.arrowDisabled} cursor-not-allowed`
                }`}
              >
                <ChevronLeft size={18} aria-hidden="true" />
              </button>
              <button
                type="button"
                onClick={handleNext}
                disabled={!canNext}
                aria-label={`Avançar em ${section.title}`}
                className={`size-10 rounded-full border flex items-center justify-center transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-neutral-500 ${
                  canNext
                    ? `${styles.arrow} cursor-pointer`
                    : `${styles.arrowDisabled} cursor-not-allowed`
                }`}
              >
                <ChevronRight size={18} aria-hidden="true" />
              </button>
            </div>
          </div>
        </div>

        {/* Multi-card viewport with exact subpixel gap-aware transform */}
        <div
          className="mc-viewport overflow-hidden -mx-1 px-1 py-1"
          onTouchStart={handleTouchStart}
          onTouchEnd={handleTouchEnd}
        >
          <div
            className="mc-track flex items-stretch"
            style={{
              transform: `translate3d(calc(${clampedIndex} * (-1 * (100% + var(--mc-gap)) / var(--mc-visible))), 0, 0)`,
            }}
          >
            {section.cards.map((card) => (
              <div key={card.id} className="mc-card-slot min-w-0">
                <MultiCardItem
                  card={card}
                  cardClassName={styles.card}
                  titleClassName={styles.cardTitle}
                  isSaved={card.mediaId ? watchlistIds.includes(card.mediaId) : false}
                  onSelect={onSelect}
                  onCardClick={onCardClick}
                  onToggleWatchlist={onToggleWatchlist}
                />
              </div>
            ))}
          </div>
        </div>

        {/* Stylish expanding progress indicators + subtle tabular counter */}
        <div className="mt-7 flex items-center justify-between gap-4">
          <div
            role="tablist"
            aria-label={`Indicadores de ${section.title}`}
            className="flex items-center gap-2"
          >
            {Array.from({ length: indicatorCount }, (_, dotIndex) => {
              const isActive = dotIndex === clampedIndex;
              return (
                <button
                  key={dotIndex}
                  type="button"
                  role="tab"
                  aria-selected={isActive}
                  aria-label={`Ir para posição ${dotIndex + 1} de ${indicatorCount} em ${section.title}`}
                  onClick={() => setCurrentIndex(dotIndex)}
                  className={`h-1.5 rounded-full transition-all duration-300 ease-out cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-neutral-500 ${
                    isActive
                      ? `w-9 ${styles.indicatorActive}`
                      : `w-2.5 ${styles.indicatorInactive}`
                  }`}
                />
              );
            })}
          </div>

          <span
            className={`text-xs font-medium tabular-nums whitespace-nowrap ${styles.counter}`}
          >
            {formatStepCounter(clampedIndex, indicatorCount)}
          </span>
        </div>
      </div>
    </section>
  );
}
