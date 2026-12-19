import { useState, type FormEvent } from 'react';
import { Ban, HelpCircle, ShieldCheck, X } from 'lucide-react';
import { useTranslation } from 'react-i18next';
import { TableScroll } from '@/shared/ui';
import { cn, formatData } from '@/shared/utils';
import { usePreferenciasDeContacto, useRegistarConsentimento } from '../hooks/useClientes';
import {
  CANAIS_DE_CONTACTO,
  FINALIDADES_CONSENTIMENTO,
  type CanalComunicacao,
  type DecisaoDeContacto,
  type FinalidadeConsentimento,
} from '../api/clientes.api';
import { chaveDaDecisao, decisoesDe } from '../domain/preferencias-contacto';
import { Campo } from './CampoFormulario';

const ENTRADA =
  'w-full rounded-lg border border-slate-300 px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-slate-900';

const ESTILO_ESTADO = {
  AUTORIZADO: { icone: ShieldCheck, classe: 'border-emerald-200 bg-emerald-50 text-emerald-700' },
  BLOQUEADO: { icone: Ban, classe: 'border-rose-200 bg-rose-50 text-rose-700' },
  DESCONHECIDO: { icone: HelpCircle, classe: 'border-slate-200 bg-white text-slate-400' },
} as const;

interface Celula {
  finalidade: FinalidadeConsentimento;
  canal: CanalComunicacao;
}

/**
 * As preferências de contacto de uma pessoa (plano §4.17, F1.5): por canal e finalidade,
 * autorizado, bloqueado ou desconhecido, com a origem, a data e a evidência.
 *
 * Com `contactoId` null são as do próprio cliente — as únicas a que as campanhas e os
 * avisos obedecem; as de um contacto dizem como falar com essa pessoa.
 */
