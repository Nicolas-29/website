import { useState, type FormEvent } from 'react';
import {
  ArrowLeft,
  Bookmark,
  Check,
  LogOut,
  MessageSquare,
  Moon,
  Play,
  ShieldCheck,
  Sun,
  Trash2,
} from 'lucide-react';
import { getProviderLabel, type AuthSession } from '../utils/authHelpers';
import { getInitials } from '../utils/mediaDetailHelpers';
import type {
  AccountStats,
  UserPreferences,
} from '../utils/sitePagesHelpers';
import type { ThemeMode } from '../utils/themeHelpers';

interface AccountPageProps {
  session: AuthSession | null;
  theme: ThemeMode;
  preferences: UserPreferences;
  stats: AccountStats;
  initialTab?: 'perfil' | 'preferencias' | 'seguranca';
  onBack: () => void;
  onOpenAuth: (mode: 'login' | 'signup') => void;
  onSignOut: () => void;
  onUpdateName: (nextName: string) => void;
  onToggleTwoFactor: () => void;
  onToggleTheme: () => void;
  onUpdatePreferences: (next: UserPreferences) => void;
  onOpenMyList: (tab: 'salvos' | 'andamento' | 'comentarios') => void;
  onOpenNews: () => void;
  onClearLocalData: () => void;
}

const TABS = [
  { id: 'perfil', label: 'Perfil' },
  { id: 'preferencias', label: 'Preferências' },
  { id: 'seguranca', label: 'Segurança' },
] as const;

