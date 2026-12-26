import assert from 'node:assert/strict';
import test from 'node:test';
import type { MediaTitle } from './catalogHelpers.ts';
import {
  buildActiveFilterChips,
  countActiveFilters,
  createDefaultFilterState,
  extractCatalogFacets,
  filterAndSortCatalog,
  toggleStringInList,
} from './catalogFilterHelpers.ts';

const FIXTURE: MediaTitle[] = [
  {
    id: 'a',
    title: 'Órbita Zero',
    kind: 'serie',
    year: 2026,
    durationOrSeasons: '2 temporadas',
    genre: 'Ficção Científica',
    rating: '9.2',
    director: 'André Lemos',
    cast: 'Lívia Tavares, Gustavo Dias',
    synopsis: 'Cientistas em uma estação orbital enfrentam uma anomalia rara.',
    imageSrc: '/a.jpg',
    imageAlt: 'A',
    collectionId: 'series-originais',
    tags: ['original', 'lancamento'],
    accentTone: 'from-slate-800 to-black',
  },
  {
    id: 'b',
    title: 'Noite em Alfama',
    kind: 'filme',
    year: 2025,
    durationOrSeasons: '2h 06min',
    genre: 'Thriller',
    rating: '8.7',
    director: 'Helena Duarte',
    cast: 'Rafael Moura, Sofia Ribeiro',
    synopsis: 'Um investigador segue pistas em cartões-postais antigos.',
    imageSrc: '/b.jpg',
    imageAlt: 'B',
    collectionId: 'filmes-em-alta',
    tags: ['alta', 'premiado'],
    accentTone: 'from-slate-800 to-black',
  },
  {
    id: 'c',
    title: 'Diário das Falésias',
    kind: 'documentario',
    year: 2024,
    durationOrSeasons: '1h 24min',
    genre: 'Drama',
    rating: '8.1',
    director: 'Sofia Azevedo',
    cast: 'Helena Duarte',
    synopsis: 'Retrato visual da costa atlântica ao longo de quatro estações.',
    imageSrc: '/c.jpg',
    imageAlt: 'C',
    collectionId: 'lancamentos-e-docs',
    tags: ['classico', 'editor'],
    accentTone: 'from-stone-700 to-black',
  },
];

test('extractCatalogFacets gathers sorted unique genres, years, and known tags', () => {
  const facets = extractCatalogFacets(FIXTURE);
  assert.deepEqual(facets.genres, ['Drama', 'Ficção Científica', 'Thriller']);
  assert.deepEqual(facets.years, [2024, 2025, 2026]);
  assert.ok(facets.tags.includes('premiado'));
  assert.ok(facets.tags.includes('original'));
});

test('filterAndSortCatalog performs accent-free scoped search across title, director, cast, and synopsis', () => {
  const byTitle = filterAndSortCatalog(
    FIXTURE,
    createDefaultFilterState({ query: 'orbita', searchScope: 'titulo' }),
  );
  assert.deepEqual(
    byTitle.map((i) => i.id),
    ['a'],
  );

  const byDirector = filterAndSortCatalog(
    FIXTURE,
    createDefaultFilterState({ query: 'helena duarte', searchScope: 'diretor' }),
  );
  assert.deepEqual(
    byDirector.map((i) => i.id),
    ['b'],
  );

  const byCast = filterAndSortCatalog(
    FIXTURE,
    createDefaultFilterState({ query: 'rafael moura', searchScope: 'elenco' }),
  );
  assert.deepEqual(
    byCast.map((i) => i.id),
    ['b'],
  );

  const bySynopsis = filterAndSortCatalog(
    FIXTURE,
    createDefaultFilterState({ query: 'atlantica', searchScope: 'sinopse' }),
  );
  assert.deepEqual(
    bySynopsis.map((i) => i.id),
    ['c'],
  );
});

test('filterAndSortCatalog combines kind, multi-genre, year range, minRating, tag, and watchlist filters', () => {
  const multiGenre = filterAndSortCatalog(
    FIXTURE,
    createDefaultFilterState({ genres: ['Thriller', 'Drama'] }),
  );
  assert.deepEqual(
    multiGenre.map((i) => i.id),
    ['b', 'c'],
  );

  const yearAndRating = filterAndSortCatalog(
    FIXTURE,
    createDefaultFilterState({ yearFrom: 2025, minRating: 8.8 }),
  );
  assert.deepEqual(
    yearAndRating.map((i) => i.id),
    ['a'],
  );

  const watchlistOnly = filterAndSortCatalog(
    FIXTURE,
    createDefaultFilterState({ onlyWatchlist: true }),
    ['c', 'b'],
  );
  assert.deepEqual(
    watchlistOnly.map((i) => i.id),
    ['b', 'c'],
  );

  const byTag = filterAndSortCatalog(
    FIXTURE,
    createDefaultFilterState({ tag: 'premiado' }),
  );
  assert.deepEqual(
    byTag.map((i) => i.id),
    ['b'],
  );
});

test('filterAndSortCatalog sorts by rating, newest year, A-Z, and Z-A', () => {
  assert.deepEqual(
    filterAndSortCatalog(
      FIXTURE,
      createDefaultFilterState({ sortBy: 'nota' }),
    ).map((i) => i.id),
    ['a', 'b', 'c'],
  );
  assert.deepEqual(
    filterAndSortCatalog(
      FIXTURE,
      createDefaultFilterState({ sortBy: 'recentes' }),
    ).map((i) => i.id),
    ['a', 'b', 'c'],
  );
  assert.deepEqual(
    filterAndSortCatalog(
      FIXTURE,
      createDefaultFilterState({ sortBy: 'titulo-az' }),
    ).map((i) => i.id),
    ['c', 'b', 'a'],
  );
  assert.deepEqual(
    filterAndSortCatalog(
      FIXTURE,
      createDefaultFilterState({ sortBy: 'titulo-za' }),
    ).map((i) => i.id),
    ['a', 'b', 'c'],
  );
});

test('countActiveFilters, buildActiveFilterChips, and toggleStringInList behave cleanly', () => {
  const filters = createDefaultFilterState({
    query: 'duna',
    kind: 'filme',
    genres: ['Thriller'],
    yearFrom: 2025,
    minRating: 8.5,
    onlyWatchlist: true,
  });
  assert.equal(countActiveFilters(filters), 5);
  const chips = buildActiveFilterChips(filters);
  assert.equal(chips.length, 6);
  assert.deepEqual(toggleStringInList(['Drama'], 'Thriller'), [
    'Drama',
    'Thriller',
  ]);
  assert.deepEqual(toggleStringInList(['Drama', 'Thriller'], 'Drama'), [
    'Thriller',
  ]);
});
