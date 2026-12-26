import { CATALOG_TITLES } from './catalog';
import { formatMediaKindLabel } from '../utils/catalogHelpers';
import type {
  CarouselBandTone,
  MultiCarouselSectionData,
} from '../utils/multiCarouselHelpers';

function buildSection(config: {
  id: MultiCarouselSectionData['id'];
  title: string;
  subtitle: string;
  tone: CarouselBandTone;
  seeAllHref: string;
}): MultiCarouselSectionData {
  const cards = CATALOG_TITLES.filter(
    (item) => item.collectionId === config.id,
  ).map((media) => ({
    id: media.id,
    mediaId: media.id,
    title: media.title,
    imageSrc: media.posterSrc ?? media.imageSrc,
    imageAlt: media.imageAlt,
    selection: {
      section:
        media.kind === 'serie'
          ? 'Séries'
          : media.kind === 'documentario'
            ? 'Novidades'
            : 'Filmes',
      item: media.title,
      desc: `${formatMediaKindLabel(media.kind)} · ${media.year} · ${media.genre}`,
    },
    accentTone: media.accentTone,
  }));

  return {
    id: config.id,
    title: config.title,
    subtitle: config.subtitle,
    tone: config.tone,
    seeAllHref: config.seeAllHref,
    cards,
  };
}

export const MULTI_CAROUSEL_SECTIONS: MultiCarouselSectionData[] = [
  buildSection({
    id: 'filmes-em-alta',
    title: 'Filmes em alta',
    subtitle: 'Destaques de suspense, ficção científica e drama no catálogo.',
    tone: 'soft',
    seeAllHref: '#colecao-filmes-em-alta',
  }),
  buildSection({
    id: 'series-originais',
    title: 'Séries originais',
    subtitle: 'Temporadas exclusivas e minisséries para maratonar hoje.',
    tone: 'contrast',
    seeAllHref: '#colecao-series-originais',
  }),
  buildSection({
    id: 'lancamentos-e-docs',
    title: 'Lançamentos e documentários',
    subtitle: 'Estreias da semana e histórias reais filmadas ao redor do mundo.',
    tone: 'surface',
    seeAllHref: '#colecao-lancamentos-e-docs',
  }),
];
