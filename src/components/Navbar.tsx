import { useEffect, useState } from 'react';
import { Search } from 'lucide-react';
import { BRAND_LOGO, MENUS } from '../data/menus';
import type { SelectedNavigation } from '../utils/menuHelpers';
import { getShortcutHint } from '../utils/searchHelpers';
import type { ThemeMode } from '../utils/themeHelpers';
import DesktopMenu from './DesktopMenu';
import MobMenu from './MobMenu';
import ThemeToggle from './ThemeToggle';

interface NavbarProps {
  selected: SelectedNavigation | null;
  signedInEmail: string | null;
  signedInName?: string | null;
  theme: ThemeMode;
  onToggleTheme: () => void;
  onSelect: (selection: SelectedNavigation | null) => void;
  onOpenSearch: () => void;
  onOpenSignIn: () => void;
  onOpenAccount: () => void;
  onSignOut: () => void;
}

export default function Navbar({
  selected,
  signedInEmail,
  signedInName,
  theme,
  onToggleTheme,
  onSelect,
  onOpenSearch,
  onOpenSignIn,
  onOpenAccount,
}: NavbarProps) {
  const shortcutHint = getShortcutHint();
  const [isScrolled, setIsScrolled] = useState(false);

  const initials = (signedInName ?? signedInEmail ?? 'CA')
    .trim()
    .split(/\s+/)
    .slice(0, 2)
    .map((part) => part[0]?.toUpperCase() ?? '')
    .join('');

  useEffect(() => {
    const onScroll = () => setIsScrolled(window.scrollY > 12);
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  return (
    <header
      className={`h-16 text-[15px] fixed top-0 left-0 right-0 z-50 flex-center backdrop-blur-md transition-[background-color,border-color,box-shadow] duration-200 ${
        isScrolled
          ? 'bg-white/95 dark:bg-[#0D0E12]/92 border-b border-neutral-200/90 dark:border-white/[0.08] shadow-[0_8px_24px_-16px_rgba(15,23,42,0.18)] dark:shadow-[0_12px_32px_-16px_rgba(0,0,0,0.75)]'
          : 'bg-white/85 dark:bg-[#0D0E12]/80 border-b border-neutral-200/60 dark:border-white/[0.06]'
      }`}
    >
      <nav
        aria-label="Navegação principal"
        className="px-4 sm:px-6 lg:px-8 flex-center-between w-full max-w-7xl 2xl:max-w-[1440px] mx-auto gap-4 lg:gap-8"
      >
        <button
          type="button"
          onClick={() => onSelect(null)}
          className="flex-center gap-x-2.5 z-[999] relative cursor-pointer rounded-lg focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-neutral-500 dark:focus-visible:outline-white/40 shrink-0"
        >
          <img
            src={BRAND_LOGO}
            alt="Logo CineArco"
            className="size-8 shrink-0"
          />
          <span className="font-display text-lg font-bold tracking-tight text-neutral-950 dark:text-white whitespace-nowrap shrink-0 transition-colors duration-200">
            CineArco
          </span>
        </button>

        <ul className="gap-x-1 lg:flex-center hidden">
          {MENUS.map((menu) => (
            <DesktopMenu
              key={menu.name}
              menu={menu}
              isActive={selected?.section === menu.name}
              onSelect={onSelect}
            />
          ))}
        </ul>

        <div className="flex-center gap-x-2 shrink-0">
          <button
            type="button"
            onClick={onOpenSearch}
            aria-label={`Pesquisar (${shortcutHint})`}
            className="z-[999] relative h-9 px-2.5 sm:px-3 rounded-xl bg-neutral-900/[0.04] hover:bg-neutral-900/[0.08] border border-neutral-200 text-neutral-700 hover:text-neutral-950 dark:bg-white/[0.04] dark:hover:bg-white/[0.09] dark:border-white/[0.08] dark:text-gray-300 dark:hover:text-white flex-center gap-2 transition-colors duration-200 cursor-pointer whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-neutral-500 dark:focus-visible:outline-white/40"
          >
            <Search size={15} aria-hidden="true" className="shrink-0" />
            <span className="hidden sm:inline text-sm text-neutral-500 dark:text-gray-400">
              Buscar
            </span>
            <kbd className="hidden md:inline-flex items-center px-1.5 py-0.5 rounded bg-neutral-900/[0.06] dark:bg-white/[0.06] text-[11px] font-sans text-neutral-600 dark:text-gray-400 leading-none">
              {shortcutHint}
            </kbd>
          </button>

          <ThemeToggle theme={theme} onToggle={onToggleTheme} />

          {signedInEmail ? (
            <button
              type="button"
              onClick={onOpenAccount}
              aria-label={`Abrir minha conta (${signedInName ?? signedInEmail})`}
              className="bg-neutral-900/[0.05] hover:bg-neutral-900/[0.1] border border-neutral-200 text-neutral-900 dark:bg-white/[0.06] dark:hover:bg-white/[0.12] dark:border-white/[0.08] dark:text-white z-[999] relative h-9 pl-1.5 pr-3 rounded-lg flex-center gap-2 text-sm font-medium whitespace-nowrap shrink-0 transition-colors duration-200 cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-neutral-500 dark:focus-visible:outline-white/40"
            >
              <span className="size-6 rounded-md bg-rose-600 text-white text-[11px] font-bold flex items-center justify-center shrink-0">
                {initials}
              </span>
              <span className="hidden sm:inline">Conta</span>
            </button>
          ) : (
            <button
              type="button"
              aria-label="Entrar na conta"
              onClick={onOpenSignIn}
              className="bg-rose-600 hover:bg-rose-500 text-white z-[999] relative h-9 px-4 rounded-lg flex-center text-sm font-medium whitespace-nowrap shrink-0 transition-colors duration-200 cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-rose-500"
            >
              Entrar
            </button>
          )}
          <div className="lg:hidden">
            <MobMenu menus={MENUS} onSelect={onSelect} />
          </div>
        </div>
      </nav>
    </header>
  );
}
