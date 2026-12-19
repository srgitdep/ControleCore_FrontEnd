import { X } from 'lucide-react';
import { useTranslation } from 'react-i18next';
import { usePermissions } from '@/features/auth';
import { FormularioProcura, useRegistarPedidoCliente } from '@/features/pedidos-cliente';

/**
 * Regista o artigo que o cliente pediu e a loja não tinha — independente do carrinho e da
 * venda: o cliente pode nunca comprar nada e o pedido continua a valer como sinal do que
 * falta. Com o artigo do catálogo ligado, o servidor vê o stock da loja e sugere a causa;
 * com cliente identificado, pode-se pedir para o avisar quando houver.
 */
export function PedirProdutoModal({
  sessaoId,
  clienteId,
  lojaId,
  onClose,
}: {
  sessaoId: string;
  clienteId?: string;
  lojaId?: string;
  onClose: () => void;
}) {
  const { t } = useTranslation('pos');
  const { hasPermission } = usePermissions();
  const registar = useRegistarPedidoCliente({ avisarErros: false });

  return (
    <div className="fixed inset-0 z-[60] flex items-start justify-center overflow-y-auto bg-black/60 p-4 pt-[6vh] backdrop-blur-sm">
      <div className="flex w-full max-w-md flex-col overflow-hidden rounded-2xl bg-white shadow-2xl">
        <div className="flex shrink-0 items-center justify-between border-b border-slate-100 p-5">
          <h2 className="text-lg font-bold text-slate-900">{t('pedidoCliente.titulo')}</h2>
          <button
            onClick={onClose}
            className="rounded-lg p-1.5 text-slate-400 hover:bg-slate-100"
            aria-label={t('pedidoCliente.fechar')}
          >
            <X size={18} />
          </button>
        </div>

        <p className="px-5 pt-4 text-xs text-slate-500">{t('pedidoCliente.ajuda')}</p>
        <FormularioProcura
          comCliente={!!clienteId}
          podeEscolherCausa={hasPermission('read', 'oportunidades')}
          aRegistar={registar.isPending}
          textoBotao={t('pedidoCliente.registar')}
          lojaId={lojaId}
          onRegistar={(campos) =>
            registar.mutateAsync({ ...campos, sessaoId, clienteId }).then(onClose)
          }
        />
      </div>
    </div>
  );
}
