import assert from 'node:assert/strict';
import test from 'node:test';
import {
  filterMediaByKind,
  filterMediaByQuery,
  formatMediaKindLabel,
  formatMediaMeta,
  toggleWatchlistId,
  type MediaTitle,
} from './catalogHelpers.ts';

const SAMPLE_TITLES: MediaTitle[] = [
  {
    id: 'm1',
    title: 'Noite em Alfama',
    kind: 'filme',
    year: 2026,
    durationOrSeasons: '2h 04min',
    genre: 'Thriller',
    rating: '8.7',
    director: 'Helena Duarte',
    cast: 'Rafael Moura, Sofia Ribeiro',
    synopsis: 'Sinopse teste.',
    imageSrc: '/a.jpg',
    imageAlt: 'Cena noturna',
    collectionId: 'filmes-em-alta',
    tags: ['lancamento', 'alta'],
    accentTone: 'from-slate-800 to-black',
  },
  {
    id: 's1',
    title: 'Balcão da Meia-Noite',
    kind: 'serie',
    year: 2025,
    durationOrSeasons: '2 temporadas',
    genre: 'Drama',
    rating: '9.0',
    director: 'Kenji Sato',
    cast: 'Aoi Nakamura',
    synopsis: 'Sinopse teste.',
    imageSrc: '/b.jpg',
    imageAlt: 'Cena chuva',
    collectionId: 'series-originais',
    tags: ['original', 'alta'],
    accentTone: 'from-amber-950 to-black',
  },
  {
    id: 'd1',
    title: 'Rota das Dunas',
    kind: 'documentario',
    year: 2026,
    durationOrSeasons: '1h 32min',
    genre: 'Aventura',
    rating: '8.5',
    director: 'Lucas Nogueira',
    cast: 'Equipe de expedição',
    synopsis: 'Sinopse teste.',
    imageSrc: '/c.jpg',
    imageAlt: 'Deserto',
    collectionId: 'lancamentos-e-docs',
    tags: ['lancamento', 'premiado'],
    accentTone: 'from-stone-800 to-black',
  },
];

test('formatMediaKindLabel and formatMediaMeta produce crisp Portuguese labels', () => {
  assert.equal(formatMediaKindLabel('filme'), 'Filme');
  assert.equal(formatMediaKindLabel('serie'), 'Série');
  assert.equal(formatMediaKindLabel('documentario'), 'Documentário');
  assert.equal(
    formatMediaMeta(SAMPLE_TITLES[0]),
    'Filme · 2026 · 2h 04min · Thriller',
  );
});

test('toggleWatchlistId adds and removes IDs immutably', () => {
  const initial = ['m1'];
  const added = toggleWatchlistId(initial, 's1');
  assert.deepEqual(added, ['m1', 's1']);
  assert.deepEqual(initial, ['m1']);
  const removed = toggleWatchlistId(added, 'm1');
  assert.deepEqual(removed, ['s1']);
});

test('filterMediaByKind filters by category or returns all', () => {
  assert.equal(filterMediaByKind(SAMPLE_TITLES, 'todos').length, 3);
  assert.deepEqual(
    filterMediaByKind(SAMPLE_TITLES, 'serie').map((t) => t.id),
    ['s1'],
  );
});

test('filterMediaByQuery filters by collection, tag, genre, and saved IDs', () => {
  assert.deepEqual(
    filterMediaByQuery(SAMPLE_TITLES, { tag: 'lancamento' }).map((t) => t.id),
    ['m1', 'd1'],
  );
  assert.deepEqual(
    filterMediaByQuery(SAMPLE_TITLES, { genre: 'drama' }).map((t) => t.id),
    ['s1'],
  );
  assert.deepEqual(
    filterMediaByQuery(SAMPLE_TITLES, { ids: ['s1', 'd1'] }).map((t) => t.id),
    ['s1', 'd1'],
  );
});
