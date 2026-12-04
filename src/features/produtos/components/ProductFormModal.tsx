import { useEffect, useMemo, useRef, useState } from 'react';
import { useForm, useWatch } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import * as z from 'zod';
import { X, PackagePlus, Warehouse, Truck, Plus, Trash2, Loader2, Image as ImageIcon, Upload, Star } from 'lucide-react';
import type { Product } from '../types';
import {
  useCreateProduct,
  useUpdateProduct,
  useCategories,
  useCarregarImagemProduto,
  useRemoverImagemProduto,
  useDefinirImagemPrincipal,
  useProdutosDuplicados,
} from '../hooks/useCatalog';
import { AvisoProdutoDuplicado } from './AvisoProdutoDuplicado';
import { EspecificacoesEditor } from './EspecificacoesEditor';
import type { EspecificacaoProduto } from '../types';
import { useDebounce } from '@/shared/hooks/useDebounce';
import { useArmazens } from '@/features/lojas';
import { stockApi, RetificarQuantidadeModal, usePodeGerirStock } from '@/features/stock';
import { suppliersApi } from '@/features/fornecedores';
import { useQuery, useQueryClient } from '@tanstack/react-query';
import toast from 'react-hot-toast';
import { useTranslation } from 'react-i18next';
import type { TFunction } from 'i18next';
import { Button, CapturaPorFoto } from '@/shared/ui';
import { formatMoeda } from '@/shared/utils';
import { catalogApi } from '../api/catalog.api';
import { CategoriaModal } from './CategoriasTab';
import { usePermissions } from '@/features/auth';
import type { DadosExtraidosDeFoto } from '../api/catalog.api';

// Função, e não constante: as mensagens de validação seguem a língua activa, que só se
// conhece com o `t` do componente.
const criarSchemaBase = (t: TFunction<'produtos'>) => z.object({
  nome: z.string().min(2, t('validacao.nome_curto')),
  codigoBarras: z.string().optional(),
  sku: z.string().optional(),
  imagemUrl: z.string().url(t('validacao.imagem_url')).optional().or(z.literal('')),
  categoriaId: z.string().optional(),
  descricao: z.string().optional(),
  precoCusto: z.coerce.number().min(0, t('validacao.custo_negativo')),
  precoVenda: z.coerce.number().min(0, t('validacao.venda_negativa')),
  // Vazio coage para 0, que aqui significa «sem atacado» — ver `validarAtacado` abaixo.
  precoAtacado: z.coerce.number().min(0, t('validacao.venda_negativa')).optional(),
  quantidadeMinimaAtacado: z.coerce.number().min(0).optional(),
  taxaIva: z.coerce.number().min(0).max(100),
  unidadeMedida: z.string().min(1, t('validacao.unidade_obrigatoria')),
  peso: z.coerce.number().optional(),
  isWeighable: z.boolean().default(false),

  // ─── Lote e validade ──────────────────────────────────────────────────────
  //
  // `temValidade` torna a data OBRIGATÓRIA na entrada de mercadoria deste produto. É
  // deliberado e é o que faz o controlo existir: sem a exigência, ninguém escreve as
  // datas, a tabela de lotes fica vazia e os alertas nunca disparam.
  temValidade: z.boolean().default(false),
  rastreavelPorLote: z.boolean().default(false),
  diasAvisoValidade: z.coerce.number().min(1, t('validacao.aviso_minimo')).optional(),
  isActive: z.boolean().default(true),

  // ─── Stock inicial ────────────────────────────────────────────────────────
  //
  // Só aparece na criação. Ao editar não se mostra: alterar existências por um
  // formulário de catálogo esconderia um movimento de inventário, que tem de ter
  // autor e motivo próprios — para isso há os ajustes na secção Stock (e os mínimos
  // por armazém, que se editam numa tabela própria).
  armazemId: z.string().optional(),
  quantidadeInicial: z.coerce.number().min(0, t('validacao.quantidade_negativa')).optional(),
  stockMinimo: z.coerce.number().min(0, t('validacao.minimo_negativo')).optional(),
});

/**
 * O schema, com o stock mínimo obrigatório **só na criação**.
 *
 * ## Porque é obrigatório
 *
 * Sem mínimo, um produto nunca entra nos alertas de ruptura nem nas sugestões de
 * compra: ambos comparam o saldo com `minQuantity`, e um mínimo de zero significa «sem
 * mínimo definido», não «alerta quando chegar a zero». O produto ficava invisível para
 * o sistema de reposição, e só se descobria a falta quando o cliente perguntava.
 *
 * Torná-lo obrigatório aqui é mais barato do que descobrir depois quais dos produtos
 * ficaram sem — que era o que acontecia.
 *
 * ## Porque não na edição
 *
 * O mínimo é por armazém, e um produto pode ter três. O formulário de edição mostra-os
 * numa tabela própria (`MinimosPorArmazem`), com uma linha por armazém; exigir um valor
 * único aqui contradiria isso.
 */
const construirSchema = (aCriar: boolean, t: TFunction<'produtos'>) =>
  criarSchemaBase(t).superRefine((dados, ctx) => {
    // As mesmas regras do backend (`validarAtacado`), aqui para o erro aparecer no campo
    // em vez de num aviso genérico depois de gravar. Valem ao criar e ao editar.
    const precoAtacado = dados.precoAtacado || 0;
    const minimoAtacado = dados.quantidadeMinimaAtacado || 0;
    if (precoAtacado > 0 || minimoAtacado > 0) {
      if (!(minimoAtacado > 1)) {
        ctx.addIssue({
          code: z.ZodIssueCode.custom,
          path: ['quantidadeMinimaAtacado'],
          message: t('validacao.atacado_minimo'),
        });
      }
      if (!(precoAtacado > 0)) {
        ctx.addIssue({
          code: z.ZodIssueCode.custom,
          path: ['precoAtacado'],
          message: t('validacao.atacado_preco_obrigatorio'),
        });
      } else if (precoAtacado >= dados.precoVenda) {
        ctx.addIssue({
          code: z.ZodIssueCode.custom,
          path: ['precoAtacado'],
          message: t('validacao.atacado_acima_retalho'),
        });
      } else if (dados.precoCusto > 0 && precoAtacado < dados.precoCusto) {
        ctx.addIssue({
          code: z.ZodIssueCode.custom,
          path: ['precoAtacado'],
          message: t('validacao.atacado_abaixo_custo'),
        });
      }
    }

    if (!aCriar) return;

    if (!dados.armazemId) {
      ctx.addIssue({
        code: z.ZodIssueCode.custom,
        path: ['armazemId'],
        message: t('validacao.escolher_armazem'),
      });
    }

    // `undefined` e `0` são casos diferentes: o primeiro é «não preenchi», o segundo é
    // «sem mínimo». Ambos são recusados, mas a mensagem distingue-os.
    if (dados.stockMinimo === undefined || dados.stockMinimo === null) {
      ctx.addIssue({
        code: z.ZodIssueCode.custom,
        path: ['stockMinimo'],
        message: t('validacao.indicar_minimo'),
      });
    } else if (dados.stockMinimo <= 0) {
      ctx.addIssue({
        code: z.ZodIssueCode.custom,
        path: ['stockMinimo'],
        message: t('validacao.minimo_zero'),
      });
    }
  });

// Os códigos vão à API; a etiqueta de cada um vem do catálogo (`unidades.<código>`).
const UNIDADES = ['UN', 'KG', 'G', 'L', 'ML', 'CX', 'PCT'] as const;

type ProductFormData = z.infer<ReturnType<typeof criarSchemaBase>>;

interface ProductFormModalProps {
  productToEdit?: Product;
  onClose: () => void;
}

