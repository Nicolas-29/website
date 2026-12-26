import test from 'node:test';
import assert from 'node:assert/strict';
import {
  formatSelectionSummary,
  getGridColsClass,
  getSubMenuAlignmentClass,
  getSubMenuHeading,
  hasSubMenu,
  toggleAccordionIndex,
  validateSignInForm,
} from './menuHelpers';

test('hasSubMenu returns true only when subMenu has items', () => {
  assert.equal(hasSubMenu({}), false);
  assert.equal(hasSubMenu({ subMenu: [] }), false);
  assert.equal(
    hasSubMenu({ subMenu: [{ name: 'Design', desc: 'Responsive design' }] }),
    true,
  );
});

test('getGridColsClass maps 1, 2, 3 and defaults to 1 column', () => {
  assert.equal(getGridColsClass(3), 'grid-cols-3');
  assert.equal(getGridColsClass(2), 'grid-cols-2');
  assert.equal(getGridColsClass(1), 'grid-cols-1');
  assert.equal(getGridColsClass(undefined), 'grid-cols-1');
});

test('getSubMenuHeading only shows headings when gridCols > 1', () => {
  assert.equal(
    getSubMenuHeading({ gridCols: 1, subMenuHeading: ['Only'] }, 0),
    null,
  );
  assert.equal(
    getSubMenuHeading({ gridCols: 2, subMenuHeading: ['Design', 'Scale'] }, 0),
    'Design',
  );
  assert.equal(
    getSubMenuHeading({ gridCols: 2, subMenuHeading: ['Design', 'Scale'] }, 2),
    null,
  );
});

test('toggleAccordionIndex opens closed index and closes active index', () => {
  assert.equal(toggleAccordionIndex(null, 0), 0);
  assert.equal(toggleAccordionIndex(0, 0), null);
  assert.equal(toggleAccordionIndex(0, 1), 1);
});

test('getSubMenuAlignmentClass centers wide 3-column menus', () => {
  assert.equal(getSubMenuAlignmentClass(3), 'left-1/2 -translate-x-1/2');
  assert.equal(getSubMenuAlignmentClass(2), 'left-0');
  assert.equal(getSubMenuAlignmentClass(1), 'left-0');
});

test('validateSignInForm catches empty and invalid fields and accepts valid credentials', () => {
  const empty = validateSignInForm('', '');
  assert.equal(empty.valid, false);
  assert.ok(empty.errors.email);
  assert.ok(empty.errors.password);

  const invalid = validateSignInForm('not-an-email', '123');
  assert.equal(invalid.valid, false);
  assert.ok(invalid.errors.email);
  assert.ok(invalid.errors.password);

  const ok = validateSignInForm('hello@example.com', 'secret123');
  assert.equal(ok.valid, true);
  assert.deepEqual(ok.errors, {});
});

test('formatSelectionSummary formats root and nested navigation labels', () => {
  assert.equal(formatSelectionSummary(null), 'CineArco');
  assert.equal(formatSelectionSummary({ section: 'Pricing' }), 'Pricing');
  assert.equal(
    formatSelectionSummary({
      section: 'Features',
      item: 'Design',
      desc: 'Responsive design',
    }),
    'Features / Design',
  );
});
