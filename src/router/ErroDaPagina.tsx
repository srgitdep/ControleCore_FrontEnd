import { useLocation, useNavigate, useRouteError } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { RefreshCw } from 'lucide-react';
import { usePosStore, vendaSobreviveARecarga } from '@/features/vendas/store/posStore';
import { eFalhaDeCarregamento } from './falhaDeCarregamento';
import { PaginaAEspera } from './PaginaAEspera';
import { useRecarregarSozinho } from './recarregarSozinho';

/**
 * O ecrã de uma página que não abriu — por não se ter descarregado, ou por um erro seu. Sem
 * ele, o router mostrava «Unexpected Application Error!» em inglês.
 *
 * ## Quando recarrega sozinho
 *
 * Depois de uma publicação, recarregar é a solução, e `useRecarregarSozinho` fá-lo sem
 * perguntar. A venda a meio volta depois, porque fica guardada na aba. Se não estiver guardada,
 * avisa-se: com «Voltar», ainda lá está.
 */
export function ErroDaPagina() {
  const { t } = useTranslation('shell');
  const erro = useRouteError();
  const navigate = useNavigate();
  // `default` é a primeira entrada desta visita: não há página anterior para onde voltar.
  const haAnterior = useLocation().key !== 'default';
  const vendaPorTerminar = usePosStore((s) => s.cartItems.length > 0);

  const porDescarregar = eFalhaDeCarregamento(erro);
  const aRecarregar = useRecarregarSozinho(erro);

  if (aRecarregar) return <PaginaAEspera />;

  return (
    <div role="alert" className="flex min-h-screen items-center justify-center bg-slate-50 p-4">
      <div className="w-full max-w-md rounded-2xl border border-slate-200 bg-white p-6 text-center shadow-sm">
        <h1 className="text-lg font-semibold text-slate-900">
          {porDescarregar ? t('falha.carregar_titulo') : t('falha.erro_titulo')}
        </h1>
        <p className="mt-2 text-sm text-slate-600">
          {porDescarregar ? t('falha.carregar_texto') : t('falha.erro_texto')}
        </p>
        {vendaPorTerminar && vendaSobreviveARecarga() && (
          <p className="mt-3 rounded-lg bg-emerald-50 px-3 py-2 text-sm text-emerald-800">{t('falha.venda_guardada')}</p>
        )}
        {vendaPorTerminar && !vendaSobreviveARecarga() && haAnterior && (
          <p className="mt-3 rounded-lg bg-amber-50 px-3 py-2 text-sm text-amber-800">{t('falha.aviso_venda')}</p>
        )}
        <div className="mt-5 flex flex-wrap justify-center gap-2">
          {haAnterior && (
            <button
              type="button"
              onClick={() => navigate(-1)}
              className="rounded-lg border border-slate-300 px-4 py-2 text-sm font-medium text-slate-700 hover:bg-slate-50"
            >
              {t('falha.voltar')}
            </button>
          )}
          <button
            type="button"
            onClick={() => window.location.reload()}
            className="inline-flex items-center gap-2 rounded-lg bg-blue-600 px-4 py-2 text-sm font-medium text-white hover:bg-blue-700"
          >
            <RefreshCw size={16} aria-hidden="true" />
            {t('falha.recarregar')}
          </button>
        </div>
      </div>
    </div>
  );
}