export function PreferenciasDeContacto({
  clienteId,
  contactoId = null,
  nome,
  podeEditar,
}: {
  clienteId: string;
  contactoId?: string | null;
  /** Quem decide, para o modal o dizer. */
  nome: string;
  podeEditar: boolean;
}) {
  const { t } = useTranslation('crm');
  const { data: decisoes = [], isLoading, isError } = usePreferenciasDeContacto(clienteId);
  const [celula, setCelula] = useState<Celula | null>(null);

  if (isLoading) return <div className="h-24 animate-pulse rounded-xl bg-slate-100" />;
  if (isError) {
    return <p className="text-sm text-rose-600">{t('visao.preferencias.erro_carregar')}</p>;
  }

  const daPessoa = decisoesDe(decisoes, contactoId);

  return (
    <>
      <div className="overflow-hidden rounded-xl border border-slate-200 bg-white">
        <TableScroll>
          <table className="w-full text-sm">
            <thead>
              <tr className="border-b border-slate-100 bg-slate-50 text-xs text-slate-500">
                <th className="px-3 py-2 text-left font-medium">{t('visao.preferencias.canal')}</th>
                {FINALIDADES_CONSENTIMENTO.map((finalidade) => (
                  <th key={finalidade} className="px-2 py-2 text-left font-medium">
                    {t(`visao.preferencias.finalidade.${finalidade}`)}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              {CANAIS_DE_CONTACTO.map((canal) => (
                <tr key={canal} className="border-b border-slate-100 last:border-0">
                  <th scope="row" className="whitespace-nowrap px-3 py-2 text-left font-medium text-slate-700">
                    {t(`visao.contactos.canal.${canal}`)}
                  </th>
                  {FINALIDADES_CONSENTIMENTO.map((finalidade) => (
                    <td key={finalidade} className="px-2 py-1.5">
                      <ChipEstado
                        decisao={daPessoa.get(chaveDaDecisao(finalidade, canal))}
                        finalidade={finalidade}
                        canal={canal}
                        onClick={podeEditar ? () => setCelula({ finalidade, canal }) : undefined}
                      />
                    </td>
                  ))}
                </tr>
              ))}
            </tbody>
          </table>
        </TableScroll>
      </div>
      <p className="mt-2 text-xs text-slate-400">
        {contactoId ? t('visao.preferencias.nota_contacto') : t('visao.preferencias.nota_cliente')}
      </p>

      {celula && (
        <DecisaoModal
          clienteId={clienteId}
          contactoId={contactoId}
          nome={nome}
          celula={celula}
          actual={daPessoa.get(chaveDaDecisao(celula.finalidade, celula.canal))}
          onClose={() => setCelula(null)}
        />
      )}
    </>
  );
}

function ChipEstado({
  decisao,
  finalidade,
  canal,
  onClick,
}: {
  decisao?: DecisaoDeContacto;
  finalidade: FinalidadeConsentimento;
  canal: CanalComunicacao;
  onClick?: () => void;
}) {
  const { t } = useTranslation('crm');
  const estado = decisao?.estado ?? 'DESCONHECIDO';
  const { icone: Icone, classe } = ESTILO_ESTADO[estado];
  const rotulo = t(`visao.preferencias.estado.${estado}`);
  // A origem, a data e a evidência ficam à distância do rato; o modal mostra-as também.
  const detalhe = decisao
    ? [
        t('visao.preferencias.desde', { data: formatData(decisao.desde) }),
        decisao.origem,
        decisao.evidencia,
      ]
        .filter(Boolean)
        .join(' · ')
    : undefined;
  const etiqueta = t('visao.preferencias.celula', {
    finalidade: t(`visao.preferencias.finalidade.${finalidade}`),
    canal: t(`visao.contactos.canal.${canal}`),
    estado: rotulo,
  });

  const conteudo = (
    <>
      <Icone size={12} className="shrink-0" />
      <span className="truncate">{rotulo}</span>
    </>
  );
  const base = cn(
    'flex w-full min-w-[96px] items-center gap-1.5 rounded-lg border px-2 py-1 text-xs font-medium',
    classe,
  );

  if (!onClick) {
    return (
      <span className={base} title={detalhe} aria-label={etiqueta}>
        {conteudo}
      </span>
    );
  }
  return (
    <button
      type="button"
      onClick={onClick}
      title={detalhe}
      aria-label={etiqueta}
      className={cn(base, 'transition-colors hover:brightness-95')}
    >
      {conteudo}
    </button>
  );
}

function DecisaoModal({
  clienteId,
  contactoId,
  nome,
  celula,
  actual,
  onClose,
}: {
  clienteId: string;
  contactoId: string | null;
  nome: string;
  celula: Celula;
  actual?: DecisaoDeContacto;
  onClose: () => void;
}) {
  const { t } = useTranslation('crm');
  const registar = useRegistarConsentimento(clienteId);
  const [concedido, setConcedido] = useState<boolean | null>(null);
  const [origem, setOrigem] = useState('');
  const [evidencia, setEvidencia] = useState('');
  const [erro, setErro] = useState<string | null>(null);

  const estadoActual = actual?.estado ?? 'DESCONHECIDO';
  const { icone: IconeActual, classe: classeActual } = ESTILO_ESTADO[estadoActual];

  const submeter = (e: FormEvent) => {
    e.preventDefault();
    if (concedido === null) {
      setErro(t('visao.preferencias.escolha_decisao'));
      return;
    }
    registar.mutate(
      {
        finalidade: celula.finalidade,
        canal: celula.canal,
        concedido,
        ...(contactoId && { contactoId }),
        ...(origem.trim() && { origem: origem.trim() }),
        ...(evidencia.trim() && { evidencia: evidencia.trim() }),
      },
      { onSuccess: onClose },
    );
  };

  const opcao = (valor: boolean, rotulo: string, classeActiva: string) => (
    <button
      type="button"
      aria-pressed={concedido === valor}
      onClick={() => {
        setConcedido(valor);
        setErro(null);
      }}
      className={cn(
        'flex-1 rounded-lg border px-3 py-2 text-sm font-semibold transition-colors',
        concedido === valor ? classeActiva : 'border-slate-200 bg-white text-slate-600 hover:bg-slate-50',
      )}
    >
      {rotulo}
    </button>
  );

  return (
    <div className="fixed inset-0 z-50 flex items-start justify-center bg-black/50 p-4 pt-[8vh] backdrop-blur-sm">
      <div className="flex max-h-[85vh] w-full max-w-md flex-col overflow-hidden rounded-2xl bg-white shadow-2xl">
        <div className="flex shrink-0 items-center justify-between border-b border-slate-100 p-5">
          <div className="min-w-0">
            <h2 className="text-lg font-bold text-slate-900">{t('visao.preferencias.titulo_modal')}</h2>
            <p className="truncate text-sm text-slate-500">
              {nome} · {t(`visao.preferencias.finalidade.${celula.finalidade}`)} ·{' '}
              {t(`visao.contactos.canal.${celula.canal}`)}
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
        </div>

        <form onSubmit={submeter} className="flex min-h-0 flex-1 flex-col">
          <div className="flex-1 space-y-4 overflow-y-auto p-5">
            <div className={cn('rounded-xl border p-3 text-sm', classeActual)}>
              <p className="flex items-center gap-2 font-semibold">
                <IconeActual size={15} />
                {t('visao.preferencias.actual', {
                  estado: t(`visao.preferencias.estado.${estadoActual}`),
                })}
              </p>
              {actual && (
                <div className="mt-1 space-y-0.5 text-xs">
                  <p>
                    {t('visao.preferencias.desde', { data: formatData(actual.desde) })}
                    {actual.origem && ` · ${actual.origem}`}
                  </p>
                  {actual.evidencia && <p className="italic">«{actual.evidencia}»</p>}
                </div>
              )}
            </div>

            <fieldset>
              <legend className="mb-1 block text-sm font-medium text-slate-700">
                {t('visao.preferencias.decisao')}
              </legend>
              <div className="flex gap-2">
                {opcao(true, t('visao.preferencias.autorizar'), 'border-emerald-600 bg-emerald-600 text-white')}
                {opcao(false, t('visao.preferencias.bloquear'), 'border-rose-600 bg-rose-600 text-white')}
              </div>
              {erro && <p className="mt-1 text-xs text-rose-600">{erro}</p>}
            </fieldset>

            <Campo id="preferencia-origem" rotulo={t('visao.preferencias.origem')}>
              <input
                id="preferencia-origem"
                value={origem}
                onChange={(e) => setOrigem(e.target.value)}
                placeholder={t('visao.preferencias.origem_exemplo')}
                maxLength={100}
                className={ENTRADA}
              />
            </Campo>

            <Campo
              id="preferencia-evidencia"
              rotulo={t('visao.preferencias.evidencia')}
              ajuda={t('visao.preferencias.evidencia_ajuda')}
            >
              <textarea
                id="preferencia-evidencia"
                value={evidencia}
                onChange={(e) => setEvidencia(e.target.value)}
                placeholder={t('visao.preferencias.evidencia_exemplo')}
                maxLength={500}
                rows={3}
                className={ENTRADA}
              />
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
              disabled={registar.isPending}
              className="rounded-lg bg-slate-900 px-4 py-2 text-sm font-semibold text-white hover:bg-slate-700 disabled:opacity-50"
            >
              {registar.isPending ? t('visao.contactos.a_gravar') : t('comum.guardar')}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
