import test from 'node:test';
import assert from 'node:assert/strict';
import { CATALOG_TITLES } from '../data/catalog';
import {
  buildGenreSummaries,
  buildInProgressItems,
  buildUserCommentsFeed,
  computeAccountStats,
  DEFAULT_USER_PREFERENCES,
  filterHelpFaq,
  HELP_FAQ_ITEMS,
  normalizeUserPreferences,
  toggleReminderId,
  validateSupportMessage,
} from './sitePagesHelpers';

test('buildGenreSummaries groups titles, counts accurately, and sorts descending', () => {
  const summaries = buildGenreSummaries(CATALOG_TITLES);
  assert.ok(summaries.length >= 4);
  const totalCount = summaries.reduce((sum, entry) => sum + entry.count, 0);
  assert.equal(totalCount, CATALOG_TITLES.length);
  assert.ok(summaries[0].count >= summaries[summaries.length - 1].count);
  assert.ok(summaries.every((entry) => Boolean(entry.featuredTitle)));
});

test('buildInProgressItems prioritizes user-watched series before suggested items', () => {
  const result = buildInProgressItems(CATALOG_TITLES, {
    'orbita-zero': ['orbita-zero-s1e1', 'orbita-zero-s1e2'],
  });
  assert.ok(result.length > 0);
  assert.equal(result[0].media.id, 'orbita-zero');
  assert.equal(result[0].isStartedByUser, true);
  assert.equal(result[0].watched, 2);
  assert.ok(result[0].percent > 0);
});

test('buildUserCommentsFeed returns only user-authored comments mapped to media', () => {
  const feed = buildUserCommentsFeed(CATALOG_TITLES, {
    'noite-em-alfama': [
      {
        id: 'seed-1',
        author: 'Seed',
        avatarInitials: 'SD',
        rating: 5,
        text: 'Seed comment',
        createdAtLabel: 'Hoje',
        likes: 2,
        isUserComment: false,
      },
      {
        id: 'user-1',
        author: 'Nicolas',
        avatarInitials: 'NC',
        rating: 5,
        text: 'Excelente fotografia!',
        createdAtLabel: 'Agora',
        likes: 0,
        isUserComment: true,
      },
    ],
  });
  assert.equal(feed.length, 1);
  assert.equal(feed[0].media.id, 'noite-em-alfama');
  assert.equal(feed[0].comment.id, 'user-1');
});

test('computeAccountStats aggregates watchlist, episodes, comments, and reminders', () => {
  const stats = computeAccountStats({
    watchlistIds: ['noite-em-alfama', 'orbita-zero'],
    watchedMap: { 'orbita-zero': ['e1', 'e2', 'e3'] },
    commentsMap: {
      'noite-em-alfama': [
        {
          id: 'u1',
          author: 'A',
          avatarInitials: 'AA',
          rating: 5,
          text: 'Bom',
          createdAtLabel: 'Agora',
          likes: 0,
          isUserComment: true,
        },
      ],
    },
    reminderIds: ['upcoming-farol-do-sul'],
  });
  assert.deepEqual(stats, {
    watchlistCount: 2,
    watchedEpisodesCount: 3,
    commentsCount: 1,
    remindersCount: 1,
  });
});

test('toggleReminderId adds and removes release IDs cleanly', () => {
  const added = toggleReminderId([], 'r1');
  assert.deepEqual(added, ['r1']);
  const removed = toggleReminderId(added, 'r1');
  assert.deepEqual(removed, []);
});

test('filterHelpFaq matches category and accent-insensitive search query', () => {
  const byCategory = filterHelpFaq(HELP_FAQ_ITEMS, '', 'Planos');
  assert.ok(byCategory.length >= 2);
  assert.ok(byCategory.every((item) => item.category === 'Planos'));

  const byAccentInsensitive = filterHelpFaq(HELP_FAQ_ITEMS, 'reproducao 4k', 'Todas');
  assert.equal(byAccentInsensitive.length, 1);
  assert.equal(byAccentInsensitive[0].id, 'faq-4k');
});

test('validateSupportMessage enforces name, email, and message length', () => {
  assert.ok(
    validateSupportMessage({
      name: 'A',
      email: 'teste@cinearco.example',
      message: 'Mensagem válida aqui.',
    }),
  );
  assert.ok(
    validateSupportMessage({
      name: 'Ana',
      email: 'invalido',
      message: 'Mensagem válida aqui.',
    }),
  );
  assert.ok(
    validateSupportMessage({
      name: 'Ana',
      email: 'ana@cinearco.example',
      message: 'curta',
    }),
  );
  assert.equal(
    validateSupportMessage({
      name: 'Ana Silva',
      email: 'ana@cinearco.example',
      message: 'Gostaria de saber mais sobre os planos anuais.',
    }),
    null,
  );
});

test('normalizeUserPreferences fills invalid or missing fields safely', () => {
  const normalized = normalizeUserPreferences({
    defaultAudio: 'invalid',
    videoQuality: '1080p',
    autoplayPreviews: false,
  });
  assert.equal(normalized.defaultAudio, DEFAULT_USER_PREFERENCES.defaultAudio);
  assert.equal(normalized.videoQuality, '1080p');
  assert.equal(normalized.autoplayPreviews, false);
  assert.equal(
    normalized.defaultSubtitles,
    DEFAULT_USER_PREFERENCES.defaultSubtitles,
  );
});
