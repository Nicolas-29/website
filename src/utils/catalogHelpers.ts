export type MediaKind = 'filme' | 'serie' | 'documentario';

export type MediaCollectionId =
  | 'filmes-em-alta'
  | 'series-originais'
  | 'lancamentos-e-docs';

export interface MediaTitle {
  id: string;
  title: string;
  kind: MediaKind;
  year: number;
  durationOrSeasons: string;
  genre: string;
  rating: string;
  director: string;
  cast: string;
  synopsis: string;
  imageSrc: string;
  posterSrc?: string;
  imageAlt: string;
  collectionId: MediaCollectionId;
  tags: string[];
  accentTone: string;
}

export const WATCHLIST_STORAGE_KEY = 'cinearco_watchlist_v1';

export function formatMediaKindLabel(kind: MediaKind): string {
  switch (kind) {
    case 'filme':
      return 'Filme';
    case 'serie':
      return 'Série';
    case 'documentario':
      return 'Documentário';
  }
}

export function formatMediaMeta(item: Pick<MediaTitle, 'kind' | 'year' | 'durationOrSeasons' | 'genre'>): string {
  return `${formatMediaKindLabel(item.kind)} · ${item.year} · ${item.durationOrSeasons} · ${item.genre}`;
}

export function toggleWatchlistId(currentIds: string[], targetId: string): string[] {
  if (currentIds.includes(targetId)) {
    return currentIds.filter((id) => id !== targetId);
  }
  return [...currentIds, targetId];
}

export function filterMediaByKind(
  titles: MediaTitle[],
  kind: 'todos' | MediaKind,
): MediaTitle[] {
  if (kind === 'todos') return titles;
  return titles.filter((item) => item.kind === kind);
}

export function filterMediaByQuery(
  titles: MediaTitle[],
  options: {
    collectionId?: MediaCollectionId;
    kind?: MediaKind;
    tag?: string;
    genre?: string;
    ids?: string[];
  },
): MediaTitle[] {
  return titles.filter((item) => {
    if (options.collectionId && item.collectionId !== options.collectionId) {
      return false;
    }
    if (options.kind && item.kind !== options.kind) {
      return false;
    }
    if (options.tag && !item.tags.includes(options.tag)) {
      return false;
    }
    if (
      options.genre &&
      item.genre.toLowerCase() !== options.genre.toLowerCase()
    ) {
      return false;
    }
    if (options.ids && !options.ids.includes(item.id)) {
      return false;
    }
    return true;
  });
}

export function loadWatchlist(): string[] {
  try {
    const raw = window.localStorage.getItem(WATCHLIST_STORAGE_KEY);
    if (!raw) return [];
    const parsed: unknown = JSON.parse(raw);
    return Array.isArray(parsed)
      ? parsed.filter((value): value is string => typeof value === 'string')
      : [];
  } catch {
    return [];
  }
}

export function saveWatchlist(ids: string[]): void {
  try {
    window.localStorage.setItem(WATCHLIST_STORAGE_KEY, JSON.stringify(ids));
  } catch {
    // Ignore storage errors
  }
}
