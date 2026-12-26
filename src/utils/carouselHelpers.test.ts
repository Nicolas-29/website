import assert from 'node:assert/strict';
import test from 'node:test';
import {
  buildDiagonalLanes,
  duplicateTrackItems,
  formatSlideCount,
  toggleCarouselPause,
  type CarouselCardItem,
} from './carouselHelpers.ts';

const SAMPLE_CARDS: CarouselCardItem[] = [
  {
    id: 'design',
    title: 'Design',
    subtitle: 'Responsive design',
    imageSrc: '/src/assets/images/a.jpg',
    imageAlt: 'Design showcase',
    selection: { section: 'Features', item: 'Design', desc: 'Responsive design' },
    accentTone: 'from-slate-800 to-slate-950',
  },
  {
    id: 'cms',
    title: 'CMS',
    subtitle: 'Management content',
    imageSrc: '/src/assets/images/b.jpg',
    imageAlt: 'CMS showcase',
    selection: { section: 'Features', item: 'CMS', desc: 'Management content' },
    accentTone: 'from-neutral-800 to-neutral-950',
  },
  {
    id: 'navigation',
    title: 'Navigation',
    subtitle: 'Link pages',
    imageSrc: '/src/assets/images/c.jpg',
    imageAlt: 'Navigation showcase',
    selection: { section: 'Features', item: 'Navigation', desc: 'Link pages' },
    accentTone: 'from-zinc-800 to-zinc-950',
  },
  {
    id: 'marketplace',
    title: 'Marketplace',
    subtitle: 'Browse templates',
    imageSrc: '/src/assets/images/d.jpg',
    imageAlt: 'Marketplace showcase',
    selection: {
      section: 'Resources',
      item: 'Marketplace',
      desc: 'Browse templates',
    },
    accentTone: 'from-stone-800 to-stone-950',
  },
  {
    id: 'collaboration',
    title: 'Collaboration',
    subtitle: 'Design together',
    imageSrc: '/src/assets/images/e.jpg',
    imageAlt: 'Collaboration showcase',
    selection: {
      section: 'Enterprise',
      item: 'Collaboration',
      desc: 'Design together',
    },
    accentTone: 'from-slate-700 to-neutral-950',
  },
  {
    id: 'security',
    title: 'Security',
    subtitle: 'Your site secured',
    imageSrc: '/src/assets/images/f.jpg',
    imageAlt: 'Security showcase',
    selection: {
      section: 'Enterprise',
      item: 'Security',
      desc: 'Your site secured',
    },
    accentTone: 'from-neutral-900 to-black',
  },
];

test('buildDiagonalLanes creates alternating directions and rotated starts', () => {
  const lanes = buildDiagonalLanes(SAMPLE_CARDS, 3);
  assert.equal(lanes.length, 3);
  assert.equal(lanes[0].direction, 'up');
  assert.equal(lanes[1].direction, 'down');
  assert.equal(lanes[2].direction, 'up');
  assert.equal(lanes[0].items[0].id, 'design');
  assert.equal(lanes[1].items[0].id, 'navigation');
  assert.equal(lanes[2].items[0].id, 'collaboration');
  for (const lane of lanes) {
    assert.equal(lane.items.length, 4);
    assert.ok(lane.durationSeconds > 0);
  }
});

test('buildDiagonalLanes handles empty input gracefully', () => {
  assert.deepEqual(buildDiagonalLanes([]), []);
  assert.deepEqual(buildDiagonalLanes(SAMPLE_CARDS, 0), []);
});

test('duplicateTrackItems doubles array for seamless infinite scrolling', () => {
  assert.deepEqual(duplicateTrackItems([]), []);
  const duplicated = duplicateTrackItems(['a', 'b', 'c']);
  assert.deepEqual(duplicated, ['a', 'b', 'c', 'a', 'b', 'c']);
});

test('toggleCarouselPause flips boolean state', () => {
  assert.equal(toggleCarouselPause(false), true);
  assert.equal(toggleCarouselPause(true), false);
});

test('formatSlideCount pluralizes properly in Portuguese', () => {
  assert.equal(formatSlideCount(1), '1 seção');
  assert.equal(formatSlideCount(6), '6 seções');
});
