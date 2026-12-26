import type { MediaTitle } from './catalogHelpers';

export interface EpisodeItem {
  id: string;
  seasonNumber: number;
  episodeNumber: number;
  title: string;
  duration: string;
  airDate: string;
  synopsis: string;
  thumbnailSrc: string;
  thumbnailAlt: string;
}

export interface SeasonData {
  number: number;
  label: string;
  year: number;
  episodes: EpisodeItem[];
}

export interface MediaComment {
  id: string;
  author: string;
  avatarInitials: string;
  rating: number; // 1 to 5
  text: string;
  createdAtLabel: string;
  likes: number;
  likedByUser?: boolean;
  isUserComment?: boolean;
}

export interface MediaTechnicalDetails {
  ageRating: string;
  originalLanguage: string;
  audioOptions: string;
  subtitles: string;
  videoQuality: string;
  country: string;
  studio: string;
  awards: string[];
  castList: string[];
  moodKeywords: string[];
}

export const WATCHED_EPISODES_STORAGE_KEY = 'cinearco_watched_episodes_v1';
export const MEDIA_COMMENTS_STORAGE_KEY = 'cinearco_media_comments_v1';

const GENRE_EPISODE_BLUEPRINTS: Record<
  string,
  Array<{ title: string; synopsis: string; duration: string }>
> = {
  'Ficção Científica': [
    {
      title: 'Sinal Residual',
      synopsis:
        'Uma leitura anômala durante a madrugada força a equipe a reconsiderar os parâmetros da missão.',
      duration: '52 min',
    },
    {
      title: 'Horizonte de Eventos',
      synopsis:
        'Os primeiros testes de campo revelam uma falha silenciosa nos registros de telemetria.',
      duration: '49 min',
    },
    {
      title: 'Espectro Frio',
      synopsis:
        'Sem contato com a base principal, duas tripulantes precisam atravessar o setor externo antes da tempestade.',
      duration: '54 min',
    },
    {
      title: 'Deriva Controlada',
      synopsis:
        'Um arquivo de áudio recuperado aponta que outra expedição esteve na área anos antes.',
      duration: '47 min',
    },
    {
      title: 'Linha de Sombra',
      synopsis:
        'Divergências éticas dividem a liderança quando o prazo de retorno é encurtado.',
      duration: '56 min',
    },
    {
      title: 'Ponto de Equilíbrio',
      synopsis:
        'Uma transmissão incompleta obriga a equipe a escolher entre segurança imediata e descoberta científica.',
      duration: '58 min',
    },
  ],
  Drama: [
    {
      title: 'Casa Aberta',
      synopsis:
        'Um encontro inesperado reabre conversas adiadas há anos e altera a rotina do bairro.',
      duration: '46 min',
    },
    {
      title: 'Maré Baixa',
      synopsis:
        'Entre silêncios e lembranças, cada personagem busca uma forma discreta de recomeçar.',
      duration: '48 min',
    },
    {
      title: 'Cartas não enviadas',
      synopsis:
        'Pequenos objetos guardados trazem à tona escolhas feitas em uma noite de inverno.',
      duration: '51 min',
    },
    {
      title: 'Hora Cinzenta',
      synopsis:
        'Uma mudança repentina nos planos testa a confiança construída ao longo da estação.',
      duration: '45 min',
    },
    {
      title: 'O Mesmo Balcão',
      synopsis:
        'Três histórias paralelas se cruzam em um mesmo lugar durante a madrugada.',
      duration: '50 min',
    },
    {
      title: 'Travessia',
      synopsis:
        'A temporada se encerra com uma decisão silenciosa que redefine o rumo de todos.',
      duration: '55 min',
    },
  ],
  Thriller: [
    {
      title: 'Arquivo Zero',
      synopsis:
        'Uma fita catalogada por engano contém um detalhe ignorado no relatório oficial.',
      duration: '50 min',
    },
    {
      title: 'A Segunda Testemunha',
      synopsis:
        'O depoimento de um morador local contradiz todas as datas registradas no processo.',
      duration: '48 min',
    },
    {
      title: 'Chuva no Cais',
      synopsis:
        'A investigação avança para a zona portuária, onde uma pista antiga volta à superfície.',
      duration: '53 min',
    },
    {
      title: 'Intervalo Curto',
      synopsis:
        'Uma queda de energia apaga os registros de acesso e coloca toda a equipe sob suspeita.',
      duration: '49 min',
    },
    {
      title: 'Rota Alternativa',
      synopsis:
        'Seguir o rastro financeiro leva o caso muito mais perto da administração central.',
      duration: '54 min',
    },
    {
      title: 'Última Página',
      synopsis:
        'As peças se encaixam em uma revelação final que exige sacrifícios difíceis.',
      duration: '59 min',
    },
  ],
  Aventura: [
    {
      title: 'Mapa em Branco',
      synopsis:
        'A expedição parte ao entardecer levando equipamentos calibrados para condições extremas.',
      duration: '44 min',
    },
    {
      title: 'Céu de Areia',
      synopsis:
        'Ventos fortes desviam o comboio da rota prevista e revelam um vale inexplorado.',
      duration: '47 min',
    },
    {
      title: 'Meridiano',
      synopsis:
        'O grupo monta acampamento sob o céu mais limpo da jornada para captar imagens inéditas.',
      duration: '46 min',
    },
    {
      title: 'Retorno ao Leste',
      synopsis:
        'Com o estoque no limite, cada quilômetro exige cooperação total entre os guias.',
      duration: '52 min',
    },
  ],
  Romance: [
    {
      title: 'Primeiro Turno',
      synopsis:
        'Uma conversa breve à meia-noite inaugura uma rotina inesperada em meio à cidade chuvosa.',
      duration: '42 min',
    },
    {
      title: 'Som das Lanternas',
      synopsis:
        'Pequenos gestos transformam encontros casuais no ponto alto da semana.',
      duration: '45 min',
    },
    {
      title: 'Mesa do Canto',
      synopsis:
        'Um imprevisto altera os planos de viagem e abre espaço para uma confissão sincera.',
      duration: '44 min',
    },
    {
      title: 'Antes do Amanhecer',
      synopsis:
        'O encerramento da estação aproxima o momento de decidir entre ficar ou partir.',
      duration: '49 min',
    },
  ],
};

