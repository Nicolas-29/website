import test from 'node:test';
import assert from 'node:assert/strict';
import { CATALOG_TITLES } from '../data/catalog';
import {
  buildEpisodesForMedia,
  buildSeedComments,
  buildTechnicalDetails,
  calculateCommentAverage,
  calculateSeasonProgress,
  getInitials,
  getRelatedTitles,
  isEpisodicMedia,
  parseSeasonAndEpisodeCounts,
  toggleCommentLike,
  toggleWatchedEpisode,
} from './mediaDetailHelpers';

test('isEpisodicMedia detects series and episodic documentaries correctly', () => {
  const movie = CATALOG_TITLES.find((t) => t.id === 'noite-em-alfama')!;
  const series = CATALOG_TITLES.find((t) => t.id === 'balcao-da-meia-noite')!;
  const miniDoc = CATALOG_TITLES.find((t) => t.id === 'rota-das-dunas')!;
  const docMovie = CATALOG_TITLES.find((t) => t.id === 'diario-das-falesias')!;

  assert.equal(isEpisodicMedia(movie), false);
  assert.equal(isEpisodicMedia(series), true);
  assert.equal(isEpisodicMedia(miniDoc), true);
  assert.equal(isEpisodicMedia(docMovie), false);
});

test('parseSeasonAndEpisodeCounts handles seasons and miniseries labels', () => {
  assert.deepEqual(parseSeasonAndEpisodeCounts('2 temporadas'), {
    seasonCount: 2,
    episodesPerSeason: 5,
  });
  assert.deepEqual(parseSeasonAndEpisodeCounts('1 temporada'), {
    seasonCount: 1,
    episodesPerSeason: 6,
  });
  assert.deepEqual(parseSeasonAndEpisodeCounts('Minissérie · 4 ep.'), {
    seasonCount: 1,
    episodesPerSeason: 4,
  });
});

test('buildEpisodesForMedia builds deterministic seasons for series and empty list for movies', () => {
  const movie = CATALOG_TITLES.find((t) => t.id === 'horizonte-de-bruma')!;
  assert.deepEqual(buildEpisodesForMedia(movie), []);

  const series = CATALOG_TITLES.find((t) => t.id === 'orbita-zero')!;
  const seasons = buildEpisodesForMedia(series);
  assert.equal(seasons.length, 2);
  assert.equal(seasons[0].episodes.length, 5);
  assert.equal(seasons[0].episodes[0].seasonNumber, 1);
  assert.equal(seasons[0].episodes[0].episodeNumber, 1);
  assert.equal(seasons[1].year, series.year);
});

test('buildTechnicalDetails splits cast and builds rich metadata', () => {
  const movie = CATALOG_TITLES.find((t) => t.id === 'noite-em-alfama')!;
  const details = buildTechnicalDetails(movie);
  assert.equal(details.castList.length, 3);
  assert.equal(details.castList[0], 'Rafael Moura');
  assert.equal(details.ageRating, '16 anos');
  assert.ok(details.awards.length > 0);
});

test('watched episode toggle and season progress calculate accurately', () => {
  const series = CATALOG_TITLES.find((t) => t.id === 'areia-e-silencio')!;
  const episodes = buildEpisodesForMedia(series)[0].episodes;

  let watched: string[] = [];
  watched = toggleWatchedEpisode(watched, episodes[0].id);
  watched = toggleWatchedEpisode(watched, episodes[1].id);
  assert.deepEqual(calculateSeasonProgress(episodes, watched), {
    watched: 2,
    total: 6,
    percent: 33,
  });

  watched = toggleWatchedEpisode(watched, episodes[0].id);
  assert.equal(watched.length, 1);
});

test('comments helpers compute averages, initials, and likes cleanly', () => {
  const media = CATALOG_TITLES.find((t) => t.id === 'noite-em-alfama')!;
  const seeded = buildSeedComments(media);
  assert.equal(seeded.length, 3);
  assert.equal(getInitials('Ana Clara Souza'), 'AS');
  assert.equal(getInitials('Lucas'), 'LU');

  const avg = calculateCommentAverage(seeded);
  assert.ok(avg >= 1 && avg <= 5);

  const initialLikes = seeded[0].likes;
  const liked = toggleCommentLike(seeded, seeded[0].id);
  assert.equal(liked[0].likedByUser, true);
  assert.equal(liked[0].likes, initialLikes + 1);

  const unliked = toggleCommentLike(liked, seeded[0].id);
  assert.equal(unliked[0].likedByUser, false);
  assert.equal(unliked[0].likes, initialLikes);
});

test('getRelatedTitles excludes current item and ranks same genre higher', () => {
  const current = CATALOG_TITLES.find((t) => t.id === 'orbita-zero')!;
  const related = getRelatedTitles(current, CATALOG_TITLES, 6);
  assert.equal(related.length, 6);
  assert.equal(
    related.some((item) => item.id === current.id),
    false,
  );
  assert.equal(related[0].genre, current.genre);
});
