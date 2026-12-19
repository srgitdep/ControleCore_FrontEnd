import { useEffect, useMemo, useState } from 'react';
import { createPortal } from 'react-dom';
import { useQuery } from '@tanstack/react-query';
import { ClipboardList, Loader2, X } from 'lucide-react';
import { useTranslation } from 'react-i18next';
import { MenuExportar } from '@/shared/exportacao';
import { cn } from '@/shared/utils/cn';
import { getLojas } from '../api/lojas.api';

interface LojaComArmazens {
  id: string;
  nome: string;
  isActive?: boolean;
  armazens?: Array<{ id: string; nome: string; isActive?: boolean }>;
}

interface ExportarStockDaLojaProps {
  /** Loja já escolhida (o detalhe de uma loja, o inventário de uma loja). */
  lojaId?: string;
  /** Armazém já escolhido (a origem de uma transferência). */
  armazemId?: string;
  /** Abre já como folha de contagem (inventário). */
  paraContagem?: boolean;
  /** Texto do botão; por omissão «Imprimir stock da loja». */
  rotulo?: string;
  compacto?: boolean;
  className?: string;
}

/**
 * A lista de produtos que uma loja tem neste momento — para imprimir antes de um inventário
 * ou de uma transferência, descarregar, ou mandar por WhatsApp ou e-mail.
 *
 * Escolhe-se a loja (e, se quiser, um armazém); a folha de contagem leva uma coluna em
 * branco para escrever o que se contou. A lista é a `stock-da-loja` do servidor, que só
 * mostra a quantidade do sistema a quem pode vê-la.
 */
