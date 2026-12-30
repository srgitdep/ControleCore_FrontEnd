import { useState } from 'react';
import { createPortal } from 'react-dom';
import { CheckCircle2, Mail, Share2, X, Printer } from 'lucide-react';
import { api } from '@/shared/config';
import toast from 'react-hot-toast';
import { useTranslation } from 'react-i18next';
import { formatDataHoraMaputo, formatMoeda } from '@/shared/utils';
import { formatNumero2 } from '../utils/formatNumero';
import { lerTalao, type VendaDoTalao } from '../utils/talao';
import { nomeDoPdf, talaoEmPdf } from '../utils/talaoPdf';

interface ReceiptModalProps {
  receiptData: VendaDoTalao;
  onClose: () => void;
  viewOnly?: boolean;
}

export function ReceiptModal({ receiptData, onClose, viewOnly = false }: ReceiptModalProps) {
  const { t } = useTranslation('pos');
  const [email, setEmail] = useState('');
  const [isSending, setIsSending] = useState(false);
  const [showEmailInput, setShowEmailInput] = useState(false);

  const talao = lerTalao(receiptData);
  const { emitente, cliente } = talao;

  const handleSendEmail = async () => {
    if (!email) return;
    setIsSending(true);
    try {
      await api.post(`/vendas/${talao.vendaId}/send-receipt`, { email });
      toast.success(t('recibo.enviado'));
      setShowEmailInput(false);
    } catch (error) {
      toast.error(t('recibo.erro_enviar'));
    } finally {
      setIsSending(false);
    }
  };

  const handlePrint = () => {
    window.print();
  };

  const handleShare = async () => {
    if (navigator.share) {
      try {
        const pdfBlob = talaoEmPdf(talao).output('blob');
        const file = new File([pdfBlob], nomeDoPdf(talao.numero), { type: 'application/pdf' });
        
        if (navigator.canShare && navigator.canShare({ files: [file] })) {
          await navigator.share({
            title: t('recibo.titulo'),
            text: t('recibo.partilha_texto', { numero: talao.numero }),
            files: [file]
          });
        } else {
          await navigator.share({
            title: t('recibo.titulo'),
            text: `${t('recibo.partilha_texto', { numero: talao.numero })}\n${t('recibo.partilha_total', { valor: formatMoeda(talao.total) })}`,
          });
        }
      } catch (error) {
        console.log('Error sharing', error);
      }
    } else {
      toast.error(t('recibo.partilha_nao_suportada'));
    }
  };

  // Fora da página, em `body`, e sem posição fixa ao imprimir: fixo, só saía a primeira folha, e
  // uma compra grande ficava sem o total. `data-so-imprimir` esconde o resto (ver `index.css`).
  return createPortal(
    <div data-so-imprimir className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/40 backdrop-blur-sm print:static print:bg-white print:p-0 print:block">
      <div className="bg-white shadow-2xl rounded-2xl w-full max-w-sm overflow-hidden flex flex-col max-h-[90vh] print:block print:overflow-visible print:max-h-none print:shadow-none print:rounded-none">
        
        {/* Scrollable Receipt Area */}
        <div className="flex-1 overflow-y-auto p-6 font-mono text-sm text-slate-800 bg-[#fdfdfc] print:p-0 print:overflow-visible">
          <div className="text-center mb-6">
            {emitente && (
              <>
                <h2 className="text-xl font-bold uppercase tracking-widest mb-1 break-words">{emitente.nome}</h2>
                <p className="text-xs text-slate-500">{t('recibo.nuit', { nuit: emitente.nuit })}</p>
                {emitente.morada && <p className="text-xs text-slate-500">{emitente.morada}</p>}
                {emitente.telefone && <p className="text-xs text-slate-500">{t('recibo.telefone', { telefone: emitente.telefone })}</p>}
                {emitente.loja && (
                  <div className="mt-2 text-xs text-slate-500">
                    <p>{t('recibo.loja', { nome: emitente.loja.nome })}</p>
                    {emitente.loja.morada && <p>{emitente.loja.morada}</p>}
                  </div>
                )}
                <div className="border-b-2 border-dashed border-slate-300 my-4"></div>
              </>
            )}
            <p className="text-xs font-semibold">{t('recibo.talao')}</p>
            <p className="text-xs">{formatDataHoraMaputo(talao.data)}</p>
            <p className="text-xs mt-1">{t('recibo.doc', { numero: talao.numero })}</p>
            {talao.operador && <p className="text-xs mt-1">{t('recibo.op', { nome: talao.operador })}</p>}
            {cliente && (
              <div className="text-xs mt-2">
                <p>{t('recibo.cliente', { nome: cliente.nome })}</p>
                {cliente.nuit && <p>{t('recibo.cliente_nuit', { nuit: cliente.nuit })}</p>}
              </div>
            )}
          </div>

          <div className="border-b border-dashed border-slate-300 mb-4"></div>

          <div className="space-y-3 mb-4">
            <div className="flex justify-between text-xs font-bold uppercase text-slate-500 mb-1">
              <span>{t('recibo.qtd_produto')}</span>
              <span>{t('recibo.pdf_col_subtotal')}</span>
            </div>
            {talao.linhas.map((linha, idx) => (
              <div key={idx} className="flex justify-between items-start text-xs break-inside-avoid">
                <div className="pr-2">
                  <p className="font-semibold line-clamp-1">{linha.nome ?? t('recibo.nd')}</p>
                  <p className="text-slate-500">
                    {linha.quantidade} x {formatNumero2(linha.precoUnitario)}
                    {linha.taxaIva !== null && ` · ${t('recibo.taxa_iva', { taxa: linha.taxaIva })}`}
                  </p>
                </div>
                <span className="font-semibold whitespace-nowrap">{formatMoeda(linha.subtotal)}</span>
              </div>
            ))}
          </div>

          <div className="border-b border-dashed border-slate-300 mb-4"></div>

          <div className="space-y-1 mb-4 text-xs">
            <div className="flex justify-between text-slate-600">
              <span>{t('recibo.subtotal')}</span>
              <span>{formatMoeda(talao.subtotal)}</span>
            </div>
            {talao.descontos > 0 && (
              <div className="flex justify-between text-slate-600">
                <span>{t('recibo.descontos')}</span>
                <span>-{formatMoeda(talao.descontos)}</span>
              </div>
            )}
            {talao.taxaEntrega > 0 && (
              <div className="flex justify-between text-slate-600">
                <span>{t('recibo.entrega')}</span>
                <span>{formatMoeda(talao.taxaEntrega)}</span>
              </div>
            )}
            <div className="flex justify-between text-slate-600">
              <span>{t('recibo.iva')}</span>
              <span>{formatMoeda(talao.iva)}</span>
            </div>
            <div className="flex justify-between text-lg font-bold mt-2 pt-2 border-t border-slate-200">
              <span>{t('recibo.total_final')}</span>
              <span>{formatMoeda(talao.total)}</span>
            </div>
          </div>

          <div className="border-b border-dashed border-slate-300 mb-4"></div>

          <div className="space-y-1 text-xs">
            {talao.pagamentos.map((p, idx) => (
              <div key={idx} className="flex justify-between text-slate-600">
                <span>{p.metodo}:</span>
                <span>{formatMoeda(p.valorPago)}</span>
              </div>
            ))}
            <div className="flex justify-between font-bold mt-1">
              <span>{t('recibo.troco')}</span>
              <span>{formatMoeda(talao.troco)}</span>
            </div>
          </div>
          
          <div className="mt-8 text-center">
            <p className="text-xs font-semibold mb-1">{t('recibo.obrigado')}</p>
            <p className="text-[10px] text-slate-400">{t('recibo.processado_por')}</p>
          </div>
        </div>

        {/* Actions Area (Hidden in print) */}
        <div className="p-4 bg-slate-50 border-t border-slate-200 print:hidden">
          {!viewOnly && (
            showEmailInput ? (
              <div className="mb-4 flex gap-2 animate-in slide-in-from-bottom-2">
                <input
                  type="email"
                  value={email}
                  onChange={e => setEmail(e.target.value)}
                  placeholder={t('recibo.email_placeholder')}
                  className="flex-1 px-3 py-2 text-sm border border-slate-300 rounded-lg focus:ring-2 focus:ring-blue-500 outline-none"
                />
                <button
                  onClick={handleSendEmail}
                  disabled={isSending}
                  className="px-4 py-2 bg-blue-600 text-white rounded-lg text-sm font-semibold hover:bg-blue-700 disabled:opacity-50"
                >
                  {isSending ? t('recibo.a_enviar') : t('recibo.enviar')}
                </button>
                <button
                  onClick={() => setShowEmailInput(false)}
                  className="px-3 py-2 text-slate-500 hover:bg-slate-200 rounded-lg"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>
            ) : (
              <div className="flex justify-center gap-4 mb-4">
                <button onClick={() => setShowEmailInput(true)} className="flex flex-col items-center gap-1 text-slate-600 hover:text-blue-600 transition-colors">
                  <div className="p-3 bg-white border border-slate-200 rounded-full shadow-sm"><Mail className="w-5 h-5" /></div>
                  <span className="text-[10px] font-semibold uppercase">{t('recibo.email')}</span>
                </button>
                <button onClick={handlePrint} className="flex flex-col items-center gap-1 text-slate-600 hover:text-blue-600 transition-colors">
                  <div className="p-3 bg-white border border-slate-200 rounded-full shadow-sm"><Printer className="w-5 h-5" /></div>
                  <span className="text-[10px] font-semibold uppercase">{t('recibo.imprimir')}</span>
                </button>
                <button onClick={handleShare} className="flex flex-col items-center gap-1 text-slate-600 hover:text-blue-600 transition-colors">
                  <div className="p-3 bg-white border border-slate-200 rounded-full shadow-sm"><Share2 className="w-5 h-5" /></div>
                  <span className="text-[10px] font-semibold uppercase">{t('recibo.partilhar')}</span>
                </button>
              </div>
            )
          )}
          
          <button
            onClick={onClose}
            className="w-full py-3 bg-slate-900 hover:bg-slate-800 text-white font-bold rounded-xl shadow-lg transition-all active:scale-[0.98] flex items-center justify-center gap-2"
          >
            {!viewOnly && <CheckCircle2 className="w-5 h-5" />}
            {viewOnly ? t('recibo.fechar') : t('recibo.nova_venda')}
          </button>
        </div>

      </div>
    </div>,
    document.body,
  );
}
