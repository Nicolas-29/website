import { useState, type FormEvent } from 'react';
import { ArrowUp, Check } from 'lucide-react';
import { BRAND_LOGO, MENUS } from '../data/menus';
import { validateEmail } from '../utils/authHelpers';
import type { SelectedNavigation } from '../utils/menuHelpers';
import SocialIcon from './auth/SocialIcons';

interface FooterProps {
  onSelect: (selection: SelectedNavigation | null) => void;
  onOpenAuth: (mode: 'login' | 'signup') => void;
}

const INSTITUTIONAL_LINKS: Array<{ label: string; selection: SelectedNavigation }> = [
  {
    label: 'Sobre',
    selection: {
      section: 'Sobre',
      desc: 'Conheça a curadoria editorial e os pilares do CineArco.',
    },
  },
  {
    label: 'Ajuda',
    selection: {
      section: 'Central de Ajuda',
      desc: 'Perguntas frequentes sobre conta, reprodução e planos.',
    },
  },
  {
    label: 'Contato',
    selection: {
      section: 'Contato',
      desc: 'Envie dúvidas ou sugestões para a equipe.',
    },
  },
  {
    label: 'Minha conta',
    selection: {
      section: 'Minha conta',
      desc: 'Perfil, preferências e segurança.',
    },
  },
];

const LEGAL_LINKS: Array<{ label: string; selection: SelectedNavigation }> = [
  {
    label: 'Privacidade',
    selection: {
      section: 'Privacidade',
      desc: 'Seus dados de sessão e conta permanecem armazenados apenas localmente neste navegador.',
    },
  },
  {
    label: 'Termos',
    selection: {
      section: 'Termos de Uso',
      desc: 'Ambiente demonstrativo front-end criado para navegação e autenticação local.',
    },
  },
  {
    label: 'Cookies',
    selection: {
      section: 'Cookies e Armazenamento',
      desc: 'Apenas localStorage e sessionStorage são utilizados para manter sua sessão ativa.',
    },
  },
];