const FALLBACK_BLUEPRINTS = GENRE_EPISODE_BLUEPRINTS.Drama;

const MONTHS_PT = [
  'jan',
  'fev',
  'mar',
  'abr',
  'mai',
  'jun',
  'jul',
  'ago',
  'set',
  'out',
  'nov',
  'dez',
];

function simpleHash(input: string): number {
  let hash = 0;
  for (let i = 0; i < input.length; i += 1) {
    hash = (hash * 31 + input.charCodeAt(i)) >>> 0;
  }
  return hash;
}

export function isEpisodicMedia(media: Pick<MediaTitle, 'kind' | 'durationOrSeasons'>): boolean {
  if (media.kind === 'serie') return true;
  return /temporada|minissérie|ep\./i.test(media.durationOrSeasons);
}

export function parseSeasonAndEpisodeCounts(durationOrSeasons: string): {
  seasonCount: number;
  episodesPerSeason: number;
} {
  const miniMatch = durationOrSeasons.match(/(\d+)\s*ep\.?/i);
  if (miniMatch) {
    const epCount = Math.max(1, Number.parseInt(miniMatch[1], 10));
    return { seasonCount: 1, episodesPerSeason: epCount };
  }

  const seasonMatch = durationOrSeasons.match(/(\d+)\s*temporada/i);
  if (seasonMatch) {
    const seasonCount = Math.max(1, Math.min(4, Number.parseInt(seasonMatch[1], 10)));
    return { seasonCount, episodesPerSeason: seasonCount === 1 ? 6 : 5 };
  }

  return { seasonCount: 1, episodesPerSeason: 4 };
}

export function buildEpisodesForMedia(media: MediaTitle): SeasonData[] {
  if (!isEpisodicMedia(media)) return [];

  const { seasonCount, episodesPerSeason } = parseSeasonAndEpisodeCounts(
    media.durationOrSeasons,
  );
  const templates =
    GENRE_EPISODE_BLUEPRINTS[media.genre] ?? FALLBACK_BLUEPRINTS;
  const seed = simpleHash(media.id);

  const seasons: SeasonData[] = [];
  for (let s = 1; s <= seasonCount; s += 1) {
    const seasonYear = media.year - (seasonCount - s);
    const episodes: EpisodeItem[] = [];

    for (let e = 1; e <= episodesPerSeason; e += 1) {
      const tpl = templates[(seed + s * 2 + e - 1) % templates.length];
      const day = String(6 + ((e * 7) % 21)).padStart(2, '0');
      const month = MONTHS_PT[(seed + s + e) % MONTHS_PT.length];

      episodes.push({
        id: `${media.id}-s${s}e${e}`,
        seasonNumber: s,
        episodeNumber: e,
        title: s > 1 ? `${tpl.title} (Parte ${s})` : tpl.title,
        duration: tpl.duration,
        airDate: `${day} ${month} ${seasonYear}`,
        synopsis: tpl.synopsis,
        thumbnailSrc: media.imageSrc,
        thumbnailAlt: `Cena do episódio ${e} de ${media.title}`,
      });
    }

    seasons.push({
      number: s,
      label: `Temporada ${s}`,
      year: seasonYear,
      episodes,
    });
  }

  return seasons;
}

