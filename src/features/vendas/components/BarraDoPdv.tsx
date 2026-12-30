import { Loader2, Menu, ScanLine, Search } from 'lucide-react';
import { useTranslation } from 'react-i18next';
import { useUIStore } from '@/shared/hooks';
import { cn } from '@/shared/utils';
import type { EstadoDaSessao } from '../utils/estadoDaSessao';
import { IconeDoCaixa } from './IconeDoCaixa';

interface BarraDoPdvProps {
  pesquisa: string;
  aoPesquisar: (texto: string) => void;
  temCamara: boolean;
  aoLerCodigo: () => void;
  caixa: EstadoDaSessao;
  /** Abre o caixa se está fechado, fecha-o se está aberto. */
  aoCarregarNoCaixa: () => void;
  /** Volta a perguntar ao servidor pelo caixa, quando não se soube a resposta. */
  aoTentarDeNovo: () => void;
  aTentarDeNovo: boolean;
}

const COR_DO_CAIXA: Record<EstadoDaSessao, string> = {
  aberta: 'border-emerald-200 bg-emerald-50 text-emerald-600 hover:bg-emerald-100',
  sem_sessao: 'border-rose-200 bg-rose-50 text-rose-600 hover:bg-rose-100',
  desconhecida: 'border-amber-200 bg-amber-50 text-amber-600',
  a_verificar: 'border-slate-200 bg-slate-50 text-slate-400',
};

const ROTULO_DO_CAIXA = {
  aberta: 'pdv.caixa_aberto',
  sem_sessao: 'pdv.caixa_fechado',
  desconhecida: 'pdv.erro_verificar_sessao',
  a_verificar: 'pdv.caixa_a_verificar',
} as const satisfies Record<EstadoDaSessao, string>;

/**
 * A única barra do PDV: menu, pesquisa de produtos, leitor de códigos e caixa.
 *
 * Substitui o cabeçalho da aplicação neste ecrã. Com ele, mais a linha da sessão, os separadores
 * e uma segunda pesquisa, os produtos só começavam a um terço do ecrã.
 */
export function BarraDoPdv({
  pesquisa,
  aoPesquisar,
  temCamara,
  aoLerCodigo,
  caixa,
  aoCarregarNoCaixa,
  aoTentarDeNovo,
  aTentarDeNovo,
}: BarraDoPdvProps) {
  const { t } = useTranslation('pos');
  const { t: tShell } = useTranslation('shell');
  const abrirMenu = useUIStore((s) => s.toggleMobileMenu);

  const tituloDoLeitor = temCamara
    ? t('pdv.ler_codigo_titulo_camara')
    : t('pdv.ler_codigo_titulo_sem_camara');
  const tituloDoCaixa = t(ROTULO_DO_CAIXA[caixa]);

  return (
    <header className="shrink-0 bg-white">
      <div className="flex h-16 items-center gap-2 px-3 sm:gap-3 sm:px-6">
        <button
          type="button"
          onClick={abrirMenu}
          className="-ml-1 shrink-0 rounded-lg p-2 text-slate-500 transition-colors hover:bg-slate-100 hover:text-slate-800 lg:hidden"
          aria-label={tShell('cabecalho.abrir_menu')}
        >
          <Menu size={22} />
        </button>

        <div className="relative min-w-0 flex-1">
          <Search className="pointer-events-none absolute left-4 top-1/2 h-5 w-5 -translate-y-1/2 text-gray-400" />
          <input
            type="text"
            placeholder={t('pdv.pesquisar')}
            aria-label={t('pdv.pesquisar')}
            className="h-11 w-full rounded-2xl border-transparent bg-gray-100/80 pl-12 pr-4 transition-all focus:border-transparent focus:bg-white focus:ring-2 focus:ring-blue-500"
            value={pesquisa}
            onChange={(e) => aoPesquisar(e.target.value)}
          />
        </div>

        {/* Sempre visível, mesmo sem câmara: escondê-lo tornava a funcionalidade invisível num
            computador sem webcam. Sem câmara abre na entrada manual do código, que serve para
            embalagens rasgadas e códigos gastos. */}
        <button
          type="button"
          onClick={aoLerCodigo}
          title={tituloDoLeitor}
          aria-label={tituloDoLeitor}
          className="grid h-11 w-11 shrink-0 place-items-center rounded-2xl bg-blue-600 text-white transition-colors hover:bg-blue-700"
        >
          <ScanLine className="h-5 w-5" />
        </button>

        <button
          type="button"
          onClick={caixa === 'desconhecida' ? aoTentarDeNovo : aoCarregarNoCaixa}
          disabled={caixa === 'a_verificar' || aTentarDeNovo}
          title={tituloDoCaixa}
          aria-label={tituloDoCaixa}
          className={cn(
            'grid h-11 w-11 shrink-0 place-items-center rounded-2xl border transition-colors',
            COR_DO_CAIXA[caixa],
          )}
        >
          {caixa === 'a_verificar' ? (
            <Loader2 className="h-5 w-5 animate-spin" />
          ) : (
            <IconeDoCaixa aberto={caixa === 'aberta'} className="h-7 w-7" />
          )}
        </button>
      </div>

      {/* Só quando não se sabe se o caixa está aberto (rede ou servidor em baixo): um ícone
          sozinho não explicava porque não se consegue vender. */}
      {caixa === 'desconhecida' && (
        <div
          role="alert"
          className="flex items-center justify-center gap-2 border-y border-amber-200 bg-amber-50 px-4 py-1.5 text-xs text-amber-800 sm:text-sm"
        >
          <span>{t('pdv.erro_verificar_sessao')}</span>
          <button
            type="button"
            onClick={aoTentarDeNovo}
            disabled={aTentarDeNovo}
            className="font-semibold underline underline-offset-2 disabled:opacity-50"
          >
            {t('pdv.tentar_de_novo')}
          </button>
        </div>
      )}
    </header>
  );
}
