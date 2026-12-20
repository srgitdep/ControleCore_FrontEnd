import { useState } from 'react';
import { useTranslation } from 'react-i18next';
import { X, PlusCircle, Loader2, Repeat } from 'lucide-react';
import toast from 'react-hot-toast';
import { CATEGORIAS_POR_GRUPO, GRUPOS_DESPESA } from '../api/despesasLoja.api';
import type { CategoriaDespesa, DespesaRecorrente } from '../api/despesasLoja.api';
import { useCriarDespesaAvulsa, useGuardarDespesaRecorrente } from '../hooks/useDespesasLoja';

const campo = 'w-full rounded-xl border px-4 py-2.5 text-sm focus:ring-2 focus:ring-blue-500';
const rotulo = 'mb-1 block text-sm font-medium text-slate-700';

/** A moldura comum aos dois formulários — o mesmo aspecto do `NovoRegistroModal`. */
function Moldura({
  titulo,
  icone: Icone,
  aGuardar,
  onClose,
  onSubmit,
  children,
}: {
  titulo: string;
  icone: React.ElementType;
  aGuardar: boolean;
  onClose: () => void;
  onSubmit: (e: React.FormEvent) => void;
  children: React.ReactNode;
}) {
  const { t } = useTranslation('financeiro');
  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/50 p-4 backdrop-blur-sm">
      <form onSubmit={onSubmit} className="w-full max-w-md overflow-hidden rounded-2xl bg-white shadow-2xl">
        <div className="flex items-center justify-between border-b border-slate-100 p-6">
          <div className="flex items-center gap-3">
            <div className="rounded-lg bg-blue-100 p-2">
              <Icone className="h-5 w-5 text-blue-600" />
            </div>
            <h2 className="text-lg font-bold text-slate-900">{titulo}</h2>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label={t('despesas_loja.cancelar')}
            className="rounded-lg p-2 text-slate-400 hover:bg-slate-100 hover:text-slate-600"
          >
            <X size={20} />
          </button>
        </div>

        <div className="space-y-4 p-6">{children}</div>

        <div className="flex justify-end gap-3 border-t border-slate-100 bg-slate-50 p-6">
          <button
            type="button"
            onClick={onClose}
            className="rounded-xl px-5 py-2.5 text-sm font-medium text-slate-600 hover:bg-slate-100"
          >
            {t('despesas_loja.cancelar')}
          </button>
          <button
            type="submit"
            disabled={aGuardar}
            className="flex items-center gap-2 rounded-xl bg-blue-600 px-5 py-2.5 text-sm font-medium text-white hover:bg-blue-700 disabled:opacity-50"
          >
            {aGuardar && <Loader2 size={16} className="animate-spin" />}
            {t('despesas_loja.guardar')}
          </button>
        </div>
      </form>
    </div>
  );
}

/**
 * Vinte e sete categorias numa lista corrida não se lêem: arrumam-se pelos grupos da
 * rentabilidade (Pessoal, Ocupação do espaço…), para quem procura «gerador» o achar ao pé
 * da energia e da renda.
 */
function SeletorCategoria({
  valor,
  onChange,
}: {
  valor: CategoriaDespesa;
  onChange: (c: CategoriaDespesa) => void;
}) {
  const { t } = useTranslation('financeiro');
  return (
    <div>
      <label className={rotulo}>{t('despesas_loja.categoria')}</label>
      <select
        value={valor}
        onChange={(e) => onChange(e.target.value as CategoriaDespesa)}
        className={campo}
      >
        {GRUPOS_DESPESA.map((g) => (
          <optgroup key={g} label={t(`rentabilidade.grupos.${g}`)}>
            {CATEGORIAS_POR_GRUPO[g].map((c) => (
              <option key={c} value={c}>
                {t(`despesas_loja.categorias.${c}`)}
              </option>
            ))}
          </optgroup>
        ))}
      </select>
    </div>
  );
}