export function buildTechnicalDetails(media: MediaTitle): MediaTechnicalDetails {
  const ageMap: Record<string, string> = {
    Thriller: '16 anos',
    'Ação': '14 anos',
    'Ficção Científica': '12 anos',
    Drama: '12 anos',
    Romance: '10 anos',
    Aventura: '10 anos',
  };

  const countryMap: Record<string, string> = {
    'noite-em-alfama': 'Portugal / Brasil',
    'lanternas-da-chuva': 'Japão',
    'balcao-da-meia-noite': 'Japão',
    'passagem-do-norte': 'Suíça / França',
    'estrada-de-inverno': 'Áustria / Alemanha',
    'rota-das-dunas': 'Marrocos / Brasil',
    'areia-e-silencio': 'Chile / Portugal',
  };

  const awardPool = [
    'Seleção Oficial · Mostra Atlântica 2026',
    'Melhor Fotografia · Prêmio Horizonte',
    'Escolha da Crítica · CineArco',
    'Melhor Direção de Arte',
  ];

  const awards: string[] = [];
  if (media.tags.includes('premiado')) {
    awards.push(awardPool[simpleHash(media.id) % awardPool.length]);
    awards.push(awardPool[(simpleHash(media.id) + 1) % awardPool.length]);
  } else if (media.tags.includes('editor')) {
    awards.push('Destaque da Curadoria Editorial');
  } else if (media.tags.includes('original')) {
    awards.push('Produção Original CineArco');
  }

  const moodMap: Record<string, string[]> = {
    Thriller: ['Atmosférico', 'Investigativo', 'Tenso'],
    'Ficção Científica': ['Contemplativo', 'Visual', 'Futurista'],
    Drama: ['Intimista', 'Sensível', 'Marcante'],
    'Ação': ['Intenso', 'Dinâmico', 'Eletrizante'],
    Romance: ['Poético', 'Acolhedor', 'Nostálgico'],
    Aventura: ['Épico', 'Exploratório', 'Envolvente'],
  };

  const castList = media.cast
    .split(',')
    .map((entry) => entry.trim())
    .filter(Boolean);

  return {
    ageRating: ageMap[media.genre] ?? '12 anos',
    originalLanguage:
      countryMap[media.id]?.includes('Japão') ? 'Japonês' : 'Português',
    audioOptions: 'Português (5.1) · Original (Dolby Atmos)',
    subtitles: 'Português, Inglês, Espanhol',
    videoQuality: media.year >= 2025 ? '4K Ultra HD · HDR10' : 'Full HD 1080p',
    country: countryMap[media.id] ?? 'Brasil / Portugal',
    studio: media.tags.includes('original')
      ? 'CineArco Originals'
      : 'Estúdio Atlântico Filmes',
    awards,
    castList,
    moodKeywords: moodMap[media.genre] ?? ['Envolvente', 'Original'],
  };
}

export function getInitials(name: string): string {
  const parts = name.trim().split(/\s+/).filter(Boolean);
  if (parts.length === 0) return 'CA';
  if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase();
  return `${parts[0][0]}${parts[parts.length - 1][0]}`.toUpperCase();
}

