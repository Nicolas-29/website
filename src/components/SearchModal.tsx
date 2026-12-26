import {
  useEffect,
  useMemo,
  useRef,
  useState,
  type KeyboardEvent as ReactKeyboardEvent,
} from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import {
  ArrowDown,
  ArrowUp,
  CornerDownLeft,
  FileText,
  Film,
  Layers,
  LogIn,
  LogOut,
  Search,
  Star,
  UserPlus,
  X,
} from 'lucide-react';
import {
  buildSearchIndex,
  filterSearchItems,
  moveActiveIndex,
  type SearchCategory,
  type SearchItem,
} from '../utils/searchHelpers';
import { formatMediaMeta } from '../utils/catalogHelpers';
import { CATALOG_TITLES, getMediaById } from '../data/catalog';
import { MENUS } from '../data/menus';

interface SearchModalProps {
  isOpen: boolean;
  isSignedIn: boolean;
  onClose: () => void;
  onExecute: (item: SearchItem) => void;
  onOpenCatalogQuery?: (query: string) => void;
}

const CATEGORY_ORDER: SearchCategory[] = [
  'Catálogo',
  'Navegação',
  'Ações rápidas',
  'Informações',
];

function renderItemIcon(item: SearchItem) {
  switch (item.actionType) {
    case 'media':
      return <Film size={16} aria-hidden="true" className="shrink-0" />;
    case 'auth-login':
      return <LogIn size={16} aria-hidden="true" className="shrink-0" />;
    case 'auth-signup':
      return <UserPlus size={16} aria-hidden="true" className="shrink-0" />;
    case 'sign-out':
      return <LogOut size={16} aria-hidden="true" className="shrink-0" />;
    case 'scroll-top':
      return <ArrowUp size={16} aria-hidden="true" className="shrink-0" />;
    case 'scroll-footer':
      return <ArrowDown size={16} aria-hidden="true" className="shrink-0" />;
    default:
      return item.category === 'Informações' ? (
        <FileText size={16} aria-hidden="true" className="shrink-0" />
      ) : (
        <Layers size={16} aria-hidden="true" className="shrink-0" />
      );
  }
}

