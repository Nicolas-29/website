import type { MenuItemData, SelectedNavigation } from './menuHelpers';

export type SearchActionType =
  | 'nav'
  | 'media'
  | 'auth-login'
  | 'auth-signup'
  | 'sign-out'
  | 'scroll-top'
  | 'scroll-footer';

export type SearchCategory =
  | 'Catálogo'
  | 'Navegação'
  | 'Ações rápidas'
  | 'Informações';

export interface MediaSearchEntry {
  id: string;
  title: string;
  subtitle: string;
  keywords: string[];
}

export interface SearchItem {
  id: string;
  title: string;
  subtitle: string;
  category: SearchCategory;
  actionType: SearchActionType;
  mediaId?: string;
  selection?: SelectedNavigation;
  keywords: string[];
}

export function normalizeSearchText(value: string): string {
  return value
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase()
    .trim();
}

export function isSearchShortcut(event: {
  key: string;
  metaKey: boolean;
  ctrlKey: boolean;
  altKey?: boolean;
}): boolean {
  if (event.altKey) return false;
  return (event.metaKey || event.ctrlKey) && event.key.toLowerCase() === 'k';
}

export function moveActiveIndex(
  current: number,
  delta: number,
  total: number,
): number {
  if (total <= 0) return 0;
  return (current + delta + total) % total;
}

export function buildSearchIndex(
  menus: MenuItemData[],
  isSignedIn: boolean,
  mediaItems: MediaSearchEntry[] = [],
): SearchItem[] {
  const items: SearchItem[] = [];

  for (const media of mediaItems) {
    items.push({
      id: `media-${media.id}`,
      title: media.title,
      subtitle: media.subtitle,
      category: 'Catálogo',
      actionType: 'media',
      mediaId: media.id,
      keywords: media.keywords,
    });
  }

  for (const menu of menus) {
    if (menu.subMenu && menu.subMenu.length > 0) {
      menu.subMenu.forEach((sub, idx) => {
        const headingKeyword = menu.subMenuHeading?.[idx];
        const keywords = [menu.name, sub.name, sub.desc];
        if (headingKeyword) keywords.push(headingKeyword);

        items.push({
          id: `nav-${menu.name}-${sub.name}`.toLowerCase().replace(/\s+/g, '-'),
          title: sub.name,
          subtitle: `${menu.name} · ${sub.desc}`,
          category: 'Navegação',
          actionType: 'nav',
          selection: {
            section: menu.name,
            item: sub.name,
            desc: sub.desc,
          },
          keywords,
        });
      });
    } else {
      items.push({
        id: `nav-${menu.name}`.toLowerCase().replace(/\s+/g, '-'),
        title: menu.name,
        subtitle: `Ir para seção ${menu.name}`,
        category: 'Navegação',
        actionType: 'nav',
        selection: { section: menu.name },
        keywords: [menu.name, 'secao', 'pagina'],
      });
    }
  }

  if (isSignedIn) {
    items.push({
      id: 'action-sign-out',
      title: 'Sair da conta',
      subtitle: 'Encerrar a sessão atual neste navegador',
      category: 'Ações rápidas',
      actionType: 'sign-out',
      keywords: ['logout', 'sair', 'desconectar', 'conta', 'sign out'],
    });
  } else {
    items.push(
      {
        id: 'action-login',
        title: 'Entrar na conta',
        subtitle: 'Abrir login com e-mail, senha ou redes sociais',
        category: 'Ações rápidas',
        actionType: 'auth-login',
        keywords: ['login', 'entrar', 'sign in', 'google', 'github', 'senha', 'recuperar'],
      },
      {
        id: 'action-signup',
        title: 'Criar conta',
        subtitle: 'Cadastrar novo perfil com verificação de e-mail',
        category: 'Ações rápidas',
        actionType: 'auth-signup',
        keywords: ['cadastro', 'registrar', 'criar conta', 'sign up', 'nova conta'],
      },
    );
  }

  items.push(
    {
      id: 'action-scroll-top',
      title: 'Voltar ao topo',
      subtitle: 'Rolar suavemente para o início da página',
      category: 'Ações rápidas',
      actionType: 'scroll-top',
      keywords: ['topo', 'inicio', 'subir', 'home'],
    },
    {
      id: 'action-scroll-footer',
      title: 'Ir para o rodapé e newsletter',
      subtitle: 'Acessar links rápidos e assinatura de novidades',
      category: 'Ações rápidas',
      actionType: 'scroll-footer',
      keywords: ['footer', 'rodape', 'newsletter', 'novidades', 'assinar'],
    },
  );

  items.push(
    {
      id: 'page-account',
      title: 'Minha conta',
      subtitle: 'Perfil, preferências de reprodução e segurança 2FA',
      category: 'Navegação',
      actionType: 'nav',
      selection: { section: 'Minha conta' },
      keywords: ['conta', 'perfil', 'preferencias', 'audio', 'legendas', '2fa', 'seguranca'],
    },
    {
      id: 'page-genres',
      title: 'Todos os gêneros e coleções',
      subtitle: 'Explorar filmes e séries por estilo e curadoria',
      category: 'Navegação',
      actionType: 'nav',
      selection: { section: 'Gêneros', item: 'Todos os gêneros' },
      keywords: ['generos', 'colecoes', 'estilos', 'temas'],
    },
    {
      id: 'info-about',
      title: 'Sobre o CineArco',
      subtitle: 'Editorial, missão e números do catálogo',
      category: 'Informações',
      actionType: 'nav',
      selection: { section: 'Sobre' },
      keywords: ['sobre', 'manifesto', 'equipe', 'cinearco'],
    },
    {
      id: 'info-help',
      title: 'Central de Ajuda',
      subtitle: 'Perguntas frequentes sobre conta, reprodução e planos',
      category: 'Informações',
      actionType: 'nav',
      selection: { section: 'Central de Ajuda' },
      keywords: ['ajuda', 'suporte', 'faq', 'duvidas'],
    },
    {
      id: 'info-contact',
      title: 'Contato',
      subtitle: 'Enviar dúvidas ou sugestões para a equipe',
      category: 'Informações',
      actionType: 'nav',
      selection: { section: 'Contato' },
      keywords: ['contato', 'fale conosco', 'email', 'mensagem', 'sugestao'],
    },
    {
      id: 'info-privacy',
      title: 'Privacidade',
      subtitle: 'Como seus dados são mantidos localmente no navegador',
      category: 'Informações',
      actionType: 'nav',
      selection: {
        section: 'Privacidade',
        desc: 'Seus dados de sessão e conta permanecem armazenados apenas localmente neste navegador.',
      },
      keywords: ['privacidade', 'dados', 'lgpd', 'local'],
    },
    {
      id: 'info-terms',
      title: 'Termos de Uso',
      subtitle: 'Condições deste ambiente demonstrativo',
      category: 'Informações',
      actionType: 'nav',
      selection: {
        section: 'Termos de Uso',
        desc: 'Ambiente demonstrativo front-end criado para navegação e autenticação local.',
      },
      keywords: ['termos', 'regras', 'uso'],
    },
    {
      id: 'info-cookies',
      title: 'Cookies e Armazenamento',
      subtitle: 'Uso de localStorage e sessionStorage',
      category: 'Informações',
      actionType: 'nav',
      selection: {
        section: 'Cookies e Armazenamento',
        desc: 'Apenas localStorage e sessionStorage são utilizados para manter sua sessão ativa.',
      },
      keywords: ['cookies', 'armazenamento', 'localstorage', 'sessao'],
    },
  );

  return items;
}

