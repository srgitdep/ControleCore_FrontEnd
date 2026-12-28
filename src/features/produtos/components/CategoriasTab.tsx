import { useState } from 'react';
import { createPortal } from 'react-dom';
import { useSearchParams } from 'react-router-dom';
import { Tag, Plus, Loader2, X, Edit2, Trash2, ChevronRight } from 'lucide-react';
import toast from 'react-hot-toast';
import { useTranslation } from 'react-i18next';
import {
  useCategories,
  useCreateCategory,
  useUpdateCategory,
  useDeleteCategory,
} from '../hooks/useCatalog';
import type { Category } from '../types';
import { ConfirmDialog } from '@/shared/ui';
import { MenuExportar } from '@/shared/exportacao';
import { ProdutosDaCategoria } from './ProdutosDaCategoria';

/**
 * As categorias do catálogo — o que agrupa os produtos no POS e nos filtros.
 *
 * Antes só se liam aqui dentro de `ProductFormModal`, num `<select>`: criar uma categoria
 * nova exigia ir à base de dados directamente. O CRUD já existia no backend, só faltava
 * este ecrã.
 */
export function CategoriasTab() {
  const { t } = useTranslation('produtos');
  const { data: categorias = [], isLoading } = useCategories();
  const [aCriar, setACriar] = useState(false);
  const [aEditar, setAEditar] = useState<Category | null>(null);
  const [aApagar, setAApagar] = useState<Category | null>(null);

  const apagar = useDeleteCategory();

  // A categoria aberta vive no URL, como o separador: o «voltar» do browser regressa às
  // categorias, e a ligação pode ser partilhada.
  const [parametros, setParametros] = useSearchParams();
  const aberta = categorias.find((c) => c.id === parametros.get('categoria'));
  const abrir = (id: string) => {
    const seguintes = new URLSearchParams(parametros);
    seguintes.set('categoria', id);
    setParametros(seguintes);
  };
  const voltar = () => {
    const seguintes = new URLSearchParams(parametros);
    seguintes.delete('categoria');
    setParametros(seguintes, { replace: true });
  };

  if (aberta) return <ProdutosDaCategoria key={aberta.id} categoria={aberta} onVoltar={voltar} />;

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <p className="text-sm text-slate-500">
          {t('categorias.intro')}
        </p>
        <div className="flex items-center gap-2">
          <MenuExportar lista="categorias" titulo={t('categorias.titulo_exportar')} />
          <button
            onClick={() => setACriar(true)}
            className="flex items-center gap-2 rounded-lg bg-indigo-600 px-4 py-2 text-sm font-medium text-white hover:bg-indigo-700"
          >
            <Plus size={16} /> {t('categorias.nova')}
          </button>
        </div>
      </div>

      {isLoading ? (
        <div className="flex items-center justify-center py-16">
          <Loader2 size={22} className="animate-spin text-slate-400" />
        </div>
      ) : categorias.length === 0 ? (
        <div className="rounded-lg border border-dashed border-slate-300 py-14 text-center">
          <Tag size={26} className="mx-auto text-slate-300" />
          <p className="mt-2 text-sm text-slate-500">{t('categorias.vazio')}</p>
        </div>
      ) : (
        <div className="grid grid-cols-1 gap-2 sm:grid-cols-2 lg:grid-cols-3">
          {categorias.map((c) => (
            <div
              key={c.id}
              className="flex items-center justify-between gap-2 rounded-lg border border-slate-200 bg-white px-4 py-3"
            >
              <button
                type="button"
                onClick={() => abrir(c.id)}
                title={t('categorias.ver_produtos', { nome: c.nome })}
                className="group flex min-w-0 flex-1 items-center gap-2 text-left"
              >
                {c.imagemUrl ? (
                  <img src={c.imagemUrl} alt="" className="h-8 w-8 shrink-0 rounded object-cover" />
                ) : (
                  <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded bg-slate-100">
                    <Tag size={14} className="text-slate-400" />
                  </div>
                )}
                <span className="truncate text-sm font-medium text-slate-900 group-hover:text-indigo-600">
                  {c.nome}
                </span>
                <ChevronRight size={14} className="shrink-0 text-slate-300 group-hover:text-indigo-600" />
              </button>
              <div className="flex shrink-0 items-center gap-1">
                <button
                  onClick={() => setAEditar(c)}
                  title={t('acoes.editar')}
                  className="p-1.5 text-slate-400 hover:text-indigo-600"
                >
                  <Edit2 size={14} />
                </button>
                <button
                  onClick={() => setAApagar(c)}
                  title={t('categorias.apagar')}
                  className="p-1.5 text-slate-400 hover:text-rose-600"
                >
                  <Trash2 size={14} />
                </button>
              </div>
            </div>
          ))}
        </div>
      )}

      {(aCriar || aEditar) && (
        <CategoriaModal categoria={aEditar} onClose={() => { setACriar(false); setAEditar(null); }} />
      )}

      <ConfirmDialog
        isOpen={aApagar !== null}
        title={t('categorias.apagar_titulo')}
        message={
          aApagar
            ? t('categorias.apagar_mensagem', { nome: aApagar.nome })
            : ''
        }
        confirmText={t('categorias.apagar')}
        variant="danger"
        isLoading={apagar.isPending}
        onConfirm={() => {
          if (!aApagar) return;
          apagar.mutate(aApagar.id, { onSettled: () => setAApagar(null) });
        }}
        onCancel={() => setAApagar(null)}
      />
    </div>
  );
}

