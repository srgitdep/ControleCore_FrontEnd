import { useEffect, useState } from 'react';
import { X } from 'lucide-react';
import { useTranslation } from 'react-i18next';

import { idiomaActivo, linguaDoBrowser, temIdiomaEscolhido, type Idioma } from '@/i18n';
import { useMudarIdioma } from '@/shared/hooks/useMudarIdioma';

/** Cada frase na sua língua: quem precisa dela pode não ler português. */
const CONVITE: Record<Idioma, { ver: string; fechar: string }> = {
  pt: { ver: 'Ver esta página em português', fechar: 'Fechar' },
  en: { ver: 'View this page in English', fechar: 'Close' },
  zh: { ver: '查看本页中文版', fechar: '关闭' },
};

/**
 * O convite a ler na língua do browser, nas páginas públicas.
 *
 * Estas páginas abrem na língua do seu endereço (ver `linguaDaPagina`), que pode não ser a de quem
 * chega. Um convite e não um redireccionamento: o robô do Google tem o browser em inglês, e nunca
 * chegava a ler a versão portuguesa. É um toque, e a escolha fica guardada.
 *
 * Flutua no fundo em vez de empurrar a página: só se sabe a língua do browser depois de a página
 * já estar à vista.
 *
 * Decide a cada mudança de língua, e não só ao montar: quem volta do login chega aqui ainda na
 * língua do browser, e o português vem logo a seguir (`aplicarLinguaDaPagina`).
 */
export function AvisoDeLingua() {
  useTranslation(); // volta a desenhar quando a língua muda
  const mudarIdioma = useMudarIdioma();
  const [noBrowser, setNoBrowser] = useState(false);
  const [decidido, setDecidido] = useState(false);
  useEffect(() => setNoBrowser(true), []);

  const lingua = linguaDoBrowser();
  if (!noBrowser || decidido || temIdiomaEscolhido() || lingua === idiomaActivo()) return null;

  const escolher = (escolhida: Idioma) => {
    // Falhou a descarregar: o convite fica, para se poder tentar outra vez.
    void mudarIdioma(escolhida).then(() => setDecidido(true), () => undefined);
  };

  return (
    <div
      lang={lingua === 'zh' ? 'zh-CN' : lingua}
      style={{
        position: 'fixed', bottom: 16, left: '50%', transform: 'translateX(-50%)', zIndex: 60,
        display: 'flex', alignItems: 'center', gap: 4,
        // Sem `max-content`, o `left: 50%` só lhe deixa meio ecrã e a frase parte em três linhas.
        width: 'max-content', maxWidth: 'calc(100vw - 32px)',
        borderRadius: 999, background: 'var(--escuro)', padding: '4px 6px 4px 18px',
        boxShadow: '0 12px 32px rgb(10 22 40 / 0.28)',
      }}
    >
      <button
        type="button"
        onClick={() => escolher(lingua)}
        style={{ background: 'none', border: 0, padding: '9px 6px', cursor: 'pointer', font: 'inherit', fontSize: 14, fontWeight: 600, color: '#fff' }}
      >
        {CONVITE[lingua].ver}
      </button>
      <button
        type="button"
        aria-label={CONVITE[lingua].fechar}
        onClick={() => escolher(idiomaActivo())}
        style={{ display: 'grid', placeItems: 'center', background: 'none', border: 0, padding: 9, cursor: 'pointer', color: '#9fb3cf' }}
      >
        <X size={16} />
      </button>
    </div>
  );
}