export function ExportarStockDaLoja({
  lojaId: lojaInicial,
  armazemId: armazemInicial,
  paraContagem: contagemInicial = false,
  rotulo,
  compacto = false,
  className,
}: ExportarStockDaLojaProps) {
  const { t } = useTranslation();
  const [aberto, setAberto] = useState(false);
  const [lojaId, setLojaId] = useState(lojaInicial ?? '');
  const [armazemId, setArmazemId] = useState(armazemInicial ?? '');
  const [paraContagem, setParaContagem] = useState(contagemInicial);
  const [incluirSemSaldo, setIncluirSemSaldo] = useState(false);

  const { data: lojas = [], isLoading } = useQuery({
    queryKey: ['lojas', 'para-exportar-stock'],
    queryFn: async (): Promise<LojaComArmazens[]> => {
      const dados = (await getLojas()) as LojaComArmazens[] | undefined;
      return (Array.isArray(dados) ? dados : [])
        .filter((l) => l.isActive !== false)
        .sort((a, b) => a.nome.localeCompare(b.nome));
    },
    enabled: aberto,
    staleTime: 60_000,
  });

  // Uma só loja: não há o que escolher.
  useEffect(() => {
    if (!lojaId && lojas.length === 1) setLojaId(lojas[0].id);
  }, [lojas, lojaId]);

  // O armazém escolhido diz a loja (ex.: aberto a partir da origem de uma transferência).
  useEffect(() => {
    if (lojaId || !armazemId) return;
    const dona = lojas.find((l) => l.armazens?.some((a) => a.id === armazemId));
    if (dona) setLojaId(dona.id);
  }, [lojas, lojaId, armazemId]);

  const loja = lojas.find((l) => l.id === lojaId);
  const armazens = useMemo(
    () => (loja?.armazens ?? []).filter((a) => a.isActive !== false),
    [loja],
  );

  const titulo = loja
    ? `${t('exportar.stock_loja.titulo')} — ${loja.nome}`
    : t('exportar.stock_loja.titulo');

  return (
    <>
      <button
        type="button"
        onClick={() => setAberto(true)}
        title={compacto ? (rotulo ?? t('exportar.stock_loja.botao')) : undefined}
        aria-label={compacto ? (rotulo ?? t('exportar.stock_loja.botao')) : undefined}
        className={cn(
          'flex items-center gap-2 rounded-lg border border-gray-300 bg-white text-sm font-medium text-gray-700 shadow-sm transition-colors hover:bg-gray-50',
          compacto ? 'p-2' : 'px-3 py-2',
          className,
        )}
      >
        <ClipboardList size={16} />
        {!compacto && <span>{rotulo ?? t('exportar.stock_loja.botao')}</span>}
      </button>

      {aberto &&
        createPortal(
          <div
            className="fixed inset-0 z-[60] flex items-center justify-center bg-slate-900/50 p-4 backdrop-blur-sm"
            role="dialog"
            aria-modal="true"
            aria-labelledby="stock-loja-titulo"
          >
            <div className="w-full max-w-md rounded-xl bg-white shadow-xl">
              <div className="flex items-start justify-between border-b border-gray-100 bg-gray-50 px-5 py-4">
                <div>
                  <h2 id="stock-loja-titulo" className="text-lg font-bold text-gray-800">
                    {t('exportar.stock_loja.titulo')}
                  </h2>
                  <p className="mt-0.5 text-xs text-gray-500">{t('exportar.stock_loja.descricao')}</p>
                </div>
                <button
                  type="button"
                  onClick={() => setAberto(false)}
                  className="rounded-lg p-1.5 text-gray-400 hover:bg-gray-100 hover:text-gray-700"
                  aria-label={t('exportar.fechar')}
                >
                  <X size={18} />
                </button>
              </div>

              <div className="space-y-4 p-5">
                {isLoading ? (
                  <p className="flex items-center gap-2 text-sm text-gray-500">
                    <Loader2 size={16} className="animate-spin" />
                    {t('exportar.stock_loja.a_carregar')}
                  </p>
                ) : lojas.length === 0 ? (
                  <p className="text-sm text-gray-500">{t('exportar.stock_loja.sem_lojas')}</p>
                ) : (
                  <>
                    <label className="block">
                      <span className="mb-1 block text-sm font-medium text-gray-700">
                        {t('exportar.stock_loja.loja')}
                      </span>
                      <select
                        value={lojaId}
                        onChange={(e) => {
                          setLojaId(e.target.value);
                          setArmazemId('');
                        }}
                        className="w-full rounded-lg border border-gray-300 px-3 py-2 text-sm focus:border-blue-500 focus:outline-none"
                      >
                        <option value="">{t('exportar.stock_loja.escolher_loja')}</option>
                        {lojas.map((l) => (
                          <option key={l.id} value={l.id}>
                            {l.nome}
                          </option>
                        ))}
                      </select>
                    </label>

                    {armazens.length > 1 && (
                      <label className="block">
                        <span className="mb-1 block text-sm font-medium text-gray-700">
                          {t('exportar.stock_loja.armazem')}
                        </span>
                        <select
                          value={armazemId}
                          onChange={(e) => setArmazemId(e.target.value)}
                          className="w-full rounded-lg border border-gray-300 px-3 py-2 text-sm focus:border-blue-500 focus:outline-none"
                        >
                          <option value="">{t('exportar.stock_loja.todos_armazens')}</option>
                          {armazens.map((a) => (
                            <option key={a.id} value={a.id}>
                              {a.nome}
                            </option>
                          ))}
                        </select>
                      </label>
                    )}

                    <label className="flex items-start gap-2 text-sm text-gray-700">
                      <input
                        type="checkbox"
                        checked={paraContagem}
                        onChange={(e) => setParaContagem(e.target.checked)}
                        className="mt-0.5 rounded border-gray-300"
                      />
                      {t('exportar.stock_loja.para_contagem')}
                    </label>
                    <label className="flex items-start gap-2 text-sm text-gray-700">
                      <input
                        type="checkbox"
                        checked={incluirSemSaldo}
                        onChange={(e) => setIncluirSemSaldo(e.target.checked)}
                        className="mt-0.5 rounded border-gray-300"
                      />
                      {t('exportar.stock_loja.sem_saldo')}
                    </label>
                  </>
                )}
              </div>

              <div className="flex justify-end gap-2 border-t border-gray-100 px-5 py-4">
                <button
                  type="button"
                  onClick={() => setAberto(false)}
                  className="rounded-lg px-4 py-2 text-sm font-medium text-gray-600 hover:bg-gray-100"
                >
                  {t('exportar.cancelar')}
                </button>
                <MenuExportar
                  lista="stock-da-loja"
                  titulo={titulo}
                  desactivado={!lojaId}
                  filtros={{
                    lojaId,
                    armazemId: armazemId || undefined,
                    paraContagem: paraContagem || undefined,
                    incluirSemSaldo: incluirSemSaldo || undefined,
                  }}
                />
              </div>
            </div>
          </div>,
          document.body,
        )}
    </>
  );
}
