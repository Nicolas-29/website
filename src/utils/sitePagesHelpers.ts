import type { MediaKind, MediaTitle } from './catalogHelpers';
import {
  buildEpisodesForMedia,
  calculateSeasonProgress,
  type MediaComment,
} from './mediaDetailHelpers';
import { normalizeSearchText } from './searchHelpers';

export type PageRoute =
  | { view: 'home' }
  | { view: 'catalog'; presetKey?: string }
  | { view: 'detail'; mediaId: string }
  | { view: 'auth'; mode: 'login' | 'signup' }
  | { view: 'mylist'; tab?: 'salvos' | 'andamento' | 'comentarios' }
  | { view: 'news' }
  | { view: 'genres' }
  | { view: 'account'; tab?: 'perfil' | 'preferencias' | 'seguranca' }
  | { view: 'about' }
  | { view: 'help'; focusContact?: boolean }
  | {
      view: 'info';
      section:
        | 'Planos'
        | 'Privacidade'
        | 'Termos de Uso'
        | 'Cookies e Armazenamento';
    }
  | { view: 'not-found'; requested?: string };

export const USER_PREFS_STORAGE_KEY = 'cinearco_user_prefs_v1';
export const REMINDERS_STORAGE_KEY = 'cinearco_release_reminders_v1';
export const SUPPORT_TICKETS_STORAGE_KEY = 'cinearco_support_tickets_v1';

export interface UserPreferences {
  defaultAudio: 'pt-br' | 'original';
  defaultSubtitles: 'pt-br' | 'en' | 'es' | 'off';
  videoQuality: 'auto' | '1080p' | '4k';
  autoplayPreviews: boolean;
  emailDigest: boolean;
}

export const DEFAULT_USER_PREFERENCES: UserPreferences = {
  defaultAudio: 'original',
  defaultSubtitles: 'pt-br',
  videoQuality: '4k',
  autoplayPreviews: true,
  emailDigest: false,
};

export interface GenreSummary {
  genre: string;
  count: number;
  featuredTitle: MediaTitle;
  kinds: MediaKind[];
  description: string;
  averageRating: string;
}

export interface InProgressEntry {
  media: MediaTitle;
  watched: number;
  total: number;
  percent: number;
  isStartedByUser: boolean;
}

export interface UserCommentEntry {
  media: MediaTitle;
  comment: MediaComment;
}

export interface AccountStats {
  watchlistCount: number;
  watchedEpisodesCount: number;
  commentsCount: number;
  remindersCount: number;
}

export interface UpcomingReleaseItem {
  id: string;
  title: string;
  kindLabel: string;
  genre: string;
  releaseDateLabel: string;
  monthGroup: string;
  summary: string;
  backdropSrc: string;
  backdropAlt: string;
}

export interface HelpFaqItem {
  id: string;
  category: 'Conta e acesso' | 'Reprodução' | 'Planos' | 'Privacidade';
  question: string;
  answer: string;
}

export interface SupportTicket {
  id: string;
  name: string;
  email: string;
  topic: string;
  message: string;
  createdAtLabel: string;
}

const GENRE_DESCRIPTIONS: Record<string, string> = {
  Thriller: 'Investigações noturnas, tensão crescente e mistérios urbanos.',
  'Ficção Científica': 'Novos mundos, anomalias cósmicas e dilemas do futuro.',
  Drama: 'Relações humanas intensas contadas no tempo do silêncio.',
  'Ação': 'Ritmo acelerado, estradas extremas e decisões sob pressão.',
  Romance: 'Encontros sutis, memória afetiva e histórias de madrugada.',
  Aventura: 'Travessias por paisagens abertas e expedições memoráveis.',
};

