import { useState } from 'react';
import { createPortal } from 'react-dom';
import { CalendarCheck, Loader2, Printer, X } from 'lucide-react';
import { useTranslation } from 'react-i18next';
import toast from 'react-hot-toast';
import { useArmazens } from '@/features/lojas/hooks/useArmazens';
import { localeIntl } from '@/i18n';
import { Button } from '@/shared/ui';
import { diaDeMaputo, formatDataHoraMaputo, mensagemDeErro } from '@/shared/utils';
import {
  abrirJanelaParaPdf,
  descarregarLista,
  eEcraTactil,
  imprimirPdf,
  MenuExportar,
} from '@/shared/exportacao';
import {
  filtroDaEscolha,
  filtroDeCadastros,
  LIMITE_DE_ESCOLHA,
  quantidadeTotal,
  type EscolhaDeCadastros,
  type ModoPeriodo,
} from '../domain/cadastros';
import { useCadastros, useCategories } from '../hooks/useCatalog';

const LISTA = 'produtos-cadastrados';
const MODOS: readonly ModoPeriodo[] = ['hoje', 'intervalo', 'qualquer'];
const SEM_DESMARCADOS: ReadonlySet<string> = new Set();

interface ImprimirCadastrosProps {
  /** Categoria já escolhida (a página de uma categoria). Abre sem filtro de data. */
  categoriaId?: string;
  /** Armazém já escolhido no ecrã. */
  armazemId?: string;
  /** Mostra também o atalho «Cadastros de hoje». */
  comAtalhoDeHoje?: boolean;
}

/**
 * Os botões de impressão do catálogo. Nenhum imprime directamente: abrem o diálogo com o
 * filtro, para nunca sair o inventário inteiro por engano. O atalho abre-o já com os
 * cadastros de hoje — falta só confirmar.
 */
export function ImprimirCadastros({
  categoriaId,
  armazemId,
  comAtalhoDeHoje = false,
}: ImprimirCadastrosProps) {
  const { t } = useTranslation('produtos');
  const [aberto, setAberto] = useState<ModoPeriodo | null>(null);

  return (
    <>
      {comAtalhoDeHoje && (
        <Button variant="outline" onClick={() => setAberto('hoje')} title={t('cadastros.atalho_dica')}>
          <CalendarCheck className="h-4 w-4" />
          {t('cadastros.atalho')}
        </Button>
      )}
      <Button variant="outline" onClick={() => setAberto(categoriaId ? 'qualquer' : 'intervalo')}>
        <Printer className="h-4 w-4" />
        {t('cadastros.botao')}
      </Button>
      {aberto && (
        <ImprimirCadastrosModal
          modoInicial={aberto}
          categoriaId={categoriaId}
          armazemId={armazemId}
          onClose={() => setAberto(null)}
        />
      )}
    </>
  );
}

const CAMPO =
  'w-full rounded-lg border border-slate-200 bg-white px-3 py-2 text-sm focus:border-blue-400 focus:outline-none focus:ring-1 focus:ring-blue-400';