export default function Footer({ onSelect, onOpenAuth }: FooterProps) {
  const [email, setEmail] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [subscribedEmail, setSubscribedEmail] = useState<string | null>(null);

  const menuColumns = MENUS.filter((menu) => menu.subMenu && menu.subMenu.length > 0);
  const directLinks = MENUS.filter((menu) => !menu.subMenu || menu.subMenu.length === 0);

  const navigate = (selection: SelectedNavigation | null) => {
    onSelect(selection);
    window.scrollTo(0, 0);
  };

  const handleOpenAuth = (mode: 'login' | 'signup') => {
    onOpenAuth(mode);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleNewsletterSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const validationError = validateEmail(email);
    if (validationError) {
      setError(validationError);
      return;
    }
    setError(null);
    setSubscribedEmail(email.trim().toLowerCase());
    setEmail('');
  };

  return (
    <footer className="bg-[#EEF1F5] dark:bg-[#0A0B0E] border-t border-neutral-200/80 dark:border-white/[0.06] text-neutral-600 dark:text-gray-400 transition-colors duration-300">
      <div className="max-w-7xl 2xl:max-w-[1440px] mx-auto px-4 sm:px-6 lg:px-8 pt-14 pb-10">
        <div className="grid grid-cols-1 lg:grid-cols-[1.4fr_2.6fr] gap-12 lg:gap-16 pb-12 border-b border-neutral-200 dark:border-white/[0.06]">
          {/* Brand & Newsletter */}
          <div className="space-y-6 max-w-sm">
            <button
              type="button"
              onClick={() => navigate(null)}
              className="flex items-center gap-2.5 cursor-pointer rounded-lg focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-neutral-500 dark:focus-visible:outline-white/40"
            >
              <img src={BRAND_LOGO} alt="Logo CineArco" className="size-8 shrink-0" />
              <span className="font-display text-lg font-bold tracking-tight text-neutral-950 dark:text-white whitespace-nowrap">
                CineArco
              </span>
            </button>

            <p className="text-sm leading-relaxed text-neutral-600 dark:text-gray-400">
              Plataforma de filmes, séries originais e documentários com curadoria
              semanal, busca instantânea e sua lista salva no navegador.
            </p>

            <div className="space-y-2.5 pt-1">
              <p className="text-sm font-medium text-neutral-900 dark:text-white">
                Receba novidades
              </p>

              {subscribedEmail ? (
                <div
                  role="status"
                  className="flex items-start gap-2.5 text-sm text-emerald-700 dark:text-emerald-300"
                >
                  <Check
                    size={16}
                    aria-hidden="true"
                    className="mt-0.5 shrink-0 text-emerald-600 dark:text-emerald-400"
                  />
                  <span>
                    Inscrição confirmada localmente para{' '}
                    <span className="text-neutral-950 dark:text-white font-medium">
                      {subscribedEmail}
                    </span>
                    .{' '}
                    <button
                      type="button"
                      onClick={() => setSubscribedEmail(null)}
                      className="text-neutral-700 dark:text-gray-300 underline underline-offset-2 hover:text-neutral-950 dark:hover:text-white cursor-pointer"
                    >
                      Alterar
                    </button>
                  </span>
                </div>
              ) : (
                <form
                  onSubmit={handleNewsletterSubmit}
                  noValidate
                  className="space-y-2"
                >
                  <div className="flex flex-col sm:flex-row gap-2">
                    <label htmlFor="footer-newsletter-email" className="sr-only">
                      Seu e-mail para novidades
                    </label>
                    <input
                      id="footer-newsletter-email"
                      type="email"
                      value={email}
                      onChange={(event) => {
                        setEmail(event.target.value);
                        if (error) setError(null);
                      }}
                      placeholder="voce@email.com"
                      autoComplete="email"
                      className={`h-10 flex-1 min-w-0 rounded-lg bg-white dark:bg-[#0f0f11] border px-3.5 text-sm text-neutral-900 dark:text-white placeholder:text-neutral-400 dark:placeholder:text-gray-500 transition-colors focus:outline-none ${
                        error
                          ? 'border-rose-500/70 focus:border-rose-500 dark:border-rose-400/70 dark:focus:border-rose-400'
                          : 'border-neutral-300 focus:border-neutral-500 dark:border-white/10 dark:focus:border-white/40'
                      }`}
                    />
                    <button
                      type="submit"
                      className="h-10 px-4 rounded-lg bg-neutral-900 hover:bg-neutral-800 text-white dark:bg-white dark:hover:bg-gray-200 dark:text-neutral-950 text-sm font-medium transition-colors cursor-pointer whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-neutral-500 dark:focus-visible:outline-white/50"
                    >
                      Assinar
                    </button>
                  </div>
                  {error && (
                    <p role="alert" className="text-xs text-rose-600 dark:text-rose-400">
                      {error}
                    </p>
                  )}
                </form>
              )}
            </div>
          </div>

          {/* Navigation Columns */}
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-8">
            {menuColumns.map((menu) => (
              <div key={menu.name} className="space-y-3.5">
                <h2 className="text-sm font-semibold text-neutral-900 dark:text-white">
                  {menu.name}
                </h2>
                <ul className="space-y-2.5">
                  {menu.subMenu?.map((item) => (
                    <li key={item.name}>
                      <button
                        type="button"
                        onClick={() =>
                          navigate({
                            section: menu.name,
                            item: item.name,
                            desc: item.desc,
                          })
                        }
                        className="text-sm text-neutral-600 hover:text-neutral-950 dark:text-gray-400 dark:hover:text-white transition-colors text-left cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-neutral-500 dark:focus-visible:outline-white/40 rounded"
                      >
                        {item.name}
                      </button>
                    </li>
                  ))}
                </ul>
              </div>
            ))}
          </div>
        </div>

        {/* Bottom bar */}
        <div className="pt-8 flex flex-col md:flex-row items-start md:items-center justify-between gap-6">
          <div className="flex flex-wrap items-center gap-x-5 gap-y-2 text-xs text-neutral-500 dark:text-gray-500">
            <span className="tabular-nums">© 2026 CineArco</span>
            {directLinks.map((link) => (
              <button
                key={link.name}
                type="button"
                onClick={() => navigate({ section: link.name })}
                className="hover:text-neutral-900 dark:hover:text-gray-200 transition-colors cursor-pointer"
              >
                {link.name}
              </button>
            ))}
            {INSTITUTIONAL_LINKS.map((item) => (
              <button
                key={item.label}
                type="button"
                onClick={() => navigate(item.selection)}
                className="hover:text-neutral-900 dark:hover:text-gray-200 transition-colors cursor-pointer"
              >
                {item.label}
              </button>
            ))}
            {LEGAL_LINKS.map((item) => (
              <button
                key={item.label}
                type="button"
                onClick={() => navigate(item.selection)}
                className="hover:text-neutral-900 dark:hover:text-gray-200 transition-colors cursor-pointer"
              >
                {item.label}
              </button>
            ))}
          </div>

          <div className="flex items-center gap-4">
            <div className="flex items-center gap-1.5">
              <button
                type="button"
                onClick={() => handleOpenAuth('login')}
                aria-label="Acessar com GitHub"
                className="size-9 rounded-lg flex items-center justify-center text-neutral-500 hover:text-neutral-950 hover:bg-neutral-900/[0.06] dark:text-gray-400 dark:hover:text-white dark:hover:bg-white/[0.06] transition-colors cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-neutral-500 dark:focus-visible:outline-white/40"
              >
                <SocialIcon provider="github" className="size-4" />
              </button>
              <button
                type="button"
                onClick={() => handleOpenAuth('login')}
                aria-label="Acessar com X"
                className="size-9 rounded-lg flex items-center justify-center text-neutral-500 hover:text-neutral-950 hover:bg-neutral-900/[0.06] dark:text-gray-400 dark:hover:text-white dark:hover:bg-white/[0.06] transition-colors cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-neutral-500 dark:focus-visible:outline-white/40"
              >
                <SocialIcon provider="x" className="size-4" />
              </button>
            </div>

            <span className="h-4 w-px bg-neutral-300 dark:bg-white/10" aria-hidden="true" />

            <button
              type="button"
              onClick={() => window.scrollTo({ top: 0, behavior: 'smooth' })}
              className="inline-flex items-center gap-1.5 text-xs text-neutral-600 hover:text-neutral-950 dark:text-gray-400 dark:hover:text-white transition-colors cursor-pointer whitespace-nowrap focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-neutral-500 dark:focus-visible:outline-white/40 rounded py-1"
            >
              <ArrowUp size={14} aria-hidden="true" />
              <span>Voltar ao topo</span>
            </button>
          </div>
        </div>
      </div>
    </footer>
  );
}