export const UPCOMING_RELEASES: UpcomingReleaseItem[] = [
  {
    id: 'upcoming-farol-do-sul',
    title: 'Farol do Sul',
    kindLabel: 'Série original',
    genre: 'Drama',
    releaseDateLabel: '14 jan 2027',
    monthGroup: 'Janeiro 2027',
    summary:
      'Uma equipe de restauração reabre um farol desativado na costa patagônica e encontra diários perdidos de três gerações.',
    backdropSrc: '/src/assets/images/cine_coastal_drama_1798316552668.jpg',
    backdropAlt: 'Trilha costeira sob neblina suave ao entardecer',
  },
  {
    id: 'upcoming-estacao-nevoa',
    title: 'Estação Névoa',
    kindLabel: 'Filme',
    genre: 'Thriller',
    releaseDateLabel: '28 jan 2027',
    monthGroup: 'Janeiro 2027',
    summary:
      'No último trem noturno antes do fechamento da linha alpina, um jornalista recebe um envelope sem remetente.',
    backdropSrc: '/src/assets/images/cine_alpine_heist_1798316552722.jpg',
    backdropAlt: 'Estrada de montanha coberta de neve ao anoitecer',
  },
  {
    id: 'upcoming-atlas-do-silencio',
    title: 'Atlas do Silêncio',
    kindLabel: 'Documentário',
    genre: 'Aventura',
    releaseDateLabel: '12 fev 2027',
    monthGroup: 'Fevereiro 2027',
    summary:
      'Engenheiros acústicos viajam aos lugares mais silenciosos do planeta para registrar sons que estão desaparecendo.',
    backdropSrc: '/src/assets/images/cine_desert_odyssey_1798316552371.jpg',
    backdropAlt: 'Dunas extensas sob céu crepuscular azul profundo',
  },
  {
    id: 'upcoming-rua-dos-relogios',
    title: 'Rua dos Relógios',
    kindLabel: 'Minissérie · 4 ep.',
    genre: 'Romance',
    releaseDateLabel: '05 mar 2027',
    monthGroup: 'Março 2027',
    summary:
      'Entre uma oficina de relógios antigos e um café que só fecha às quatro, duas vidas voltam a se encontrar após uma década.',
    backdropSrc: '/src/assets/images/cine_retro_tokyo_1798316552884.jpg',
    backdropAlt: 'Fachada acolhedora iluminada por lanternas em noite chuvosa',
  },
];

export const HELP_FAQ_ITEMS: HelpFaqItem[] = [
  {
    id: 'faq-conta-demo',
    category: 'Conta e acesso',
    question: 'Como funciona a conta e o login no CineArco?',
    answer:
      'Você pode criar uma conta com nome, e-mail e senha ou usar a conta de demonstração exibida na tela de entrada. Todo o acesso é gerenciado localmente no seu navegador.',
  },
  {
    id: 'faq-2fa',
    category: 'Conta e acesso',
    question: 'Posso ativar verificação em duas etapas (2FA)?',
    answer:
      'Sim. Contas criadas com e-mail podem ativar ou desativar o código de 6 dígitos na aba Segurança da página Minha Conta.',
  },
  {
    id: 'faq-senha',
    category: 'Conta e acesso',
    question: 'Esqueci minha senha. Como recupero o acesso?',
    answer:
      'Na tela Entrar, clique em “Esqueci minha senha” e informe seu e-mail cadastrado para receber o código de redefinição instantaneamente.',
  },
  {
    id: 'faq-4k',
    category: 'Reprodução',
    question: 'Os filmes e séries suportam 4K Ultra HD e legendas?',
    answer:
      'Títulos lançados a partir de 2025 estão catalogados em 4K Ultra HD · HDR10, com opções de áudio original ou português e legendas em três idiomas.',
  },
  {
    id: 'faq-episodios',
    category: 'Reprodução',
    question: 'Como marco episódios como assistidos?',
    answer:
      'Abra qualquer série ou minissérie, acesse a aba Episódios e clique no marcador ao lado de cada capítulo. Seu progresso aparece automaticamente em Minha Lista.',
  },
  {
    id: 'faq-planos-ciclo',
    category: 'Planos',
    question: 'Qual a diferença entre cobrança mensal e anual?',
    answer:
      'No ciclo anual você obtém 20% de desconto em todos os planos (Essencial, Cinema e Família). Como este é um ambiente demonstrativo, nenhuma cobrança real é efetuada.',
  },
  {
    id: 'faq-planos-troca',
    category: 'Planos',
    question: 'Posso mudar de plano depois?',
    answer:
      'Sim. Basta visitar a página Planos a qualquer momento para comparar recursos e alternar sua seleção sem compromisso.',
  },
  {
    id: 'faq-privacidade-local',
    category: 'Privacidade',
    question: 'Onde ficam salvos meus comentários e minha lista?',
    answer:
      'Todos os dados ficam armazenados exclusivamente no localStorage do seu navegador. Você pode limpar sua lista, comentários ou resetar preferências em Minha Conta > Segurança.',
  },
];