export function buildSeedComments(media: MediaTitle): MediaComment[] {
  const names = [
    'Mariana Oliveira',
    'Lucas Ribeiro',
    'Fernanda Costa',
    'Rafael Santos',
    'Beatriz Almeida',
    'Thiago Mendes',
  ];
  const templates = [
    `Fotografia impecável e ritmo envolvente do começo ao fim. ${media.title} prende atenção nos detalhes silenciosos.`,
    `A direção de ${media.director} cria uma atmosfera muito autêntica. Vi sem pausar e já coloquei na minha lista de favoritos.`,
    `Trilha sonora discreta na medida certa e ótimas atuações. Recomendo assistir com calma e tela cheia.`,
    `Fui sem muita expectativa e me surpreendi com a construção da história. Um dos destaques de ${media.year}.`,
  ];

  const seed = simpleHash(media.id);
  const dates = ['Há 2 dias', 'Há 5 dias', 'Há 2 semanas', 'Há 1 mês'];
  const ratings = [5, 5, 4, 5];

  return [0, 1, 2].map((index) => {
    const author = names[(seed + index * 2) % names.length];
    return {
      id: `seed-${media.id}-${index}`,
      author,
      avatarInitials: getInitials(author),
      rating: ratings[(seed + index) % ratings.length],
      text: templates[(seed + index) % templates.length],
      createdAtLabel: dates[index],
      likes: 6 + ((seed + index * 9) % 28),
      likedByUser: false,
      isUserComment: false,
    };
  });
}

export function getRelatedTitles(
  current: MediaTitle,
  allTitles: MediaTitle[],
  limit = 6,
): MediaTitle[] {
  return allTitles
    .filter((candidate) => candidate.id !== current.id)
    .map((candidate) => {
      let score = 0;
      if (candidate.genre === current.genre) score += 4;
      if (candidate.kind === current.kind) score += 2;
      if (candidate.collectionId === current.collectionId) score += 1;
      for (const tag of candidate.tags) {
        if (current.tags.includes(tag)) score += 1;
      }
      return {
        candidate,
        score,
        rating: Number.parseFloat(candidate.rating) || 0,
      };
    })
    .sort((a, b) => b.score - a.score || b.rating - a.rating)
    .slice(0, limit)
    .map((entry) => entry.candidate);
}

export function toggleWatchedEpisode(
  watchedIds: string[],
  episodeId: string,
): string[] {
  if (watchedIds.includes(episodeId)) {
    return watchedIds.filter((id) => id !== episodeId);
  }
  return [...watchedIds, episodeId];
}

export function calculateSeasonProgress(
  episodes: EpisodeItem[],
  watchedIds: string[],
): { watched: number; total: number; percent: number } {
  const total = episodes.length;
  if (total === 0) return { watched: 0, total: 0, percent: 0 };
  const watched = episodes.filter((ep) => watchedIds.includes(ep.id)).length;
  const percent = Math.round((watched / total) * 100);
  return { watched, total, percent };
}

export function calculateCommentAverage(comments: MediaComment[]): number {
  if (comments.length === 0) return 0;
  const sum = comments.reduce((acc, comment) => acc + comment.rating, 0);
  return Math.round((sum / comments.length) * 10) / 10;
}

export function toggleCommentLike(
  comments: MediaComment[],
  commentId: string,
): MediaComment[] {
  return comments.map((comment) => {
    if (comment.id !== commentId) return comment;
    const nextLiked = !comment.likedByUser;
    return {
      ...comment,
      likedByUser: nextLiked,
      likes: Math.max(0, comment.likes + (nextLiked ? 1 : -1)),
    };
  });
}

export function loadWatchedEpisodesMap(): Record<string, string[]> {
  try {
    const raw = window.localStorage.getItem(WATCHED_EPISODES_STORAGE_KEY);
    if (!raw) return {};
    const parsed: unknown = JSON.parse(raw);
    if (!parsed || typeof parsed !== 'object') return {};
    const result: Record<string, string[]> = {};
    for (const [key, value] of Object.entries(parsed as Record<string, unknown>)) {
      if (Array.isArray(value)) {
        result[key] = value.filter((v): v is string => typeof v === 'string');
      }
    }
    return result;
  } catch {
    return {};
  }
}

export function saveWatchedEpisodesMap(map: Record<string, string[]>): void {
  try {
    window.localStorage.setItem(WATCHED_EPISODES_STORAGE_KEY, JSON.stringify(map));
  } catch {
    // Ignore storage errors
  }
}

export function loadCommentsMap(): Record<string, MediaComment[]> {
  try {
    const raw = window.localStorage.getItem(MEDIA_COMMENTS_STORAGE_KEY);
    if (!raw) return {};
    const parsed: unknown = JSON.parse(raw);
    if (!parsed || typeof parsed !== 'object') return {};
    return parsed as Record<string, MediaComment[]>;
  } catch {
    return {};
  }
}

export function saveCommentsMap(map: Record<string, MediaComment[]>): void {
  try {
    window.localStorage.setItem(MEDIA_COMMENTS_STORAGE_KEY, JSON.stringify(map));
  } catch {
    // Ignore storage errors
  }
}
