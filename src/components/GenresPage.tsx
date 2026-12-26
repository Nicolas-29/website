import { useMemo } from 'react';
import { ArrowLeft, ArrowUpRight, Star } from 'lucide-react';
import {
  formatMediaKindLabel,
  type MediaTitle,
} from '../utils/catalogHelpers';
import { buildGenreSummaries } from '../utils/sitePagesHelpers';

interface GenresPageProps {
  titles: MediaTitle[];
  onBack: () => void;
  onSelectGenre: (genre: string) => void;
  onSelectMedia: (media: MediaTitle) => void;
  onOpenCollection: (collection: {
    id: string;
    title: string;
    subtitle: string;
    tag: string;
  }) => void;
}

const CURATED_COLLECTIONS = [
  {
    id: 'premiados',
    title: 'Premiados de festivais',
    subtitle: 'Obras reconhecidas pela crítica internacional e fotografia marcante.',
    tag: 'premiado',
    backdrop: '/src/assets/images/cine_noir_detective_1798316551074.jpg',
  },
  {
    id: 'originais',
    title: 'Originais CineArco',
    subtitle: 'Séries e produções exclusivas desenvolvidas para o catálogo.',
    tag: 'original',
    backdrop: '/src/assets/images/cine_scifi_horizon_1798316551563.jpg',
  },
  {
    id: 'classicos',
    title: 'Para ver e rever',
    subtitle: 'Histórias atemporais e atmosferas acolhedoras da curadoria.',
    tag: 'classico',
    backdrop: '/src/assets/images/cine_retro_tokyo_1798316552884.jpg',
  },
];

const GENRE_BACKDROPS: Record<string, { src: string; alt: string }> = {
  Drama: {
    src: '/src/assets/images/cine_coastal_drama_1798316552668.jpg',
    alt: 'Falésias costeiras sob neblina suave ao entardecer',
  },
  'Ficção Científica': {
    src: '/src/assets/images/cine_scifi_horizon_1798316551563.jpg',
    alt: 'Astronauta observando planeta com anéis no horizonte',
  },
  Thriller: {
    src: '/src/assets/images/cine_noir_detective_1798316551074.jpg',
    alt: 'Vielas molhadas em Lisboa iluminadas por lampiões à noite',
  },
  'Ação': {
    src: '/src/assets/images/cine_alpine_heist_1798316552722.jpg',
    alt: 'Estrada alpina coberta de neve ao anoitecer',
  },
  Romance: {
    src: '/src/assets/images/cine_retro_tokyo_1798316552884.jpg',
    alt: 'Balcão iluminado por lanternas em beco chuvoso',
  },
  Aventura: {
    src: '/src/assets/images/cine_desert_odyssey_1798316552371.jpg',
    alt: 'Comboio atravessando dunas de areia sob lua crescente',
  },
};

