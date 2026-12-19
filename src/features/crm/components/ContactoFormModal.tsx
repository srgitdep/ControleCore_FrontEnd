import { useState, type FormEvent } from 'react';
import { Check, X } from 'lucide-react';
import { useTranslation } from 'react-i18next';
import { IDIOMAS, NOME_DA_LINGUA } from '@/i18n';
import { cn, mensagemDeErro } from '@/shared/utils';
import { useActualizarContacto, useCriarContacto } from '../hooks/useClientes';
import { CANAIS_DE_CONTACTO, PAPEIS_CONTACTO, type ClienteContacto } from '../api/clientes.api';
import {
  alternarPapel,
  eCampoDoContacto,
  formularioDoContacto,
  payloadDoContacto,
  problemaDoContacto,
  type CampoFormularioContacto,
  type FormularioContacto,
} from '../domain/formulario-contacto';
import { Campo } from './CampoFormulario';

const ENTRADA =
  'w-full rounded-lg border px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-slate-900';

/**
 * Acrescentar ou alterar um contacto do cliente (plano §4.17, F1.4): quem pede, quem decide
 * e quem recebe. Os erros do servidor aparecem junto ao campo a que dizem respeito.
 */
export function ContactoFormModal({
  clienteId,
  contacto,
  onClose,
}: {
  clienteId: string;
  /** Ausente para um contacto novo. */
  contacto?: ClienteContacto | null;
  onClose: () => void;
}) {
  const { t } = useTranslation('crm');
  const [form, setForm] = useState<FormularioContacto>(() => formularioDoContacto(contacto));
  const [erros, setErros] = useState<Partial<Record<CampoFormularioContacto, string>>>({});
  const [erroGeral, setErroGeral] = useState<string | null>(null);

  const criar = useCriarContacto(clienteId);
  const actualizar = useActualizarContacto(clienteId, { avisarErros: false });
  const aGravar = criar.isPending || actualizar.isPending;

  const muda = <K extends CampoFormularioContacto>(campo: K, valor: FormularioContacto[K]) => {
    setForm((f) => ({ ...f, [campo]: valor }));
    setErros((e) => (e[campo] ? { ...e, [campo]: undefined } : e));
    // O telefone e o e-mail são o que o canal preferido precisa: o erro dele deixa de valer.
    if (campo === 'telefone' || campo === 'email') {
      setErros((e) => (e.canalPreferido ? { ...e, canalPreferido: undefined } : e));
    }
  };

  const tratarErro = (erro: unknown) => {
    const mensagem = mensagemDeErro(erro, t('visao.contactos.erro_gravar'));
    const campo = (erro as { response?: { data?: { campo?: unknown } } })?.response?.data?.campo;
    if (eCampoDoContacto(campo)) setErros((e) => ({ ...e, [campo]: mensagem }));
    else setErroGeral(mensagem);
  };

  const submeter = (e: FormEvent) => {
    e.preventDefault();
    setErroGeral(null);
    const problema = problemaDoContacto(form, contacto?.telefone);
    if (problema) {
      setErros({ [problema.campo]: t(`visao.contactos.${problema.chave}`) });
      return;
    }
    const quando = { onSuccess: onClose, onError: tratarErro };
    if (contacto) {
      actualizar.mutate({ id: contacto.id, data: payloadDoContacto(form, true) }, quando);
    } else {
      criar.mutate(payloadDoContacto(form), quando);
    }
  };

  const entrada = (campo: CampoFormularioContacto) =>
    cn(ENTRADA, erros[campo] ? 'border-rose-400' : 'border-slate-300');

  return (
    <div className="fixed inset-0 z-50 flex items-start justify-center bg-black/50 p-4 pt-[5vh] backdrop-blur-sm">
      <div className="flex max-h-[90vh] w-full max-w-lg flex-col overflow-hidden rounded-2xl bg-white shadow-2xl">
        <div className="flex shrink-0 items-center justify-between border-b border-slate-100 p-5">
          <h2 className="text-lg font-bold text-slate-900">
            {contacto ? t('visao.contactos.editar_titulo') : t('visao.contactos.novo_titulo')}
          </h2>
          <button
            type="button"
            onClick={onClose}
            className="rounded-lg p-1.5 text-slate-400 hover:bg-slate-100"
            aria-label={t('comum.cancelar')}
          >
            <X size={18} />
          </button>
        </div>

        <form onSubmit={submeter} className="flex min-h-0 flex-1 flex-col">
          <div className="flex-1 space-y-4 overflow-y-auto p-5">
            {erroGeral && (
              <p className="rounded-lg border border-rose-200 bg-rose-50 px-3 py-2 text-sm text-rose-700" role="alert">
                {erroGeral}
              </p>
            )}

            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <Campo id="contacto-nome" rotulo={t('visao.contactos.nome')} erro={erros.nome}>
                <input
                  id="contacto-nome"
                  autoFocus
                  value={form.nome}
                  onChange={(e) => muda('nome', e.target.value)}
                  aria-invalid={!!erros.nome}
                  className={entrada('nome')}
                />
              </Campo>
              <Campo id="contacto-cargo" rotulo={t('visao.contactos.cargo')} erro={erros.cargo}>
                <input
                  id="contacto-cargo"
                  value={form.cargo}
                  onChange={(e) => muda('cargo', e.target.value)}
                  placeholder={t('visao.contactos.cargo_exemplo')}
                  className={entrada('cargo')}
                />
              </Campo>
            </div>

            <fieldset>
              <legend className="mb-1 block text-sm font-medium text-slate-700">
                {t('visao.contactos.papeis')}
              </legend>
              <div className="flex flex-wrap gap-2">
                {PAPEIS_CONTACTO.map((papel) => {
                  const activo = form.papeis.includes(papel);
                  return (
                    <button
                      key={papel}
                      type="button"
                      aria-pressed={activo}
                      onClick={() => muda('papeis', alternarPapel(form.papeis, papel))}
                      className={cn(
                        'flex items-center gap-1.5 rounded-full border px-3 py-1.5 text-xs font-semibold transition-colors',
                        activo
                          ? 'border-slate-900 bg-slate-900 text-white'
                          : 'border-slate-200 bg-white text-slate-600 hover:bg-slate-50',
                      )}
                    >
                      {activo && <Check size={12} />}
                      {t(`visao.contactos.papel.${papel}`)}
                    </button>
                  );
                })}
              </div>
              <p className="mt-1 text-xs text-slate-400">{t('visao.contactos.papeis_ajuda')}</p>
            </fieldset>

            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <Campo id="contacto-telefone" rotulo={t('visao.contactos.telefone')} erro={erros.telefone}>
                <input
                  id="contacto-telefone"
                  type="tel"
                  inputMode="tel"
                  value={form.telefone}
                  onChange={(e) => muda('telefone', e.target.value)}
                  placeholder="+258 84 000 0000"
                  aria-invalid={!!erros.telefone}
                  className={entrada('telefone')}
                />
              </Campo>
              <Campo id="contacto-email" rotulo={t('visao.contactos.email')} erro={erros.email}>
                <input
                  id="contacto-email"
                  type="email"
                  value={form.email}
                  onChange={(e) => muda('email', e.target.value)}
                  aria-invalid={!!erros.email}
                  className={entrada('email')}
                />
              </Campo>
            </div>

            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <Campo
                id="contacto-canal"
                rotulo={t('visao.contactos.canal_preferido')}
                erro={erros.canalPreferido}
              >
                <select
                  id="contacto-canal"
                  value={form.canalPreferido}
                  onChange={(e) =>
                    muda('canalPreferido', e.target.value as FormularioContacto['canalPreferido'])
                  }
                  aria-invalid={!!erros.canalPreferido}
                  className={entrada('canalPreferido')}
                >
                  <option value="">{t('visao.contactos.sem_preferencia')}</option>
                  {CANAIS_DE_CONTACTO.map((canal) => (
                    <option key={canal} value={canal}>
                      {t(`visao.contactos.canal.${canal}`)}
                    </option>
                  ))}
                </select>
              </Campo>
              <Campo
                id="contacto-horario"
                rotulo={t('visao.contactos.horario_preferido')}
                erro={erros.horarioPreferido}
              >
                <input
                  id="contacto-horario"
                  value={form.horarioPreferido}
                  onChange={(e) => muda('horarioPreferido', e.target.value)}
                  placeholder={t('visao.contactos.horario_exemplo')}
                  maxLength={60}
                  className={entrada('horarioPreferido')}
                />
              </Campo>
            </div>

            <Campo id="contacto-idioma" rotulo={t('visao.contactos.idioma')} erro={erros.idioma}>
              <select
                id="contacto-idioma"
                value={form.idioma}
                onChange={(e) => muda('idioma', e.target.value)}
                className={entrada('idioma')}
              >
                <option value="">{t('visao.contactos.sem_preferencia')}</option>
                {IDIOMAS.map((idioma) => (
                  <option key={idioma} value={idioma}>
                    {NOME_DA_LINGUA[idioma]}
                  </option>
                ))}
              </select>
            </Campo>
          </div>

          <div className="flex shrink-0 justify-end gap-2 border-t border-slate-100 p-5">
            <button
              type="button"
              onClick={onClose}
              className="rounded-lg px-4 py-2 text-sm font-medium text-slate-600 hover:bg-slate-100"
            >
              {t('comum.cancelar')}
            </button>
            <button
              type="submit"
              disabled={aGravar}
              className="rounded-lg bg-slate-900 px-4 py-2 text-sm font-semibold text-white hover:bg-slate-700 disabled:opacity-50"
            >
              {aGravar ? t('visao.contactos.a_gravar') : t('comum.guardar')}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