/**
 * Criar ou editar uma categoria. Reutilizado pelo separador Categorias e pelo formulário de
 * produto (atalho «+ Nova categoria»), que passa `onCriada` para ficar com a nova selecionada.
 */
export function CategoriaModal({
  categoria,
  onClose,
  onCriada,
}: {
  categoria: Category | null;
  onClose: () => void;
  /** Chamado com a categoria acabada de criar (não na edição). */
  onCriada?: (categoria: Category) => void;
}) {
  const { t } = useTranslation('produtos');
  const [nome, setNome] = useState(categoria?.nome ?? '');
  const [imagemUrl, setImagemUrl] = useState(categoria?.imagemUrl ?? '');

  const criar = useCreateCategory();
  const actualizar = useUpdateCategory();
  const isSaving = criar.isPending || actualizar.isPending;

  const submeter = (e: React.FormEvent) => {
    e.preventDefault();
    // Abre-se de dentro do formulário de produto: sem isto o submit subia pela árvore React e
    // gravava também esse formulário.
    e.stopPropagation();
    if (!nome.trim()) return toast.error(t('categorias.indicar_nome'));

    const dto = { nome: nome.trim(), imagemUrl: imagemUrl.trim() || undefined };

    if (categoria) {
      actualizar.mutate({ id: categoria.id, dto }, { onSuccess: onClose });
    } else {
      criar.mutate(dto, {
        onSuccess: (nova) => {
          onCriada?.(nova);
          onClose();
        },
      });
    }
  };

  return createPortal(
    <div className="fixed inset-0 z-[60] flex items-center justify-center bg-slate-900/50 p-4">
      <form onSubmit={submeter} className="w-full max-w-sm rounded-xl bg-white shadow-xl">
        <header className="flex items-center justify-between border-b border-slate-100 px-5 py-4">
          <h2 className="text-base font-semibold text-slate-900">
            {categoria ? t('categorias.editar_titulo') : t('categorias.nova')}
          </h2>
          <button type="button" onClick={onClose} className="p-1 text-slate-400 hover:text-slate-600">
            <X size={18} />
          </button>
        </header>

        <div className="space-y-4 px-5 py-4">
          <div>
            <label className="mb-1 block text-xs font-medium text-slate-600">{t('categorias.nome')}</label>
            <input
              value={nome}
              onChange={(e) => setNome(e.target.value)}
              placeholder={t('categorias.nome_exemplo')}
              className="w-full rounded-lg border border-slate-200 px-3 py-2 text-sm focus:border-blue-400 focus:outline-none focus:ring-1 focus:ring-blue-400"
            />
          </div>
          <div>
            <label className="mb-1 block text-xs font-medium text-slate-600">
              {t('categorias.imagem')} <span className="font-normal text-slate-400">{t('categorias.imagem_dica')}</span>
            </label>
            <input
              value={imagemUrl}
              onChange={(e) => setImagemUrl(e.target.value)}
              placeholder="https://..."
              className="w-full rounded-lg border border-slate-200 px-3 py-2 text-sm focus:border-blue-400 focus:outline-none focus:ring-1 focus:ring-blue-400"
            />
            <p className="mt-1 text-xs text-slate-400">{t('categorias.imagem_ajuda')}</p>
          </div>
        </div>

        <div className="flex justify-end gap-2 border-t border-slate-100 px-5 py-4">
          <button type="button" onClick={onClose} className="rounded-lg px-4 py-2 text-sm text-slate-600 hover:bg-slate-100">
            {t('acoes.cancelar')}
          </button>
          <button
            type="submit"
            disabled={isSaving}
            className="inline-flex items-center gap-2 rounded-lg bg-indigo-600 px-4 py-2 text-sm font-medium text-white hover:bg-indigo-700 disabled:opacity-50"
          >
            {isSaving && <Loader2 size={14} className="animate-spin" />}
            {t('acoes.guardar')}
          </button>
        </div>
      </form>
    </div>,
    document.body,
  );
}
