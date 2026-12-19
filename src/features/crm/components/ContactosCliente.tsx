import { useState } from 'react';
import { Clock, Edit2, Languages, Mail, MessageSquare, Phone, RotateCcw, UserX } from 'lucide-react';
import { useTranslation } from 'react-i18next';
import { eIdioma, NOME_DA_LINGUA } from '@/i18n';
import { cn } from '@/shared/utils';
import { useActualizarContacto, useContactosCliente } from '../hooks/useClientes';
import type { ClienteContacto } from '../api/clientes.api';
import { PreferenciasDeContacto } from './PreferenciasDeContacto';

/**
 * Os contactos do cliente, na ficha (plano §4.17, F1.4): quem pede, quem decide e quem
 * recebe, com o canal, o horário e o idioma em que preferem ser contactados.
 *
 * Os desactivados ficam escondidos atrás de um botão: deixaram de servir, mas não se
 * apagam, porque as preferências de contacto (F1.5) apontam para eles.
 */
export function ContactosCliente({
  clienteId,
  onEditar,
}: {
  clienteId: string;
  /** Ausente quando quem vê não pode editar clientes. */
  onEditar?: (contacto: ClienteContacto) => void;
}) {
  const { t } = useTranslation('crm');
  const { data: contactos = [], isLoading, isError } = useContactosCliente(clienteId);
  const actualizar = useActualizarContacto(clienteId);
  const [verInactivos, setVerInactivos] = useState(false);

  if (isLoading) {
    return <div className="h-16 animate-pulse rounded-xl bg-slate-100" />;
  }
  if (isError) {
    return <p className="text-sm text-rose-600">{t('visao.contactos.erro_carregar')}</p>;
  }

  const activos = contactos.filter((c) => c.activo);
  const inactivos = contactos.filter((c) => !c.activo);

  if (contactos.length === 0) {
    return (
      <div className="rounded-xl border border-slate-200 bg-slate-50 py-6 text-center text-sm text-slate-400">
        {t('visao.contactos.vazio')}
      </div>
    );
  }

  const definirActivo = (contacto: ClienteContacto, activo: boolean) =>
    actualizar.mutate({ id: contacto.id, data: { activo } });

  return (
    <div className="space-y-2">
      {activos.length === 0 && (
        <p className="text-sm text-slate-400">{t('visao.contactos.nenhum_activo')}</p>
      )}
      {activos.map((contacto) => (
        <CartaoContacto
          key={contacto.id}
          clienteId={clienteId}
          contacto={contacto}
          onEditar={onEditar}
          onAlternarActivo={onEditar ? () => definirActivo(contacto, false) : undefined}
          aGravar={actualizar.isPending}
        />
      ))}

      {inactivos.length > 0 && (
        <>
          <button
            type="button"
            onClick={() => setVerInactivos((v) => !v)}
            className="text-xs font-medium text-slate-500 underline decoration-dotted underline-offset-2 hover:text-slate-700"
          >
            {verInactivos
              ? t('visao.contactos.esconder_inactivos')
              : t('visao.contactos.ver_inactivos', { n: inactivos.length })}
          </button>
          {verInactivos &&
            inactivos.map((contacto) => (
              <CartaoContacto
                key={contacto.id}
                clienteId={clienteId}
                contacto={contacto}
                onAlternarActivo={onEditar ? () => definirActivo(contacto, true) : undefined}
                aGravar={actualizar.isPending}
              />
            ))}
        </>
      )}
    </div>
  );
}