export default function SearchModal({
  isOpen,
  isSignedIn,
  onClose,
  onExecute,
  onOpenCatalogQuery,
}: SearchModalProps) {
  const [query, setQuery] = useState('');
  const [activeIndex, setActiveIndex] = useState(0);
  const inputRef = useRef<HTMLInputElement>(null);
  const listRef = useRef<HTMLDivElement>(null);

  const index = useMemo(
    () =>
      buildSearchIndex(
        MENUS,
        isSignedIn,
        CATALOG_TITLES.map((item) => ({
          id: item.id,
          title: item.title,
          subtitle: formatMediaMeta(item),
          keywords: [
            item.genre,
            item.kind,
            item.director,
            item.cast,
            String(item.year),
            ...item.tags,
          ],
        })),
      ),
    [isSignedIn],
  );

  const results = useMemo(
    () => filterSearchItems(index, query),
    [index, query],
  );

  const flatGrouped = useMemo(() => {
    const groups: Array<{ category: SearchCategory; items: SearchItem[] }> = [];
    for (const category of CATEGORY_ORDER) {
      const groupItems = results.filter((item) => item.category === category);
      if (groupItems.length > 0) {
        groups.push({ category, items: groupItems });
      }
    }
    const ordered: SearchItem[] = [];
    for (const g of groups) {
      ordered.push(...g.items);
    }
    return { groups, ordered };
  }, [results]);

  useEffect(() => {
    if (!isOpen) return;
    setQuery('');
    setActiveIndex(0);
    const frame = window.requestAnimationFrame(() => {
      inputRef.current?.focus();
    });
    return () => window.cancelAnimationFrame(frame);
  }, [isOpen]);

  useEffect(() => {
    setActiveIndex(0);
  }, [query]);

  useEffect(() => {
    if (!isOpen) return;
    const handleGlobalKey = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        event.preventDefault();
        onClose();
      }
    };
    window.addEventListener('keydown', handleGlobalKey);
    return () => window.removeEventListener('keydown', handleGlobalKey);
  }, [isOpen, onClose]);

  useEffect(() => {
    if (!isOpen) return;
    const activeEl = listRef.current?.querySelector<HTMLButtonElement>(
      `[data-search-index="${activeIndex}"]`,
    );
    activeEl?.scrollIntoView({ block: 'nearest' });
  }, [activeIndex, isOpen]);

  const handleInputKeyDown = (event: ReactKeyboardEvent<HTMLInputElement>) => {
    const total = flatGrouped.ordered.length;
    if (event.key === 'ArrowDown') {
      event.preventDefault();
      setActiveIndex((prev) => moveActiveIndex(prev, 1, total));
    } else if (event.key === 'ArrowUp') {
      event.preventDefault();
      setActiveIndex((prev) => moveActiveIndex(prev, -1, total));
    } else if (event.key === 'Enter' && total > 0) {
      event.preventDefault();
      const target = flatGrouped.ordered[activeIndex] ?? flatGrouped.ordered[0];
      if (target) {
        onExecute(target);
        onClose();
      }
    }
  };

  const handleSelectItem = (item: SearchItem) => {
    onExecute(item);
    onClose();
  };

  let runningIndex = -1;

  return (
    <AnimatePresence>
      {isOpen && (
        <motion.div
          className="fixed inset-0 z-[1000] flex items-start justify-center px-4 pt-[12vh] pb-6 bg-black/70 backdrop-blur-sm"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.16 }}
          onClick={onClose}
        >
          <motion.div
            role="dialog"
            aria-modal="true"
            aria-label="Pesquisa global"
            className="w-full max-w-xl overflow-hidden rounded-2xl bg-white dark:bg-[#14171F] border border-neutral-200 dark:border-white/[0.1] shadow-2xl transition-colors duration-200"
            initial={{ opacity: 0, scale: 0.97, y: -10 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.97, y: -8 }}
            transition={{ duration: 0.18, ease: [0.16, 1, 0.3, 1] }}
            onClick={(event) => event.stopPropagation()}
          >
            {/* Search input header */}
            <div className="flex items-center gap-3 px-4 border-b border-neutral-200 dark:border-white/[0.08]">
              <Search
                size={18}
                aria-hidden="true"
                className="text-neutral-500 dark:text-gray-400 shrink-0"
              />
              <input
                ref={inputRef}
                type="text"
                role="combobox"
                aria-expanded="true"
                aria-controls="global-search-results"
                aria-label="Buscar filmes, séries, gêneros ou seções"
                value={query}
                onChange={(event) => setQuery(event.target.value)}
                onKeyDown={handleInputKeyDown}
                placeholder="Buscar filmes, séries, gêneros ou seções..."
                className="h-14 flex-1 bg-transparent text-[15px] text-neutral-900 dark:text-white placeholder:text-neutral-400 dark:placeholder:text-gray-500 focus:outline-none"
              />
              {query && (
                <button
                  type="button"
                  onClick={() => {
                    setQuery('');
                    inputRef.current?.focus();
                  }}
                  aria-label="Limpar busca"
                  className="p-1.5 rounded-md text-neutral-500 hover:text-neutral-900 hover:bg-neutral-900/[0.06] dark:text-gray-400 dark:hover:text-white dark:hover:bg-white/[0.06] transition cursor-pointer"
                >
                  <X size={16} />
                </button>
              )}
              <button
                type="button"
                onClick={onClose}
                aria-label="Fechar pesquisa"
                className="hidden sm:inline-flex items-center h-6 px-1.5 rounded bg-neutral-100 border border-neutral-200 text-neutral-500 hover:text-neutral-900 dark:bg-white/[0.06] dark:border-white/[0.08] text-[11px] font-medium dark:text-gray-400 dark:hover:text-white transition cursor-pointer"
              >
                Esc
              </button>
              <button
                type="button"
                onClick={onClose}
                aria-label="Fechar pesquisa"
                className="sm:hidden p-1.5 rounded-md text-neutral-500 hover:text-neutral-900 hover:bg-neutral-900/[0.06] dark:text-gray-400 dark:hover:text-white dark:hover:bg-white/[0.06] transition cursor-pointer"
              >
                <X size={18} />
              </button>
            </div>

            {/* Results list */}
            <div
              ref={listRef}
              id="global-search-results"
              role="listbox"
              aria-label="Resultados da pesquisa"
              className="max-h-[55vh] overflow-y-auto p-2"
            >
              {flatGrouped.ordered.length === 0 ? (
                <div className="py-12 px-4 text-center space-y-2">
                  <p className="text-sm text-neutral-600 dark:text-gray-300">
                    Nenhum resultado encontrado para{' '}
                    <span className="text-neutral-950 dark:text-white font-medium">
                      &ldquo;{query}&rdquo;
                    </span>
                    .
                  </p>
                  <button
                    type="button"
                    onClick={() => {
                      setQuery('');
                      inputRef.current?.focus();
                    }}
                    className="text-xs text-neutral-500 hover:text-neutral-900 dark:text-gray-400 dark:hover:text-white underline underline-offset-2 transition cursor-pointer"
                  >
                    Limpar pesquisa
                  </button>
                </div>
              ) : (
                <div className="space-y-3 py-1">
                  {flatGrouped.groups.map((group) => (
                    <div key={group.category} className="space-y-1">
                      <p className="px-3 pt-1 pb-0.5 text-xs font-medium text-neutral-500 dark:text-gray-500">
                        {group.category}
                      </p>
                      {group.items.map((item) => {
                        runningIndex += 1;
                        const itemIndex = runningIndex;
                        const isActive = itemIndex === activeIndex;
                        const mediaItem =
                          item.actionType === 'media'
                            ? getMediaById(item.mediaId)
                            : undefined;
                        return (
                          <button
                            key={item.id}
                            type="button"
                            role="option"
                            aria-selected={isActive}
                            data-search-index={itemIndex}
                            onMouseEnter={() => setActiveIndex(itemIndex)}
                            onClick={() => handleSelectItem(item)}
                            className={`w-full rounded-xl px-3 py-2 flex items-center gap-3 text-left transition-colors cursor-pointer ${
                              isActive
                                ? 'bg-neutral-100 text-neutral-950 dark:bg-white/[0.08] dark:text-white'
                                : 'text-neutral-700 hover:bg-neutral-50 dark:text-gray-300 dark:hover:bg-white/[0.04]'
                            }`}
                          >
                            {mediaItem ? (
                              <div className={`w-8 h-12 rounded-md overflow-hidden shrink-0 bg-gradient-to-br ${mediaItem.accentTone} border border-black/[0.06] dark:border-white/[0.08]`}>
                                <img
                                  src={mediaItem.posterSrc ?? mediaItem.imageSrc}
                                  alt={mediaItem.title}
                                  referrerPolicy="no-referrer"
                                  className="w-full h-full object-cover"
                                />
                              </div>
                            ) : (
                              <span
                                className={`size-8 rounded-lg flex items-center justify-center shrink-0 transition-colors ${
                                  isActive
                                    ? 'bg-neutral-900 text-white dark:bg-white dark:text-neutral-950'
                                    : 'bg-neutral-100 text-neutral-500 dark:bg-white/[0.05] dark:text-gray-400'
                                }`}
                              >
                                {renderItemIcon(item)}
                              </span>
                            )}
                            <span className="min-w-0 flex-1">
                              <span className="block text-sm font-medium truncate">
                                {item.title}
                              </span>
                              <span className="flex items-center gap-2 text-xs text-neutral-500 dark:text-gray-400 truncate">
                                <span className="truncate">{item.subtitle}</span>
                                {mediaItem && (
                                  <span className="inline-flex items-center gap-0.5 text-amber-600 dark:text-amber-400 font-medium tabular-nums shrink-0">
                                    <Star size={10} fill="currentColor" aria-hidden="true" />
                                    {mediaItem.rating}
                                  </span>
                                )}
                              </span>
                            </span>
                            {isActive && (
                              <CornerDownLeft
                                size={14}
                                aria-hidden="true"
                                className="text-neutral-500 dark:text-gray-400 shrink-0"
                              />
                            )}
                          </button>
                        );
                      })}
                    </div>
                  ))}
                </div>
              )}
            </div>

            {/* Quiet keyboard hint footer */}
            <div className="px-4 py-2.5 border-t border-neutral-200 dark:border-white/[0.06] bg-neutral-50 dark:bg-[#0F1117] flex flex-wrap items-center justify-between gap-2 text-[11px] text-neutral-500 dark:text-gray-500">
              <div className="flex items-center gap-3">
                <span className="inline-flex items-center gap-1">
                  <kbd className="px-1.5 py-0.5 rounded bg-neutral-200/70 text-neutral-700 dark:bg-white/[0.06] dark:text-gray-300 font-sans">
                    ↑↓
                  </kbd>
                  <span>navegar</span>
                </span>
                <span className="inline-flex items-center gap-1">
                  <kbd className="px-1.5 py-0.5 rounded bg-neutral-200/70 text-neutral-700 dark:bg-white/[0.06] dark:text-gray-300 font-sans">
                    Enter
                  </kbd>
                  <span>abrir</span>
                </span>
                <span className="inline-flex items-center gap-1">
                  <kbd className="px-1.5 py-0.5 rounded bg-neutral-200/70 text-neutral-700 dark:bg-white/[0.06] dark:text-gray-300 font-sans">
                    Esc
                  </kbd>
                  <span>fechar</span>
                </span>
              </div>
              <div className="flex items-center gap-3">
                {onOpenCatalogQuery && (
                  <button
                    type="button"
                    onClick={() => {
                      onOpenCatalogQuery(query.trim());
                      onClose();
                    }}
                    className="text-rose-600 hover:text-rose-500 dark:text-rose-400 dark:hover:text-rose-300 font-medium cursor-pointer transition-colors"
                  >
                    {query.trim() ? 'Filtrar no catálogo' : 'Abrir catálogo'}
                  </button>
                )}
                <span className="tabular-nums">
                  {flatGrouped.ordered.length}{' '}
                  {flatGrouped.ordered.length === 1 ? 'resultado' : 'resultados'}
                </span>
              </div>
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
