export interface SubMenuItemData {
  name: string;
  desc: string;
}

export interface MenuItemData {
  name: string;
  subMenuHeading?: string[];
  subMenu?: SubMenuItemData[];
  gridCols?: 1 | 2 | 3;
}

export interface SelectedNavigation {
  section: string;
  item?: string;
  desc?: string;
}

export interface SignInValidationResult {
  valid: boolean;
  errors: {
    email?: string;
    password?: string;
  };
}

export function hasSubMenu(menu: Pick<MenuItemData, 'subMenu'>): boolean {
  return Array.isArray(menu.subMenu) && menu.subMenu.length > 0;
}

export function getGridColsClass(gridCols?: number): string {
  if (gridCols === 3) return 'grid-cols-3';
  if (gridCols === 2) return 'grid-cols-2';
  return 'grid-cols-1';
}

export function getSubMenuHeading(
  menu: Pick<MenuItemData, 'gridCols' | 'subMenuHeading'>,
  index: number,
): string | null {
  if (!menu.gridCols || menu.gridCols <= 1) return null;
  const heading = menu.subMenuHeading?.[index];
  return heading && heading.trim().length > 0 ? heading : null;
}

export function toggleAccordionIndex(
  currentIndex: number | null,
  clickedIndex: number,
): number | null {
  return currentIndex === clickedIndex ? null : clickedIndex;
}

export function getSubMenuAlignmentClass(gridCols?: number): string {
  if (gridCols === 3) return 'left-1/2 -translate-x-1/2';
  return 'left-0';
}

export function validateSignInForm(
  email: string,
  password: string,
): SignInValidationResult {
  const errors: SignInValidationResult['errors'] = {};
  const trimmedEmail = email.trim();

  if (!trimmedEmail) {
    errors.email = 'Please enter your email address.';
  } else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(trimmedEmail)) {
    errors.email = 'Please enter a valid email address.';
  }

  if (!password.trim()) {
    errors.password = 'Please enter your password.';
  } else if (password.trim().length < 6) {
    errors.password = 'Password must be at least 6 characters.';
  }

  return {
    valid: Object.keys(errors).length === 0,
    errors,
  };
}

export function formatSelectionSummary(selection: SelectedNavigation | null): string {
  if (!selection) return 'CineArco';
  if (selection.item) return `${selection.section} / ${selection.item}`;
  return selection.section;
}
