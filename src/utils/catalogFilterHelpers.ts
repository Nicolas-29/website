import type { MediaKind, MediaTitle } from './catalogHelpers';
import { normalizeSearchText } from './searchHelpers';

export type CatalogSearchScope =
  | 'todos'
  | 'titulo'
  | 'diretor'
  | 'elenco'
  | 'sinopse';

export type CatalogSortOption =
  | 'relevancia'
  | 'nota'
  | 'recentes'
  | 'titulo-az'
  | 'titulo-za';

export interface CatalogFilterState {
  query: string;
  searchScope: CatalogSearchScope;
  kind: 'todos' | MediaKind;
  genres: string[];
  yearFrom: number | null;
  yearTo: number | null;
  minRating: number;
  tag: string | null;
  onlyWatchlist: boolean;
  sortBy: CatalogSortOption;
}

export interface CatalogFacets {
  genres: string[];
  years: number[];
  tags: string[];
}

export interface ActiveFilterChip {
  key: string;
  label: string;
  kind:
    | 'query'
    | 'kind'
    | 'genre'
    | 'yearFrom'
    | 'yearTo'
    | 'minRating'
    | 'tag'
    | 'watchlist';
  value?: string;
}

export const TAG_LABELS: Record<string, string> = {
  alta: 'Em alta',
  lancamento: 'Lançamento',
  premiado: 'Premiado',
  original: 'Original',
  minisserie: 'Minissérie',
  classico: 'Clássico',
  editor: 'Curadoria do editor',
  continuar: 'Continuar assistindo',
};

export const KIND_LABELS: Record<MediaKind, string> = {
  filme: 'Filmes',
  serie: 'Séries',
  documentario: 'Documentários',
};

export const SCOPE_LABELS: Record<CatalogSearchScope, string> = {
  todos: 'Todos os campos',
  titulo: 'Título',
  diretor: 'Direção',
  elenco: 'Elenco',
  sinopse: 'Sinopse',
};

export const SORT_LABELS: Record<CatalogSortOption, string> = {
  relevancia: 'Relevância',
  nota: 'Melhor nota',
  recentes: 'Mais recentes',
  'titulo-az': 'Título (A–Z)',
  'titulo-za': 'Título (Z–A)',
};

export function createDefaultFilterState(
  overrides: Partial<CatalogFilterState> = {},
): CatalogFilterState {
  return {
    query: '',
    searchScope: 'todos',
    kind: 'todos',
    genres: [],
    yearFrom: null,
    yearTo: null,
    minRating: 0,
    tag: null,
    onlyWatchlist: false,
    sortBy: 'relevancia',
    ...overrides,
  };
}

export function extractCatalogFacets(titles: MediaTitle[]): CatalogFacets {
  const genreSet = new Set<string>();
  const yearSet = new Set<number>();
  const tagSet = new Set<string>();

  for (const item of titles) {
    genreSet.add(item.genre);
    yearSet.add(item.year);
    for (const tag of item.tags) {
      if (tag in TAG_LABELS) tagSet.add(tag);
    }
  }

  return {
    genres: Array.from(genreSet).sort((a, b) => a.localeCompare(b, 'pt-BR')),
    years: Array.from(yearSet).sort((a, b) => a - b),
    tags: Array.from(tagSet).sort((a, b) =>
      (TAG_LABELS[a] ?? a).localeCompare(TAG_LABELS[b] ?? b, 'pt-BR'),
    ),
  };
}

export function parseMediaRating(rating: string): number {
  const parsed = Number.parseFloat(rating.replace(',', '.'));
  return Number.isFinite(parsed) ? parsed : 0;
}

export function countActiveFilters(filters: CatalogFilterState): number {
  let count = 0;
  if (filters.kind !== 'todos') count += 1;
  count += filters.genres.length;
  if (filters.yearFrom !== null) count += 1;
  if (filters.yearTo !== null) count += 1;
  if (filters.minRating > 0) count += 1;
  if (filters.tag !== null) count += 1;
  if (filters.onlyWatchlist) count += 1;
  return count;
}

function getScopedSearchScore(
  item: MediaTitle,
  normalizedQuery: string,
  scope: CatalogSearchScope,
): number {
  if (!normalizedQuery) return 1;

  const titleText = normalizeSearchText(item.title);
  const directorText = normalizeSearchText(item.director);
  const castText = normalizeSearchText(item.cast);
  const synopsisText = normalizeSearchText(item.synopsis);
  const genreText = normalizeSearchText(item.genre);
  const yearText = String(item.year);
  const tagsText = normalizeSearchText(
    item.tags.map((tag) => TAG_LABELS[tag] ?? tag).join(' '),
  );

  if (scope === 'titulo') {
    if (titleText.startsWith(normalizedQuery)) return 100;
    return titleText.includes(normalizedQuery) ? 60 : 0;
  }
  if (scope === 'diretor') {
    return directorText.includes(normalizedQuery) ? 80 : 0;
  }
  if (scope === 'elenco') {
    return castText.includes(normalizedQuery) ? 80 : 0;
  }
  if (scope === 'sinopse') {
    return synopsisText.includes(normalizedQuery) ? 60 : 0;
  }

  // 'todos': multi-field weighted relevance
  if (titleText === normalizedQuery) return 120;
  if (titleText.startsWith(normalizedQuery)) return 100;
  if (titleText.includes(normalizedQuery)) return 80;
  if (genreText.includes(normalizedQuery)) return 55;
  if (directorText.includes(normalizedQuery)) return 50;
  if (castText.includes(normalizedQuery)) return 45;
  if (yearText.includes(normalizedQuery)) return 40;
  if (tagsText.includes(normalizedQuery)) return 35;
  if (synopsisText.includes(normalizedQuery)) return 25;
  return 0;
}

