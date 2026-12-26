import { useState } from 'react';
import { ArrowLeft, Check, ChevronDown } from 'lucide-react';

interface InfoPageProps {
  section: 'Planos' | 'Privacidade' | 'Termos de Uso' | 'Cookies e Armazenamento';
  isSignedIn: boolean;
  onBack: () => void;
  onOpenSignUp: () => void;
  onExploreCatalog: () => void;
}

type BillingCycle = 'mensal' | 'anual';

interface PlanTier {
  id: string;
  name: string;
  description: string;
  monthlyPrice: number;
  resolution: string;
  screens: string;
  featured?: boolean;
  features: string[];
}

const PLAN_TIERS: PlanTier[] = [
  {
    id: 'essencial',
    name: 'Essencial',
    description: 'Para acompanhar lançamentos e clássicos no seu ritmo.',
    monthlyPrice: 24.9,
    resolution: 'Full HD 1080p',
    screens: '1 tela por vez',
    features: [
      'Acesso completo ao catálogo de filmes e séries',
      'Sem anúncios durante a reprodução',
      'Lista pessoal e progresso de episódios salvos',
      'Áudio estéreo e legendas em 3 idiomas',
    ],
  },
  {
    id: 'cinema',
    name: 'Cinema',
    description: 'A experiência ideal para maratonar em alta definição.',
    monthlyPrice: 39.9,
    resolution: '4K Ultra HD · HDR10',
    screens: '2 telas simultâneas',
    featured: true,
    features: [
      'Tudo do plano Essencial',
      'Qualidade 4K Ultra HD com HDR10',
      'Som espacial Dolby Atmos em títulos selecionados',
      'Perfis independentes para duas pessoas',
    ],
  },
  {
    id: 'familia',
    name: 'Família',
    description: 'Mais telas e downloads para compartilhar a casa inteira.',
    monthlyPrice: 54.9,
    resolution: '4K Ultra HD · HDR10',
    screens: '4 telas simultâneas',
    features: [
      'Tudo do plano Cinema',
      'Até 4 telas transmitindo ao mesmo tempo',
      'Perfis com controle de classificação indicativa',
      'Prioridade em estreias e mostras especiais',
    ],
  },
];

const FAQ_ITEMS = [
  {
    q: 'Posso trocar ou cancelar meu plano quando quiser?',
    a: 'Sim. Não há fidelidade neste ambiente demonstrativo — você pode alternar entre os ciclos mensal e anual a qualquer momento.',
  },
  {
    q: 'Os comentários e minha lista ficam salvos?',
    a: 'Sim. Sua lista, episódios marcados como vistos, preferências de tema e comentários são salvos localmente no navegador.',
  },
  {
    q: 'Quais dispositivos são compatíveis?',
    a: 'O CineArco foi desenhado para funcionar em navegadores desktop, tablets e celulares com adaptação automática do layout.',
  },
];

const LEGAL_CONTENT: Record<
  Exclude<InfoPageProps['section'], 'Planos'>,
  { subtitle: string; updatedAt: string; sections: Array<{ title: string; body: string }> }