export default function AccountPage({
  session,
  theme,
  preferences,
  stats,
  initialTab = 'perfil',
  onBack,
  onOpenAuth,
  onSignOut,
  onUpdateName,
  onToggleTwoFactor,
  onToggleTheme,
  onUpdatePreferences,
  onOpenMyList,
  onOpenNews,
  onClearLocalData,
}: AccountPageProps) {
  const [activeTab, setActiveTab] = useState<'perfil' | 'preferencias' | 'seguranca'>(initialTab);
  const [nameDraft, setNameDraft] = useState(session?.name ?? '');
  const [nameError, setNameError] = useState<string | null>(null);
  const [nameSaved, setNameSaved] = useState(false);
  const [confirmClear, setConfirmClear] = useState(false);
  const [clearedNotice, setClearedNotice] = useState(false);

  if (!session) {
    return (
      <main className="pt-16 flex-1 min-h-[calc(100vh-4rem)] bg-[#F8F9FB] dark:bg-[#0D0E12] transition-colors duration-300">
        <section className="max-w-3xl mx-auto px-4 sm:px-6 lg:px-8 py-14 sm:py-20 space-y-8">
          <button
            type="button"
            onClick={onBack}
            className="inline-flex items-center gap-2 text-sm font-medium text-neutral-600 hover:text-neutral-950 dark:text-gray-400 dark:hover:text-white transition-colors cursor-pointer py-1"
          >
            <ArrowLeft size={16} aria-hidden="true" />
            <span>Voltar ao início</span>
          </button>

          <div className="rounded-2xl bg-white dark:bg-[#14171F] border border-neutral-200 dark:border-white/[0.08] p-8 sm:p-10 space-y-5">
            <h1 className="text-3xl font-semibold tracking-tight text-neutral-950 dark:text-white">
              Entre para gerenciar sua conta
            </h1>
            <p className="text-[15px] leading-relaxed text-neutral-600 dark:text-gray-400 max-w-xl">
              Personalize áudio e legendas padrão, acompanhe seus filmes salvos, episódios assistidos e gerencie a segurança do seu perfil neste navegador.
            </p>
            <div className="flex flex-wrap items-center gap-3 pt-2">
              <button
                type="button"
                onClick={() => onOpenAuth('login')}
                className="h-10 px-5 rounded-lg bg-rose-600 hover:bg-rose-500 text-white text-sm font-medium transition-colors cursor-pointer"
              >
                Entrar na conta
              </button>
              <button
                type="button"
                onClick={() => onOpenAuth('signup')}
                className="h-10 px-5 rounded-lg bg-neutral-100 hover:bg-neutral-200 text-neutral-900 dark:bg-white/[0.07] dark:hover:bg-white/[0.12] dark:text-white text-sm font-medium transition-colors cursor-pointer"
              >
                Criar conta
              </button>
            </div>
          </div>
        </section>
      </main>
    );
  }

  const handleSaveName = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const cleaned = nameDraft.trim();
    if (cleaned.length < 2) {
      setNameError('Informe um nome com pelo menos 2 caracteres.');
      setNameSaved(false);
      return;
    }
    setNameError(null);
    onUpdateName(cleaned);
    setNameSaved(true);
    window.setTimeout(() => setNameSaved(false), 2500);
  };

  return (
    <main className="pt-16 flex-1 min-h-[calc(100vh-4rem)] bg-[#F8F9FB] dark:bg-[#0D0E12] transition-colors duration-300">
      <section className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 py-10 sm:py-14 space-y-8">
        <div className="space-y-4">
          <button
            type="button"
            onClick={onBack}
            className="inline-flex items-center gap-2 text-sm font-medium text-neutral-600 hover:text-neutral-950 dark:text-gray-400 dark:hover:text-white transition-colors cursor-pointer py-1"
          >
            <ArrowLeft size={16} aria-hidden="true" />
            <span>Voltar ao início</span>
          </button>

          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-5 pb-6 border-b border-neutral-200 dark:border-white/[0.08]">
            <div className="flex items-center gap-4 min-w-0">
              <div className="size-14 sm:size-16 rounded-2xl bg-rose-600 text-white font-display text-xl font-bold flex items-center justify-center shrink-0">
                {getInitials(session.name)}
              </div>
              <div className="min-w-0 space-y-1">
                <h1 className="text-2xl sm:text-3xl font-semibold tracking-tight text-neutral-950 dark:text-white truncate">
                  {session.name}
                </h1>
                <p className="text-sm text-neutral-500 dark:text-gray-400 truncate">
                  {session.email} · {getProviderLabel(session.provider)} ·{' '}
                  {session.emailVerified
                    ? 'Conta verificada'
                    : 'Verificação pendente'}
                </p>
              </div>
            </div>

            <button
              type="button"
              onClick={onSignOut}
              className="self-start sm:self-auto h-10 px-4 rounded-lg border border-neutral-300 hover:bg-neutral-100 text-neutral-800 dark:border-white/[0.12] dark:hover:bg-white/[0.07] dark:text-gray-200 text-sm font-medium inline-flex items-center gap-2 transition-colors cursor-pointer whitespace-nowrap shrink-0"
            >
              <LogOut size={15} aria-hidden="true" />
              <span>Sair da conta</span>
            </button>
          </div>
        </div>

        {/* Real Activity Summary */}
        <div className="grid grid-cols-2 md:grid-cols-4 gap-3 sm:gap-4">
          <button
            type="button"
            onClick={() => onOpenMyList('salvos')}
            className="text-left rounded-xl bg-white dark:bg-[#14171F] border border-neutral-200/90 dark:border-white/[0.08] hover:border-neutral-400 dark:hover:border-white/20 p-4 sm:p-5 transition-colors cursor-pointer space-y-1.5"
          >
            <Bookmark size={16} aria-hidden="true" className="text-rose-600 dark:text-rose-400" />
            <p className="font-display text-2xl font-bold text-neutral-950 dark:text-white tabular-nums">
              {stats.watchlistCount}
            </p>
            <p className="text-xs text-neutral-500 dark:text-gray-400">
              Na minha lista
            </p>
          </button>

          <button
            type="button"
            onClick={() => onOpenMyList('andamento')}
            className="text-left rounded-xl bg-white dark:bg-[#14171F] border border-neutral-200/90 dark:border-white/[0.08] hover:border-neutral-400 dark:hover:border-white/20 p-4 sm:p-5 transition-colors cursor-pointer space-y-1.5"
          >
            <Play size={16} aria-hidden="true" className="text-rose-600 dark:text-rose-400" />
            <p className="font-display text-2xl font-bold text-neutral-950 dark:text-white tabular-nums">
              {stats.watchedEpisodesCount}
            </p>
            <p className="text-xs text-neutral-500 dark:text-gray-400">
              Episódios vistos
            </p>
          </button>

          <button
            type="button"
            onClick={() => onOpenMyList('comentarios')}
            className="text-left rounded-xl bg-white dark:bg-[#14171F] border border-neutral-200/90 dark:border-white/[0.08] hover:border-neutral-400 dark:hover:border-white/20 p-4 sm:p-5 transition-colors cursor-pointer space-y-1.5"
          >
            <MessageSquare size={16} aria-hidden="true" className="text-rose-600 dark:text-rose-400" />
            <p className="font-display text-2xl font-bold text-neutral-950 dark:text-white tabular-nums">
              {stats.commentsCount}
            </p>
            <p className="text-xs text-neutral-500 dark:text-gray-400">
              Comentários feitos
            </p>
          </button>

          <button
            type="button"
            onClick={onOpenNews}
            className="text-left rounded-xl bg-white dark:bg-[#14171F] border border-neutral-200/90 dark:border-white/[0.08] hover:border-neutral-400 dark:hover:border-white/20 p-4 sm:p-5 transition-colors cursor-pointer space-y-1.5"
          >
            <Check size={16} aria-hidden="true" className="text-rose-600 dark:text-rose-400" />
            <p className="font-display text-2xl font-bold text-neutral-950 dark:text-white tabular-nums">
              {stats.remindersCount}
            </p>
            <p className="text-xs text-neutral-500 dark:text-gray-400">
              Lembretes ativos
            </p>
          </button>
        </div>

        {/* Tab switcher */}
        <div
          role="tablist"
          aria-label="Seções da conta"
          className="flex items-center gap-6 border-b border-neutral-200 dark:border-white/[0.08] overflow-x-auto no-scrollbar"
        >
          {TABS.map((tab) => {
            const isActive = activeTab === tab.id;
            return (
              <button
                key={tab.id}
                type="button"
                role="tab"
                aria-selected={isActive}
                onClick={() => setActiveTab(tab.id)}
                className={`relative pb-3 text-sm font-medium whitespace-nowrap transition-colors cursor-pointer ${
                  isActive
                    ? 'text-neutral-950 dark:text-white'
                    : 'text-neutral-500 hover:text-neutral-900 dark:text-gray-400 dark:hover:text-white'
                }`}
              >
                {tab.label}
                {isActive && (
                  <span
                    aria-hidden="true"
                    className="absolute inset-x-0 bottom-0 h-[2px] bg-rose-600 dark:bg-rose-500 rounded-full"
                  />
                )}
              </button>
            );
          })}
        </div>

        {activeTab === 'perfil' && (
          <form
            onSubmit={handleSaveName}
            noValidate
            className="rounded-2xl bg-white dark:bg-[#14171F] border border-neutral-200 dark:border-white/[0.08] p-6 sm:p-8 space-y-6"
          >
            <div className="space-y-1">
              <h2 className="text-lg font-semibold text-neutral-950 dark:text-white">
                Dados do perfil
              </h2>
              <p className="text-sm text-neutral-500 dark:text-gray-400">
                Esse nome aparece nos seus comentários e na saudação da sua conta.
              </p>
            </div>

            <div className="space-y-4">
              <div className="space-y-1.5">
                <label
                  htmlFor="account-display-name"
                  className="block text-sm font-medium text-neutral-800 dark:text-gray-200"
                >
                  Nome de exibição
                </label>
                <input
                  id="account-display-name"
                  type="text"
                  value={nameDraft}
                  onChange={(event) => {
                    setNameDraft(event.target.value);
                    if (nameError) setNameError(null);
                  }}
                  className="h-11 w-full rounded-xl bg-neutral-50 dark:bg-[#0D0E12] border border-neutral-300 dark:border-white/[0.12] px-3.5 text-sm text-neutral-900 dark:text-white focus:outline-none focus:border-rose-500 transition-colors"
                />
                {nameError && (
                  <p role="alert" className="text-xs text-rose-600 dark:text-rose-400">
                    {nameError}
                  </p>
                )}
              </div>

              <div className="space-y-1.5">
                <label
                  htmlFor="account-email-readonly"
                  className="block text-sm font-medium text-neutral-800 dark:text-gray-200"
                >
                  E-mail
                </label>
                <input
                  id="account-email-readonly"
                  type="email"
                  value={session.email}
                  readOnly
                  className="h-11 w-full rounded-xl bg-neutral-100 dark:bg-white/[0.04] border border-neutral-200 dark:border-white/[0.08] px-3.5 text-sm text-neutral-500 dark:text-gray-400"
                />
              </div>
            </div>

            <div className="flex flex-wrap items-center gap-3 pt-1">
              <button
                type="submit"
                className="h-10 px-5 rounded-lg bg-rose-600 hover:bg-rose-500 text-white text-sm font-medium transition-colors cursor-pointer"
              >
                Salvar alterações
              </button>
              {nameSaved && (
                <span
                  role="status"
                  className="inline-flex items-center gap-1.5 text-sm text-emerald-700 dark:text-emerald-400"
                >
                  <Check size={15} aria-hidden="true" />
                  Nome atualizado
                </span>
              )}
            </div>
          </form>
        )}

        {activeTab === 'preferencias' && (
          <div className="rounded-2xl bg-white dark:bg-[#14171F] border border-neutral-200 dark:border-white/[0.08] divide-y divide-neutral-200 dark:divide-white/[0.06]">
            <div className="p-6 flex items-center justify-between gap-4">
              <div>
                <p className="text-sm font-semibold text-neutral-950 dark:text-white">
                  Aparência
                </p>
                <p className="text-xs text-neutral-500 dark:text-gray-400">
                  Alterne entre o modo claro e o modo escuro do CineArco.
                </p>
              </div>
              <button
                type="button"
                onClick={onToggleTheme}
                className="h-9 px-3.5 rounded-lg border border-neutral-300 dark:border-white/[0.12] text-xs font-medium text-neutral-900 dark:text-white inline-flex items-center gap-2 hover:bg-neutral-100 dark:hover:bg-white/[0.06] transition-colors cursor-pointer whitespace-nowrap"
              >
                {theme === 'dark' ? (
                  <>
                    <Moon size={14} aria-hidden="true" />
                    Escuro
                  </>
                ) : (
                  <>
                    <Sun size={14} aria-hidden="true" />
                    Claro
                  </>
                )}
              </button>
            </div>

            <div className="p-6 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
              <div>
                <label
                  htmlFor="pref-audio"
                  className="text-sm font-semibold text-neutral-950 dark:text-white block"
                >
                  Áudio padrão
                </label>
                <p className="text-xs text-neutral-500 dark:text-gray-400">
                  Idioma priorizado ao iniciar um filme ou episódio.
                </p>
              </div>
              <select
                id="pref-audio"
                value={preferences.defaultAudio}
                onChange={(event) =>
                  onUpdatePreferences({
                    ...preferences,
                    defaultAudio: event.target.value as UserPreferences['defaultAudio'],
                  })
                }
                className="h-10 rounded-lg bg-neutral-50 dark:bg-[#0D0E12] border border-neutral-300 dark:border-white/[0.12] px-3 text-sm text-neutral-900 dark:text-white focus:outline-none focus:border-rose-500 cursor-pointer"
              >
                <option value="original">Idioma original</option>
                <option value="pt-br">Português (Brasil)</option>
              </select>
            </div>

            <div className="p-6 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
              <div>
                <label
                  htmlFor="pref-subtitles"
                  className="text-sm font-semibold text-neutral-950 dark:text-white block"
                >
                  Legendas padrão
                </label>
                <p className="text-xs text-neutral-500 dark:text-gray-400">
                  Preferência automática de legendagem.
                </p>
              </div>
              <select
                id="pref-subtitles"
                value={preferences.defaultSubtitles}
                onChange={(event) =>
                  onUpdatePreferences({
                    ...preferences,
                    defaultSubtitles:
                      event.target.value as UserPreferences['defaultSubtitles'],
                  })
                }
                className="h-10 rounded-lg bg-neutral-50 dark:bg-[#0D0E12] border border-neutral-300 dark:border-white/[0.12] px-3 text-sm text-neutral-900 dark:text-white focus:outline-none focus:border-rose-500 cursor-pointer"
              >
                <option value="pt-br">Português</option>
                <option value="en">Inglês</option>
                <option value="es">Espanhol</option>
                <option value="off">Desativadas</option>
              </select>
            </div>

            <div className="p-6 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
              <div>
                <label
                  htmlFor="pref-quality"
                  className="text-sm font-semibold text-neutral-950 dark:text-white block"
                >
                  Qualidade de vídeo
                </label>
                <p className="text-xs text-neutral-500 dark:text-gray-400">
                  Define a resolução preferida para reprodução.
                </p>
              </div>
              <select
                id="pref-quality"
                value={preferences.videoQuality}
                onChange={(event) =>
                  onUpdatePreferences({
                    ...preferences,
                    videoQuality:
                      event.target.value as UserPreferences['videoQuality'],
                  })
                }
                className="h-10 rounded-lg bg-neutral-50 dark:bg-[#0D0E12] border border-neutral-300 dark:border-white/[0.12] px-3 text-sm text-neutral-900 dark:text-white focus:outline-none focus:border-rose-500 cursor-pointer"
              >
                <option value="4k">4K Ultra HD · HDR10</option>
                <option value="1080p">Full HD 1080p</option>
                <option value="auto">Automática</option>
              </select>
            </div>

            <div className="p-6 flex items-center justify-between gap-4">
              <div>
                <p className="text-sm font-semibold text-neutral-950 dark:text-white">
                  Reproduzir prévias automaticamente
                </p>
                <p className="text-xs text-neutral-500 dark:text-gray-400">
                  Inicia o preview ao abrir a página de um título.
                </p>
              </div>
              <button
                type="button"
                role="switch"
                aria-checked={preferences.autoplayPreviews}
                aria-label="Ativar ou desativar reprodução automática de prévias"
                onClick={() =>
                  onUpdatePreferences({
                    ...preferences,
                    autoplayPreviews: !preferences.autoplayPreviews,
                  })
                }
                className={`relative h-6 w-11 rounded-full transition-colors cursor-pointer shrink-0 ${
                  preferences.autoplayPreviews
                    ? 'bg-rose-600'
                    : 'bg-neutral-300 dark:bg-white/15'
                }`}
              >
                <span
                  className={`block size-4 rounded-full bg-white shadow-sm transition-transform ${
                    preferences.autoplayPreviews
                      ? 'translate-x-6'
                      : 'translate-x-1'
                  }`}
                />
              </button>
            </div>
          </div>
        )}

        {activeTab === 'seguranca' && (
          <div className="space-y-5">
            <div className="rounded-2xl bg-white dark:bg-[#14171F] border border-neutral-200 dark:border-white/[0.08] p-6 flex items-center justify-between gap-4">
              <div className="flex items-start gap-3">
                <ShieldCheck
                  size={18}
                  aria-hidden="true"
                  className="text-neutral-600 dark:text-gray-300 mt-0.5 shrink-0"
                />
                <div className="space-y-1">
                  <p className="text-sm font-semibold text-neutral-950 dark:text-white">
                    Verificação em duas etapas (2FA)
                  </p>
                  <p className="text-xs text-neutral-500 dark:text-gray-400">
                    {session.provider === 'email'
                      ? 'Exigir código de 6 dígitos no próximo login por e-mail.'
                      : `Acesso vinculado via ${getProviderLabel(session.provider)}.`}
                  </p>
                </div>
              </div>
              {session.provider === 'email' && (
                <button
                  type="button"
                  role="switch"
                  aria-checked={session.twoFactorEnabled}
                  aria-label="Ativar ou desativar verificação em 2 etapas"
                  onClick={onToggleTwoFactor}
                  className={`relative h-6 w-11 rounded-full transition-colors cursor-pointer shrink-0 ${
                    session.twoFactorEnabled
                      ? 'bg-emerald-500'
                      : 'bg-neutral-300 dark:bg-white/15'
                  }`}
                >
                  <span
                    className={`block size-4 rounded-full bg-white shadow-sm transition-transform ${
                      session.twoFactorEnabled
                        ? 'translate-x-6'
                        : 'translate-x-1'
                    }`}
                  />
                </button>
              )}
            </div>

            <div className="rounded-2xl bg-white dark:bg-[#14171F] border border-neutral-200 dark:border-white/[0.08] p-6 space-y-4">
              <div className="flex items-start gap-3">
                <Trash2
                  size={18}
                  aria-hidden="true"
                  className="text-rose-600 dark:text-rose-400 mt-0.5 shrink-0"
                />
                <div className="space-y-1">
                  <p className="text-sm font-semibold text-neutral-950 dark:text-white">
                    Limpar dados locais do catálogo
                  </p>
                  <p className="text-xs text-neutral-500 dark:text-gray-400 leading-relaxed">
                    Remove sua lista salva, episódios marcados como assistidos, lembretes de estreias e comentários enviados neste navegador. Sua conta continua ativa.
                  </p>
                </div>
              </div>

              {confirmClear ? (
                <div className="flex flex-wrap items-center gap-2.5 pt-1">
                  <button
                    type="button"
                    onClick={() => {
                      onClearLocalData();
                      setConfirmClear(false);
                      setClearedNotice(true);
                      window.setTimeout(() => setClearedNotice(false), 3000);
                    }}
                    className="h-9 px-4 rounded-lg bg-rose-600 hover:bg-rose-500 text-white text-xs font-medium transition-colors cursor-pointer"
                  >
                    Confirmar limpeza
                  </button>
                  <button
                    type="button"
                    onClick={() => setConfirmClear(false)}
                    className="h-9 px-4 rounded-lg bg-neutral-100 hover:bg-neutral-200 text-neutral-800 dark:bg-white/[0.07] dark:hover:bg-white/[0.12] dark:text-gray-200 text-xs font-medium transition-colors cursor-pointer"
                  >
                    Cancelar
                  </button>
                </div>
              ) : (
                <div className="flex flex-wrap items-center gap-3">
                  <button
                    type="button"
                    onClick={() => setConfirmClear(true)}
                    className="h-9 px-4 rounded-lg border border-rose-500/40 text-rose-600 dark:text-rose-400 hover:bg-rose-500/10 text-xs font-medium transition-colors cursor-pointer"
                  >
                    Limpar histórico e lista
                  </button>
                  {clearedNotice && (
                    <span
                      role="status"
                      className="text-xs text-emerald-700 dark:text-emerald-400 inline-flex items-center gap-1"
                    >
                      <Check size={14} aria-hidden="true" />
                      Dados locais limpos
                    </span>
                  )}
                </div>
              )}
            </div>
          </div>
        )}
      </section>
    </main>
  );
}