function CartaoContacto({
  clienteId,
  contacto,
  onEditar,
  onAlternarActivo,
  aGravar,
}: {
  clienteId: string;
  contacto: ClienteContacto;
  onEditar?: (contacto: ClienteContacto) => void;
  /** Desactiva um contacto activo, ou reactiva um desactivado. */
  onAlternarActivo?: () => void;
  aGravar: boolean;
}) {
  const { t } = useTranslation('crm');
  const [verPreferencias, setVerPreferencias] = useState(false);
  const preferencias = [
    contacto.canalPreferido && {
      icone: MessageSquare,
      texto: t('visao.contactos.prefere', {
        canal: t(`visao.contactos.canal.${contacto.canalPreferido}`),
      }),
    },
    contacto.horarioPreferido && { icone: Clock, texto: contacto.horarioPreferido },
    contacto.idioma && {
      icone: Languages,
      texto: eIdioma(contacto.idioma) ? NOME_DA_LINGUA[contacto.idioma] : contacto.idioma,
    },
  ].filter((p): p is { icone: typeof Clock; texto: string } => !!p);

  return (
    <div
      className={cn(
        'rounded-xl border p-3',
        contacto.activo ? 'border-slate-200 bg-white' : 'border-dashed border-slate-200 bg-slate-50 opacity-70',
      )}
    >
      <div className="flex items-start gap-3">
        <div className="min-w-0 flex-1">
          <div className="flex flex-wrap items-center gap-2">
            <p className="text-sm font-semibold text-slate-900">{contacto.nome}</p>
            {contacto.cargo && <span className="text-xs text-slate-500">{contacto.cargo}</span>}
            {contacto.papeis.map((papel) => (
              <span
                key={papel}
                className="rounded-full bg-blue-50 px-2 py-0.5 text-[11px] font-semibold text-blue-700"
              >
                {t(`visao.contactos.papel.${papel}`)}
              </span>
            ))}
            {!contacto.activo && (
              <span className="rounded-full bg-slate-200 px-2 py-0.5 text-[11px] font-semibold text-slate-600">
                {t('visao.contactos.inactivo')}
              </span>
            )}
          </div>

          {(contacto.telefone || contacto.email) && (
            <div className="mt-1.5 flex flex-wrap gap-x-4 gap-y-1 text-sm text-slate-600">
              {contacto.telefone && (
                <a href={`tel:${contacto.telefone}`} className="flex items-center gap-1.5 hover:text-slate-900">
                  <Phone size={13} className="text-slate-400" />
                  <span className="tabular-nums">{contacto.telefone}</span>
                </a>
              )}
              {contacto.email && (
                <a href={`mailto:${contacto.email}`} className="flex items-center gap-1.5 hover:text-slate-900">
                  <Mail size={13} className="text-slate-400" />
                  {contacto.email}
                </a>
              )}
            </div>
          )}

          {preferencias.length > 0 && (
            <div className="mt-1.5 flex flex-wrap gap-x-4 gap-y-1 text-xs text-slate-500">
              {preferencias.map(({ icone: Icone, texto }) => (
                <span key={texto} className="flex items-center gap-1.5">
                  <Icone size={12} className="text-slate-400" />
                  {texto}
                </span>
              ))}
            </div>
          )}

          <button
            type="button"
            onClick={() => setVerPreferencias((v) => !v)}
            aria-expanded={verPreferencias}
            className="mt-2 text-xs font-medium text-slate-500 underline decoration-dotted underline-offset-2 hover:text-slate-700"
          >
            {verPreferencias ? t('visao.preferencias.esconder') : t('visao.preferencias.ver')}
          </button>
          {verPreferencias && (
            <div className="mt-2">
              <PreferenciasDeContacto
                clienteId={clienteId}
                contactoId={contacto.id}
                nome={contacto.nome}
                podeEditar={!!onAlternarActivo}
              />
            </div>
          )}
        </div>

        {(onEditar || onAlternarActivo) && (
          <div className="flex shrink-0 gap-1">
            {onEditar && contacto.activo && (
              <button
                type="button"
                onClick={() => onEditar(contacto)}
                aria-label={t('visao.contactos.editar_nome', { nome: contacto.nome })}
                className="rounded-lg p-1.5 text-slate-400 hover:bg-slate-100 hover:text-slate-700"
              >
                <Edit2 size={14} />
              </button>
            )}
            {onAlternarActivo && (
              <button
                type="button"
                onClick={onAlternarActivo}
                disabled={aGravar}
                aria-label={
                  contacto.activo
                    ? t('visao.contactos.desactivar_nome', { nome: contacto.nome })
                    : t('visao.contactos.reactivar_nome', { nome: contacto.nome })
                }
                title={contacto.activo ? t('visao.contactos.desactivar') : t('visao.contactos.reactivar')}
                className="rounded-lg p-1.5 text-slate-400 hover:bg-slate-100 hover:text-slate-700 disabled:opacity-50"
              >
                {contacto.activo ? <UserX size={14} /> : <RotateCcw size={14} />}
              </button>
            )}
          </div>
        )}
      </div>
    </div>
  );
}
