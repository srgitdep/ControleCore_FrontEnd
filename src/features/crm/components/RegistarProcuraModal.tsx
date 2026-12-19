import { useEffect, useState } from 'react';
import { X } from 'lucide-react';
import { useTranslation } from 'react-i18next';
import { usePermissions } from '@/features/auth';
import {
  CANAIS_COMERCIAIS,
  type CanalComercial,
} from '@/features/pedidos-cliente/api/pedidosCliente.api';
import { FormularioProcura } from '@/features/pedidos-cliente/components/FormularioProcura';
import { cn } from '@/shared/utils';
import { useLojasProcura, useRegistarProcuraCrm } from '../hooks/useProcura';
import { EscolherCliente, type ClienteEscolhido } from './EscolherCliente';

const ENTRADA =
  'w-full rounded-lg border bg-white px-3 py-2.5 text-base focus:outline-none focus:ring-2 focus:ring-blue-600';

interface Props {
  /** Loja pré-seleccionada pelo filtro da aba, quando existe. */
  lojaInicialId?: string;
  onClose: () => void;
}

/**
 * Registar um pedido de procura fora do caixa (plano §4.17, F2.4 — `POST /crm/procura`).
 * Reutiliza `FormularioProcura` do POS para manter exactamente a mesma validação e UX,
 * acrescentando apenas a loja permitida, o canal e o cliente opcional.
 */
export function RegistarProcuraModal({ lojaInicialId, onClose }: Props) {
  const { t } = useTranslation('crm');
  const { hasPermission } = usePermissions();
  const { data: lojas = [], isLoading: aCarregarLojas } = useLojasProcura();
  const registar = useRegistarProcuraCrm({ avisarErros: false });

  const [lojaId, setLojaId] = useState(lojaInicialId ?? '');
  const [canal, setCanal] = useState<CanalComercial>('BALCAO');
  const [cliente, setCliente] = useState<ClienteEscolhido | null>(null);
  const [errosExtras, setErrosExtras] = useState<Record<string, string>>({});

  // Se o perfil só vê uma loja, evita obrigar a escolher a única opção disponível.
  useEffect(() => {
    if (!lojaId && lojas.length === 1) {
      setLojaId(lojas[0].id);
    } else if (lojaId && lojas.length > 0 && !lojas.some((l) => l.id === lojaId)) {
      setLojaId(lojas.length === 1 ? lojas[0].id : '');
    }
  }, [lojas, lojaId]);

  const limparErro = (campo: string) =>
    setErrosExtras((atual) => (atual[campo] ? { ...atual, [campo]: '' } : atual));

  return (
    <div className="fixed inset-0 z-[60] flex items-start justify-center overflow-y-auto bg-black/60 p-4 pt-[5vh] backdrop-blur-sm">
      <div className="flex w-full max-w-md flex-col overflow-hidden rounded-2xl bg-white shadow-2xl">
        <div className="flex shrink-0 items-center justify-between border-b border-slate-100 p-5">
          <div>
            <h2 className="text-lg font-bold text-slate-900">{t('procura.novo_titulo')}</h2>
            <p className="mt-0.5 text-xs text-slate-500">{t('procura.novo_subtitulo')}</p>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="rounded-lg p-1.5 text-slate-400 hover:bg-slate-100"
            aria-label={t('comum.cancelar')}
          >
            <X size={18} />
          </button>
        </div>

        {!aCarregarLojas && lojas.length === 0 ? (
          <div className="p-5 text-sm text-slate-600">{t('procura.sem_lojas_disponiveis')}</div>
        ) : (
          <FormularioProcura
            comCliente={cliente !== null}
            podeEscolherCausa={hasPermission('read', 'oportunidades')}
            aRegistar={registar.isPending}
            textoBotao={t('procura.registar')}
            lojaId={lojaId || undefined}
            onErroDeOutroCampo={(campo, mensagem) =>
              setErrosExtras((atual) => ({ ...atual, [campo]: mensagem }))
            }
            antes={
              <>
                <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                  <div>
                    <label
                      htmlFor="procura-crm-loja"
                      className="mb-1 block text-sm font-medium text-slate-700"
                    >
                      {t('procura.campo_loja')}
                    </label>
                    <select
                      id="procura-crm-loja"
                      value={lojaId}
                      disabled={aCarregarLojas}
                      onChange={(e) => {
                        setLojaId(e.target.value);
                        limparErro('lojaId');
                      }}
                      className={cn(
                        ENTRADA,
                        errosExtras.lojaId ? 'border-rose-400' : 'border-slate-300',
                      )}
                    >
                      <option value="">{t('procura.escolher_loja')}</option>
                      {lojas.map((l) => (
                        <option key={l.id} value={l.id}>
                          {l.nome}
                        </option>
                      ))}
                    </select>
                    {errosExtras.lojaId && (
                      <p className="mt-1 text-xs text-rose-600">{errosExtras.lojaId}</p>
                    )}
                  </div>

                  <div>
                    <label
                      htmlFor="procura-crm-canal"
                      className="mb-1 block text-sm font-medium text-slate-700"
                    >
                      {t('procura.campo_canal')}
                    </label>
                    <select
                      id="procura-crm-canal"
                      value={canal}
                      onChange={(e) => {
                        setCanal(e.target.value as CanalComercial);
                        limparErro('canal');
                      }}
                      className={cn(
                        ENTRADA,
                        errosExtras.canal ? 'border-rose-400' : 'border-slate-300',
                      )}
                    >
                      {CANAIS_COMERCIAIS.map((c) => (
                        <option key={c} value={c}>
                          {t(`clientes.canal_comercial.${c}`)}
                        </option>
                      ))}
                    </select>
                    {errosExtras.canal && (
                      <p className="mt-1 text-xs text-rose-600">{errosExtras.canal}</p>
                    )}
                  </div>
                </div>

                <div>
                  <label
                    htmlFor="procura-crm-cliente"
                    className="mb-1 block text-sm font-medium text-slate-700"
                  >
                    {t('procura.campo_cliente_opcional')}
                  </label>
                  <EscolherCliente
                    id="procura-crm-cliente"
                    valor={cliente}
                    invalido={!!errosExtras.clienteId}
                    onChange={(c) => {
                      setCliente(c);
                      limparErro('clienteId');
                    }}
                  />
                  {errosExtras.clienteId && (
                    <p className="mt-1 text-xs text-rose-600">{errosExtras.clienteId}</p>
                  )}
                </div>
              </>
            }
            onRegistar={async (campos) => {
              if (!lojaId) {
                setErrosExtras((atual) => ({
                  ...atual,
                  lojaId: t('procura.loja_obrigatoria'),
                }));
                return;
              }
              await registar.mutateAsync({
                ...campos,
                lojaId,
                canal,
                clienteId: cliente?.id,
              });
              onClose();
            }}
          />
        )}
      </div>
    </div>
  );
}
