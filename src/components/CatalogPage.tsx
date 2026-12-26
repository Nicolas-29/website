import { useEffect, useMemo, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import {
  ArrowLeft,
  Bookmark,
  RotateCcw,
  Search,
  SearchX,
  SlidersHorizontal,
  Star,
  X,
} from 'lucide-react';
import {
  formatMediaKindLabel,
  type MediaKind,
  type MediaTitle,
} from '../utils/catalogHelpers';
import {
  buildActiveFilterChips,
  countActiveFilters,
  createDefaultFilterState,
  extractCatalogFacets,
  filterAndSortCatalog,
  KIND_LABELS,
  SCOPE_LABELS,
  SORT_LABELS,
  TAG_LABELS,
  toggleStringInList,
  type ActiveFilterChip,
  type CatalogFilterState,
  type CatalogSearchScope,
  type CatalogSortOption,
} from '../utils/catalogFilterHelpers';
import { MultiCardItem } from './MultiCardCarousel';

interface CatalogPageProps {
  titles: MediaTitle[];
  watchlistIds: string[];
  headingTitle?: string;
  headingSubtitle?: string;
  initialFilters?: Partial<CatalogFilterState>;
  initialFiltersKey?: string;
  defaultFiltersOpen?: boolean;
  onSelectMedia: (media: MediaTitle) => void;
  onToggleWatchlist?: (mediaId: string) => void;
  onBack: () => void;
}

const KIND_OPTIONS: Array<{ value: 'todos' | MediaKind; label: string }> = [
  { value: 'todos', label: 'Todos' },
  { value: 'filme', label: KIND_LABELS.filme },
  { value: 'serie', label: KIND_LABELS.serie },
  { value: 'documentario', label: KIND_LABELS.documentario },
];

const RATING_OPTIONS: Array<{ value: number; label: string }> = [
  { value: 0, label: 'Todas' },
  { value: 8.0, label: '8.0+' },
  { value: 8.5, label: '8.5+' },
  { value: 9.0, label: '9.0+' },
];

const SCOPE_OPTIONS = Object.entries(SCOPE_LABELS) as Array<
  [CatalogSearchScope, string]
>;

const SORT_OPTIONS = Object.entries(SORT_LABELS) as Array<
  [CatalogSortOption, string]
>;

export default function CatalogPage({
  titles,
  watchlistIds,
  headingTitle = 'Catálogo',
  headingSubtitle = 'Explore todo o acervo de filmes, séries e documentários com busca avançada e filtros combináveis.',
  initialFilters,
  initialFiltersKey = 'default',
  defaultFiltersOpen = false,
  onSelectMedia,
  onToggleWatchlist,
  onBack,
}: CatalogPageProps) {
  const [filters, setFilters] = useState<CatalogFilterState>(() =>
    createDefaultFilterState(initialFilters),
  );
  const [isFiltersOpen, setIsFiltersOpen] = useState(defaultFiltersOpen);

  useEffect(() => {
    setFilters(createDefaultFilterState(initialFilters));
    setIsFiltersOpen(defaultFiltersOpen);
  }, [initialFiltersKey]); // eslint-disable-line react-hooks/exhaustive-deps

  const facets = useMemo(() => extractCatalogFacets(titles), [titles]);

  const filteredTitles = useMemo(
    () => filterAndSortCatalog(titles, filters, watchlistIds),
    [titles, filters, watchlistIds],
  );

  const activeFilterCount = useMemo(
    () => countActiveFilters(filters),
    [filters],
  );

  const activeChips = useMemo(
    () => buildActiveFilterChips(filters),
    [filters],
  );

  const hasAnyCriteria = activeChips.length > 0;

  const updateFilter = <K extends keyof CatalogFilterState>(
    key: K,
    value: CatalogFilterState[K],
  ) => {
    setFilters((prev) => ({ ...prev, [key]: value }));
  };

  const resetAllFilters = () => {
    setFilters(createDefaultFilterState({ sortBy: filters.sortBy }));
  };

  const removeChip = (chip: ActiveFilterChip) => {
    switch (chip.kind) {
      case 'query':
        updateFilter('query', '');
        break;
      case 'kind':
        updateFilter('kind', 'todos');
        break;
      case 'genre':
        if (chip.value) {
          setFilters((prev) => ({
            ...prev,
            genres: prev.genres.filter((entry) => entry !== chip.value),
          }));
        }
        break;
      case 'yearFrom':
        updateFilter('yearFrom', null);
        break;
      case 'yearTo':
        updateFilter('yearTo', null);
        break;
      case 'minRating':
        updateFilter('minRating', 0);
        break;
      case 'tag':
        updateFilter('tag', null);
        break;
      case 'watchlist':
        updateFilter('onlyWatchlist', false);
        break;
    }
  };

  const controlClass =
    'h-10 rounded-lg bg-white dark:bg-[#121419] border border-neutral-300 dark:border-white/[0.12] px-3 text-sm text-neutral-900 dark:text-gray-100 focus:outline-none focus:border-rose-500 dark:focus:border-rose-500 transition-colors cursor-pointer';

  return (
    <main className="pt-16 flex-1 min-h-[calc(100vh-4rem)] bg-[#F8F9FB] dark:bg-[#0D0E12] transition-colors duration-300">
      <section className="max-w-7xl 2xl:max-w-[1440px] mx-auto px-4 sm:px-6 lg:px-8 py-10 sm:py-14 space-y-7">
        {/* Heading row */}
        <div className="space-y-4">
          <button
            type="button"
            onClick={onBack}
            className="inline-flex items-center gap-2 text-sm font-medium text-neutral-600 hover:text-neutral-950 dark:text-gray-400 dark:hover:text-white transition-colors cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-neutral-500 rounded-sm py-1"
          >
            <ArrowLeft size={16} aria-hidden="true" />
            <span>Voltar</span>
          </button>

          <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
            <div className="space-y-2 max-w-2xl">
              <p className="text-xs font-medium text-neutral-500 dark:text-gray-400 tabular-nums">
                Catálogo · {filteredTitles.length} de {titles.length}{' '}
                {titles.length === 1 ? 'título' : 'títulos'}
              </p>
              <h1 className="text-3xl sm:text-4xl font-semibold tracking-tight text-neutral-950 dark:text-white text-balance">
                {headingTitle}
              </h1>
              <p className="text-[15px] leading-relaxed text-neutral-600 dark:text-gray-400">
                {headingSubtitle}
              </p>
            </div>

            {/* Quick 1-click format switcher */}
            <div
              role="group"
              aria-label="Atalho de formato"
              className="flex items-center gap-1 p-1 rounded-xl bg-neutral-200/70 dark:bg-[#151820] border border-neutral-200/80 dark:border-white/[0.06] overflow-x-auto no-scrollbar self-start md:self-auto max-w-full"
            >
              {KIND_OPTIONS.map((option) => {
                const isActive =
                  !filters.onlyWatchlist && filters.kind === option.value;
                return (
                  <button
                    key={option.value}
                    type="button"
                    aria-pressed={isActive}
                    onClick={() =>
                      setFilters((prev) => ({
                        ...prev,
                        kind: option.value,
                        onlyWatchlist: false,
                      }))
                    }
                    className={`h-8 px-3 rounded-lg text-xs font-medium whitespace-nowrap shrink-0 transition-colors cursor-pointer ${
                      isActive
                        ? 'bg-white text-neutral-950 shadow-sm dark:bg-rose-600 dark:text-white'
                        : 'text-neutral-600 hover:text-neutral-950 dark:text-gray-400 dark:hover:text-white'
                    }`}
                  >
                    {option.label}
                  </button>
                );
              })}
              <button
                type="button"
                aria-pressed={filters.onlyWatchlist}
                onClick={() =>
                  setFilters((prev) => ({
                    ...prev,
                    onlyWatchlist: !prev.onlyWatchlist,
                  }))
                }
                className={`h-8 px-3 rounded-lg text-xs font-medium whitespace-nowrap shrink-0 transition-colors cursor-pointer inline-flex items-center gap-1.5 tabular-nums ${
                  filters.onlyWatchlist
                    ? 'bg-white text-neutral-950 shadow-sm dark:bg-rose-600 dark:text-white'
                    : 'text-neutral-600 hover:text-neutral-950 dark:text-gray-400 dark:hover:text-white'
                }`}
              >
                <Bookmark size={12} aria-hidden="true" />
                <span>Lista ({watchlistIds.length})</span>
              </button>
            </div>
          </div>
        </div>

        {/* Advanced search & filter toolbar */}
        <div className="space-y-4">
          <div className="flex flex-col lg:flex-row gap-3 items-stretch lg:items-center">
            <div className="relative flex-1 min-w-0">
              <Search
                size={17}
                aria-hidden="true"
                className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 text-neutral-400 dark:text-gray-500"
              />
              <label htmlFor="catalog-search-input" className="sr-only">
                Buscar no catálogo
              </label>
              <input
                id="catalog-search-input"
                type="text"
                value={filters.query}
                onChange={(event) => updateFilter('query', event.target.value)}
                placeholder="Buscar por título, direção ou elenco..."
                className="w-full h-11 pl-10 pr-10 rounded-xl bg-white dark:bg-[#181A20] border border-neutral-300 dark:border-white/[0.12] text-sm text-neutral-900 dark:text-white placeholder:text-neutral-400 dark:placeholder:text-gray-500 focus:outline-none focus:border-rose-500 dark:focus:border-rose-500 transition-colors"
              />
              {filters.query && (
                <button
                  type="button"
                  onClick={() => updateFilter('query', '')}
                  aria-label="Limpar busca"
                  className="absolute right-2.5 top-1/2 -translate-y-1/2 size-7 rounded-md flex items-center justify-center text-neutral-400 hover:text-neutral-900 hover:bg-neutral-100 dark:hover:text-white dark:hover:bg-white/10 transition-colors cursor-pointer"
                >
                  <X size={15} aria-hidden="true" />
                </button>
              )}
            </div>

            <div className="grid grid-cols-2 sm:flex items-center gap-2.5 shrink-0">
              <div className="flex items-center gap-1.5">
                <label htmlFor="catalog-scope-select" className="sr-only">
                  Campo da busca
                </label>
                <select
                  id="catalog-scope-select"
                  value={filters.searchScope}
                  onChange={(event) =>
                    updateFilter(
                      'searchScope',
                      event.target.value as CatalogSearchScope,
                    )
                  }
                  className={`${controlClass} h-11 w-full sm:w-auto rounded-xl`}
                >
                  {SCOPE_OPTIONS.map(([value, label]) => (
                    <option key={value} value={value}>
                      {label}
                    </option>
                  ))}
                </select>
              </div>

              <div className="flex items-center gap-1.5">
                <label htmlFor="catalog-sort-select" className="sr-only">
                  Ordenar por
                </label>
                <select
                  id="catalog-sort-select"
                  value={filters.sortBy}
                  onChange={(event) =>
                    updateFilter(
                      'sortBy',
                      event.target.value as CatalogSortOption,
                    )
                  }
                  className={`${controlClass} h-11 w-full sm:w-auto rounded-xl`}
                >
                  {SORT_OPTIONS.map(([value, label]) => (
                    <option key={value} value={value}>
                      {label}
                    </option>
                  ))}
                </select>
              </div>

              <button
                type="button"
                aria-expanded={isFiltersOpen}
                aria-controls="catalog-advanced-filters"
                onClick={() => setIsFiltersOpen((prev) => !prev)}
                className={`col-span-2 sm:col-span-1 h-11 px-4 rounded-xl border text-sm font-medium inline-flex items-center justify-center gap-2 transition-colors cursor-pointer whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-rose-500 ${
                  isFiltersOpen || activeFilterCount > 0
                    ? 'bg-neutral-900 text-white border-neutral-900 hover:bg-neutral-800 dark:bg-white dark:text-neutral-950 dark:border-white dark:hover:bg-neutral-200'
                    : 'bg-white text-neutral-800 border-neutral-300 hover:border-neutral-400 dark:bg-[#181A20] dark:text-gray-200 dark:border-white/[0.12] dark:hover:border-white/25'
                }`}
              >
                <SlidersHorizontal size={15} aria-hidden="true" />
                <span>Filtros avançados</span>
                {activeFilterCount > 0 && (
                  <span
                    className={`inline-flex items-center justify-center min-w-[1.25rem] h-5 px-1.5 rounded-full text-[11px] font-semibold tabular-nums ${
                      isFiltersOpen || activeFilterCount > 0
                        ? 'bg-rose-600 text-white'
                        : 'bg-neutral-200 text-neutral-900'
                    }`}
                  >
                    {activeFilterCount}
                  </span>
                )}
              </button>
            </div>
          </div>

          {/* Collapsible Advanced Filters Panel */}
          <AnimatePresence initial={false}>
            {isFiltersOpen && (
              <motion.div
                id="catalog-advanced-filters"
                aria-label="Filtros avançados do catálogo"
                initial={{ opacity: 0, height: 0 }}
                animate={{ opacity: 1, height: 'auto' }}
                exit={{ opacity: 0, height: 0 }}
                transition={{ duration: 0.22, ease: [0.16, 1, 0.3, 1] }}
                className="overflow-hidden"
              >
                <div className="rounded-2xl bg-white dark:bg-[#14171F] border border-neutral-200 dark:border-white/[0.08] p-5 sm:p-6 shadow-sm dark:shadow-none space-y-6">
                  <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-4 gap-6">
                    {/* Format */}
                    <div className="space-y-2.5">
                      <span className="text-xs font-semibold text-neutral-600 dark:text-gray-300">
                        Formato
                      </span>
                      <div
                        role="radiogroup"
                        aria-label="Filtrar por formato"
                        className="grid grid-cols-2 gap-1.5"
                      >
                        {KIND_OPTIONS.map((option) => {
                          const isActive = filters.kind === option.value;
                          return (
                            <button
                              key={option.value}
                              type="button"
                              role="radio"
                              aria-checked={isActive}
                              onClick={() => updateFilter('kind', option.value)}
                              className={`h-9 px-3 rounded-lg text-xs font-medium border transition-colors cursor-pointer whitespace-nowrap ${
                                isActive
                                  ? 'bg-rose-600 text-white border-rose-600'
                                  : 'bg-neutral-50 text-neutral-700 border-neutral-200 hover:border-neutral-400 dark:bg-[#121419] dark:text-gray-300 dark:border-white/[0.08] dark:hover:border-white/25'
                              }`}
                            >
                              {option.label}
                            </button>
                          );
                        })}
                      </div>
                    </div>

                    {/* Year range */}
                    <div className="space-y-2.5">
                      <span className="text-xs font-semibold text-neutral-600 dark:text-gray-300">
                        Ano de lançamento
                      </span>
                      <div className="grid grid-cols-2 gap-2">
                        <div>
                          <label htmlFor="filter-year-from" className="sr-only">
                            Ano inicial
                          </label>
                          <select
                            id="filter-year-from"
                            value={filters.yearFrom ?? ''}
                            onChange={(event) => {
                              const nextFrom = event.target.value
                                ? Number(event.target.value)
                                : null;
                              setFilters((prev) => ({
                                ...prev,
                                yearFrom: nextFrom,
                                yearTo:
                                  nextFrom !== null &&
                                  prev.yearTo !== null &&
                                  prev.yearTo < nextFrom
                                    ? nextFrom
                                    : prev.yearTo,
                              }));
                            }}
                            className={`${controlClass} h-9 w-full text-xs`}
                          >
                            <option value="">De: qualquer</option>
                            {facets.years.map((year) => (
                              <option key={year} value={year}>
                                De {year}
                              </option>
                            ))}
                          </select>
                        </div>

                        <div>
                          <label htmlFor="filter-year-to" className="sr-only">
                            Ano final
                          </label>
                          <select
                            id="filter-year-to"
                            value={filters.yearTo ?? ''}
                            onChange={(event) => {
                              const nextTo = event.target.value
                                ? Number(event.target.value)
                                : null;
                              setFilters((prev) => ({
                                ...prev,
                                yearTo: nextTo,
                                yearFrom:
                                  nextTo !== null &&
                                  prev.yearFrom !== null &&
                                  prev.yearFrom > nextTo
                                    ? nextTo
                                    : prev.yearFrom,
                              }));
                            }}
                            className={`${controlClass} h-9 w-full text-xs`}
                          >
                            <option value="">Até: qualquer</option>
                            {facets.years.map((year) => (
                              <option key={year} value={year}>
                                Até {year}
                              </option>
                            ))}
                          </select>
                        </div>
                      </div>
                    </div>

                    {/* Minimum Rating */}
                    <div className="space-y-2.5">
                      <span className="text-xs font-semibold text-neutral-600 dark:text-gray-300">
                        Nota mínima
                      </span>
                      <div
                        role="radiogroup"
                        aria-label="Filtrar por nota mínima"
                        className="grid grid-cols-4 gap-1.5"
                      >
                        {RATING_OPTIONS.map((option) => {
                          const isActive = filters.minRating === option.value;
                          return (
                            <button
                              key={option.value}
                              type="button"
                              role="radio"
                              aria-checked={isActive}
                              onClick={() =>
                                updateFilter('minRating', option.value)
                              }
                              className={`h-9 px-2 rounded-lg text-xs font-medium border inline-flex items-center justify-center gap-1 transition-colors cursor-pointer whitespace-nowrap tabular-nums ${
                                isActive
                                  ? 'bg-rose-600 text-white border-rose-600'
                                  : 'bg-neutral-50 text-neutral-700 border-neutral-200 hover:border-neutral-400 dark:bg-[#121419] dark:text-gray-300 dark:border-white/[0.08] dark:hover:border-white/25'
                              }`}
                            >
                              {option.value > 0 && (
                                <Star
                                  size={11}
                                  fill="currentColor"
                                  aria-hidden="true"
                                />
                              )}
                              <span>{option.label}</span>
                            </button>
                          );
                        })}
                      </div>
                    </div>

                    {/* Collection tag */}
                    <div className="space-y-2.5">
                      <label
                        htmlFor="filter-tag-select"
                        className="block text-xs font-semibold text-neutral-600 dark:text-gray-300"
                      >
                        Selo ou seleção
                      </label>
                      <select
                        id="filter-tag-select"
                        value={filters.tag ?? ''}
                        onChange={(event) =>
                          updateFilter(
                            'tag',
                            event.target.value ? event.target.value : null,
                          )
                        }
                        className={`${controlClass} h-9 w-full text-xs`}
                      >
                        <option value="">Qualquer seleção</option>
                        {facets.tags.map((tag) => (
                          <option key={tag} value={tag}>
                            {TAG_LABELS[tag] ?? tag}
                          </option>
                        ))}
                      </select>
                    </div>
                  </div>

                  {/* Multi-select Genres */}
                  <div className="space-y-2.5 pt-1 border-t border-neutral-200/80 dark:border-white/[0.06]">
                    <span className="text-xs font-semibold text-neutral-600 dark:text-gray-300">
                      Gêneros (múltipla seleção)
                    </span>
                    <div className="flex flex-wrap gap-2">
                      {facets.genres.map((genre) => {
                        const isSelected = filters.genres.includes(genre);
                        return (
                          <button
                            key={genre}
                            type="button"
                            aria-pressed={isSelected}
                            onClick={() =>
                              setFilters((prev) => ({
                                ...prev,
                                genres: toggleStringInList(prev.genres, genre),
                              }))
                            }
                            className={`h-8 px-3 rounded-lg text-xs font-medium border transition-colors cursor-pointer whitespace-nowrap ${
                              isSelected
                                ? 'bg-neutral-900 text-white border-neutral-900 dark:bg-white dark:text-neutral-950 dark:border-white'
                                : 'bg-neutral-50 text-neutral-700 border-neutral-200 hover:border-neutral-400 dark:bg-[#121419] dark:text-gray-300 dark:border-white/[0.08] dark:hover:border-white/25'
                            }`}
                          >
                            {genre}
                          </button>
                        );
                      })}
                    </div>
                  </div>

                  {/* Bottom panel row: Watchlist switch + reset */}
                  <div className="pt-4 border-t border-neutral-200/80 dark:border-white/[0.06] flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                    <div className="flex items-center gap-3">
                      <button
                        type="button"
                        role="switch"
                        aria-checked={filters.onlyWatchlist}
                        aria-label="Filtrar apenas títulos da minha lista"
                        onClick={() =>
                          updateFilter('onlyWatchlist', !filters.onlyWatchlist)
                        }
                        className={`relative h-6 w-11 rounded-full transition-colors cursor-pointer shrink-0 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-rose-500 ${
                          filters.onlyWatchlist
                            ? 'bg-rose-600'
                            : 'bg-neutral-300 dark:bg-white/15'
                        }`}
                      >
                        <span
                          className={`block size-4 rounded-full bg-white shadow-sm transition-transform ${
                            filters.onlyWatchlist
                              ? 'translate-x-6'
                              : 'translate-x-1'
                          }`}
                        />
                      </button>
                      <span className="inline-flex items-center gap-1.5 text-sm text-neutral-800 dark:text-gray-200">
                        <Bookmark size={14} aria-hidden="true" />
                        <span>
                          Apenas minha lista ({watchlistIds.length})
                        </span>
                      </span>
                    </div>

                    <div className="flex items-center justify-between sm:justify-end gap-4">
                      <span className="text-xs text-neutral-500 dark:text-gray-400 tabular-nums">
                        {filteredTitles.length}{' '}
                        {filteredTitles.length === 1
                          ? 'resultado'
                          : 'resultados'}
                      </span>
                      <button
                        type="button"
                        onClick={resetAllFilters}
                        disabled={!hasAnyCriteria}
                        className="inline-flex items-center gap-1.5 text-xs font-medium text-neutral-700 hover:text-neutral-950 disabled:text-neutral-400 dark:text-gray-300 dark:hover:text-white dark:disabled:text-gray-600 transition-colors cursor-pointer disabled:cursor-not-allowed"
                      >
                        <RotateCcw size={13} aria-hidden="true" />
                        <span>Limpar filtros</span>
                      </button>
                    </div>
                  </div>
                </div>
              </motion.div>
            )}
          </AnimatePresence>

          {/* Removable active filter chips */}
          {activeChips.length > 0 && (
            <div className="flex flex-wrap items-center gap-2 pt-0.5">
              {activeChips.map((chip) => (
                <button
                  key={chip.key}
                  type="button"
                  onClick={() => removeChip(chip)}
                  aria-label={`Remover filtro ${chip.label}`}
                  className="inline-flex items-center gap-1.5 h-7 pl-2.5 pr-2 rounded-md text-xs font-medium bg-neutral-200/80 hover:bg-neutral-300/80 text-neutral-900 dark:bg-white/[0.08] dark:hover:bg-white/[0.14] dark:text-gray-100 transition-colors cursor-pointer"
                >
                  <span>{chip.label}</span>
                  <X size={12} aria-hidden="true" />
                </button>
              ))}
              <button
                type="button"
                onClick={resetAllFilters}
                className="text-xs font-medium text-rose-600 hover:text-rose-500 dark:text-rose-400 dark:hover:text-rose-300 px-1.5 py-1 cursor-pointer transition-colors"
              >
                Limpar tudo
              </button>
            </div>
          )}
        </div>

        {/* Results Grid — minimum 2 cards, progressive +1 per breakpoint up to 6 */}
        {filteredTitles.length === 0 ? (
          <div className="rounded-2xl border border-neutral-200 dark:border-white/[0.08] bg-white dark:bg-[#181A20] px-6 py-16 text-center space-y-4">
            <div className="mx-auto size-11 rounded-full bg-neutral-100 dark:bg-white/[0.06] flex items-center justify-center text-neutral-500 dark:text-gray-400">
              <SearchX size={20} aria-hidden="true" />
            </div>
            <div className="space-y-1 max-w-md mx-auto">
              <p className="text-base font-semibold text-neutral-950 dark:text-white">
                {filters.onlyWatchlist && watchlistIds.length === 0
                  ? 'Sua lista está vazia por enquanto'
                  : 'Nenhum título corresponde aos filtros'}
              </p>
              <p className="text-sm text-neutral-600 dark:text-gray-400">
                {filters.onlyWatchlist && watchlistIds.length === 0
                  ? 'Salve filmes, séries ou documentários abrindo qualquer capa e clicando em “Salvar na lista”.'
                  : 'Tente remover algum filtro, ampliar o período de lançamento ou buscar por outro termo.'}
              </p>
            </div>
            <button
              type="button"
              onClick={resetAllFilters}
              className="h-10 px-5 rounded-lg bg-rose-600 hover:bg-rose-500 text-white text-sm font-medium transition-colors cursor-pointer"
            >
              Limpar todos os filtros
            </button>
          </div>
        ) : (
          <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5 2xl:grid-cols-6 gap-3 sm:gap-4 lg:gap-5">
            {filteredTitles.map((media) => (
              <MultiCardItem
                key={media.id}
                card={{
                  id: media.id,
                  mediaId: media.id,
                  title: media.title,
                  imageSrc: media.posterSrc ?? media.imageSrc,
                  imageAlt: media.imageAlt,
                  selection: {
                    section: formatMediaKindLabel(media.kind),
                    item: media.title,
                    desc: media.synopsis,
                  },
                  accentTone: media.accentTone,
                }}
                meta={`${formatMediaKindLabel(media.kind)} · ${media.year} · ★ ${media.rating}`}
                isSaved={watchlistIds.includes(media.id)}
                cardClassName="bg-white dark:bg-[#151820] border-neutral-200/90 dark:border-white/[0.08] hover:border-neutral-400/80 dark:hover:border-white/25"
                titleClassName="text-neutral-900 dark:text-gray-100"
                onSelect={() => onSelectMedia(media)}
                onCardClick={() => onSelectMedia(media)}
                onToggleWatchlist={onToggleWatchlist}
              />
            ))}
          </div>
        )}
      </section>
    </main>
  );
}