export function buildGenreSummaries(titles: MediaTitle[]): GenreSummary[] {
  const groups = new Map<string, MediaTitle[]>();
  for (const title of titles) {
    const existing = groups.get(title.genre) ?? [];
    existing.push(title);
    groups.set(title.genre, existing);
  }

  return Array.from(groups.entries())
    .map(([genre, entries]) => {
      const sorted = [...entries].sort(
        (a, b) =>
          (Number.parseFloat(b.rating) || 0) - (Number.parseFloat(a.rating) || 0),
      );
      const kinds = Array.from(new Set(entries.map((entry) => entry.kind)));
      const avg =
        entries.reduce(
          (sum, entry) => sum + (Number.parseFloat(entry.rating) || 0),
          0,
        ) / entries.length;

      return {
        genre,
        count: entries.length,
        featuredTitle: sorted[0],
        kinds,
        description:
          GENRE_DESCRIPTIONS[genre] ??
          `Seleção de obras de ${genre.toLowerCase()} disponíveis no CineArco.`,
        averageRating: avg.toFixed(1),
      };
    })
    .sort((a, b) => b.count - a.count || a.genre.localeCompare(b.genre));
}

export function buildInProgressItems(
  titles: MediaTitle[],
  watchedMap: Record<string, string[]>,
): InProgressEntry[] {
  const started: InProgressEntry[] = [];
  const suggested: InProgressEntry[] = [];

  for (const media of titles) {
    const watchedIds = watchedMap[media.id] ?? [];
    const seasons = buildEpisodesForMedia(media);
    const allEpisodes = seasons.flatMap((season) => season.episodes);

    if (watchedIds.length > 0 && allEpisodes.length > 0) {
      const progress = calculateSeasonProgress(allEpisodes, watchedIds);
      started.push({
        media,
        watched: progress.watched,
        total: progress.total,
        percent: progress.percent,
        isStartedByUser: true,
      });
    } else if (media.tags.includes('continuar')) {
      const pseudoPercent = media.kind === 'serie' ? 35 : 52;
      suggested.push({
        media,
        watched: 0,
        total: allEpisodes.length,
        percent: pseudoPercent,
        isStartedByUser: false,
      });
    }
  }

  started.sort((a, b) => b.percent - a.percent);
  return [...started, ...suggested];
}

export function buildUserCommentsFeed(
  titles: MediaTitle[],
  commentsMap: Record<string, MediaComment[]>,
): UserCommentEntry[] {
  const entries: UserCommentEntry[] = [];
  const byId = new Map(titles.map((title) => [title.id, title]));

  for (const [mediaId, comments] of Object.entries(commentsMap)) {
    const media = byId.get(mediaId);
    if (!media || !Array.isArray(comments)) continue;
    for (const comment of comments) {
      if (comment.isUserComment) {
        entries.push({ media, comment });
      }
    }
  }

  return entries;
}

export function computeAccountStats(input: {
  watchlistIds: string[];
  watchedMap: Record<string, string[]>;
  commentsMap: Record<string, MediaComment[]>;
  reminderIds: string[];
}): AccountStats {
  const watchedEpisodesCount = Object.values(input.watchedMap).reduce(
    (sum, list) => sum + (Array.isArray(list) ? list.length : 0),
    0,
  );
  const commentsCount = Object.values(input.commentsMap).reduce(
    (sum, list) =>
      sum +
      (Array.isArray(list)
        ? list.filter((entry) => entry.isUserComment).length
        : 0),
    0,
  );

  return {
    watchlistCount: input.watchlistIds.length,
    watchedEpisodesCount,
    commentsCount,
    remindersCount: input.reminderIds.length,
  };
}

export function toggleReminderId(ids: string[], releaseId: string): string[] {
  if (ids.includes(releaseId)) {
    return ids.filter((id) => id !== releaseId);
  }
  return [...ids, releaseId];
}