/** Uma despesa pontual da loja: uma reparação, uma compra de material de limpeza… */
export function NovaDespesaLojaModal({
  lojaId,
  vencimentoSugerido,
  categoriaInicial = 'OUTRAS',
  onClose,
}: {
  lojaId: string;
  /** `AAAA-MM-DD` — o dia de hoje se o mês escolhido é o corrente, senão o dia 1 desse mês. */
  vencimentoSugerido: string;
  categoriaInicial?: CategoriaDespesa;
  onClose: () => void;
}) {
  const { t } = useTranslation('financeiro');
  const [categoria, setCategoria] = useState<CategoriaDespesa>(categoriaInicial);
  const [descricao, setDescricao] = useState('');
  const [valor, setValor] = useState('');
  const [dataVencimento, setDataVencimento] = useState(vencimentoSugerido);
  const criar = useCriarDespesaAvulsa();

  const submeter = (e: React.FormEvent) => {
    e.preventDefault();
    if (!descricao.trim()) return toast.error(t('despesas_loja.descreva'));
    const valorNum = Number(valor);
    if (!(valorNum > 0)) return toast.error(t('despesas_loja.valor_positivo'));
    if (!dataVencimento) return toast.error(t('despesas_loja.indique_data'));

    criar.mutate(
      { lojaId, categoria, descricao: descricao.trim(), valor: valorNum, dataVencimento },
      { onSuccess: onClose },
    );
  };

  return (
    <Moldura
      titulo={t('despesas_loja.titulo_nova')}
      icone={PlusCircle}
      aGuardar={criar.isPending}
      onClose={onClose}
      onSubmit={submeter}
    >
      <SeletorCategoria valor={categoria} onChange={setCategoria} />
      <div>
        <label className={rotulo}>{t('despesas_loja.descricao')}</label>
        <input
          type="text"
          value={descricao}
          onChange={(e) => setDescricao(e.target.value)}
          placeholder={t('despesas_loja.exemplo')}
          className={campo}
        />
      </div>
      <div className="grid grid-cols-2 gap-4">
        <div>
          <label className={rotulo}>{t('despesas_loja.valor')}</label>
          <input
            type="number"
            value={valor}
            onChange={(e) => setValor(e.target.value)}
            min={0}
            step="0.01"
            className={campo}
          />
        </div>
        <div>
          <label className={rotulo}>{t('despesas_loja.vencimento')}</label>
          <input
            type="date"
            value={dataVencimento}
            onChange={(e) => setDataVencimento(e.target.value)}
            className={campo}
          />
        </div>
      </div>
    </Moldura>
  );
}

/** Criar (sem `recorrente`) ou editar uma despesa recorrente da loja. */
export function DespesaRecorrenteModal({
  lojaId,
  recorrente,
  onClose,
}: {
  lojaId: string;
  recorrente?: DespesaRecorrente;
  onClose: () => void;
}) {
  const { t } = useTranslation('financeiro');
  const [categoria, setCategoria] = useState<CategoriaDespesa>(recorrente?.categoria ?? 'RENDA');
  const [descricao, setDescricao] = useState(recorrente?.descricao ?? '');
  const [valorPrevisto, setValorPrevisto] = useState(
    recorrente ? String(recorrente.valorPrevisto) : '',
  );
  const [diaVencimento, setDiaVencimento] = useState(String(recorrente?.diaVencimento ?? 5));
  const guardar = useGuardarDespesaRecorrente();

  const submeter = (e: React.FormEvent) => {
    e.preventDefault();
    if (!descricao.trim()) return toast.error(t('despesas_loja.descreva'));
    const valorNum = Number(valorPrevisto);
    if (!(valorNum > 0)) return toast.error(t('despesas_loja.valor_positivo'));
    const dia = Number(diaVencimento);
    if (!Number.isInteger(dia) || dia < 1 || dia > 31) {
      return toast.error(t('despesas_loja.dia_invalido'));
    }

    const dados = { categoria, descricao: descricao.trim(), valorPrevisto: valorNum, diaVencimento: dia };
    guardar.mutate(
      recorrente
        ? { tipo: 'actualizar', id: recorrente.id, dto: dados }
        : { tipo: 'criar', dto: { lojaId, ...dados } },
      { onSuccess: onClose },
    );
  };

  return (
    <Moldura
      titulo={
        recorrente
          ? t('despesas_loja.titulo_editar_recorrente')
          : t('despesas_loja.titulo_nova_recorrente')
      }
      icone={Repeat}
      aGuardar={guardar.isPending}
      onClose={onClose}
      onSubmit={submeter}
    >
      <SeletorCategoria valor={categoria} onChange={setCategoria} />
      <div>
        <label className={rotulo}>{t('despesas_loja.descricao')}</label>
        <input
          type="text"
          value={descricao}
          onChange={(e) => setDescricao(e.target.value)}
          placeholder={t('despesas_loja.exemplo')}
          className={campo}
        />
      </div>
      <div className="grid grid-cols-2 gap-4">
        <div>
          <label className={rotulo}>{t('despesas_loja.valor_previsto')}</label>
          <input
            type="number"
            value={valorPrevisto}
            onChange={(e) => setValorPrevisto(e.target.value)}
            min={0}
            step="0.01"
            className={campo}
          />
        </div>
        <div>
          <label className={rotulo}>{t('despesas_loja.dia_vencimento')}</label>
          <input
            type="number"
            value={diaVencimento}
            onChange={(e) => setDiaVencimento(e.target.value)}
            min={1}
            max={31}
            step={1}
            className={campo}
          />
        </div>
      </div>
      <p className="text-xs text-slate-500">{t('despesas_loja.dia_ajuda')}</p>
    </Moldura>
  );
}
