import { useState, type FormEvent } from 'react';
import { AlertTriangle, Loader2, X } from 'lucide-react';
import { useTranslation } from 'react-i18next';
import { mensagemDeErro, nomeDeExibicao } from '@/shared/utils';
import type { PedidoProcura } from '../api/procura.api';
import { eClienteJaAssociado } from '../domain/procura';
import { useAssociarClienteProcura } from '../hooks/useProcura';
import { EscolherCliente, type ClienteEscolhido } from './EscolherCliente';

interface Props {
  pedido: PedidoProcura;
  onClose: () => void;
}

/**
 * Associar ou substituir o cliente num pedido de procura (`POST /crm/procura/:id/cliente`).
 * Trocar um cliente existente exige confirmação explícita — tanto quando o pedido já
 * veio com cliente como se outra pessoa associou um entretanto (409 `cliente_ja_associado`).
 */
export function AssociarClienteProcuraModal({ pedido, onClose }: Props) {
  const { t } = useTranslation('crm');
  const [cliente, setCliente] = useState<ClienteEscolhido | null>(null);
  const [confirmarSubstituicao, setConfirmarSubstituicao] = useState(false);
  const [erro, setErro] = useState<string | null>(null);

  const associar = useAssociarClienteProcura({ avisarErros: false });
  const jaTemCliente = pedido.cliente !== null;

  const enviar = (substituir: boolean) => {
    if (!cliente) {
      setErro(t('procura.cliente_modal.escolher_obrigatorio'));
      return;
    }
    setErro(null);
    associar
      .mutateAsync({
        id: pedido.id,
        dto: {
          clienteId: cliente.id,
          ...(substituir ? { substituir: true } : {}),
        },
      })
      .then(onClose)
      .catch((err: unknown) => {
        if (eClienteJaAssociado(err)) {
          setConfirmarSubstituicao(true);
          return;
        }
        setErro(mensagemDeErro(err, t('procura.erro_cliente')));
      });
  };

  const submeter = (e: FormEvent) => {
    e.preventDefault();
    if (!cliente) {
      setErro(t('procura.cliente_modal.escolher_obrigatorio'));
      return;
    }
    // Se já conhecemos outro cliente no pedido, pedimos confirmação antes de enviar `substituir`.
    if (jaTemCliente && !confirmarSubstituicao) {
      setConfirmarSubstituicao(true);
      return;
    }
    enviar(confirmarSubstituicao);
  };

  return (
    <div className="fixed inset-0 z-[60] flex items-start justify-center overflow-y-auto bg-black/60 p-4 pt-[8vh] backdrop-blur-sm">
      <div className="w-full max-w-md overflow-hidden rounded-2xl bg-white shadow-2xl">
        <header className="flex items-center justify-between border-b border-slate-100 px-5 py-4">
          <div className="min-w-0">
            <h2 className="text-base font-bold text-slate-900">
              {jaTemCliente
                ? t('procura.cliente_modal.titulo_trocar')
                : t('procura.cliente_modal.titulo_associar')}
            </h2>
            <p className="truncate text-xs text-slate-500">
              {pedido.nomeProduto} · {pedido.loja.nome}
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="rounded-lg p-1.5 text-slate-400 hover:bg-slate-100"
            aria-label={t('comum.cancelar')}
          >
            <X size={18} />
          </button>
        </header>

        <form onSubmit={submeter} className="space-y-4 p-5" noValidate>
          {pedido.cliente && (
            <div className="rounded-lg border border-slate-200 bg-slate-50 px-3 py-2 text-xs text-slate-600">
              <span className="font-medium text-slate-700">
                {t('procura.cliente_modal.actual')}:
              </span>{' '}
              {nomeDeExibicao(pedido.cliente)}
              {pedido.cliente.telefone ? ` · ${pedido.cliente.telefone}` : ''}
            </div>
          )}

          <div>
            <label
              htmlFor="procura-associar-cliente"
              className="mb-1 block text-sm font-medium text-slate-700"
            >
              {t('procura.cliente_modal.novo_cliente')}
            </label>
            <EscolherCliente
              id="procura-associar-cliente"
              autoFocus
              valor={cliente}
              excluirId={pedido.cliente?.id}
              invalido={!!erro}
              onChange={(c) => {
                setCliente(c);
                setConfirmarSubstituicao(false);
                setErro(null);
              }}
            />
          </div>

          {confirmarSubstituicao && cliente && (
            <div
              role="alert"
              className="flex items-start gap-2 rounded-xl border border-amber-200 bg-amber-50 p-3 text-xs text-amber-900"
            >
              <AlertTriangle size={15} className="mt-0.5 shrink-0 text-amber-700" />
              <p>
                {pedido.cliente
                  ? t('procura.cliente_modal.confirmar_substituicao', {
                      actual: nomeDeExibicao(pedido.cliente),
                      novo: nomeDeExibicao(cliente),
                    })
                  : t('procura.cliente_modal.confirmar_substituicao_concorrente', {
                      novo: nomeDeExibicao(cliente),
                    })}
              </p>
            </div>
          )}

          {erro && (
            <p role="alert" className="rounded-lg bg-rose-50 px-3 py-2 text-sm text-rose-700">
              {erro}
            </p>
          )}

          <div className="flex justify-end gap-2 border-t border-slate-100 pt-4">
            <button
              type="button"
              onClick={onClose}
              className="rounded-lg px-4 py-2 text-sm font-medium text-slate-600 hover:bg-slate-100"
            >
              {t('comum.cancelar')}
            </button>
            <button
              type="submit"
              disabled={associar.isPending || !cliente}
              className="inline-flex items-center gap-2 rounded-lg bg-slate-900 px-4 py-2 text-sm font-semibold text-white hover:bg-slate-800 disabled:opacity-50"
            >
              {associar.isPending && <Loader2 size={14} className="animate-spin" />}
              {confirmarSubstituicao
                ? t('procura.cliente_modal.confirmar_botao')
                : jaTemCliente
                  ? t('procura.cliente_modal.substituir')
                  : t('procura.cliente_modal.associar')}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
