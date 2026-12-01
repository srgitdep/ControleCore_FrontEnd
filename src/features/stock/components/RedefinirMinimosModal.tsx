import { useState } from 'react';
import { createPortal } from 'react-dom';
import { useQuery } from '@tanstack/react-query';
import { useTranslation } from 'react-i18next';
import { getLojas } from '@/features/lojas/api/lojas.api';
import { stockApi } from '../api/stock.api';
import { useStockMutations } from '../hooks/useStock';
import type { CriterioRedefinirMinimos } from '../types/stock.types';

/**
 * Redefinir o mínimo de muitas posições de uma loja de uma vez.
 *
 * A 28/11/2026, 127 das 176 posições com saldo tinham o mínimo igual ao saldo (a equipa
 * escrevia no mínimo a quantidade de entrada) e davam 129 alertas que ninguém usava.
 * Corrigi-los um a um, produto a produto, não é realista.
 *
 * Grava em dois passos: «Contar» pede ao servidor quantas posições mudariam (simulação,
 * nada é gravado), e só depois aparece o botão que grava — muda-se muita coisa de uma vez,
 * e quem o faz tem de ver quanto antes de confirmar.
 */
export function RedefinirMinimosModal({ onClose }: { onClose: () => void }) {
  const { t } = useTranslation('stock');
  const { redefinirMinimos } = useStockMutations();
  const { data: lojas } = useQuery({ queryKey: ['lojas'], queryFn: getLojas });

  const [lojaId, setLojaId] = useState('');
  const [minimo, setMinimo] = useState('2');
  const [criterio, setCriterio] = useState<CriterioRedefinirMinimos>('EM_ALERTA');
  const [contagem, setContagem] = useState<number | null>(null);
  const [aContar, setAContar] = useState(false);
  const [erroContagem, setErroContagem] = useState(false);

  const valor = Number(minimo);
  const valido = lojaId !== '' && minimo.trim() !== '' && Number.isFinite(valor) && valor >= 0;

  // Mudar qualquer escolha invalida a contagem: o botão de gravar só aparece para os
  // valores que foram contados.
  const mudar = <T,>(definir: (v: T) => void) => (v: T) => {
    definir(v);
    setContagem(null);
    setErroContagem(false);
  };

  const contar = async () => {
    if (!valido) return;
    setAContar(true);
    setErroContagem(false);
    try {
      const r = await stockApi.redefinirMinimos({ lojaId, minimo: valor, criterio, simular: true });
      setContagem(r.posicoes);
    } catch {
      setErroContagem(true);
    } finally {
      setAContar(false);
    }
  };

  const gravar = (e: React.FormEvent) => {
    e.preventDefault();
    if (!valido || !contagem) return;
    redefinirMinimos.mutate({ lojaId, minimo: valor, criterio }, { onSuccess: onClose });
  };

  return createPortal(
    <div className="fixed inset-0 z-[60] flex items-center justify-center bg-slate-900/50 p-4 backdrop-blur-sm">
      <div className="w-full max-w-md overflow-hidden rounded-xl bg-white shadow-xl">
        <div className="flex items-center justify-between border-b border-gray-100 bg-gray-50 p-5">
          <div>
            <h2 className="text-lg font-bold text-gray-800">{t('minimos_em_massa.titulo')}</h2>
            <p className="text-xs text-gray-500">{t('minimos_em_massa.subtitulo')}</p>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="text-gray-400 hover:text-gray-700"
            aria-label={t('geral.cancelar')}
          >
            ×
          </button>
        </div>

        <form onSubmit={gravar} className="space-y-4 p-5">
          <div>
            <label htmlFor="minimos-loja" className="mb-1 block text-sm font-medium text-gray-700">
              {t('minimos_em_massa.loja')}
            </label>
            <select
              id="minimos-loja"
              required
              value={lojaId}
              onChange={(e) => mudar(setLojaId)(e.target.value)}
              className="w-full rounded-lg border border-gray-300 p-2 outline-none focus:ring-2 focus:ring-blue-500"
            >
              <option value="">{t('minimos_em_massa.escolher_loja')}</option>
              {(lojas ?? []).map((loja: { id: string; nome: string }) => (
                <option key={loja.id} value={loja.id}>
                  {loja.nome}
                </option>
              ))}
            </select>
          </div>

          <fieldset>
            <legend className="mb-1 block text-sm font-medium text-gray-700">
              {t('minimos_em_massa.quais')}
            </legend>
            {(['EM_ALERTA', 'TODAS'] as const).map((c) => (
              <label key={c} className="flex cursor-pointer items-start gap-2 py-1 text-sm text-gray-700">
                <input
                  type="radio"
                  name="criterio"
                  checked={criterio === c}
                  onChange={() => mudar(setCriterio)(c)}
                  className="mt-0.5 h-4 w-4 border-gray-300 text-blue-600 focus:ring-blue-500"
                />
                <span>{t(`minimos_em_massa.criterio_${c}`)}</span>
              </label>
            ))}
          </fieldset>

          <div>
            <label htmlFor="minimos-valor" className="mb-1 block text-sm font-medium text-gray-700">
              {t('minimos_em_massa.novo_minimo')}
            </label>
            <input
              id="minimos-valor"
              type="number"
              min="0"
              step="any"
              required
              value={minimo}
              onChange={(e) => mudar(setMinimo)(e.target.value)}
              className="w-full rounded-lg border border-gray-300 p-2 outline-none focus:ring-2 focus:ring-blue-500"
            />
            <p className="mt-1 text-xs text-gray-400">{t('minimos_em_massa.ajuda_minimo')}</p>
          </div>

          {contagem !== null && (
            <p
              className={`rounded-lg px-3 py-2 text-sm ${contagem > 0 ? 'bg-amber-50 text-amber-800' : 'bg-gray-50 text-gray-600'}`}
            >
              {contagem > 0
                ? t('minimos_em_massa.vao_mudar', { count: contagem, minimo: valor })
                : t('minimos_em_massa.nenhuma')}
            </p>
          )}
          {erroContagem && (
            <p className="rounded-lg bg-red-50 px-3 py-2 text-sm text-red-700">{t('minimos_em_massa.erro_contar')}</p>
          )}

          <div className="flex justify-end gap-3 pt-2">
            <button
              type="button"
              onClick={onClose}
              className="rounded-lg px-4 py-2 font-medium text-gray-600 hover:bg-gray-100"
            >
              {t('geral.cancelar')}
            </button>
            {contagem ? (
              <button
                type="submit"
                disabled={redefinirMinimos.isPending}
                className="rounded-lg bg-blue-600 px-4 py-2 font-bold text-white hover:bg-blue-700 disabled:opacity-50"
              >
                {redefinirMinimos.isPending
                  ? t('geral.a_processar')
                  : t('minimos_em_massa.confirmar', { count: contagem })}
              </button>
            ) : (
              <button
                type="button"
                onClick={contar}
                disabled={!valido || aContar}
                className="rounded-lg bg-blue-600 px-4 py-2 font-bold text-white hover:bg-blue-700 disabled:opacity-50"
              >
                {aContar ? t('geral.a_processar') : t('minimos_em_massa.contar')}
              </button>
            )}
          </div>
        </form>
      </div>
    </div>,
    document.body,
  );
}
