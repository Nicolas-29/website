import { CATALOG_TITLES, HERO_MEDIA_IDS } from './catalog';
import { formatMediaKindLabel } from '../utils/catalogHelpers';
import type { CarouselCardItem } from '../utils/carouselHelpers';

export const HERO_SHOWCASE_CARDS: CarouselCardItem[] = HERO_MEDIA_IDS.map((id) => {
  const media = CATALOG_TITLES.find((item) => item.id === id)!;
  return {
    id: media.id,
    mediaId: media.id,
    title: media.title,
    subtitle: `${formatMediaKindLabel(media.kind)} · ${media.year}`,
    imageSrc: media.posterSrc ?? media.imageSrc,
    imageAlt: media.imageAlt,
    selection: {
      section: media.kind === 'serie' ? 'Séries' : 'Filmes',
      item: media.title,
      desc: media.synopsis,
    },
    accentTone: media.accentTone,
  };
});