function ImprimirCadastrosModal({
  modoInicial,
  categoriaId = '',
  armazemId = '',
  onClose,
}: {
  modoInicial: ModoPeriodo;
  categoriaId?: string;
  armazemId?: string;
  onClose: () => void;
}) {
  const { t } = useTranslation('produtos');
  const hoje = diaDeMaputo();
  const [escolha, setEscolha] = useState<EscolhaDeCadastros>({
    modo: modoInicial,
    de: hoje,
    ate: hoje,
    categoriaId,
    armazemId,
  });
  const mudar = (parte: Partial<EscolhaDeCadastros>) => setEscolha((e) => ({ ...e, ...parte }));

  const { data: categorias = [] } = useCategories();
  const { armazens } = useArmazens();

  const resultado = filtroDeCadastros(escolha, hoje);
  const filtro = 'filtro' in resultado ? resultado.filtro : null;
  const { data, isFetching, isError, error, refetch } = useCadastros(filtro);

  const produtos = data?.data ?? [];
  const total = data?.total ?? 0;
  const podeEscolher = total <= LIMITE_DE_ESCOLHA;

  // Os desmarcados pertencem a um filtro: com outro, começa-se com tudo marcado.
  const chave = JSON.stringify(filtro);
  const [marcacao, setMarcacao] = useState<{ chave: string; ids: ReadonlySet<string> }>({
    chave,
    ids: SEM_DESMARCADOS,
  });
  const desmarcados = podeEscolher && marcacao.chave === chave ? marcacao.ids : SEM_DESMARCADOS;
  const ids = produtos.map((p) => p.id);
  const nMarcados = total - ids.filter((id) => desmarcados.has(id)).length;

  const alternar = (id: string) => {
    const seguintes = new Set(desmarcados);
    if (!seguintes.delete(id)) seguintes.add(id);
    setMarcacao({ chave, ids: seguintes });
  };

  const pronto = filtro !== null && !isFetching && !isError && nMarcados > 0;
  const filtros = { ...filtro, ...filtroDaEscolha(ids, desmarcados) };

  const [aImprimir, setAImprimir] = useState(false);
  const imprimir = async () => {
    // No telemóvel a janela tem de se abrir já, no clique — ver `abrirJanelaParaPdf`.
    const janela = eEcraTactil() ? abrirJanelaParaPdf() : null;
    setAImprimir(true);
    try {
      const ficheiro = await descarregarLista(LISTA, 'pdf', filtros);
      imprimirPdf(ficheiro.blob, janela);
    } catch (erro) {
      janela?.close();
      toast.error(mensagemDeErro(erro, t('cadastros.erro_imprimir')));
    } finally {
      setAImprimir(false);
    }
  };

  const numero = new Intl.NumberFormat(localeIntl(), { maximumFractionDigits: 3 });

  return createPortal(
    <div
      className="fixed inset-0 z-[60] flex items-center justify-center bg-slate-900/50 p-4"
      role="dialog"
      aria-modal="true"
      aria-labelledby="cadastros-titulo"
    >
      <div className="flex max-h-[90vh] w-full max-w-2xl flex-col rounded-xl bg-white shadow-xl">
        <header className="flex items-start justify-between gap-3 border-b border-slate-100 px-5 py-4">
          <div>
            <h2 id="cadastros-titulo" className="text-base font-semibold text-slate-900">
              {t('cadastros.titulo')}
            </h2>
            <p className="mt-0.5 text-xs text-slate-500">{t('cadastros.descricao')}</p>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label={t('acoes.cancelar')}
            className="p-1 text-slate-400 hover:text-slate-600"
          >
            <X size={18} />
          </button>
        </header>

        <div className="space-y-3 border-b border-slate-100 px-5 py-4">
          <div
            role="group"
            aria-label={t('cadastros.periodo')}
            className="grid grid-cols-3 gap-1 rounded-lg bg-slate-100 p-1"
          >
            {MODOS.map((modo) => (
              <button
                key={modo}
                type="button"
                aria-pressed={escolha.modo === modo}
                onClick={() => mudar({ modo })}
                className={`rounded-md px-2 py-1.5 text-sm font-medium ${
                  escolha.modo === modo
                    ? 'bg-white text-slate-900 shadow-sm'
                    : 'text-slate-500 hover:text-slate-700'
                }`}
              >
                {t(`cadastros.modo.${modo}`)}
              </button>
            ))}
          </div>

          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
            {escolha.modo === 'intervalo' && (
              <>
                <label className="block">
                  <span className="mb-1 block text-xs font-medium text-slate-600">
                    {t('cadastros.de')}
                  </span>
                  <input
                    type="date"
                    value={escolha.de}
                    max={hoje}
                    onChange={(e) => mudar({ de: e.target.value })}
                    className={CAMPO}
                  />
                </label>
                <label className="block">
                  <span className="mb-1 block text-xs font-medium text-slate-600">
                    {t('cadastros.ate')}
                  </span>
                  <input
                    type="date"
                    value={escolha.ate}
                    min={escolha.de || undefined}
                    onChange={(e) => mudar({ ate: e.target.value })}
                    className={CAMPO}
                  />
                </label>
              </>
            )}
            <label className="block">
              <span className="mb-1 block text-xs font-medium text-slate-600">
                {t('cadastros.categoria')}
              </span>
              <select
                value={escolha.categoriaId}
                onChange={(e) => mudar({ categoriaId: e.target.value })}
                className={CAMPO}
              >
                <option value="">
                  {t(escolha.modo === 'qualquer' ? 'cadastros.escolher_categoria' : 'cadastros.todas_categorias')}
                </option>
                {categorias.map((c) => (
                  <option key={c.id} value={c.id}>
                    {c.nome}
                  </option>
                ))}
              </select>
            </label>
            {(armazens.length > 1 || escolha.armazemId) && (
              <label className="block">
                <span className="mb-1 block text-xs font-medium text-slate-600">
                  {t('cadastros.armazem')}
                </span>
                <select
                  value={escolha.armazemId}
                  onChange={(e) => mudar({ armazemId: e.target.value })}
                  className={CAMPO}
                >
                  <option value="">{t('cadastros.todos_armazens')}</option>
                  {armazens.map((a) => (
                    <option key={a.id} value={a.id}>
                      {a.etiqueta}
                    </option>
                  ))}
                </select>
              </label>
            )}
          </div>
          {escolha.armazemId && (
            <p className="text-xs text-slate-500">{t('cadastros.armazem_ajuda')}</p>
          )}
        </div>

        <div className="min-h-[8rem] flex-1 overflow-y-auto">
          {'falta' in resultado ? (
            <p className="px-5 py-10 text-center text-sm text-slate-500">
              {t(`cadastros.falta.${resultado.falta}`)}
            </p>
          ) : isError ? (
            <div className="px-5 py-10 text-center text-sm text-rose-600">
              <p>{mensagemDeErro(error, t('cadastros.erro_lista'))}</p>
              <button type="button" onClick={() => void refetch()} className="mt-2 font-medium underline">
                {t('cadastros.tentar_de_novo')}
              </button>
            </div>
          ) : isFetching ? (
            <div className="flex justify-center py-10">
              <Loader2 size={22} className="animate-spin text-slate-400" />
            </div>
          ) : total === 0 ? (
            <p className="px-5 py-10 text-center text-sm text-slate-500">
              {t(escolha.modo === 'hoje' ? 'cadastros.vazio_hoje' : 'cadastros.vazio')}
            </p>
          ) : (
            <>
              <div className="sticky top-0 flex items-center justify-between gap-3 border-b border-slate-100 bg-slate-50 px-5 py-2 text-xs text-slate-600">
                {podeEscolher ? (
                  <label className="flex cursor-pointer items-center gap-2 font-medium">
                    <input
                      type="checkbox"
                      checked={nMarcados === total}
                      ref={(el) => {
                        if (el) el.indeterminate = nMarcados > 0 && nMarcados < total;
                      }}
                      onChange={() =>
                        setMarcacao({ chave, ids: nMarcados === total ? new Set(ids) : SEM_DESMARCADOS })
                      }
                      className="h-4 w-4 rounded border-slate-300"
                    />
                    {t('cadastros.marcar_todos')}
                  </label>
                ) : (
                  <span>{t('cadastros.demasiados', { limite: LIMITE_DE_ESCOLHA, total })}</span>
                )}
                <span className="shrink-0 tabular-nums">
                  {t('cadastros.marcados', { n: nMarcados, total })}
                </span>
              </div>
              <ul className="divide-y divide-slate-100">
                {produtos.map((p) => (
                  <li key={p.id}>
                    <label
                      className={`flex items-center gap-3 px-5 py-2.5 ${
                        podeEscolher ? 'cursor-pointer hover:bg-slate-50' : ''
                      }`}
                    >
                      <input
                        type="checkbox"
                        checked={!desmarcados.has(p.id)}
                        disabled={!podeEscolher}
                        onChange={() => alternar(p.id)}
                        className="h-4 w-4 shrink-0 rounded border-slate-300"
                      />
                      <span className="min-w-0 flex-1">
                        <span className="block truncate text-sm font-medium text-slate-900">
                          {p.nome}
                          {!p.isActive && (
                            <span className="ml-2 text-xs font-normal text-slate-400">
                              {t('cadastros.inactivo')}
                            </span>
                          )}
                        </span>
                        <span className="block truncate text-xs text-slate-500">
                          {[
                            p.categoria?.nome ?? t('lista.sem_categoria'),
                            p.codigoBarras,
                            formatDataHoraMaputo(p.createdAt),
                          ]
                            .filter(Boolean)
                            .join(' · ')}
                        </span>
                      </span>
                      <span className="shrink-0 text-sm tabular-nums text-slate-700">
                        {numero.format(quantidadeTotal(p.stocks))} {p.unidadeMedida || 'UN'}
                      </span>
                    </label>
                  </li>
                ))}
              </ul>
            </>
          )}
        </div>

        <footer className="flex flex-wrap justify-end gap-2 border-t border-slate-100 px-5 py-4">
          <Button variant="ghost" onClick={onClose}>
            {t('acoes.cancelar')}
          </Button>
          <MenuExportar
            lista={LISTA}
            titulo={t('cadastros.titulo_exportar')}
            filtros={filtros}
            desactivado={!pronto || aImprimir}
          />
          <Button onClick={() => void imprimir()} disabled={!pronto || aImprimir}>
            {aImprimir ? <Loader2 className="h-4 w-4 animate-spin" /> : <Printer className="h-4 w-4" />}
            {pronto ? t('cadastros.imprimir', { n: nMarcados }) : t('cadastros.botao')}
          </Button>
        </footer>
      </div>
    </div>,
    document.body,
  );
}
