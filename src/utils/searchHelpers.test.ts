import test from 'node:test';
import assert from 'node:assert/strict';
import {
  buildSearchIndex,
  filterSearchItems,
  getShortcutHint,
  isSearchShortcut,
  moveActiveIndex,
  normalizeSearchText,
} from './searchHelpers';
import type { MenuItemData } from './menuHelpers';

const SAMPLE_MENUS: MenuItemData[] = [
  {
    name: 'Features',
    subMenuHeading: ['Design', 'Scale'],
    subMenu: [
      { name: 'Design', desc: 'Responsive design' },
      { name: 'CMS', desc: 'Manage content' },
    ],
    gridCols: 2,
  },
  {
    name: 'Pricing',
  },
];

test('normalizeSearchText removes diacritics and normalizes case', () => {
  assert.equal(normalizeSearchText('  Segurança & Ação  '), 'seguranca & acao');
});

test('isSearchShortcut matches Cmd+K and Ctrl+K without Alt', () => {
  assert.equal(isSearchShortcut({ key: 'k', metaKey: true, ctrlKey: false }), true);
  assert.equal(isSearchShortcut({ key: 'K', metaKey: false, ctrlKey: true }), true);
  assert.equal(isSearchShortcut({ key: 'k', metaKey: false, ctrlKey: false }), false);
  assert.equal(isSearchShortcut({ key: 'k', metaKey: true, ctrlKey: false, altKey: true }), false);
  assert.equal(isSearchShortcut({ key: 'p', metaKey: true, ctrlKey: false }), false);
});

test('moveActiveIndex wraps circularly in both directions', () => {
  assert.equal(moveActiveIndex(0, 1, 3), 1);
  assert.equal(moveActiveIndex(2, 1, 3), 0);
  assert.equal(moveActiveIndex(0, -1, 3), 2);
  assert.equal(moveActiveIndex(0, 1, 0), 0);
});

test('buildSearchIndex adapts quick actions to signed-in state', () => {
  const loggedOut = buildSearchIndex(SAMPLE_MENUS, false);
  assert.ok(loggedOut.some((item) => item.actionType === 'auth-login'));
  assert.ok(loggedOut.some((item) => item.actionType === 'auth-signup'));
  assert.equal(loggedOut.some((item) => item.actionType === 'sign-out'), false);

  const loggedIn = buildSearchIndex(SAMPLE_MENUS, true);
  assert.ok(loggedIn.some((item) => item.actionType === 'sign-out'));
  assert.equal(loggedIn.some((item) => item.actionType === 'auth-login'), false);
});

test('filterSearchItems ranks exact title matches first and supports accent-free queries', () => {
  const index = buildSearchIndex(SAMPLE_MENUS, false);
  const designHits = filterSearchItems(index, 'design');
  assert.equal(designHits[0]?.title, 'Design');

  const accentHits = filterSearchItems(index, 'rodape');
  assert.ok(accentHits.some((item) => item.id === 'action-scroll-footer'));

  const empty = filterSearchItems(index, 'termoinexistente123');
  assert.equal(empty.length, 0);
});

test('getShortcutHint returns Mac or non-Mac label', () => {
  assert.equal(getShortcutHint('MacIntel'), '⌘K');
  assert.equal(getShortcutHint('Win32'), 'Ctrl K');
});
