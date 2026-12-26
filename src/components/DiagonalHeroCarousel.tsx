import { useMemo, useState } from 'react';
import {
  buildDiagonalLanes,
  duplicateTrackItems,
  type CarouselCardItem,
} from '../utils/carouselHelpers';
import type { SelectedNavigation } from '../utils/menuHelpers';

interface DiagonalHeroCarouselProps {
  cards: CarouselCardItem[];
  selected: SelectedNavigation | null;
  isPaused: boolean;
  onSelect: (selection: SelectedNavigation) => void;
  onSelectCard?: (card: CarouselCardItem) => void;
}

interface CarouselCardProps {
  card: CarouselCardItem;
  isSelected: boolean;
  isClone: boolean;
  onSelect: (card: CarouselCardItem) => void;
}

function CarouselCard({
  card,
  isSelected,
  isClone,
  onSelect,
}: CarouselCardProps) {
  const [imageFailed, setImageFailed] = useState(false);

  return (
    <button
      type="button"
      tabIndex={isClone ? -1 : 0}
      aria-hidden={isClone || undefined}
      onClick={() => onSelect(card)}
      className={`group relative w-full aspect-[2/3] rounded-xl overflow-hidden text-left cursor-pointer shrink-0 bg-gradient-to-br ${card.accentTone} border transition-[transform,border-color,box-shadow] duration-200 ease-out focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-neutral-900 dark:focus-visible:outline-white/80 hover:-translate-y-0.5 ${
        isSelected
          ? 'border-rose-500/80 ring-2 ring-rose-500/25'
          : 'border-black/[0.08] dark:border-white/[0.09] shadow-md dark:shadow-[0_14px_34px_rgba(0,0,0,0.48)]'
      }`}
    >
      {!imageFailed && (
        <img
          src={card.imageSrc}
          alt={isClone ? '' : card.imageAlt}
          referrerPolicy="no-referrer"
          loading="eager"
          decoding="async"
          onError={() => setImageFailed(true)}
          className="absolute inset-0 w-full h-full object-cover transition-transform duration-500 ease-out group-hover:scale-[1.05]"
        />
      )}

      <div
        aria-hidden="true"
        className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/25 to-transparent opacity-85 group-hover:opacity-95 transition-opacity duration-200"
      />

      <div className="relative z-10 h-full flex flex-col justify-end p-3.5 sm:p-4">
        <span className="text-[13px] sm:text-sm font-semibold tracking-tight text-white leading-tight truncate">
          {card.title}
        </span>
        <span className="text-[11px] sm:text-xs text-white/80 leading-snug truncate mt-0.5">
          {card.subtitle}
        </span>
      </div>
    </button>
  );
}

export default function DiagonalHeroCarousel({
  cards,
  selected,
  isPaused,
  onSelect,
  onSelectCard,
}: DiagonalHeroCarouselProps) {
  const lanes = useMemo(() => buildDiagonalLanes(cards, 3), [cards]);

  const handleCardPress = (card: CarouselCardItem) => {
    if (onSelectCard) {
      onSelectCard(card);
    } else {
      onSelect(card.selection);
    }
  };

  return (
    <div
      className="diagonal-carousel-stage relative w-full h-[380px] sm:h-[460px] lg:h-full lg:min-h-[calc(100vh-4rem)] overflow-hidden select-none"
      data-carousel-paused={isPaused ? 'true' : 'false'}
      aria-label="Carrossel diagonal de filmes e séries em destaque"
    >
      {/* Centered tilted 3-lane track sized for vertical 2:3 cinema posters without clipped empty corners */}
      <div className="absolute left-1/2 top-1/2 w-[122%] sm:w-[116%] lg:w-[108%] h-[168%] -translate-x-1/2 -translate-y-1/2 -rotate-[12deg] flex items-start justify-center gap-3 sm:gap-3.5 lg:gap-4 px-2">
        {lanes.map((lane, laneIndex) => {
          const trackItems = duplicateTrackItems(lane.items);
          const animationClass =
            lane.direction === 'up'
              ? 'diagonal-track-up'
              : 'diagonal-track-down';

          return (
            <div
              key={lane.id}
              className={`diagonal-lane flex-1 min-w-0 h-full overflow-visible ${
                laneIndex === 2 ? 'hidden sm:block' : 'block'
              }`}
            >
              <div
                className={`${animationClass} flex flex-col gap-3 sm:gap-3.5 lg:gap-4`}
                style={{ animationDuration: `${lane.durationSeconds}s` }}
              >
                {trackItems.map((card, itemIndex) => {
                  const isClone = itemIndex >= lane.items.length;
                  const isSelected = Boolean(
                    selected &&
                      selected.section === card.selection.section &&
                      selected.item === card.selection.item,
                  );

                  return (
                    <CarouselCard
                      key={`${lane.id}-${card.id}-${itemIndex}`}
                      card={card}
                      isSelected={isSelected}
                      isClone={isClone}
                      onSelect={handleCardPress}
                    />
                  );
                })}
              </div>
            </div>
          );
        })}
      </div>

      {/* Edge dissolve masks matched to both light and dark canvases */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-x-0 top-0 h-20 sm:h-28 z-10 bg-gradient-to-b from-[#f8f9fb] via-[#f8f9fb]/75 to-transparent dark:from-[#0d0e12] dark:via-[#0d0e12]/75 transition-colors duration-300"
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-x-0 bottom-0 h-20 sm:h-28 z-10 bg-gradient-to-t from-[#f8f9fb] via-[#f8f9fb]/75 to-transparent dark:from-[#0d0e12] dark:via-[#0d0e12]/75 transition-colors duration-300"
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-y-0 left-0 w-12 sm:w-20 lg:w-28 z-10 bg-gradient-to-r from-[#f8f9fb] via-[#f8f9fb]/75 to-transparent dark:from-[#0d0e12] dark:via-[#0d0e12]/75 transition-colors duration-300"
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-y-0 right-0 w-10 sm:w-16 lg:w-24 z-10 bg-gradient-to-l from-[#f8f9fb] via-[#f8f9fb]/60 to-transparent dark:from-[#0d0e12] dark:via-[#0d0e12]/60 transition-colors duration-300"
      />
    </div>
  );
}
