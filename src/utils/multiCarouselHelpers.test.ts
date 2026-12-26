import assert from 'node:assert/strict';
import test from 'node:test';
import {
  clampCarouselIndex,
  formatStepCounter,
  getIndicatorCount,
  getMaxStartIndex,
  getVisibleCardsCount,
  stepCarouselIndex,
} from './multiCarouselHelpers.ts';

test('getVisibleCardsCount enforces minimum of 2 and adds 1 card per larger breakpoint', () => {
  assert.equal(getVisibleCardsCount(320), 2);
  assert.equal(getVisibleCardsCount(390), 2);
  assert.equal(getVisibleCardsCount(639), 2);
  assert.equal(getVisibleCardsCount(640), 3);
  assert.equal(getVisibleCardsCount(1023), 3);
  assert.equal(getVisibleCardsCount(1024), 4);
  assert.equal(getVisibleCardsCount(1279), 4);
  assert.equal(getVisibleCardsCount(1280), 5);
  assert.equal(getVisibleCardsCount(1535), 5);
  assert.equal(getVisibleCardsCount(1536), 6);
  assert.equal(getVisibleCardsCount(1920), 6);
});

test('getMaxStartIndex and getIndicatorCount compute exact positions', () => {
  assert.equal(getMaxStartIndex(6, 4), 2);
  assert.equal(getIndicatorCount(6, 4), 3);
  assert.equal(getMaxStartIndex(6, 2), 4);
  assert.equal(getIndicatorCount(6, 2), 5);
  assert.equal(getMaxStartIndex(6, 1), 5);
  assert.equal(getIndicatorCount(6, 1), 6);
  assert.equal(getMaxStartIndex(3, 4), 0);
  assert.equal(getIndicatorCount(0, 4), 0);
});

test('clampCarouselIndex and stepCarouselIndex stay within valid bounds', () => {
  assert.equal(clampCarouselIndex(-2, 4), 0);
  assert.equal(clampCarouselIndex(9, 4), 4);
  assert.equal(clampCarouselIndex(2.4, 4), 2);
  assert.equal(stepCarouselIndex(0, -1, 2), 0);
  assert.equal(stepCarouselIndex(0, 1, 2), 1);
  assert.equal(stepCarouselIndex(1, 1, 2), 2);
  assert.equal(stepCarouselIndex(2, 1, 2), 2);
});

test('formatStepCounter zero-pads current and total steps', () => {
  assert.equal(formatStepCounter(0, 3), '01 / 03');
  assert.equal(formatStepCounter(2, 3), '03 / 03');
  assert.equal(formatStepCounter(5, 6), '06 / 06');
  assert.equal(formatStepCounter(10, 6), '06 / 06');
});