> = {
  Privacidade: {
    subtitle: 'Como seus dados de navegação, lista e preferências são tratados no CineArco.',
    updatedAt: 'Atualizado em dezembro de 2026',
    sections: [
      {
        title: '1. Armazenamento estritamente local',
        body: 'Este aplicativo opera integralmente no lado do cliente. Contas de demonstração, sessão ativa, lista de títulos salvos, episódios assistidos e comentários ficam guardados apenas no armazenamento local do seu próprio navegador.',
      },
      {
        title: '2. Nenhum envio a servidores externos',
        body: 'Nenhuma informação digitada em formulários de cadastro, busca, newsletter ou avaliação é enviada para bancos de dados remotos ou terceiros.',
      },
      {
        title: '3. Controle total dos seus dados',
        body: 'Você pode remover itens da sua lista, excluir comentários publicados ou limpar o armazenamento do navegador a qualquer momento para redefinir completamente sua experiência.',
      },
    ],
  },
  'Termos de Uso': {
    subtitle: 'Diretrizes de utilização desta demonstração interativa de catálogo de filmes e séries.',
    updatedAt: 'Atualizado em dezembro de 2026',
    sections: [
      {
        title: '1. Natureza demonstrativa',
        body: 'O CineArco é uma vitrine interativa desenvolvida para fins de apresentação e navegação de catálogo audiovisual, com títulos, sinopses, episódios e avaliações fictícias.',
      },
      {
        title: '2. Recursos de reprodução e conta',
        body: 'As prévias de vídeo, autenticação social e contratação de planos simulam fluxos completos de produto sem realizar cobranças reais.',
      },
      {
        title: '3. Conteúdo criado localmente',
        body: 'Comentários e avaliações adicionados por você ficam disponíveis apenas na sua sessão local e podem ser editados ou removidos diretamente na página do título.',
      },
    ],
  },
  'Cookies e Armazenamento': {
    subtitle: 'Resumo transparente das chaves utilizadas para manter suas preferências.',
    updatedAt: 'Atualizado em dezembro de 2026',
    sections: [
      {
        title: '1. Tema claro e escuro',
        body: 'Guardamos sua escolha de aparência para que o site abra diretamente no tema preferido, sem flashes visuais.',
      },
      {
        title: '2. Lista pessoal e progresso',
        body: 'Sua lista de favoritos e os episódios marcados como assistidos permanecem sincronizados entre recarregamentos da página.',
      },
      {
        title: '3. Comentários e sessão local',
        body: 'Comentários publicados em filmes ou séries e a sessão ativa de demonstração são persistidos exclusivamente em localStorage.',
      },
    ],
  },
};

function formatBRL(value: number): string {
  return value.toLocaleString('pt-BR', {
    style: 'currency',
    currency: 'BRL',
  });
}

