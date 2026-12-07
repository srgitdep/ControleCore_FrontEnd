import { useEffect, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { AlertTriangle, Loader2, Mail } from 'lucide-react';
import type { PreferenciaRelatorioDiarioInput } from '../api/relatorioDiario.api';
import {
  useGravarPreferenciaRelatorioDiario,
  usePreferenciaRelatorioDiario,
} from '../hooks/useRelatorioDiario';
import {
  HORAS_DISPONIVEIS,
  erroDaPreferencia,
  lojasQueEnviam,
  mudouDoGravado,
} from '../utils/preferenciaRelatorio';

/**
 * Como eu recebo o relatório diário de vendas: se recebo, a que horas e de que lojas.
 *
 * Cada administrador ou gestor configura o seu. Enquanto nunca gravou, o cartão mostra o
 * que hoje vale para ele (as lojas que gere, às 07:00) — gravar fixa a escolha.
 */
export function RelatorioDiarioPreferencias() {
  const { t } = useTranslation('configuracoesEmpresa');
  const { data: gravado, isLoading, isError } = usePreferenciaRelatorioDiario();
  const gravar = useGravarPreferenciaRelatorioDiario();

  const [form, setForm] = useState<PreferenciaRelatorioDiarioInput>({
    receber: false,
    hora: '07:00',
    todasAsLojas: false,
    lojaIds: [],
  });

  // Como no interruptor do IVA: o servidor só volta a mandar no formulário quando não há
  // gravação a decorrer, para uma releitura a meio não desfazer o que se acabou de mudar.
  useEffect(() => {
    if (gravado && !gravar.isPending) {
      setForm({
        receber: gravado.receber,
        hora: gravado.hora,
        todasAsLojas: gravado.todasAsLojas,
        lojaIds: gravado.lojaIds,
      });
    }
  }, [gravado, gravar.isPending]);

  if (isLoading) {
    return (
      <div className="flex max-w-xl justify-center rounded-xl border border-slate-200 bg-white p-5">
        <Loader2 size={18} className="animate-spin text-slate-400" />
      </div>
    );
  }
  if (isError || !gravado) {
    return (
      <div className="max-w-xl rounded-xl border border-slate-200 bg-white p-5 text-sm text-red-700">
        {t('relatorio_diario.erro_carregar')}
      </div>
    );
  }

  const mudar = (parcial: Partial<PreferenciaRelatorioDiarioInput>) =>
    setForm((f) => ({ ...f, ...parcial }));
  const alternarLoja = (id: string) =>
    mudar({
      lojaIds: form.lojaIds.includes(id)
        ? form.lojaIds.filter((x) => x !== id)
        : [...form.lojaIds, id],
    });

  const erro = erroDaPreferencia(form);
  const enviam = lojasQueEnviam(form, gravado.lojas);
  const podeGravar = !erro && !gravar.isPending && mudouDoGravado(form, gravado);

  return (
    <div className="max-w-xl rounded-xl border border-slate-200 bg-white p-5">
      <h2 className="flex items-center gap-2 text-sm font-semibold text-slate-900">
        <Mail size={16} className="text-slate-500" /> {t('relatorio_diario.titulo')}
      </h2>
      <p className="mt-1 text-sm text-slate-500">{t('relatorio_diario.descricao')}</p>

      {!gravado.personalizada && (
        <p className="mt-3 rounded-lg bg-slate-50 px-3 py-2 text-xs text-slate-600">
          {gravado.lojaIds.length > 0
            ? t('relatorio_diario.por_omissao_gestor')
            : t('relatorio_diario.por_omissao_sem_lojas')}
        </p>
      )}

      <label className="mt-4 flex items-start justify-between gap-4 rounded-lg border border-slate-200 p-3">
        <span>
          <span className="block text-sm font-medium text-slate-800">
            {t('relatorio_diario.receber')}
          </span>
          <span className="block text-xs text-slate-500">
            {gravado.email
              ? t('relatorio_diario.para_email', { email: gravado.email })
              : t('relatorio_diario.sem_email')}
          </span>
        </span>
        <button
          type="button"
          role="switch"
          aria-checked={form.receber}
          onClick={() => mudar({ receber: !form.receber })}
          disabled={gravar.isPending}
          className={`relative h-6 w-11 shrink-0 rounded-full transition-colors disabled:opacity-50 ${
            form.receber ? 'bg-blue-600' : 'bg-slate-200'
          }`}
        >
          <span
            className={`absolute top-0.5 h-5 w-5 rounded-full bg-white shadow transition-transform ${
              form.receber ? 'translate-x-5' : 'translate-x-0.5'
            }`}
          />
        </button>
      </label>

      {form.receber && (
        <div className="mt-4 space-y-4">
          <div>
            <label
              htmlFor="relatorio-hora"
              className="block text-sm font-medium text-slate-800"
            >
              {t('relatorio_diario.hora')}
            </label>
            <select
              id="relatorio-hora"
              value={form.hora}
              onChange={(e) => mudar({ hora: e.target.value })}
              disabled={gravar.isPending}
              className="mt-1 w-32 rounded-lg border border-slate-300 px-3 py-2 text-sm focus:border-blue-500 focus:ring-blue-500"
            >
              {HORAS_DISPONIVEIS.map((h) => (
                <option key={h} value={h}>
                  {h}
                </option>
              ))}
            </select>
            <p className="mt-1 text-xs text-slate-500">{t('relatorio_diario.hora_ajuda')}</p>
          </div>

          <fieldset>
            <legend className="text-sm font-medium text-slate-800">
              {t('relatorio_diario.lojas')}
            </legend>
            <div className="mt-2 flex gap-4 text-sm text-slate-700">
              <label className="flex items-center gap-2">
                <input
                  type="radio"
                  name="relatorio-lojas"
                  checked={form.todasAsLojas}
                  onChange={() => mudar({ todasAsLojas: true })}
                  disabled={gravar.isPending}
                />
                {t('relatorio_diario.todas')}
              </label>
              <label className="flex items-center gap-2">
                <input
                  type="radio"
                  name="relatorio-lojas"
                  checked={!form.todasAsLojas}
                  onChange={() => mudar({ todasAsLojas: false })}
                  disabled={gravar.isPending}
                />
                {t('relatorio_diario.escolher')}
              </label>
            </div>

            {!form.todasAsLojas && (
              <ul className="mt-3 max-h-64 space-y-1 overflow-y-auto rounded-lg border border-slate-200 p-2">
                {gravado.lojas.length === 0 && (
                  <li className="px-2 py-1 text-sm text-slate-500">
                    {t('relatorio_diario.sem_lojas_na_empresa')}
                  </li>
                )}
                {gravado.lojas.map((l) => (
                  <li key={l.id}>
                    <label className="flex cursor-pointer items-center gap-2 rounded px-2 py-1 text-sm text-slate-700 hover:bg-slate-50">
                      <input
                        type="checkbox"
                        checked={form.lojaIds.includes(l.id)}
                        onChange={() => alternarLoja(l.id)}
                        disabled={gravar.isPending}
                        className="h-4 w-4 rounded border-slate-300 text-blue-600 focus:ring-blue-500"
                      />
                      <span className="flex-1">{l.nome}</span>
                      {l.souGestor && (
                        <span className="rounded bg-blue-50 px-1.5 py-0.5 text-xs text-blue-700">
                          {t('relatorio_diario.gere')}
                        </span>
                      )}
                      {!l.activa ? (
                        <span className="rounded bg-slate-100 px-1.5 py-0.5 text-xs text-slate-600">
                          {t('relatorio_diario.loja_inactiva')}
                        </span>
                      ) : (
                        !l.relatorioActivo && (
                          <span className="rounded bg-amber-50 px-1.5 py-0.5 text-xs text-amber-700">
                            {t('relatorio_diario.relatorio_desligado')}
                          </span>
                        )
                      )}
                    </label>
                  </li>
                ))}
              </ul>
            )}
          </fieldset>

          {erro === 'sem_lojas' ? (
            <p className="flex items-center gap-2 text-xs text-amber-700">
              <AlertTriangle size={14} /> {t('relatorio_diario.escolha_uma')}
            </p>
          ) : (
            <p className="text-xs text-slate-600">
              {enviam.length > 0
                ? t('relatorio_diario.vai_receber', { count: enviam.length, hora: form.hora })
                : t('relatorio_diario.nenhuma_envia')}
            </p>
          )}
        </div>
      )}

      <div className="mt-4 flex justify-end">
        <button
          type="button"
          onClick={() => gravar.mutate(form)}
          disabled={!podeGravar}
          className="inline-flex items-center gap-2 rounded-lg bg-blue-600 px-4 py-2 text-sm font-medium text-white hover:bg-blue-700 disabled:opacity-50"
        >
          {gravar.isPending && <Loader2 size={14} className="animate-spin" />}
          {t('relatorio_diario.guardar')}
        </button>
      </div>
    </div>
  );
}
