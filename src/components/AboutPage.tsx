import { ArrowLeft, Clapperboard, Play, ShieldCheck, Sparkles } from 'lucide-react';
import type { MediaTitle } from '../utils/catalogHelpers';

interface AboutPageProps {
  titles: MediaTitle[];
  onBack: () => void;
  onExploreCatalog: () => void;
  onOpenPlans: () => void;
  onOpenHelp: () => void;
}

const PILLARS = [
  {
    icon: Sparkles,
    title: 'Curadoria com critério',
    description:
      'Cada título entra no acervo por relevância narrativa, direção de fotografia e identidade própria — nunca por volume aleatório.',
  },
  {
    icon: Clapperboard,
    title: 'Feito para maratonar sem distrações',
    description:
      'Interface limpa, sem anúncios, com capas em destaque, sinopses claras, guia de episódios e controles rápidos de reprodução.',
  },
  {
    icon: ShieldCheck,
    title: 'Controle e privacidade local',
    description:
      'Sua lista pessoal, preferências de áudio, episódios vistos e comentários permanecem sob seu controle neste navegador.',
  },
];

export default function AboutPage({
  titles,
  onBack,
  onExploreCatalog,
  onOpenPlans,
  onOpenHelp,
}: AboutPageProps) {
  const movieCount = titles.filter((item) => item.kind === 'filme').length;
  const seriesCount = titles.filter((item) => item.kind === 'serie').length;
  const docCount = titles.filter((item) => item.kind === 'documentario').length;
  const genreCount = new Set(titles.map((item) => item.genre)).size;

  const stats = [
    { value: String(titles.length), label: 'Títulos selecionados' },
    { value: String(movieCount), label: 'Filmes no catálogo' },
    { value: String(seriesCount), label: 'Séries e minisséries' },
    { value: String(docCount), label: 'Documentários' },
    { value: String(genreCount), label: 'Gêneros exploráveis' },
  ];

  return (
    <main className="pt-16 flex-1 min-h-[calc(100vh-4rem)] bg-[#F8F9FB] dark:bg-[#0D0E12] transition-colors duration-300">
      <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-12 sm:py-16 space-y-16">
        <section className="space-y-6 max-w-3xl">
          <button
            type="button"
            onClick={onBack}
            className="inline-flex items-center gap-2 text-sm font-medium text-neutral-600 hover:text-neutral-950 dark:text-gray-400 dark:hover:text-white transition-colors cursor-pointer py-1"
          >
            <ArrowLeft size={16} aria-hidden="true" />
            <span>Voltar ao início</span>
          </button>

          <p className="text-xs font-medium text-neutral-500 dark:text-gray-400">
            Sobre o CineArco · Editorial e produto
          </p>
          <h1 className="text-3xl sm:text-5xl font-semibold tracking-tight text-neutral-950 dark:text-white leading-[1.08] text-balance">
            Um espaço desenhado para quem escolhe o próximo filme com calma.
          </h1>
          <p className="text-base leading-relaxed text-neutral-600 dark:text-gray-400">
            O CineArco nasceu da vontade de reunir filmes autorais, séries originais e documentários visuais em uma experiência silenciosa, rápida e visualmente acolhedora — tanto no modo escuro quanto no modo claro.
          </p>

          <div className="flex flex-wrap items-center gap-3 pt-2">
            <button
              type="button"
              onClick={onExploreCatalog}
              className="h-10 px-5 rounded-lg bg-rose-600 hover:bg-rose-500 text-white text-sm font-medium inline-flex items-center gap-2 transition-colors cursor-pointer"
            >
              <Play size={14} fill="currentColor" aria-hidden="true" />
              <span>Explorar catálogo</span>
            </button>
            <button
              type="button"
              onClick={onOpenPlans}
              className="h-10 px-5 rounded-lg bg-white hover:bg-neutral-100 border border-neutral-300 text-neutral-900 dark:bg-white/[0.06] dark:hover:bg-white/[0.12] dark:border-white/[0.1] dark:text-white text-sm font-medium transition-colors cursor-pointer"
            >
              Conhecer planos
            </button>
          </div>
        </section>

        {/* Live Catalog Strip */}
        <section className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-4 py-8 border-y border-neutral-200 dark:border-white/[0.08]">
          {stats.map((item) => (
            <div key={item.label} className="space-y-1">
              <p className="font-display text-3xl font-bold text-neutral-950 dark:text-white tabular-nums">
                {item.value}
              </p>
              <p className="text-xs text-neutral-500 dark:text-gray-400">
                {item.label}
              </p>
            </div>
          ))}
        </section>

        {/* Atmospheric Feature Visual */}
        <section className="grid grid-cols-1 lg:grid-cols-2 gap-8 lg:gap-12 items-center">
          <div className="aspect-[16/10] rounded-2xl overflow-hidden bg-neutral-900 border border-neutral-200/60 dark:border-white/[0.08]">
            <img
              src="/src/assets/images/cine_scifi_horizon_1798316551563.jpg"
              alt="Cena cinematográfica de Horizonte de Bruma ao crepúsculo"
              referrerPolicy="no-referrer"
              className="h-full w-full object-cover"
            />
          </div>

          <div className="space-y-6">
            {PILLARS.map((pillar) => {
              const Icon = pillar.icon;
              return (
                <div key={pillar.title} className="flex items-start gap-4">
                  <div className="size-10 rounded-xl bg-rose-600/10 text-rose-600 dark:text-rose-400 flex items-center justify-center shrink-0">
                    <Icon size={18} aria-hidden="true" />
                  </div>
                  <div className="space-y-1">
                    <h2 className="text-base font-semibold text-neutral-950 dark:text-white">
                      {pillar.title}
                    </h2>
                    <p className="text-sm leading-relaxed text-neutral-600 dark:text-gray-400">
                      {pillar.description}
                    </p>
                  </div>
                </div>
              );
            })}
          </div>
        </section>

        {/* Closing Contact Link */}
        <section className="rounded-2xl bg-white dark:bg-[#14171F] border border-neutral-200 dark:border-white/[0.08] p-7 sm:p-9 flex flex-col sm:flex-row sm:items-center justify-between gap-6">
          <div className="space-y-1 max-w-xl">
            <h2 className="text-xl font-semibold text-neutral-950 dark:text-white">
              Ficou com alguma dúvida ou sugestão de título?
            </h2>
            <p className="text-sm text-neutral-600 dark:text-gray-400">
              Consulte as perguntas frequentes ou envie uma mensagem pela nossa Central de Ajuda.
            </p>
          </div>
          <button
            type="button"
            onClick={onOpenHelp}
            className="h-10 px-5 rounded-lg bg-neutral-900 hover:bg-neutral-800 text-white dark:bg-white dark:hover:bg-neutral-200 dark:text-neutral-950 text-sm font-medium transition-colors cursor-pointer whitespace-nowrap shrink-0"
          >
            Central de ajuda
          </button>
        </section>
      </div>
    </main>
  );
}