export function filterAndSortCatalog(
  titles: MediaTitle[],
  filters: CatalogFilterState,
  watchlistIds: string[] = [],
): MediaTitle[] {
  const normalizedQuery = normalizeSearchText(filters.query);
  const watchlistSet = new Set(watchlistIds);
  const selectedGenres = new Set(
    filters.genres.map((genre) => normalizeSearchText(genre)),
  );

  const scored: Array<{ item: MediaTitle; score: number; index: number }> = [];

  titles.forEach((item, index) => {
    if (filters.kind !== 'todos' && item.kind !== filters.kind) return;
    if (
      selectedGenres.size > 0 &&
      !selectedGenres.has(normalizeSearchText(item.genre))
    ) {
      return;
    }
    if (filters.yearFrom !== null && item.year < filters.yearFrom) return;
    if (filters.yearTo !== null && item.year > filters.yearTo) return;
    if (
      filters.minRating > 0 &&
      parseMediaRating(item.rating) < filters.minRating
    ) {
      return;
    }
    if (filters.tag && !item.tags.includes(filters.tag)) return;
    if (filters.onlyWatchlist && !watchlistSet.has(item.id)) return;

    const score = getScopedSearchScore(
      item,
      normalizedQuery,
      filters.searchScope,
    );
    if (score === 0) return;

    scored.push({ item, score, index });
  });

  scored.sort((a, b) => {
    switch (filters.sortBy) {
      case 'nota': {
        const diff =
          parseMediaRating(b.item.rating) - parseMediaRating(a.item.rating);
        return diff !== 0 ? diff : a.item.title.localeCompare(b.item.title, 'pt-BR');
      }
      case 'recentes': {
        const diff = b.item.year - a.item.year;
        return diff !== 0
          ? diff
          : parseMediaRating(b.item.rating) - parseMediaRating(a.item.rating);
      }
      case 'titulo-az':
        return a.item.title.localeCompare(b.item.title, 'pt-BR');
      case 'titulo-za':
        return b.item.title.localeCompare(a.item.title, 'pt-BR');
      case 'relevancia':
      default: {
        const diff = b.score - a.score;
        return diff !== 0 ? diff : a.index - b.index;
      }
    }
  });

  return scored.map((entry) => entry.item);
}

export function buildActiveFilterChips(
  filters: CatalogFilterState,
): ActiveFilterChip[] {
  const chips: ActiveFilterChip[] = [];

  if (filters.query.trim()) {
    const scopePrefix =
      filters.searchScope === 'todos'
        ? 'Busca'
        : SCOPE_LABELS[filters.searchScope];
    chips.push({
      key: 'query',
      kind: 'query',
      label: `${scopePrefix}: “${filters.query.trim()}”`,
    });
  }

  if (filters.kind !== 'todos') {
    chips.push({
      key: `kind-${filters.kind}`,
      kind: 'kind',
      label: KIND_LABELS[filters.kind],
    });
  }

  for (const genre of filters.genres) {
    chips.push({
      key: `genre-${genre}`,
      kind: 'genre',
      value: genre,
      label: genre,
    });
  }

  if (filters.yearFrom !== null) {
    chips.push({
      key: `yearFrom-${filters.yearFrom}`,
      kind: 'yearFrom',
      label: `De ${filters.yearFrom}`,
    });
  }

  if (filters.yearTo !== null) {
    chips.push({
      key: `yearTo-${filters.yearTo}`,
      kind: 'yearTo',
      label: `Até ${filters.yearTo}`,
    });
  }

  if (filters.minRating > 0) {
    chips.push({
      key: `rating-${filters.minRating}`,
      kind: 'minRating',
      label: `Nota ≥ ${filters.minRating.toFixed(1)}`,
    });
  }

  if (filters.tag) {
    chips.push({
      key: `tag-${filters.tag}`,
      kind: 'tag',
      label: TAG_LABELS[filters.tag] ?? filters.tag,
    });
  }

  if (filters.onlyWatchlist) {
    chips.push({
      key: 'watchlist',
      kind: 'watchlist',
      label: 'Minha lista',
    });
  }

  return chips;
}

export function toggleStringInList(list: string[], value: string): string[] {
  return list.includes(value)
    ? list.filter((entry) => entry !== value)
    : [...list, value];
}
