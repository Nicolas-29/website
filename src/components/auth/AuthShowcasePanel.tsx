import { useState } from 'react';
import { BRAND_LOGO } from '../../data/menus';

const SHOWCASE_IMAGE = '/src/assets/images/cine_noir_detective_1798316551074.jpg';

export default function AuthShowcasePanel() {
  const [imageFailed, setImageFailed] = useState(false);

  return (
    <aside className="hidden lg:flex relative flex-col justify-between overflow-hidden rounded-xl border border-white/[0.08] bg-[#161618] p-10 min-h-[680px]">
      {!imageFailed && (
        <img
          src={SHOWCASE_IMAGE}
          alt="Rua noturna iluminada por lampiões âmbar em atmosfera de cinema noir"
          referrerPolicy="no-referrer"
          onError={() => setImageFailed(true)}
          className="absolute inset-0 h-full w-full object-cover object-center opacity-85"
        />
      )}

      <div
        aria-hidden="true"
        className="absolute inset-0 bg-gradient-to-t from-[#0f0f11] via-[#111111]/45 to-[#111111]/70"
      />

      <div className="relative z-10 flex items-center gap-3">
        <img src={BRAND_LOGO} alt="Logo CineArco" className="size-8 shrink-0" />
        <span className="text-lg font-semibold tracking-tight text-white">
          CineArco
        </span>
      </div>

      <div className="relative z-10 max-w-md space-y-4">
        <h2 className="text-3xl font-semibold tracking-tight text-white leading-tight text-balance">
          Suas histórias favoritas em um só lugar.
        </h2>
        <p className="text-[15px] leading-relaxed text-gray-300">
          Entre para salvar filmes e séries na sua lista, retomar prévias e
          acompanhar lançamentos com acesso rápido por e-mail ou redes sociais.
        </p>
        <div className="pt-2 flex flex-wrap items-center gap-x-3 gap-y-1 text-xs text-gray-300">
          <span>Lista pessoal</span>
          <span aria-hidden="true">·</span>
          <span>Verificação por código</span>
          <span aria-hidden="true">·</span>
          <span>2FA opcional</span>
        </div>
      </div>
    </aside>
  );
}
