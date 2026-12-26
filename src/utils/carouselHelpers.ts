import type { SelectedNavigation } from './menuHelpers';

export interface CarouselCardItem {
  id: string;
  mediaId?: string;
  title: string;
  subtitle: string;
  imageSrc: string;
  imageAlt: string;
  selection: SelectedNavigation;
  accentTone: string;
}

export interface CarouselLaneConfig {
  id: string;
  direction: 'up' | 'down';
  durationSeconds: number;
  items: CarouselCardItem[];
}

export function buildDiagonalLanes(
  cards: CarouselCardItem[],
  laneCount = 3,
): CarouselLaneConfig[] {
  if (cards.length === 0 || laneCount <= 0) {
    return [];
  }

  const durations = [34, 42, 38];

  return Array.from({ length: laneCount }, (_, laneIndex) => {
    const rotated = cards.map(
      (_, cardOffset) => cards[(cardOffset + laneIndex * 2) % cards.length],
    );
    const items = rotated.slice(0, Math.max(4, Math.min(cards.length, 4)));

    return {
      id: `lane-${laneIndex + 1}`,
      direction: laneIndex % 2 === 0 ? 'up' : 'down',
      durationSeconds: durations[laneIndex % durations.length],
      items,
    };
  });
}

export function duplicateTrackItems<T>(items: T[]): T[] {
  if (items.length === 0) return [];
  return [...items, ...items];
}

export function toggleCarouselPause(isPaused: boolean): boolean {
  return !isPaused;
}

export function formatSlideCount(total: number): string {
  return `${total} ${total === 1 ? 'seção' : 'seções'}`;
}