export function filterHelpFaq(
  items: HelpFaqItem[],
  query: string,
  category: string,
): HelpFaqItem[] {
  const normalizedQuery = normalizeSearchText(query);
  const terms = normalizedQuery.split(/\s+/).filter(Boolean);

  return items.filter((item) => {
    if (category !== 'Todas' && item.category !== category) {
      return false;
    }
    if (terms.length === 0) return true;
    const haystack = normalizeSearchText(
      `${item.category} ${item.question} ${item.answer}`,
    );
    return terms.every((term) => haystack.includes(term));
  });
}

export function validateSupportMessage(input: {
  name: string;
  email: string;
  message: string;
}): string | null {
  if (input.name.trim().length < 2) {
    return 'Informe seu nome para continuarmos.';
  }
  const email = input.email.trim();
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
    return 'Digite um endereço de e-mail válido.';
  }
  if (input.message.trim().length < 10) {
    return 'Descreva sua dúvida ou sugestão com pelo menos 10 caracteres.';
  }
  return null;
}

export function normalizeUserPreferences(raw: unknown): UserPreferences {
  if (!raw || typeof raw !== 'object') {
    return { ...DEFAULT_USER_PREFERENCES };
  }
  const candidate = raw as Partial<UserPreferences>;
  return {
    defaultAudio:
      candidate.defaultAudio === 'pt-br' || candidate.defaultAudio === 'original'
        ? candidate.defaultAudio
        : DEFAULT_USER_PREFERENCES.defaultAudio,
    defaultSubtitles:
      candidate.defaultSubtitles === 'pt-br' ||
      candidate.defaultSubtitles === 'en' ||
      candidate.defaultSubtitles === 'es' ||
      candidate.defaultSubtitles === 'off'
        ? candidate.defaultSubtitles
        : DEFAULT_USER_PREFERENCES.defaultSubtitles,
    videoQuality:
      candidate.videoQuality === 'auto' ||
      candidate.videoQuality === '1080p' ||
      candidate.videoQuality === '4k'
        ? candidate.videoQuality
        : DEFAULT_USER_PREFERENCES.videoQuality,
    autoplayPreviews:
      typeof candidate.autoplayPreviews === 'boolean'
        ? candidate.autoplayPreviews
        : DEFAULT_USER_PREFERENCES.autoplayPreviews,
    emailDigest:
      typeof candidate.emailDigest === 'boolean'
        ? candidate.emailDigest
        : DEFAULT_USER_PREFERENCES.emailDigest,
  };
}

export function loadUserPreferences(): UserPreferences {
  try {
    const raw = window.localStorage.getItem(USER_PREFS_STORAGE_KEY);
    if (!raw) return { ...DEFAULT_USER_PREFERENCES };
    return normalizeUserPreferences(JSON.parse(raw));
  } catch {
    return { ...DEFAULT_USER_PREFERENCES };
  }
}

export function saveUserPreferences(prefs: UserPreferences): void {
  try {
    window.localStorage.setItem(USER_PREFS_STORAGE_KEY, JSON.stringify(prefs));
  } catch {
    // Ignore storage errors
  }
}

export function loadReleaseReminders(): string[] {
  try {
    const raw = window.localStorage.getItem(REMINDERS_STORAGE_KEY);
    if (!raw) return [];
    const parsed: unknown = JSON.parse(raw);
    return Array.isArray(parsed)
      ? parsed.filter((item): item is string => typeof item === 'string')
      : [];
  } catch {
    return [];
  }
}

export function saveReleaseReminders(ids: string[]): void {
  try {
    window.localStorage.setItem(REMINDERS_STORAGE_KEY, JSON.stringify(ids));
  } catch {
    // Ignore storage errors
  }
}

export function loadSupportTickets(): SupportTicket[] {
  try {
    const raw = window.localStorage.getItem(SUPPORT_TICKETS_STORAGE_KEY);
    if (!raw) return [];
    const parsed: unknown = JSON.parse(raw);
    return Array.isArray(parsed) ? (parsed as SupportTicket[]) : [];
  } catch {
    return [];
  }
}

export function saveSupportTickets(tickets: SupportTicket[]): void {
  try {
    window.localStorage.setItem(
      SUPPORT_TICKETS_STORAGE_KEY,
      JSON.stringify(tickets),
    );
  } catch {
    // Ignore storage errors
  }
}