export default function InfoPage({
  section,
  isSignedIn,
  onBack,
  onOpenSignUp,
  onExploreCatalog,
}: InfoPageProps) {
  const [billing, setBilling] = useState<BillingCycle>('anual');
  const [selectedPlanId, setSelectedPlanId] = useState<string | null>(null);
  const [openFaqIndex, setOpenFaqIndex] = useState<number | null>(0);

  if (section !== 'Planos') {
    const doc = LEGAL_CONTENT[section];
    return (
      <main className="pt-16 flex-1 min-h-[calc(100vh-4rem)] bg-[#F8F9FB] dark:bg-[#0D0E12] transition-colors duration-300">
        <article className="max-w-3xl mx-auto px-4 sm:px-6 lg:px-8 py-12 sm:py-16 space-y-10">
          <div className="space-y-4">
            <button
              type="button"
              onClick={onBack}
              className="inline-flex items-center gap-2 text-sm font-medium text-neutral-600 hover:text-neutral-950 dark:text-gray-400 dark:hover:text-white transition-colors cursor-pointer py-1"
            >
              <ArrowLeft size={16} aria-hidden="true" />
              <span>Voltar ao início</span>
            </button>
            <div className="space-y-2">
              <p className="text-xs text-neutral-500 dark:text-gray-400">
                {doc.updatedAt}
              </p>
              <h1 className="text-3xl sm:text-4xl font-semibold tracking-tight text-neutral-950 dark:text-white text-balance">
                {section}
              </h1>
              <p className="text-[15px] leading-relaxed text-neutral-600 dark:text-gray-400">
                {doc.subtitle}
              </p>
            </div>
          </div>

          <div className="divide-y divide-neutral-200 dark:divide-white/[0.08] border-y border-neutral-200 dark:border-white/[0.08]">
            {doc.sections.map((block) => (
              <section key={block.title} className="py-7 space-y-2.5">
                <h2 className="text-lg font-semibold text-neutral-950 dark:text-white">
                  {block.title}
                </h2>
                <p className="text-[15px] leading-relaxed text-neutral-700 dark:text-gray-300">
                  {block.body}
                </p>
              </section>
            ))}
          </div>

          <button
            type="button"
            onClick={onExploreCatalog}
            className="h-10 px-5 rounded-lg bg-rose-600 hover:bg-rose-500 text-white text-sm font-medium transition-colors cursor-pointer"
          >
            Explorar catálogo
          </button>
        </article>
      </main>
    );
  }

  return (
    <main className="pt-16 flex-1 min-h-[calc(100vh-4rem)] bg-[#F8F9FB] dark:bg-[#0D0E12] transition-colors duration-300">
      <section className="max-w-7xl 2xl:max-w-[1440px] mx-auto px-4 sm:px-6 lg:px-8 py-12 sm:py-16 space-y-14">
        <div className="space-y-6">
          <button
            type="button"
            onClick={onBack}
            className="inline-flex items-center gap-2 text-sm font-medium text-neutral-600 hover:text-neutral-950 dark:text-gray-400 dark:hover:text-white transition-colors cursor-pointer py-1"
          >
            <ArrowLeft size={16} aria-hidden="true" />
            <span>Voltar ao início</span>
          </button>

          <div className="flex flex-col md:flex-row md:items-end justify-between gap-6">
            <div className="max-w-2xl space-y-2.5">
              <p className="text-xs font-medium text-neutral-500 dark:text-gray-400">
                Assinatura flexível · Sem anúncios · Cancele quando quiser
              </p>
              <h1 className="text-3xl sm:text-4xl lg:text-5xl font-semibold tracking-tight text-neutral-950 dark:text-white text-balance">
                Escolha o plano ideal para sua sessão de cinema.
              </h1>
              <p className="text-[15px] leading-relaxed text-neutral-600 dark:text-gray-400">
                Todos os planos incluem acesso ilimitado a filmes, séries originais e documentários em qualquer tela.
              </p>
            </div>

            {/* Mensal / Anual toggle */}
            <div
              role="group"
              aria-label="Ciclo de cobrança"
              className="inline-flex items-center gap-1 p-1 rounded-xl bg-neutral-200/75 dark:bg-[#151820] border border-neutral-200/80 dark:border-white/[0.06] self-start md:self-auto shrink-0"
            >
              <button
                type="button"
                aria-pressed={billing === 'mensal'}
                onClick={() => setBilling('mensal')}
                className={`h-9 px-4 rounded-lg text-xs font-medium transition-colors cursor-pointer whitespace-nowrap ${
                  billing === 'mensal'
                    ? 'bg-white text-neutral-950 shadow-sm dark:bg-rose-600 dark:text-white'
                    : 'text-neutral-600 hover:text-neutral-950 dark:text-gray-400 dark:hover:text-white'
                }`}
              >
                Mensal
              </button>
              <button
                type="button"
                aria-pressed={billing === 'anual'}
                onClick={() => setBilling('anual')}
                className={`h-9 px-4 rounded-lg text-xs font-medium transition-colors cursor-pointer whitespace-nowrap ${
                  billing === 'anual'
                    ? 'bg-white text-neutral-950 shadow-sm dark:bg-rose-600 dark:text-white'
                    : 'text-neutral-600 hover:text-neutral-950 dark:text-gray-400 dark:hover:text-white'
                }`}
              >
                Anual (-20%)
              </button>
            </div>
          </div>
        </div>

        {/* Pricing Grid */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 items-stretch">
          {PLAN_TIERS.map((plan) => {
            const effectiveMonthly =
              billing === 'anual'
                ? plan.monthlyPrice * 0.8
                : plan.monthlyPrice;
            const isSelected = selectedPlanId === plan.id;

            return (
              <div
                key={plan.id}
                className={`flex flex-col rounded-2xl p-6 sm:p-7 border transition-colors ${
                  plan.featured
                    ? 'bg-[#0E121A] text-white border-rose-500/50 shadow-xl dark:bg-[#14171F]'
                    : 'bg-white text-neutral-900 border-neutral-200 dark:bg-[#14171F] dark:text-gray-100 dark:border-white/[0.08]'
                }`}
              >
                <div className="space-y-2 pb-6 border-b border-current/10">
                  <div className="flex items-center justify-between gap-2">
                    <h2
                      className={`text-xl font-semibold ${
                        plan.featured
                          ? 'text-white'
                          : 'text-neutral-950 dark:text-white'
                      }`}
                    >
                      {plan.name}
                    </h2>
                    {plan.featured && (
                      <span className="text-xs font-medium text-rose-400">
                        Mais escolhido
                      </span>
                    )}
                  </div>
                  <p
                    className={`text-sm ${
                      plan.featured
                        ? 'text-slate-300'
                        : 'text-neutral-600 dark:text-gray-400'
                    }`}
                  >
                    {plan.description}
                  </p>
                </div>

                <div className="py-6 space-y-1">
                  <div className="flex items-baseline gap-1.5">
                    <span
                      className={`font-display text-3xl sm:text-4xl font-bold tabular-nums ${
                        plan.featured
                          ? 'text-white'
                          : 'text-neutral-950 dark:text-white'
                      }`}
                    >
                      {formatBRL(effectiveMonthly)}
                    </span>
                    <span
                      className={`text-sm ${
                        plan.featured
                          ? 'text-slate-400'
                          : 'text-neutral-500 dark:text-gray-400'
                      }`}
                    >
                      / mês
                    </span>
                  </div>
                  <p
                    className={`text-xs tabular-nums ${
                      plan.featured
                        ? 'text-slate-400'
                        : 'text-neutral-500 dark:text-gray-400'
                    }`}
                  >
                    {plan.resolution} · {plan.screens}
                  </p>
                </div>

                <ul className="space-y-3 flex-1 pb-8">
                  {plan.features.map((feature) => (
                    <li
                      key={feature}
                      className={`flex items-start gap-2.5 text-sm ${
                        plan.featured
                          ? 'text-slate-200'
                          : 'text-neutral-700 dark:text-gray-300'
                      }`}
                    >
                      <Check
                        size={16}
                        aria-hidden="true"
                        className={`mt-0.5 shrink-0 ${
                          plan.featured
                            ? 'text-rose-400'
                            : 'text-rose-600 dark:text-rose-400'
                        }`}
                      />
                      <span>{feature}</span>
                    </li>
                  ))}
                </ul>

                <button
                  type="button"
                  onClick={() => {
                    setSelectedPlanId(plan.id);
                    if (!isSignedIn) {
                      onOpenSignUp();
                    }
                  }}
                  className={`h-11 w-full rounded-lg text-sm font-medium transition-colors cursor-pointer ${
                    plan.featured
                      ? 'bg-rose-600 hover:bg-rose-500 text-white'
                      : 'bg-neutral-900 hover:bg-neutral-800 text-white dark:bg-white dark:hover:bg-neutral-200 dark:text-neutral-950'
                  }`}
                >
                  {isSelected && isSignedIn
                    ? 'Plano selecionado (demo)'
                    : `Escolher ${plan.name}`}
                </button>
              </div>
            );
          })}
        </div>

        {/* FAQ */}
        <div className="max-w-3xl space-y-5 pt-4">
          <h2 className="text-2xl font-semibold tracking-tight text-neutral-950 dark:text-white">
            Perguntas frequentes
          </h2>
          <div className="divide-y divide-neutral-200 dark:divide-white/[0.08] border-y border-neutral-200 dark:border-white/[0.08]">
            {FAQ_ITEMS.map((item, idx) => {
              const isOpen = openFaqIndex === idx;
              return (
                <div key={item.q}>
                  <button
                    type="button"
                    aria-expanded={isOpen}
                    onClick={() => setOpenFaqIndex(isOpen ? null : idx)}
                    className="w-full py-5 flex items-center justify-between gap-4 text-left cursor-pointer"
                  >
                    <span className="text-[15px] font-medium text-neutral-950 dark:text-white">
                      {item.q}
                    </span>
                    <ChevronDown
                      size={18}
                      aria-hidden="true"
                      className={`text-neutral-500 shrink-0 transition-transform duration-200 ${
                        isOpen ? 'rotate-180' : ''
                      }`}
                    />
                  </button>
                  {isOpen && (
                    <p className="pb-5 text-sm leading-relaxed text-neutral-600 dark:text-gray-400">
                      {item.a}
                    </p>
                  )}
                </div>
              );
            })}
          </div>
        </div>
      </section>
    </main>
  );
}