export function filterSearchItems(
  items: SearchItem[],
  query: string,
): SearchItem[] {
  const cleanQuery = normalizeSearchText(query);
  if (!cleanQuery) {
    return items.slice(0, 12);
  }

  const scored: Array<{ item: SearchItem; score: number }> = [];

  for (const item of items) {
    const title = normalizeSearchText(item.title);
    const subtitle = normalizeSearchText(item.subtitle);
    const category = normalizeSearchText(item.category);
    const keywordText = normalizeSearchText(item.keywords.join(' '));

    let score = 0;
    if (title === cleanQuery) score += 100;
    else if (title.startsWith(cleanQuery)) score += 70;
    else if (title.includes(cleanQuery)) score += 50;

    if (subtitle.includes(cleanQuery)) score += 25;
    if (keywordText.includes(cleanQuery)) score += 20;
    if (category.includes(cleanQuery)) score += 10;

    if (score > 0) {
      scored.push({ item, score });
    }
  }

  return scored
    .sort((a, b) => b.score - a.score || a.item.title.localeCompare(b.item.title))
    .map((entry) => entry.item);
}

export function getShortcutHint(platformHint?: string): string {
  const source =
    platformHint ??
    (typeof navigator !== 'undefined' ? navigator.platform || navigator.userAgent : '');
  return /mac|iphone|ipad|ipod/i.test(source) ? '⌘K' : 'Ctrl K';
}
