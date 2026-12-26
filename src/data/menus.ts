import type { LucideIcon } from 'lucide-react';
import {
  Award,
  Bookmark,
  Clapperboard,
  Clock,
  Compass,
  Flame,
  Heart,
  History,
  Layers,
  ListChecks,
  Rocket,
  ShieldAlert,
  Sparkles,
  Tv,
  Video,
} from 'lucide-react';
import type { MenuItemData, SubMenuItemData } from '../utils/menuHelpers';

export interface SubMenuItem extends SubMenuItemData {
  icon: LucideIcon;
}

export interface MenuItem extends MenuItemData {
  subMenu?: SubMenuItem[];
}

// Minimalist CineArco film-aperture emblem rendered as crisp inline SVG data URL
export const BRAND_LOGO =
  'data:image/svg+xml;utf8,' +
  encodeURIComponent(
    `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 64 64" fill="none">
      <rect width="64" height="64" rx="16" fill="#DC2626"/>
      <path d="M20 44C20 30.745 27.611 20 37 20C40.7 20 44.1 21.6 46.8 24.3" stroke="white" stroke-width="4.5" stroke-linecap="round"/>
      <path d="M27 27.5L43 36.5L27 45.5V27.5Z" fill="white"/>
    </svg>`,
  );

export const MENUS: MenuItem[] = [
  {
    name: 'Filmes',
    subMenuHeading: ['Catálogo', 'Seleção'],
    subMenu: [
      {
        name: 'Lançamentos',
        desc: 'Estreias recentes',
        icon: Sparkles,
      },
      {
        name: 'Mais assistidos',
        desc: 'Populares agora',
        icon: Flame,
      },
      {
        name: 'Premiados',
        desc: 'Destaques de festivais',
        icon: Award,
      },
      {
        name: 'Clássicos',
        desc: 'Obras essenciais',
        icon: History,
      },
    ],
    gridCols: 2,
  },
  {
    name: 'Séries',
    subMenuHeading: ['Explorar', 'Formatos', 'Temas'],
    subMenu: [
      {
        name: 'Originais',
        desc: 'Produções exclusivas',
        icon: Tv,
      },
      {
        name: 'Minisséries',
        desc: 'Histórias fechadas',
        icon: Layers,
      },
      {
        name: 'Em alta',
        desc: 'Top da semana',
        icon: Flame,
      },
      {
        name: 'Documentários',
        desc: 'Histórias reais',
        icon: Video,
      },
      {
        name: 'Ficção Científica',
        desc: 'Futuro e cosmos',
        icon: Rocket,
      },
      {
        name: 'Thriller',
        desc: 'Suspense e mistério',
        icon: ShieldAlert,
      },
    ],
    gridCols: 3,
  },
  {
    name: 'Catálogo',
  },
  {
    name: 'Listas',
    subMenu: [
      {
        name: 'Minha lista',
        desc: 'Títulos salvos por você',
        icon: Bookmark,
      },
      {
        name: 'Continuar assistindo',
        desc: 'Retome onde parou',
        icon: Clock,
      },
      {
        name: 'Curadoria do editor',
        desc: 'Escolhas da semana',
        icon: ListChecks,
      },
    ],
    gridCols: 1,
  },
  {
    name: 'Gêneros',
    subMenuHeading: ['Favoritos', 'Atmosfera'],
    subMenu: [
      {
        name: 'Ação',
        desc: 'Ritmo e aventura',
        icon: Compass,
      },
      {
        name: 'Drama',
        desc: 'Narrativas intensas',
        icon: Clapperboard,
      },
      {
        name: 'Romance',
        desc: 'Encontros marcantes',
        icon: Heart,
      },
      {
        name: 'Ficção Científica',
        desc: 'Novos horizontes',
        icon: Rocket,
      },
      {
        name: 'Todos os gêneros',
        desc: 'Ver coleções e estilos',
        icon: Layers,
      },
    ],
    gridCols: 2,
  },
  {
    name: 'Novidades',
  },
  {
    name: 'Planos',
  },
];