export function ProductFormModal({ productToEdit, onClose }: ProductFormModalProps) {
  const { t } = useTranslation('produtos');
  const queryClient = useQueryClient();
  const { mutateAsync: createProduct, isPending: isCreating } = useCreateProduct();
  const { mutateAsync: updateProduct, isPending: isUpdating } = useUpdateProduct();
  const { data: categoriesData } = useCategories();
  const categories = categoriesData || [];
  const { hasPermission } = usePermissions();
  const podeCriarCategoria = hasPermission('write', 'categorias');
  const [aCriarCategoria, setACriarCategoria] = useState(false);
  // A categoria acabada de criar, à espera de aparecer na lista para ser selecionada: num
  // <select> só se escolhe uma opção que já existe, e a lista recarrega depois do pedido.
  const [categoriaNovaId, setCategoriaNovaId] = useState<string | null>(null);

  // Ficheiros escolhidos ainda na criação: só se podem enviar depois de o produto existir
  // (o endpoint é `/produtos/:id/imagens`), por isso ficam aqui até ao `createProduct`.
  const [imagensPendentes, setImagensPendentes] = useState<File[]>([]);
  const [aEnviarImagens, setAEnviarImagens] = useState(false);

  // Fora do react-hook-form: é uma lista de linhas que se acrescentam e removem, e o
  // backend normaliza-a (apara, descarta vazias) — não há validação por campo a fazer aqui.
  const [especificacoes, setEspecificacoes] = useState<EspecificacaoProduto[]>(
    productToEdit?.especificacoes ?? [],
  );

  const isPending = isCreating || isUpdating || aEnviarImagens;

  const {
    register,
    handleSubmit,
    control,
    setValue,
    getValues,
    formState: { errors },
  } = useForm<z.input<ReturnType<typeof criarSchemaBase>>, any, ProductFormData>({
    // O mínimo é obrigatório ao criar e não ao editar — ver `construirSchema`.
    resolver: zodResolver(construirSchema(!productToEdit, t)),
    defaultValues: productToEdit
      ? {
          nome: productToEdit.nome,
          codigoBarras: productToEdit.codigoBarras || '',
          sku: productToEdit.sku || '',
          imagemUrl: productToEdit.imagemUrl || '',
          categoriaId: productToEdit.categoriaId || '',
          descricao: productToEdit.descricao || '',
          precoCusto: productToEdit.precoCusto,
          precoVenda: productToEdit.precoVenda,
          precoAtacado: productToEdit.precoAtacado ?? undefined,
          quantidadeMinimaAtacado: productToEdit.quantidadeMinimaAtacado ?? undefined,
          taxaIva: productToEdit.taxaIva,
          unidadeMedida: productToEdit.unidadeMedida,
          peso: productToEdit.peso || 0,
          isWeighable: productToEdit.isWeighable,
          isActive: productToEdit.isActive,
          temValidade: productToEdit.temValidade ?? false,
          rastreavelPorLote: productToEdit.rastreavelPorLote ?? false,
          diasAvisoValidade: productToEdit.diasAvisoValidade ?? undefined,
        }
      : {
          nome: '',
          codigoBarras: '',
          sku: '',
          imagemUrl: '',
          categoriaId: '',
          descricao: '',
          precoCusto: 0,
          precoVenda: 0,
          taxaIva: 17, // default IVA
          unidadeMedida: 'UN',
          peso: 0,
          isWeighable: false,
          isActive: true,
          temValidade: false,
          rastreavelPorLote: false,
          // Sem valor: a omissão do domínio (45 dias) aplica-se quando não está definido, e
          // um zero pré-preenchido mostraria um erro num campo que ninguém tocou.
          diasAvisoValidade: undefined,
          armazemId: '',
          quantidadeInicial: 0,
          // Sem valor inicial: um zero por omissão mostraria um erro de validação num
          // campo que o utilizador ainda não tocou — o mínimo tem de ser maior que
          // zero. Vazio é o estado honesto de «ainda não preenchi».
          stockMinimo: undefined,
        },
  });

  // Aviso de duplicado — só ao criar. Ver `AvisoProdutoDuplicado`.
  const nomeEscrito = useDebounce(useWatch({ control, name: 'nome' }) ?? '', 400);
  const codigoEscrito = useDebounce(useWatch({ control, name: 'codigoBarras' }) ?? '', 400);
  const { data: duplicados = [] } = useProdutosDuplicados(
    { nome: nomeEscrito, codigoBarras: codigoEscrito },
    { enabled: !productToEdit },
  );
  const [confirmarDuplicado, setConfirmarDuplicado] = useState(false);
  // Sem confirmação, o backend recusaria (409): não se deixa submeter.
  const bloqueadoPorDuplicado = !productToEdit && duplicados.length > 0 && !confirmarDuplicado;

  const precoCusto = useWatch({ control, name: 'precoCusto' });
  const precoVenda = useWatch({ control, name: 'precoVenda' });
  // Os campos de validade só aparecem depois de o controlo ser ligado: mostrá-los sempre
  // sugeriria que todo o produto tem prazo, e um saco de cimento não tem.
  const temValidade = useWatch({ control, name: 'temValidade' });
  const unidadeMedida = useWatch({ control, name: 'unidadeMedida' });
  const quantidadeInicial = useWatch({ control, name: 'quantidadeInicial' });
  const stockMinimo = useWatch({ control, name: 'stockMinimo' });

  const { armazens, isLoading: isLoadingArmazens } = useArmazens();

  const valorEntrada = (Number(quantidadeInicial) || 0) * (Number(precoCusto) || 0);

  // A 28/11/2026, 127 das 176 posições com saldo tinham o mínimo igual ao saldo: a
  // equipa escrevia no mínimo a quantidade que dava entrada. O produto nascia já em
  // alerta, e os alertas deixaram de servir. Avisa-se, sem bloquear — um mínimo acima
  // da entrada pode ser intencional (a mercadoria que chegou não chega para o mínimo).
  const minimoNaoMenorQueEntrada =
    Number(quantidadeInicial) > 0 && Number(stockMinimo) >= Number(quantidadeInicial);

  const [projectedMargin, setProjectedMargin] = useState(0);

  // Auto-calculate margin
  useEffect(() => {
    const custo = Number(precoCusto) || 0;
    const venda = Number(precoVenda) || 0;
    if (venda > 0) {
      const margin = ((venda - custo) / venda) * 100;
      setProjectedMargin(margin);
    } else {
      setProjectedMargin(0);
    }
  }, [precoCusto, precoVenda]);

  // Disable isWeighable if unit is not KG
  useEffect(() => {
    if (unidadeMedida !== 'KG') {
      setValue('isWeighable', false);
    }
  }, [unidadeMedida, setValue]);

  // Seleciona a categoria recém-criada assim que ela chega à lista.
  useEffect(() => {
    if (categoriaNovaId && categoriesData?.some((c: any) => c.id === categoriaNovaId)) {
      setValue('categoriaId', categoriaNovaId, { shouldDirty: true });
      setCategoriaNovaId(null);
    }
  }, [categoriaNovaId, categoriesData, setValue]);

  /**
   * Aplica ao formulário o que a IA leu nas fotografias.
   *
   * ## Não sobrescreve o que já está escrito
   *
   * Se a pessoa já escreveu o nome à mão, uma leitura posterior não o substitui: o que
   * alguém escreveu vale mais do que o que a IA adivinhou. Isto importa porque as
   * fotografias podem ser analisadas várias vezes, e à segunda vez o formulário já tem
   * conteúdo.
   *
   * ## O nome junta a marca
   *
   * A IA devolve «Azeite Extra Virgem» e «Oliveira da Serra» em campos separados, mas o
   * catálogo tem um só campo de nome — e é por ele que se procura no ponto de venda.
   * Juntar dá «Oliveira da Serra Azeite Extra Virgem», que é como o produto se identifica
   * na prateleira.
   *
   * `shouldValidate` fica desligado: validar campos que a pessoa ainda não tocou enche o
   * formulário de erros vermelhos por causa dos preços, que a foto nunca preenche.
   */
  const preencherDaFoto = (brutos: Record<string, unknown>) => {
    // `CapturaPorFoto` é genérico — devolve `Record<string, unknown>` porque serve também o
    // portal do fornecedor, com um conjunto de campos diferente. Aqui sabe-se que veio de
    // `/produtos/extrair-de-foto`, cuja forma é `DadosExtraidosDeFoto`.
    const dados = brutos as DadosExtraidosDeFoto;

    const vazio = (campo: keyof ProductFormData) => {
      const actual = getValues(campo as any);
      return actual === undefined || actual === null || actual === '' || actual === 0;
    };

    const nomeCompleto = [dados.marca, dados.nome].filter(Boolean).join(' ').trim();
    if (nomeCompleto && vazio('nome')) setValue('nome', nomeCompleto);

    if (dados.codigoBarras && vazio('codigoBarras')) {
      setValue('codigoBarras', dados.codigoBarras);
    }
    if (dados.descricao && vazio('descricao')) setValue('descricao', dados.descricao);
    if (dados.categoriaId && vazio('categoriaId')) setValue('categoriaId', dados.categoriaId);
    if (dados.peso !== undefined && vazio('peso')) setValue('peso', dados.peso);

    // A unidade tem valor por omissão (`UN`), pelo que `vazio` nunca dá verdadeiro. Só se
    // substitui quando a foto diz outra coisa — um produto em litros ou quilos.
    if (dados.unidadeMedida && dados.unidadeMedida !== getValues('unidadeMedida')) {
      setValue('unidadeMedida', dados.unidadeMedida);
    }
  };

  const onSubmit = async (data: ProductFormData) => {
    try {
      // Strings vazias fora: gravar `""` num campo opcional é diferente de não o
      // gravar, e faria falhar a unicidade do código de barras entre dois produtos
      // sem código.
      const { armazemId, quantidadeInicial, stockMinimo, ...produto } = data;

      const payload = {
        ...produto,
        codigoBarras: produto.codigoBarras?.trim() || undefined,
        sku: produto.sku?.trim() || undefined,
        imagemUrl: produto.imagemUrl?.trim() || undefined,
        categoriaId: produto.categoriaId || undefined,
        // Zero ou vazio é «sem atacado»: `null` nos dois, que na edição o remove.
        precoAtacado: produto.precoAtacado && produto.precoAtacado > 0 ? produto.precoAtacado : null,
        quantidadeMinimaAtacado:
          produto.precoAtacado && produto.precoAtacado > 0 ? (produto.quantidadeMinimaAtacado ?? null) : null,
        // Na edição, `''` e não `undefined`: sem o campo no pedido, apagar a descrição
        // não teria efeito e a antiga continuaria lá.
        descricao: productToEdit
          ? (produto.descricao?.trim() ?? '')
          : produto.descricao?.trim() || undefined,
        // Na edição vai sempre a lista inteira, mesmo vazia: é assim que se apagam todas.
        // Na criação, só se houver alguma linha.
        ...(productToEdit || especificacoes.length > 0 ? { especificacoes } : {}),
      };

      if (productToEdit) {
        // A edição nunca leva stock: o backend recusaria os campos desconhecidos
        // (`forbidNonWhitelisted` está ligado no ValidationPipe global), e mesmo que
        // não recusasse, mexer em existências aqui esconderia um movimento.
        await updateProduct({ id: productToEdit.id, data: payload });
      } else {
        const criado = await createProduct({
          ...payload,
          ...(confirmarDuplicado && duplicados.length > 0 ? { confirmarDuplicado: true } : {}),
          // Só se houver armazém escolhido — enviar `armazemId: ''` falharia a
          // validação de UUID no servidor.
          ...(armazemId
            ? {
                armazemId,
                quantidadeInicial: Number(quantidadeInicial) || 0,
                stockMinimo: Number(stockMinimo) || 0,
              }
            : {}),
        });

        if (imagensPendentes.length > 0) {
          setAEnviarImagens(true);
          // Em série: a primeira a chegar nasce principal, e a ordem da galeria segue a da escolha.
          let falhas = 0;
          for (const ficheiro of imagensPendentes) {
            try {
              await catalogApi.carregarImagemProduto(criado.id, ficheiro);
            } catch (erro: any) {
              falhas += 1;
              toast.error(erro?.response?.data?.message || t('mensagens.erro_carregar_imagem'));
            }
          }
          queryClient.invalidateQueries({ queryKey: ['products'] });
          queryClient.invalidateQueries({ queryKey: ['produto-detalhe'] });
          if (falhas > 0) toast.error(t('imagem.pendentes_falharam', { count: falhas }));
        }
      }
      onClose();
    } catch (error) {
      console.error(error);
    } finally {
      setAEnviarImagens(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/50 backdrop-blur-sm">
      <div className="bg-white rounded-xl shadow-xl w-full max-w-2xl max-h-[90vh] overflow-hidden flex flex-col">
        {/* Header */}
        <div className="flex items-center justify-between px-6 py-4 border-b border-slate-100">
          <div className="flex items-center gap-3">
            <div className="p-2 bg-indigo-100 rounded-lg">
              <PackagePlus className="h-5 w-5 text-indigo-600" />
            </div>
            <h2 className="text-lg font-bold text-slate-800">
              {productToEdit ? t('form.titulo_editar') : t('form.titulo_novo')}
            </h2>
          </div>
          <button
            onClick={onClose}
            className="p-2 text-slate-400 hover:text-slate-600 hover:bg-slate-100 rounded-lg transition-colors"
          >
            <X size={20} />
          </button>
        </div>

        {/* Body */}
        <form onSubmit={handleSubmit(onSubmit as any)} className="flex flex-col flex-1 overflow-hidden">
          <div className="p-6 overflow-y-auto flex-1 space-y-6">

            {/* Só ao criar: ao editar, os campos já estão preenchidos, e deixar a IA
                sobrescrever o que alguém corrigiu à mão perderia trabalho feito. */}
            {!productToEdit && (
              <CapturaPorFoto
                analisar={async (imagens) => {
                  const r = await catalogApi.extrairDeFoto(imagens);
                  // `dados` chega tipado (`DadosExtraidosDeFoto`, sem assinatura de índice)
                  // e `CapturaPorFoto` é genérico (`Record<string, unknown>`) para servir
                  // também o portal do fornecedor. O espalhamento é só para satisfazer o
                  // tipo — o valor não muda.
                  return { ...r, dados: { ...r.dados } };
                }}
                onExtraido={preencherDaFoto}
              />
            )}

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div className="md:col-span-2">
                <label className="block text-sm font-medium text-slate-700 mb-1">{t('form.nome')}</label>
                <input
                  {...register('nome')}
                  className="w-full px-3 py-2 border border-slate-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500"
                  placeholder={t('form.nome_exemplo')}
                />
                {errors.nome && <p className="text-xs text-rose-500 mt-1">{errors.nome.message}</p>}
              </div>

              <div>
                <label className="block text-sm font-medium text-slate-700 mb-1">{t('form.codigo_barras')}</label>
                <input
                  {...register('codigoBarras')}
                  className="w-full px-3 py-2 border border-slate-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500"
                  placeholder={t('form.codigo_barras_exemplo')}
                />
              </div>

              {!productToEdit && duplicados.length > 0 && (
                <div className="md:col-span-2">
                  <AvisoProdutoDuplicado
                    duplicados={duplicados}
                    confirmado={confirmarDuplicado}
                    onConfirmar={setConfirmarDuplicado}
                  />
                </div>
              )}

              <div>
                <div className="mb-1 flex items-center justify-between gap-2">
                  <label className="block text-sm font-medium text-slate-700">{t('form.categoria')}</label>
                  {/* A categoria é da empresa. Criar aqui evita sair do formulário e perder o que
                      já se preencheu — o separador Categorias continua a ser onde se gerem todas. */}
                  {podeCriarCategoria && (
                    <button
                      type="button"
                      onClick={() => setACriarCategoria(true)}
                      className="inline-flex items-center gap-1 text-xs font-medium text-indigo-600 hover:underline"
                    >
                      <Plus className="h-3 w-3" /> {t('form.categoria_nova')}
                    </button>
                  )}
                </div>
                <select
                  {...register('categoriaId')}
                  className="w-full px-3 py-2 border border-slate-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500"
                >
                  <option value="">{t('form.categoria_escolher')}</option>
                  {categories.map((cat: any) => (
                    <option key={cat.id} value={cat.id}>{cat.nome}</option>
                  ))}
                </select>
                {categories.length === 0 && (
                  <p className="mt-1 text-xs text-slate-400">{t('form.categoria_vazio')}</p>
                )}
                {aCriarCategoria && (
                  <CategoriaModal
                    categoria={null}
                    onClose={() => setACriarCategoria(false)}
                    onCriada={(nova) => setCategoriaNovaId(nova.id)}
                  />
                )}
              </div>

              <div className="md:col-span-2">
                <label className="block text-sm font-medium text-slate-700 mb-1">
                  {t('form.imagem_url')} {t('form.imagem_url_alternativa')}
                </label>
                <input
                  type="url"
                  {...register('imagemUrl')}
                  className="w-full px-3 py-2 border border-slate-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500"
                  placeholder={t('form.imagem_url_exemplo')}
                />
                {errors.imagemUrl && <p className="text-xs text-rose-500 mt-1">{errors.imagemUrl.message}</p>}
              </div>

              {/* ── Descrição e ficha técnica ───────────────────────────────── */}
              <div className="md:col-span-2">
                <label className="block text-sm font-medium text-slate-700 mb-1">{t('form.descricao')}</label>
                <textarea
                  {...register('descricao')}
                  rows={3}
                  maxLength={5000}
                  className="w-full px-3 py-2 border border-slate-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500"
                  placeholder={t('form.descricao_exemplo')}
                />
              </div>

              <div className="md:col-span-2">
                <label className="block text-sm font-medium text-slate-700">{t('form.especificacoes')}</label>
                <p className="mb-2 text-xs text-slate-500">{t('form.especificacoes_ajuda')}</p>
                <EspecificacoesEditor value={especificacoes} onChange={setEspecificacoes} />
              </div>

              <div>
                <label className="block text-sm font-medium text-slate-700 mb-1">{t('form.preco_custo')}</label>
                <input
                  type="number"
                  step="0.01"
                  {...register('precoCusto')}
                  className="w-full px-3 py-2 border border-slate-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500"
                />
                {errors.precoCusto && <p className="text-xs text-rose-500 mt-1">{errors.precoCusto.message}</p>}
              </div>

              <div>
                <label className="block text-sm font-medium text-slate-700 mb-1">{t('form.preco_venda')}</label>
                <input
                  type="number"
                  step="0.01"
                  {...register('precoVenda')}
                  className="w-full px-3 py-2 border border-slate-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500"
                />
                {errors.precoVenda && <p className="text-xs text-rose-500 mt-1">{errors.precoVenda.message}</p>}
              </div>

              {/* ── Atacado: preço a partir de uma quantidade na mesma linha ───── */}
              <div>
                <label className="block text-sm font-medium text-slate-700 mb-1">{t('form.preco_atacado')}</label>
                <input
                  type="number"
                  step="0.01"
                  min="0"
                  {...register('precoAtacado')}
                  placeholder={t('form.preco_atacado_exemplo')}
                  className="w-full px-3 py-2 border border-slate-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500"
                />
                {errors.precoAtacado && <p className="text-xs text-rose-500 mt-1">{errors.precoAtacado.message}</p>}
              </div>

              <div>
                <label className="block text-sm font-medium text-slate-700 mb-1">{t('form.quantidade_minima_atacado')}</label>
                <input
                  type="number"
                  step="any"
                  min="0"
                  {...register('quantidadeMinimaAtacado')}
                  placeholder={t('form.quantidade_minima_atacado_exemplo')}
                  className="w-full px-3 py-2 border border-slate-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500"
                />
                {errors.quantidadeMinimaAtacado && (
                  <p className="text-xs text-rose-500 mt-1">{errors.quantidadeMinimaAtacado.message}</p>
                )}
              </div>
              <p className="md:col-span-2 -mt-2 text-xs text-slate-500">{t('form.atacado_ajuda')}</p>

              <div className="md:col-span-2">
                <div className={`p-3 rounded-lg flex items-center justify-between border ${projectedMargin < 15 ? 'bg-rose-50 border-rose-100' : projectedMargin > 30 ? 'bg-emerald-50 border-emerald-100' : 'bg-slate-50 border-slate-100'}`}>
                  <span className="text-sm font-medium text-slate-700">{t('form.margem')}</span>
                  <span className={`text-lg font-bold ${projectedMargin < 15 ? 'text-rose-700' : projectedMargin > 30 ? 'text-emerald-700' : 'text-slate-700'}`}>
                    {projectedMargin.toFixed(2)}%
                  </span>
                </div>
              </div>

              <div>
                <label className="block text-sm font-medium text-slate-700 mb-1">{t('form.taxa_iva')}</label>
                <input
                  type="number"
                  {...register('taxaIva')}
                  className="w-full px-3 py-2 border border-slate-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500"
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-slate-700 mb-1">{t('form.unidade')}</label>
                <select
                  {...register('unidadeMedida')}
                  className="w-full px-3 py-2 border border-slate-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500"
                >
                  {UNIDADES.map((u) => (
                    <option key={u} value={u}>{t(`unidades.${u}`)}</option>
                  ))}
                </select>
              </div>

              {/* O peso/volume estava no schema e era enviado ao servidor, mas não tinha
                  campo no formulário: não havia como o preencher nem como o corrigir. A
                  leitura por fotografia tornou isso visível — a IA lê «750ml» da
                  embalagem e o valor ia para um campo que ninguém via. */}
              <div>
                <label className="block text-sm font-medium text-slate-700 mb-1">
                  {t('form.peso')}
                </label>
                <input
                  type="number"
                  step="any"
                  min="0"
                  {...register('peso')}
                  className="w-full px-3 py-2 border border-slate-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500"
                  placeholder={t('form.peso_exemplo')}
                />
                <p className="mt-1 text-xs text-slate-400">
                  {t('form.peso_ajuda')}
                </p>
                {errors.peso && (
                  <p className="text-xs text-rose-500 mt-1">{errors.peso.message}</p>
                )}
              </div>

              <div className="flex items-center gap-3 pt-6 md:col-span-2">
                <input
                  type="checkbox"
                  id="isWeighable"
                  {...register('isWeighable')}
                  disabled={unidadeMedida !== 'KG'}
                  className="h-4 w-4 rounded border-slate-300 text-indigo-600 focus:ring-indigo-500 disabled:opacity-50"
                />
                <label htmlFor="isWeighable" className={`text-sm font-medium ${unidadeMedida !== 'KG' ? 'text-slate-400' : 'text-slate-700'}`}>
                  {t('form.pesavel')}
                  <p className="text-xs font-normal text-slate-500 mt-0.5">
                    {t('form.pesavel_ajuda')}
                  </p>
                </label>
              </div>

              {/* ─── Lote e validade ──────────────────────────────────────────
                  Fica no bloco das características físicas porque é isso que é: uma
                  propriedade da mercadoria, não uma regra comercial. */}
              <div className="md:col-span-2 rounded-xl border border-slate-200 bg-slate-50/60 p-4">
                <div className="flex items-start gap-3">
                  <input
                    type="checkbox"
                    id="temValidade"
                    {...register('temValidade')}
                    className="mt-0.5 h-4 w-4 rounded border-slate-300 text-indigo-600 focus:ring-indigo-500"
                  />
                  <label htmlFor="temValidade" className="text-sm font-medium text-slate-700">
                    {t('form.validade_controlar')}
                    <p className="mt-0.5 text-xs font-normal text-slate-500">
                      {t('form.validade_ajuda_antes')} <strong>{t('form.validade_ajuda_forte')}</strong>{' '}
                      {t('form.validade_ajuda_depois')}
                    </p>
                  </label>
                </div>

                {temValidade && (
                  <div className="mt-4 grid grid-cols-1 gap-4 border-t border-slate-200 pt-4 sm:grid-cols-2">
                    <div>
                      <label
                        htmlFor="diasAvisoValidade"
                        className="mb-1 block text-sm font-medium text-slate-700"
                      >
                        {t('form.aviso_dias')}
                      </label>
                      <input
                        type="number"
                        id="diasAvisoValidade"
                        min={1}
                        placeholder="45"
                        {...register('diasAvisoValidade')}
                        className="w-full rounded-lg border border-slate-200 px-3 py-2 text-sm focus:border-indigo-500 focus:outline-none focus:ring-1 focus:ring-indigo-500"
                      />
                      <p className="mt-1 text-xs text-slate-400">
                        {t('form.aviso_ajuda')}
                      </p>
                      {errors.diasAvisoValidade && (
                        <p className="mt-1 text-xs text-rose-500">
                          {errors.diasAvisoValidade.message}
                        </p>
                      )}
                    </div>

                    <div className="flex items-start gap-3 sm:pt-7">
                      <input
                        type="checkbox"
                        id="rastreavelPorLote"
                        {...register('rastreavelPorLote')}
                        className="mt-0.5 h-4 w-4 rounded border-slate-300 text-indigo-600 focus:ring-indigo-500"
                      />
                      <label
                        htmlFor="rastreavelPorLote"
                        className="text-sm font-medium text-slate-700"
                      >
                        {t('form.lote_exigir')}
                        <p className="mt-0.5 text-xs font-normal text-slate-500">
                          {t('form.lote_ajuda')}
                        </p>
                      </label>
                    </div>
                  </div>
                )}
              </div>
            </div>

            {/* ── Ao editar: os mínimos por armazém ───────────────────────────
                O ponto de reposição só era gravado na criação — depois disso não
                havia nenhuma via para o alterar, pelo que um produto criado sem
                mínimo ficava fora dos alertas e das sugestões de compra para
                sempre.

                A quantidade **não** se edita aqui: alterar existências por um
                formulário de catálogo esconderia um movimento de inventário, que
                tem de ter autor e motivo próprios. Para isso há os ajustes na
                secção Stock. */}
            {productToEdit ? (
              <ImagemDoProduto produtoId={productToEdit.id} />
            ) : (
              <ImagensPendentes ficheiros={imagensPendentes} onChange={setImagensPendentes} />
            )}

            {productToEdit && <MinimosPorArmazem produtoId={productToEdit.id} produtoNome={productToEdit.nome} />}

            {/* ── Ao editar: os fornecedores do produto ───────────────────────
                Um produto pode ter mais do que um fornecedor, cada um com o seu
                preço de custo — é o que a sugestão de compras e a criação de
                pedidos usam para saber onde é mais barato repor. */}
            {productToEdit && <FornecedoresDoProduto produtoId={productToEdit.id} />}

            {/* ── Stock inicial, só na criação ──────────────────────────────── */}
            {!productToEdit && (
              <div className="mt-6 pt-5 border-t border-slate-100">
                <div className="flex items-center gap-2">
                  <Warehouse className="h-4 w-4 text-slate-400" />
                  <h3 className="text-sm font-semibold text-slate-700">{t('stock_inicial.titulo')}</h3>
                </div>
                <p className="mt-1 text-xs text-slate-500">
                  {t('stock_inicial.intro')}
                </p>

                <div className="mt-4 grid grid-cols-1 gap-4 md:grid-cols-3">
                  <div className="md:col-span-3">
                    <label className="mb-1 block text-sm font-medium text-slate-700">
                      {t('stock_inicial.armazem')} <span className="text-rose-500">*</span>
                    </label>
                    <select
                      {...register('armazemId')}
                      disabled={isLoadingArmazens}
                      className="w-full rounded-lg border border-slate-200 px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500 disabled:bg-slate-50"
                    >
                      <option value="">
                        {isLoadingArmazens ? t('stock_inicial.a_carregar_armazens') : t('stock_inicial.escolher_armazem')}
                      </option>
                      {armazens.map((a) => (
                        <option key={a.id} value={a.id}>
                          {a.etiqueta}
                        </option>
                      ))}
                    </select>
                    {errors.armazemId && (
                      <p className="mt-1 text-xs text-rose-600">{errors.armazemId.message}</p>
                    )}
                    {!isLoadingArmazens && armazens.length === 0 && (
                      <p className="mt-1 text-xs text-amber-600">
                        {t('stock_inicial.sem_armazens')}
                      </p>
                    )}
                  </div>

                  <div>
                    <label className="mb-1 block text-sm font-medium text-slate-700">
                      {t('stock_inicial.quantidade')}
                    </label>
                    <input
                      type="number"
                      step="any"
                      min="0"
                      {...register('quantidadeInicial')}
                      placeholder="0"
                      className="w-full rounded-lg border border-slate-200 px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500"
                    />
                    {errors.quantidadeInicial && (
                      <p className="mt-1 text-xs text-rose-600">{errors.quantidadeInicial.message}</p>
                    )}
                  </div>

                  <div>
                    <label className="mb-1 block text-sm font-medium text-slate-700">
                      {t('stock_inicial.minimo')} <span className="text-rose-500">*</span>
                    </label>
                    <input
                      type="number"
                      step="any"
                      min="0"
                      {...register('stockMinimo')}
                      placeholder={t('stock_inicial.minimo_exemplo')}
                      className="w-full rounded-lg border border-slate-200 px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500"
                    />
                    {errors.stockMinimo && (
                      <p className="mt-1 text-xs text-rose-600">{errors.stockMinimo.message}</p>
                    )}
                    {!errors.stockMinimo && minimoNaoMenorQueEntrada && (
                      <p className="mt-1 text-xs text-amber-600">
                        {t('stock_inicial.minimo_igual_entrada', {
                          minimo: Number(stockMinimo),
                          quantidade: Number(quantidadeInicial),
                        })}
                      </p>
                    )}
                    <p className="mt-1 text-xs text-slate-400">
                      {t('stock_inicial.minimo_ajuda')}
                    </p>
                  </div>

                  {/* O valor da entrada, à vista: uma quantidade errada num campo
                      numérico é fácil de não ver, um total de milhões não é. */}
                  {valorEntrada > 0 && (
                    <div className="flex items-end md:col-span-1">
                      <div className="w-full rounded-lg bg-slate-50 px-3 py-2">
                        <p className="text-xs text-slate-500">{t('stock_inicial.valor_entrada')}</p>
                        <p className="text-sm font-semibold text-slate-800">
                          {formatMoeda(valorEntrada)}
                        </p>
                      </div>
                    </div>
                  )}
                </div>
              </div>
            )}
          </div>

          {/* Footer */}
          <div className="px-6 py-4 border-t border-slate-100 bg-slate-50 flex justify-end gap-3 mt-auto">
            <Button type="button" variant="outline" onClick={onClose} disabled={isPending}>
              {t('acoes.cancelar')}
            </Button>
            <Button
              type="submit"
              disabled={isPending || bloqueadoPorDuplicado}
              title={bloqueadoPorDuplicado ? t('duplicado.titulo') : undefined}
              className="bg-indigo-600 hover:bg-indigo-700 text-white"
            >
              {isPending ? t('form.a_guardar') : t('form.guardar_produto')}
            </Button>
          </div>
        </form>
      </div>
    </div>
  );
}

/**
 * Os pontos de reposição do produto, um por armazém.
 *
 * O mínimo vive em `Stock.minQuantity` — é por armazém, não do produto: o mesmo artigo
 * pode precisar de 50 unidades no ponto de venda e de 5 na reserva.
 *
 * Grava-se separadamente do resto do formulário, por linha, e não no «Guardar
 * Produto»: são registos diferentes (`Stock`, não `Produto`) e endpoints diferentes.
 * Juntá-los faria um botão gravar duas coisas, com a possibilidade de uma passar e a
 * outra falhar sem o utilizador saber qual.
 */
function MinimosPorArmazem({ produtoId, produtoNome }: { produtoId: string; produtoNome?: string }) {
  const { t } = useTranslation('produtos');
  const queryClient = useQueryClient();
  const podeGerirStock = usePodeGerirStock();
  // A posição cuja quantidade se está a corrigir (abre o modal de retificação).
  const [aRetificar, setARetificar] = useState<{ id: string; armazem: string; quantidade: number } | null>(null);
  const [emEdicao, setEmEdicao] = useState<Record<string, string>>({});
  const [aGuardar, setAGuardar] = useState<string | null>(null);

  const { data: posicoes = [], isLoading, error } = useQuery({
    queryKey: ['stock-posicoes', produtoId],
    queryFn: () => stockApi.getPosicoesDoProduto(produtoId),
  });

  const guardar = async (stockId: string, valor: string) => {
    const minimo = Number(valor);

    if (!Number.isFinite(minimo) || minimo < 0) {
      return toast.error(t('minimos.negativo'));
    }

    setAGuardar(stockId);
    try {
      await stockApi.definirMinimo(stockId, minimo);
      toast.success(t('minimos.actualizado'));

      // Os alertas e a listagem de saldos leem este valor.
      queryClient.invalidateQueries({ queryKey: ['stock-posicoes', produtoId] });
      queryClient.invalidateQueries({ queryKey: ['stocks'] });

      setEmEdicao((antes) => {
        const novo = { ...antes };
        delete novo[stockId];
        return novo;
      });
    } catch (error: any) {
      toast.error(error?.response?.data?.message || t('minimos.erro_guardar'));
    } finally {
      setAGuardar(null);
    }
  };

  if (isLoading) {
    return (
      <div className="mt-6 border-t border-slate-100 pt-5">
        <p className="text-sm text-slate-500">{t('minimos.a_carregar')}</p>
      </div>
    );
  }

  // Um erro tem de ser visível. Devolver `null` aqui — como estava — fazia a secção
  // desaparecer sem explicação: quem abria o modal via um formulário sem os mínimos e
  // concluía que a funcionalidade não existia. Foi o que aconteceu.
  if (error) {
    return (
      <div className="mt-6 border-t border-slate-100 pt-5">
        <div className="flex items-center gap-2">
          <Warehouse className="h-4 w-4 text-amber-500" />
          <h3 className="text-sm font-semibold text-slate-700">{t('minimos.titulo')}</h3>
        </div>
        <p className="mt-2 rounded-lg bg-amber-50 px-3 py-2 text-xs text-amber-800">
          {t('minimos.erro')}
        </p>
      </div>
    );
  }

  if (posicoes.length === 0) {
    return (
      <div className="mt-6 border-t border-slate-100 pt-5">
        <div className="flex items-center gap-2">
          <Warehouse className="h-4 w-4 text-slate-400" />
          <h3 className="text-sm font-semibold text-slate-700">{t('minimos.titulo')}</h3>
        </div>
        <p className="mt-2 text-xs text-slate-500">
          {t('minimos.vazio')}
        </p>
      </div>
    );
  }

  return (
    <div className="mt-6 border-t border-slate-100 pt-5">
      <div className="flex items-center gap-2">
        <Warehouse className="h-4 w-4 text-slate-400" />
        <h3 className="text-sm font-semibold text-slate-700">{t('minimos.titulo')}</h3>
      </div>
      <p className="mt-1 text-xs text-slate-500">
        {t('minimos.intro')}
      </p>

      <div className="mt-3 overflow-hidden rounded-lg border border-slate-200">
        <table className="w-full text-sm">
          <thead className="bg-slate-50 text-left text-xs uppercase tracking-wide text-slate-500">
            <tr>
              <th className="px-3 py-2 font-medium">{t('minimos.col_armazem')}</th>
              <th className="px-3 py-2 text-right font-medium">{t('minimos.col_saldo')}</th>
              <th className="w-40 px-3 py-2 font-medium">{t('minimos.col_minimo')}</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100">
            {posicoes.map((p) => {
              const valor = emEdicao[p.id] ?? String(p.minQuantity);
              const alterado = Number(valor) !== p.minQuantity;
              const emFalta = p.minQuantity > 0 && p.currentQuantity <= p.minQuantity;

              return (
                <tr key={p.id}>
                  <td className="px-3 py-2">
                    <span className="text-slate-800">{p.armazem.nome}</span>
                    {!p.armazem.isActive && (
                      <span className="ml-2 rounded bg-slate-100 px-1.5 py-0.5 text-[10px] font-medium text-slate-500">
                        {t('minimos.inactivo')}
                      </span>
                    )}
                  </td>
                  <td className="px-3 py-2 text-right">
                    <span className={emFalta ? 'font-semibold text-amber-600' : 'text-slate-700'}>
                      {p.currentQuantity}
                    </span>
                    {/* Corrigir um lançamento errado. Não edita o saldo: regista um ajuste no
                        histórico, com autor e motivo (`RetificarQuantidadeModal`). */}
                    {podeGerirStock && (
                      <button
                        type="button"
                        title={t('minimos.retificar_titulo')}
                        onClick={() =>
                          setARetificar({ id: p.id, armazem: p.armazem.nome, quantidade: p.currentQuantity })
                        }
                        className="ml-2 rounded px-1.5 py-0.5 text-[11px] font-medium text-indigo-600 hover:bg-indigo-50"
                      >
                        {t('minimos.retificar')}
                      </button>
                    )}
                  </td>
                  <td className="px-3 py-2">
                    <div className="flex items-center gap-1.5">
                      <input
                        type="number"
                        min="0"
                        step="any"
                        value={valor}
                        onChange={(e) => setEmEdicao((antes) => ({ ...antes, [p.id]: e.target.value }))}
                        className="w-20 rounded border border-slate-200 px-2 py-1 text-sm"
                      />
                      {/* O botão só aparece quando há algo a gravar: sem isto, cada
                          linha teria um botão permanentemente activo e seria difícil
                          saber qual alteração ficou por confirmar. */}
                      {alterado && (
                        <button
                          type="button"
                          onClick={() => guardar(p.id, valor)}
                          disabled={aGuardar === p.id}
                          className="rounded bg-indigo-600 px-2 py-1 text-xs font-medium text-white hover:bg-indigo-700 disabled:opacity-50"
                        >
                          {aGuardar === p.id ? '...' : t('acoes.guardar')}
                        </button>
                      )}
                    </div>
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>

      {aRetificar && (
        <RetificarQuantidadeModal
          stockId={aRetificar.id}
          armazemNome={aRetificar.armazem}
          produtoNome={produtoNome}
          quantidadeAtual={aRetificar.quantidade}
          onClose={() => setARetificar(null)}
        />
      )}
    </div>
  );
}

/** A galeria de um produto nunca passa disto — ver `MAXIMO_IMAGENS_POR_PRODUTO` no backend. */
const MAXIMO_IMAGENS = 6;

/**
 * A galeria de imagens do produto — Docs/plano_feature_compra_facil.md §4.10.
 *
 * Substitui o "cole aqui um URL": cada ficheiro escolhido vai para o object
 * storage (o servidor converte sempre para WebP, ver `GerirImagensProdutoUseCase`)
 * e acrescenta-se à galeria, até ao máximo. A primeira imagem nasce principal; as
 * seguintes trocam-se com a estrela.
 */
function ImagemDoProduto({ produtoId }: { produtoId: string }) {
  const { t } = useTranslation('produtos');
  const inputRef = useRef<HTMLInputElement>(null);
  const carregar = useCarregarImagemProduto();
  const remover = useRemoverImagemProduto();
  const definirPrincipal = useDefinirImagemPrincipal();

  const { data: produto } = useQuery({
    queryKey: ['produto-detalhe', produtoId],
    queryFn: () => catalogApi.getProduct(produtoId),
  });

  const imagens = produto?.imagens ?? [];
  const atingiuLimite = imagens.length >= MAXIMO_IMAGENS;

  const aoEscolherFicheiro = (evento: React.ChangeEvent<HTMLInputElement>) => {
    const ficheiro = evento.target.files?.[0];
    evento.target.value = '';
    if (!ficheiro) return;
    carregar.mutate({ produtoId, ficheiro });
  };

  return (
    <div className="mt-6 border-t border-slate-100 pt-5">
      <div className="flex items-center justify-between gap-2">
        <div className="flex items-center gap-2">
          <ImageIcon className="h-4 w-4 text-slate-400" />
          <h3 className="text-sm font-semibold text-slate-700">{t('imagem.titulo')}</h3>
        </div>
        <span className="text-xs text-slate-400">{imagens.length}/{MAXIMO_IMAGENS}</span>
      </div>

      <div className="mt-3 flex flex-wrap gap-3">
        {imagens.map((imagem) => (
          <div key={imagem.id} className="group relative h-20 w-20 shrink-0">
            <div
              className={`flex h-full w-full items-center justify-center overflow-hidden rounded-lg border bg-slate-50 ${
                imagem.isPrincipal ? 'border-amber-400 ring-2 ring-amber-200' : 'border-slate-200'
              }`}
            >
              {imagem.url ? (
                <img src={imagem.url} alt="" className="h-full w-full object-cover" />
              ) : (
                <ImageIcon size={20} className="text-slate-300" />
              )}
            </div>

            <button
              type="button"
              title={imagem.isPrincipal ? t('imagem.e_principal') : t('imagem.tornar_principal')}
              disabled={definirPrincipal.isPending || imagem.isPrincipal}
              onClick={() => definirPrincipal.mutate({ produtoId, imagemId: imagem.id })}
              className={`absolute -left-1.5 -top-1.5 rounded-full p-1 shadow-sm ${
                imagem.isPrincipal
                  ? 'bg-amber-400 text-white'
                  : 'bg-white text-slate-400 opacity-0 hover:text-amber-500 group-hover:opacity-100'
              }`}
            >
              <Star size={11} fill={imagem.isPrincipal ? 'currentColor' : 'none'} />
            </button>

            <button
              type="button"
              title={t('acoes.remover')}
              disabled={remover.isPending}
              onClick={() => remover.mutate({ produtoId, imagemId: imagem.id })}
              className="absolute -right-1.5 -top-1.5 rounded-full bg-white p-1 text-slate-400 opacity-0 shadow-sm hover:text-rose-600 group-hover:opacity-100"
            >
              <X size={11} />
            </button>
          </div>
        ))}

        {!atingiuLimite && (
          <button
            type="button"
            onClick={() => inputRef.current?.click()}
            disabled={carregar.isPending}
            className="flex h-20 w-20 shrink-0 flex-col items-center justify-center gap-1 rounded-lg border border-dashed border-slate-300 text-slate-400 hover:border-slate-400 hover:text-slate-500 disabled:opacity-50"
          >
            {carregar.isPending ? <Loader2 size={16} className="animate-spin" /> : <Upload size={16} />}
            <span className="text-[10px] font-medium">
              {carregar.isPending ? t('imagem.a_carregar') : t('imagem.carregar')}
            </span>
          </button>
        )}

        <input
          ref={inputRef}
          type="file"
          accept="image/jpeg,image/png,image/webp"
          className="hidden"
          onChange={aoEscolherFicheiro}
        />
      </div>

      <p className="mt-2 text-xs text-slate-400">{t('imagem.formatos')}</p>
    </div>
  );
}

/**
 * Os fornecedores deste produto, cada um com o seu preço de custo.
 *
 * Um produto pode ter mais do que um fornecedor — a sugestão de compras e a criação de
 * pedidos usam este preço, por fornecedor, para saber onde é mais barato repor. Não se
 * confunde com `precoCusto` do produto (o campo lá em cima): aquele é um valor de
 * referência único; este é o preço praticado por cada fornecedor concreto.
 */
function FornecedoresDoProduto({ produtoId }: { produtoId: string }) {
  const { t } = useTranslation('produtos');
  const queryClient = useQueryClient();
  const [aAdicionar, setAAdicionar] = useState(false);
  const [fornecedorId, setFornecedorId] = useState('');
  const [referencia, setReferencia] = useState('');
  const [custo, setCusto] = useState('');
  const [aGuardar, setAGuardar] = useState(false);
  const [aRemover, setARemover] = useState<string | null>(null);

  const { data: produto, isLoading } = useQuery({
    queryKey: ['produto-detalhe', produtoId],
    queryFn: () => catalogApi.getProduct(produtoId),
  });

  const { data: fornecedores = [] } = useQuery({
    queryKey: ['fornecedores'],
    queryFn: () => suppliersApi.getSuppliers(),
    enabled: aAdicionar,
  });

  const vinculados = produto?.fornecedores ?? [];
  const disponiveis = fornecedores.filter(
    (f) => f.isActive && !vinculados.some((v) => v.fornecedorId === f.id),
  );

  const invalidar = () => queryClient.invalidateQueries({ queryKey: ['produto-detalhe', produtoId] });

  const adicionar = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!fornecedorId) return toast.error(t('fornecedores.escolha'));
    const valor = Number(custo);
    if (!(valor >= 0)) return toast.error(t('fornecedores.custo_invalido'));

    setAGuardar(true);
    try {
      await catalogApi.addFornecedorProduto(produtoId, {
        fornecedorId,
        referenciaFornecedor: referencia.trim() || undefined,
        custoCompra: valor,
      });
      toast.success(t('fornecedores.vinculado'));
      invalidar();
      setAAdicionar(false);
      setFornecedorId('');
      setReferencia('');
      setCusto('');
    } catch (error: any) {
      toast.error(error?.response?.data?.message || t('fornecedores.erro_vincular'));
    } finally {
      setAGuardar(false);
    }
  };

  const remover = async (fId: string) => {
    setARemover(fId);
    try {
      await catalogApi.removeFornecedorProduto(produtoId, fId);
      toast.success(t('fornecedores.removido'));
      invalidar();
    } catch (error: any) {
      toast.error(error?.response?.data?.message || t('fornecedores.erro_remover'));
    } finally {
      setARemover(null);
    }
  };

  return (
    <div className="mt-6 border-t border-slate-100 pt-5">
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-2">
          <Truck className="h-4 w-4 text-slate-400" />
          <h3 className="text-sm font-semibold text-slate-700">{t('fornecedores.titulo')}</h3>
        </div>
        {!aAdicionar && (
          <button
            type="button"
            onClick={() => setAAdicionar(true)}
            className="flex items-center gap-1 text-xs font-medium text-indigo-600 hover:text-indigo-700"
          >
            <Plus size={13} /> {t('fornecedores.vincular')}
          </button>
        )}
      </div>
      <p className="mt-1 text-xs text-slate-500">
        {t('fornecedores.intro')}
      </p>

      {isLoading ? (
        <p className="mt-3 text-sm text-slate-500">{t('fornecedores.a_carregar')}</p>
      ) : vinculados.length === 0 ? (
        <p className="mt-3 text-xs text-slate-400">{t('fornecedores.nenhum')}</p>
      ) : (
        <div className="mt-3 overflow-hidden rounded-lg border border-slate-200">
          <table className="w-full text-sm">
            <thead className="bg-slate-50 text-left text-xs uppercase tracking-wide text-slate-500">
              <tr>
                <th className="px-3 py-2 font-medium">{t('fornecedores.col_fornecedor')}</th>
                <th className="px-3 py-2 font-medium">{t('fornecedores.col_referencia')}</th>
                <th className="px-3 py-2 text-right font-medium">{t('fornecedores.col_custo')}</th>
                <th className="w-10 px-3 py-2" />
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {vinculados.map((v) => (
                <tr key={v.fornecedorId}>
                  <td className="px-3 py-2 text-slate-800">{v.fornecedor.nome}</td>
                  <td className="px-3 py-2 text-slate-500">{v.referenciaFornecedor || '—'}</td>
                  <td className="px-3 py-2 text-right text-slate-700">{formatMoeda(v.custoCompra)}</td>
                  <td className="px-3 py-2">
                    <button
                      type="button"
                      onClick={() => remover(v.fornecedorId)}
                      disabled={aRemover === v.fornecedorId}
                      className="p-1 text-slate-400 hover:text-rose-600 disabled:opacity-50"
                      title={t('acoes.remover')}
                    >
                      {aRemover === v.fornecedorId ? (
                        <Loader2 size={14} className="animate-spin" />
                      ) : (
                        <Trash2 size={14} />
                      )}
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {aAdicionar && (
        <form
          onSubmit={adicionar}
          className="mt-3 grid grid-cols-1 gap-2 rounded-lg border border-slate-200 p-3 sm:grid-cols-[1fr_1fr_100px_auto]"
        >
          <select
            value={fornecedorId}
            onChange={(e) => setFornecedorId(e.target.value)}
            className="rounded border border-slate-200 px-2 py-1.5 text-sm"
          >
            <option value="">{t('fornecedores.escolher')}</option>
            {disponiveis.map((f) => (
              <option key={f.id} value={f.id}>{f.nome}</option>
            ))}
          </select>
          <input
            type="text"
            value={referencia}
            onChange={(e) => setReferencia(e.target.value)}
            placeholder={t('fornecedores.referencia_opcional')}
            className="rounded border border-slate-200 px-2 py-1.5 text-sm"
          />
          <input
            type="number"
            min="0"
            step="any"
            value={custo}
            onChange={(e) => setCusto(e.target.value)}
            placeholder={t('fornecedores.custo')}
            className="rounded border border-slate-200 px-2 py-1.5 text-sm"
          />
          <div className="flex gap-1">
            <button
              type="submit"
              disabled={aGuardar}
              className="flex-1 rounded bg-indigo-600 px-2 py-1.5 text-xs font-medium text-white hover:bg-indigo-700 disabled:opacity-50"
            >
              {aGuardar ? '...' : t('acoes.guardar')}
            </button>
            <button
              type="button"
              onClick={() => setAAdicionar(false)}
              className="rounded border border-slate-200 px-2 py-1.5 text-xs text-slate-600 hover:bg-slate-50"
            >
              <X size={13} />
            </button>
          </div>
        </form>
      )}
    </div>
  );
}


/**
 * A galeria na criação: o produto ainda não existe, por isso as fotografias ficam em memória
 * (com pré-visualização local) e seguem para o storage logo a seguir ao `createProduct`.
 * Mesmos limites e formatos que `ImagemDoProduto`.
 */
function ImagensPendentes({
  ficheiros,
  onChange,
}: {
  ficheiros: File[];
  onChange: (ficheiros: File[]) => void;
}) {
  const { t } = useTranslation('produtos');
  const inputRef = useRef<HTMLInputElement>(null);

  const previews = useMemo(() => ficheiros.map((f) => URL.createObjectURL(f)), [ficheiros]);
  useEffect(() => () => previews.forEach((u) => URL.revokeObjectURL(u)), [previews]);

  const aoEscolher = (evento: React.ChangeEvent<HTMLInputElement>) => {
    const escolhidos = Array.from(evento.target.files ?? []);
    evento.target.value = '';
    const validos = escolhidos.filter((f) => {
      if (!['image/jpeg', 'image/png', 'image/webp'].includes(f.type) || f.size > 15 * 1024 * 1024) {
        toast.error(t('imagem.ficheiro_invalido', { nome: f.name }));
        return false;
      }
      return true;
    });
    onChange([...ficheiros, ...validos].slice(0, MAXIMO_IMAGENS));
  };

  return (
    <div className="mt-6 border-t border-slate-100 pt-5">
      <div className="flex items-center justify-between gap-2">
        <div className="flex items-center gap-2">
          <ImageIcon className="h-4 w-4 text-slate-400" />
          <h3 className="text-sm font-semibold text-slate-700">{t('imagem.titulo')}</h3>
        </div>
        <span className="text-xs text-slate-400">{ficheiros.length}/{MAXIMO_IMAGENS}</span>
      </div>

      <div className="mt-3 flex flex-wrap gap-3">
        {previews.map((url, i) => (
          <div key={url} className="group relative h-20 w-20 shrink-0">
            <div
              className={`h-full w-full overflow-hidden rounded-lg border bg-slate-50 ${
                i === 0 ? 'border-amber-400 ring-2 ring-amber-200' : 'border-slate-200'
              }`}
            >
              <img src={url} alt="" className="h-full w-full object-cover" />
            </div>
            <button
              type="button"
              title={t('acoes.remover')}
              onClick={() => onChange(ficheiros.filter((_, idx) => idx !== i))}
              className="absolute -right-1.5 -top-1.5 rounded-full bg-white p-1 text-slate-400 opacity-0 shadow-sm hover:text-rose-600 group-hover:opacity-100"
            >
              <X size={11} />
            </button>
          </div>
        ))}

        {ficheiros.length < MAXIMO_IMAGENS && (
          <button
            type="button"
            onClick={() => inputRef.current?.click()}
            className="flex h-20 w-20 shrink-0 flex-col items-center justify-center gap-1 rounded-lg border border-dashed border-slate-300 text-slate-400 hover:border-slate-400 hover:text-slate-500"
          >
            <Upload size={16} />
            <span className="text-[10px] font-medium">{t('imagem.carregar')}</span>
          </button>
        )}

        <input
          ref={inputRef}
          type="file"
          multiple
          accept="image/jpeg,image/png,image/webp"
          className="hidden"
          onChange={aoEscolher}
        />
      </div>

      <p className="mt-2 text-xs text-slate-400">{t('imagem.formatos')} {t('imagem.pendentes_nota')}</p>
    </div>
  );
}