export default function GenresPage({
  titles,
  onBack,
  onSelectGenre,
  onSelectMedia,
  onOpenCollection,
}: GenresPageProps) {
  const genres = useMemo(() => buildGenreSummaries(titles), [titles]);

  return (
    <main className="pt-16 flex-1 min-h-[calc(100vh-4rem)] bg-[#F8F9FB] dark:bg-[#0D0E12] transition-colors duration-300">
      <div className="max-w-7xl 2xl:max-w-[1440px] mx-auto px-4 sm:px-6 lg:px-8 py-10 sm:py-14 space-y-14">
        <section className="space-y-4">
          <button
            type="button"
            onClick={onBack}
            className="inline-flex items-center gap-2 text-sm font-medium text-neutral-600 hover:text-neutral-950 dark:text-gray-400 dark:hover:text-white transition-colors cursor-pointer py-1"
          >
            <ArrowLeft size={16} aria-hidden="true" />
            <span>Voltar ao início</span>
          </button>

          <div className="space-y-2 max-w-2xl">
            <p className="text-xs font-medium text-neutral-500 dark:text-gray-400 tabular-nums">
              Explorar · {genres.length} gêneros · {titles.length} títulos
            </p>
            <h1 className="text-3xl sm:text-4xl font-semibold tracking-tight text-neutral-950 dark:text-white">
              Gêneros e coleções
            </h1>
            <p className="text-[15px] leading-relaxed text-neutral-600 dark:text-gray-400">
              Navegue pelo clima e estilo que você procura ou mergulhe em nossas seleções temáticas.
            </p>
          </div>
        </section>

        {/* Visual Genre Grid */}
        <section className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
          {genres.map((entry) => {
            const backdrop = GENRE_BACKDROPS[entry.genre] ?? {
              src: entry.featuredTitle.imageSrc,
              alt: entry.featuredTitle.imageAlt,
            };
            return (
              <div
                key={entry.genre}
                className="group relative rounded-2xl overflow-hidden bg-[#111319] border border-neutral-200/60 dark:border-white/[0.08] flex flex-col justify-end min-h-[248px]"
              >
                <img
                  src={backdrop.src}
                  alt={backdrop.alt}
                  referrerPolicy="no-referrer"
                  className="absolute inset-0 h-full w-full object-cover transition-transform duration-500 group-hover:scale-105"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-black/95 via-black/68 to-black/28" />

                <div className="relative z-10 p-6 space-y-3">
                  <div className="flex items-center justify-between gap-2 text-xs text-slate-200 tabular-nums">
                    <span>
                      {entry.count} {entry.count === 1 ? 'título' : 'títulos'} ·{' '}
                      {entry.kinds.map(formatMediaKindLabel).join(', ')}
                    </span>
                    <span className="inline-flex items-center gap-1 text-amber-300 font-medium">
                      <Star size={12} fill="currentColor" aria-hidden="true" />
                      {entry.averageRating}
                    </span>
                  </div>

                  <div className="space-y-1">
                    <h2 className="text-2xl font-semibold tracking-tight text-white">
                      {entry.genre}
                    </h2>
                    <p className="text-sm text-slate-200/95 leading-snug">
                      {entry.description}
                    </p>
                  </div>

                  <div className="pt-1 flex flex-wrap items-center justify-between gap-3">
                    <button
                      type="button"
                      onClick={() => onSelectGenre(entry.genre)}
                      className="h-9 px-4 rounded-lg bg-white text-neutral-950 hover:bg-neutral-200 text-xs font-semibold inline-flex items-center gap-1.5 transition-colors cursor-pointer"
                    >
                      <span>Explorar gênero</span>
                      <ArrowUpRight size={14} aria-hidden="true" />
                    </button>
                    <button
                      type="button"
                      onClick={() => onSelectMedia(entry.featuredTitle)}
                      className="text-xs text-slate-200 hover:text-white underline underline-offset-4 transition-colors cursor-pointer truncate max-w-[200px]"
                    >
                      {entry.featuredTitle.title}
                    </button>
                  </div>
                </div>
              </div>
            );
          })}
        </section>

        {/* Curated Collections */}
        <section className="space-y-6">
          <div className="space-y-1">
            <h2 className="text-2xl font-semibold tracking-tight text-neutral-950 dark:text-white">
              Coleções editoriais
            </h2>
            <p className="text-sm text-neutral-600 dark:text-gray-400">
              Recortes especiais organizados pela equipe do CineArco.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
            {CURATED_COLLECTIONS.map((collection) => (
              <button
                key={collection.id}
                type="button"
                onClick={() => onOpenCollection(collection)}
                className="group text-left rounded-2xl overflow-hidden bg-white dark:bg-[#14171F] border border-neutral-200/90 dark:border-white/[0.08] hover:border-neutral-400 dark:hover:border-white/25 transition-colors cursor-pointer flex flex-col"
              >
                <div className="aspect-[16/9] w-full overflow-hidden bg-neutral-900">
                  <img
                    src={collection.backdrop}
                    alt={collection.title}
                    referrerPolicy="no-referrer"
                    className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-105"
                  />
                </div>
                <div className="p-5 space-y-1.5 flex-1">
                  <div className="flex items-center justify-between gap-2">
                    <h3 className="text-lg font-semibold text-neutral-950 dark:text-white">
                      {collection.title}
                    </h3>
                    <ArrowUpRight
                      size={16}
                      aria-hidden="true"
                      className="text-neutral-400 group-hover:text-rose-500 transition-colors shrink-0"
                    />
                  </div>
                  <p className="text-sm leading-relaxed text-neutral-600 dark:text-gray-400">
                    {collection.subtitle}
                  </p>
                </div>
              </button>
            ))}
          </div>
        </section>
      </div>
    </main>
  );
}
