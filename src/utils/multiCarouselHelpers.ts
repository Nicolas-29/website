import type { SelectedNavigation } from './menuHelpers';

export type CarouselBandTone = 'soft' | 'contrast' | 'surface';

export interface MultiCarouselCardItem {
  id: string;
  mediaId?: string;
  title: string;
  imageSrc: string;
  imageAlt: string;
  selection: SelectedNavigation;
  accentTone: string;
}

export interface MultiCarouselSectionData {
  id: string;
  title: string;
  subtitle: string;
  tone: CarouselBandTone;
  seeAllHref: string;
  cards: MultiCarouselCardItem[];
}

export function getVisibleCardsCount(viewportWidth: number): number {
  if (viewportWidth >= 1536) return 6;
  if (viewportWidth >= 1280) return 5;
  if (viewportWidth >= 1024) return 4;
  if (viewportWidth >= 640) return 3;
  return 2;
}

export function getMaxStartIndex(
  totalItems: number,
  visibleCount: number,
): number {
  if (totalItems <= 0 || visibleCount <= 0) return 0;
  return Math.max(0, totalItems - visibleCount);
}

export function getIndicatorCount(
  totalItems: number,
  visibleCount: number,
): number {
  if (totalItems <= 0 || visibleCount <= 0) return 0;
  return getMaxStartIndex(totalItems, visibleCount) + 1;
}

export function clampCarouselIndex(index: number, maxIndex: number): number {
  if (maxIndex <= 0) return 0;
  return Math.min(Math.max(0, Math.round(index)), maxIndex);
}

export function stepCarouselIndex(
  currentIndex: number,
  delta: number,
  maxIndex: number,
): number {
  return clampCarouselIndex(currentIndex + delta, maxIndex);
}

export function formatStepCounter(currentIndex: number, totalSteps: number): string {
  const safeTotal = Math.max(1, totalSteps);
  const current = Math.min(Math.max(1, currentIndex + 1), safeTotal);
  return `${String(current).padStart(2, '0')} / ${String(safeTotal).padStart(2, '0')}`;
}
