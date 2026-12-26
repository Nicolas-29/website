import { useEffect, useMemo, useRef, useState, type FormEvent } from 'react';
import { ArrowLeft, Check, ChevronDown, Search, Send } from 'lucide-react';
import {
  filterHelpFaq,
  HELP_FAQ_ITEMS,
  validateSupportMessage,
  type SupportTicket,
} from '../utils/sitePagesHelpers';

interface HelpPageProps {
  defaultName?: string;
  defaultEmail?: string;
  focusContact?: boolean;
  tickets: SupportTicket[];
  onSubmitTicket: (ticket: Omit<SupportTicket, 'id' | 'createdAtLabel'>) => void;
  onBack: () => void;
}

const FAQ_CATEGORIES = [
  'Todas',
  'Conta e acesso',
  'Reprodução',
  'Planos',
  'Privacidade',
] as const;

const TOPICS = [
  'Dúvida sobre o catálogo',
  'Sugestão de filme ou série',
  'Conta e segurança',
  'Planos e assinatura',
  'Problema técnico',
];

export default function HelpPage({
  defaultName = '',
  defaultEmail = '',
  focusContact = false,
  tickets,
  onSubmitTicket,
  onBack,
}: HelpPageProps) {
  const [query, setQuery] = useState('');
  const [category, setCategory] = useState<string>('Todas');
  const [openFaqId, setOpenFaqId] = useState<string | null>(HELP_FAQ_ITEMS[0].id);

  const [name, setName] = useState(defaultName);
  const [email, setEmail] = useState(defaultEmail);
  const [topic, setTopic] = useState(TOPICS[0]);
  const [message, setMessage] = useState('');
  const [formError, setFormError] = useState<string | null>(null);
  const [submittedNotice, setSubmittedNotice] = useState(false);

  const contactRef = useRef<HTMLElement | null>(null);

  useEffect(() => {
    if (focusContact) {
      window.setTimeout(() => {
        contactRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' });
      }, 60);
    }
  }, [focusContact]);

  const filteredFaq = useMemo(
    () => filterHelpFaq(HELP_FAQ_ITEMS, query, category),
    [query, category],
  );

  const handleSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const error = validateSupportMessage({ name, email, message });
    if (error) {
      setFormError(error);
      setSubmittedNotice(false);
      return;
    }
    setFormError(null);
    onSubmitTicket({
      name: name.trim(),
      email: email.trim().toLowerCase(),
      topic,
      message: message.trim(),
    });
    setMessage('');
    setSubmittedNotice(true);
  };

  return (
    <main className="pt-16 flex-1 min-h-[calc(100vh-4rem)] bg-[#F8F9FB] dark:bg-[#0D0E12] transition-colors duration-300">
      <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 py-10 sm:py-14 space-y-16">
        <section className="space-y-6">
          <button
            type="button"
            onClick={onBack}
            className="inline-flex items-center gap-2 text-sm font-medium text-neutral-600 hover:text-neutral-950 dark:text-gray-400 dark:hover:text-white transition-colors cursor-pointer py-1"
          >
            <ArrowLeft size={16} aria-hidden="true" />
            <span>Voltar ao início</span>
          </button>

          <div className="space-y-2 max-w-2xl">
            <p className="text-xs font-medium text-neutral-500 dark:text-gray-400">
              Suporte e contato · Central de Ajuda
            </p>
            <h1 className="text-3xl sm:text-4xl font-semibold tracking-tight text-neutral-950 dark:text-white">
              Como podemos ajudar?
            </h1>
            <p className="text-[15px] leading-relaxed text-neutral-600 dark:text-gray-400">
              Pesquise dúvidas frequentes sobre conta, reprodução, planos e armazenamento local ou envie uma mensagem.
            </p>
          </div>

          <div className="space-y-4">
            <div className="relative max-w-xl">
              <Search
                size={17}
                aria-hidden="true"
                className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 text-neutral-400 dark:text-gray-500"
              />
              <label htmlFor="help-faq-search" className="sr-only">
                Buscar nas perguntas frequentes
              </label>
              <input
                id="help-faq-search"
                type="text"
                value={query}
                onChange={(event) => setQuery(event.target.value)}
                placeholder="Ex.: senha, 4K, episódios, planos..."
                className="w-full h-11 pl-10 pr-4 rounded-xl bg-white dark:bg-[#14171F] border border-neutral-300 dark:border-white/[0.12] text-sm text-neutral-900 dark:text-white placeholder:text-neutral-400 dark:placeholder:text-gray-500 focus:outline-none focus:border-rose-500 transition-colors"
              />
            </div>

            <div
              role="group"
              aria-label="Categorias de ajuda"
              className="flex flex-wrap items-center gap-1.5"
            >
              {FAQ_CATEGORIES.map((item) => {
                const isActive = category === item;
                return (
                  <button
                    key={item}
                    type="button"
                    aria-pressed={isActive}
                    onClick={() => setCategory(item)}
                    className={`h-8 px-3 rounded-lg text-xs font-medium border transition-colors cursor-pointer whitespace-nowrap ${
                      isActive
                        ? 'bg-neutral-900 text-white border-neutral-900 dark:bg-rose-600 dark:text-white dark:border-rose-600'
                        : 'bg-white text-neutral-700 border-neutral-200 hover:border-neutral-400 dark:bg-[#14171F] dark:text-gray-300 dark:border-white/[0.08] dark:hover:border-white/25'
                    }`}
                  >
                    {item}
                  </button>
                );
              })}
            </div>
          </div>

          {filteredFaq.length === 0 ? (
            <div className="rounded-2xl border border-neutral-200 dark:border-white/[0.08] bg-white dark:bg-[#14171F] p-8 text-center space-y-2">
              <p className="text-sm font-semibold text-neutral-950 dark:text-white">
                Nenhuma pergunta encontrada para “{query}”
              </p>
              <p className="text-xs text-neutral-500 dark:text-gray-400">
                Limpe o termo de busca ou envie sua dúvida diretamente pelo formulário abaixo.
              </p>
            </div>
          ) : (
            <div className="divide-y divide-neutral-200 dark:divide-white/[0.08] border-y border-neutral-200 dark:border-white/[0.08]">
              {filteredFaq.map((item) => {
                const isOpen = openFaqId === item.id;
                return (
                  <div key={item.id}>
                    <button
                      type="button"
                      aria-expanded={isOpen}
                      onClick={() => setOpenFaqId(isOpen ? null : item.id)}
                      className="w-full py-5 flex items-center justify-between gap-4 text-left cursor-pointer"
                    >
                      <div className="space-y-0.5">
                        <p className="text-xs text-neutral-500 dark:text-gray-400">
                          {item.category}
                        </p>
                        <p className="text-[15px] font-medium text-neutral-950 dark:text-white">
                          {item.question}
                        </p>
                      </div>
                      <ChevronDown
                        size={18}
                        aria-hidden="true"
                        className={`text-neutral-500 shrink-0 transition-transform duration-200 ${
                          isOpen ? 'rotate-180' : ''
                        }`}
                      />
                    </button>
                    {isOpen && (
                      <p className="pb-5 text-sm leading-relaxed text-neutral-600 dark:text-gray-400 max-w-3xl">
                        {item.answer}
                      </p>
                    )}
                  </div>
                );
              })}
            </div>
          )}
        </section>

        {/* Contact Form */}
        <section
          ref={contactRef}
          id="contato-cinearco"
          className="grid grid-cols-1 lg:grid-cols-[0.9fr_1.1fr] gap-8 lg:gap-12 items-start scroll-mt-24"
        >
          <div className="space-y-4">
            <h2 className="text-2xl font-semibold tracking-tight text-neutral-950 dark:text-white">
              Fale com a equipe
            </h2>
            <p className="text-sm leading-relaxed text-neutral-600 dark:text-gray-400">
              Envie sugestões de títulos, dúvidas sobre a interface ou comentários gerais. As mensagens ficam registradas localmente neste navegador para demonstração do fluxo completo.
            </p>

            {tickets.length > 0 && (
              <div className="pt-4 space-y-2.5 border-t border-neutral-200 dark:border-white/[0.08]">
                <p className="text-xs font-semibold text-neutral-600 dark:text-gray-300 tabular-nums">
                  Mensagens enviadas ({tickets.length})
                </p>
                <div className="space-y-2">
                  {tickets.slice(0, 3).map((ticket) => (
                    <div
                      key={ticket.id}
                      className="rounded-xl bg-white dark:bg-[#14171F] border border-neutral-200/80 dark:border-white/[0.06] p-3.5 space-y-1"
                    >
                      <p className="text-xs font-medium text-neutral-900 dark:text-white">
                        {ticket.topic}
                      </p>
                      <p className="text-xs text-neutral-500 dark:text-gray-400 line-clamp-2">
                        {ticket.message}
                      </p>
                      <p className="text-[11px] text-neutral-400 dark:text-gray-500">
                        {ticket.createdAtLabel}
                      </p>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>

          <form
            onSubmit={handleSubmit}
            noValidate
            className="rounded-2xl bg-white dark:bg-[#14171F] border border-neutral-200 dark:border-white/[0.08] p-6 sm:p-8 space-y-5"
          >
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div className="space-y-1.5">
                <label
                  htmlFor="contact-name"
                  className="block text-sm font-medium text-neutral-800 dark:text-gray-200"
                >
                  Nome
                </label>
                <input
                  id="contact-name"
                  type="text"
                  value={name}
                  onChange={(event) => {
                    setName(event.target.value);
                    if (formError) setFormError(null);
                  }}
                  placeholder="Seu nome"
                  className="h-10 w-full rounded-lg bg-neutral-50 dark:bg-[#0D0E12] border border-neutral-300 dark:border-white/[0.12] px-3 text-sm text-neutral-900 dark:text-white placeholder:text-neutral-400 dark:placeholder:text-gray-500 focus:outline-none focus:border-rose-500"
                />
              </div>

              <div className="space-y-1.5">
                <label
                  htmlFor="contact-email"
                  className="block text-sm font-medium text-neutral-800 dark:text-gray-200"
                >
                  E-mail
                </label>
                <input
                  id="contact-email"
                  type="email"
                  value={email}
                  onChange={(event) => {
                    setEmail(event.target.value);
                    if (formError) setFormError(null);
                  }}
                  placeholder="voce@email.com"
                  className="h-10 w-full rounded-lg bg-neutral-50 dark:bg-[#0D0E12] border border-neutral-300 dark:border-white/[0.12] px-3 text-sm text-neutral-900 dark:text-white placeholder:text-neutral-400 dark:placeholder:text-gray-500 focus:outline-none focus:border-rose-500"
                />
              </div>
            </div>

            <div className="space-y-1.5">
              <label
                htmlFor="contact-topic"
                className="block text-sm font-medium text-neutral-800 dark:text-gray-200"
              >
                Assunto
              </label>
              <select
                id="contact-topic"
                value={topic}
                onChange={(event) => setTopic(event.target.value)}
                className="h-10 w-full rounded-lg bg-neutral-50 dark:bg-[#0D0E12] border border-neutral-300 dark:border-white/[0.12] px-3 text-sm text-neutral-900 dark:text-white focus:outline-none focus:border-rose-500 cursor-pointer"
              >
                {TOPICS.map((item) => (
                  <option key={item} value={item}>
                    {item}
                  </option>
                ))}
              </select>
            </div>

            <div className="space-y-1.5">
              <label
                htmlFor="contact-message"
                className="block text-sm font-medium text-neutral-800 dark:text-gray-200"
              >
                Mensagem
              </label>
              <textarea
                id="contact-message"
                rows={4}
                value={message}
                onChange={(event) => {
                  setMessage(event.target.value);
                  if (formError) setFormError(null);
                }}
                placeholder="Conte como podemos ajudar ou qual filme/série você gostaria de ver no catálogo..."
                className="w-full rounded-lg bg-neutral-50 dark:bg-[#0D0E12] border border-neutral-300 dark:border-white/[0.12] p-3 text-sm text-neutral-900 dark:text-white placeholder:text-neutral-400 dark:placeholder:text-gray-500 focus:outline-none focus:border-rose-500 resize-y"
              />
            </div>

            {formError && (
              <p role="alert" className="text-xs text-rose-600 dark:text-rose-400">
                {formError}
              </p>
            )}

            {submittedNotice && (
              <p
                role="status"
                className="flex items-center gap-2 text-sm text-emerald-700 dark:text-emerald-400"
              >
                <Check size={16} aria-hidden="true" />
                Mensagem registrada localmente com sucesso.
              </p>
            )}

            <button
              type="submit"
              className="h-10 px-5 rounded-lg bg-rose-600 hover:bg-rose-500 text-white text-sm font-medium inline-flex items-center gap-2 transition-colors cursor-pointer"
            >
              <Send size={14} aria-hidden="true" />
              <span>Enviar mensagem</span>
            </button>
          </form>
        </section>
      </div>
    </main>
  );
}
