import { ArrowLeft, Compass } from 'lucide-react';

interface NotFoundPageProps {
  onGoHome: () => void;
  onExploreCatalog: () => void;
}

export default function NotFoundPage({
  onGoHome,
  onExploreCatalog,
}: NotFoundPageProps) {
  return (
    <main className="pt-16 flex-1 min-h-[calc(100vh-4rem)] bg-[#F8F9FB] dark:bg-[#0D0E12] flex items-center justify-center px-4 sm:px-6 transition-colors duration-300">
      <div className="max-w-lg w-full text-center space-y-5 py-16">
        <p className="font-display text-6xl font-bold text-rose-600 dark:text-rose-500 tabular-nums">
          404
        </p>
        <h1 className="text-2xl sm:text-3xl font-semibold tracking-tight text-neutral-950 dark:text-white">
          Página não encontrada
        </h1>
        <p className="text-[15px] leading-relaxed text-neutral-600 dark:text-gray-400">
          O endereço acessado não existe ou foi movido. Volte à página inicial ou explore o catálogo completo do CineArco.
        </p>
        <div className="pt-2 flex flex-wrap items-center justify-center gap-3">
          <button
            type="button"
            onClick={onGoHome}
            className="h-10 px-5 rounded-lg bg-rose-600 hover:bg-rose-500 text-white text-sm font-medium inline-flex items-center gap-2 transition-colors cursor-pointer"
          >
            <ArrowLeft size={15} aria-hidden="true" />
            <span>Ir para o início</span>
          </button>
          <button
            type="button"
            onClick={onExploreCatalog}
            className="h-10 px-5 rounded-lg bg-white hover:bg-neutral-100 border border-neutral-300 text-neutral-900 dark:bg-white/[0.06] dark:hover:bg-white/[0.12] dark:border-white/[0.1] dark:text-white text-sm font-medium inline-flex items-center gap-2 transition-colors cursor-pointer"
          >
            <Compass size={15} aria-hidden="true" />
            <span>Explorar catálogo</span>
          </button>
        </div>
      </div>
    </main>
  );
}
