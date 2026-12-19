import { useState } from 'react';
import { createPortal } from 'react-dom';
import { Loader2, Mail, X } from 'lucide-react';
import { useTranslation } from 'react-i18next';
import toast from 'react-hot-toast';
import { mensagemDeErro } from '@/shared/utils/mensagemDeErro';
import { enviarListaPorEmail } from './exportacao.api';
import type { FiltrosExportacao, FormatoExportacao } from './exportacao.api';

/** Igual a `MAX_CARACTERES_MENSAGEM_EXPORTACAO` do servidor. */
const MAX_CARACTERES_MENSAGEM = 500;

const EMAIL_VALIDO = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

interface EnviarPorEmailModalProps {
  lista: string;
  titulo: string;
  filtros?: FiltrosExportacao;
  formatos: readonly FormatoExportacao[];
  onClose: () => void;
}

/**
 * Manda a lista por e-mail, com o ficheiro em anexo. Quem recebe vê quem enviou, e a
 * resposta vai para o e-mail de quem enviou.
 */
export function EnviarPorEmailModal({
  lista,
  titulo,
  filtros,
  formatos,
  onClose,
}: EnviarPorEmailModalProps) {
  const { t } = useTranslation();
  const [para, setPara] = useState('');
  const [formato, setFormato] = useState<FormatoExportacao>(formatos[0] ?? 'pdf');
  const [mensagem, setMensagem] = useState('');
  const [aEnviar, setAEnviar] = useState(false);

  const valido = EMAIL_VALIDO.test(para.trim());

  const enviar = async (e: React.FormEvent) => {
    e.preventDefault();
    // Abre-se de dentro de páginas com formulários: o submit não sobe para eles.
    e.stopPropagation();
    if (!valido || aEnviar) return;
    setAEnviar(true);
    try {
      const resultado = await enviarListaPorEmail(lista, { para, formato, filtros, mensagem });
      toast.success(t('exportar.email.enviado', { para: resultado.para, linhas: resultado.linhas }));
      onClose();
    } catch (erro) {
      toast.error(mensagemDeErro(erro, t('exportar.email.erro')));
    } finally {
      setAEnviar(false);
    }
  };

  return createPortal(
    <div
      className="fixed inset-0 z-[70] flex items-center justify-center bg-slate-900/50 p-4 backdrop-blur-sm"
      role="dialog"
      aria-modal="true"
      aria-labelledby="exportar-email-titulo"
    >
      <div className="w-full max-w-md overflow-hidden rounded-xl bg-white shadow-xl">
        <div className="flex items-center justify-between border-b border-gray-100 bg-gray-50 px-5 py-4">
          <div className="min-w-0">
            <h2 id="exportar-email-titulo" className="flex items-center gap-2 text-lg font-bold text-gray-800">
              <Mail size={18} className="text-blue-600" />
              {t('exportar.email.titulo')}
            </h2>
            <p className="truncate text-xs text-gray-500">{titulo}</p>
          </div>
          <button
            type="button"
            onClick={onClose}
            disabled={aEnviar}
            className="rounded-lg p-1.5 text-gray-400 hover:bg-gray-100 hover:text-gray-700 disabled:opacity-50"
            aria-label={t('exportar.fechar')}
          >
            <X size={18} />
          </button>
        </div>

        <form onSubmit={enviar} className="space-y-4 p-5">
          <label className="block">
            <span className="mb-1 block text-sm font-medium text-gray-700">{t('exportar.email.para')}</span>
            <input
              type="email"
              required
              autoFocus
              autoComplete="email"
              inputMode="email"
              maxLength={254}
              value={para}
              onChange={(e) => setPara(e.target.value)}
              placeholder={t('exportar.email.para_exemplo')}
              className="w-full rounded-lg border border-gray-300 px-3 py-2 text-sm focus:border-blue-500 focus:outline-none focus:ring-2 focus:ring-blue-100"
            />
          </label>

          {formatos.length > 1 && (
            <fieldset>
              <legend className="mb-1 block text-sm font-medium text-gray-700">{t('exportar.email.formato')}</legend>
              <div className="flex gap-2">
                {formatos.map((f) => (
                  <button
                    key={f}
                    type="button"
                    onClick={() => setFormato(f)}
                    aria-pressed={formato === f}
                    className={`flex-1 rounded-lg border px-3 py-2 text-sm font-medium transition-colors ${
                      formato === f
                        ? 'border-blue-600 bg-blue-50 text-blue-700'
                        : 'border-gray-300 text-gray-600 hover:bg-gray-50'
                    }`}
                  >
                    {t(`exportar.formatos.${f}`)}
                  </button>
                ))}
              </div>
            </fieldset>
          )}

          <label className="block">
            <span className="mb-1 block text-sm font-medium text-gray-700">{t('exportar.email.mensagem')}</span>
            <textarea
              rows={3}
              maxLength={MAX_CARACTERES_MENSAGEM}
              value={mensagem}
              onChange={(e) => setMensagem(e.target.value)}
              placeholder={t('exportar.email.mensagem_exemplo')}
              className="w-full resize-none rounded-lg border border-gray-300 px-3 py-2 text-sm focus:border-blue-500 focus:outline-none focus:ring-2 focus:ring-blue-100"
            />
            <span className="mt-1 block text-right text-xs text-gray-400">
              {mensagem.length}/{MAX_CARACTERES_MENSAGEM}
            </span>
          </label>

          <p className="text-xs text-gray-500">{t('exportar.email.aviso')}</p>

          <div className="flex justify-end gap-2 pt-1">
            <button
              type="button"
              onClick={onClose}
              disabled={aEnviar}
              className="rounded-lg px-4 py-2 text-sm font-medium text-gray-600 hover:bg-gray-100 disabled:opacity-50"
            >
              {t('exportar.cancelar')}
            </button>
            <button
              type="submit"
              disabled={!valido || aEnviar}
              className="flex items-center gap-2 rounded-lg bg-blue-600 px-4 py-2 text-sm font-medium text-white hover:bg-blue-700 disabled:opacity-50"
            >
              {aEnviar && <Loader2 size={16} className="animate-spin" />}
              {aEnviar ? t('exportar.email.a_enviar') : t('exportar.email.enviar')}
            </button>
          </div>
        </form>
      </div>
    </div>,
    document.body,
  );
}
