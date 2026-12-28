import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { catalogApi, type CreateProductPayload, type ProductListParams } from '../api/catalog.api';
import { LIMITE_DE_ESCOLHA, type FiltroDeCadastros } from '../domain/cadastros';
import toast from 'react-hot-toast';
import i18n from '@/i18n';

// Fora de componentes não há hook: `getFixedT` com língua nula segue a língua activa em cada
// chamada, e não a do momento em que o módulo carregou.
const t = i18n.getFixedT(null, 'produtos');

export function useCategories() {
  return useQuery({
    queryKey: ['categories'],
    queryFn: () => catalogApi.getCategories(),
  });
}

export function useProducts(params?: ProductListParams, options?: { enabled?: boolean }) {
  return useQuery({
    queryKey: ['products', params],
    queryFn: () => catalogApi.getProducts(params),
    placeholderData: (prev) => prev,
    enabled: options?.enabled ?? true,
  });
}

/**
 * Os produtos a imprimir. Ao contrário de `useProducts`, não mostra a lista anterior enquanto
 * a nova não chega — marcavam-se produtos de outro filtro — e pede-a sempre de novo ao abrir:
 * «os cadastros de hoje» mudam ao longo do dia, também noutros aparelhos.
 */
export function useCadastros(filtro: FiltroDeCadastros | null) {
  return useQuery({
    queryKey: ['products', 'cadastros', filtro],
    queryFn: () => catalogApi.getProducts({ ...filtro, page: 1, limit: LIMITE_DE_ESCOLHA }),
    enabled: filtro !== null,
    staleTime: 0,
  });
}

/**
 * Produtos que o produto a criar provavelmente duplica, enquanto se escreve o nome ou
 * o código. Os valores devem chegar já com debounce.
 */
export function useProdutosDuplicados(
  params: { nome?: string; codigoBarras?: string },
  options?: { enabled?: boolean },
) {
  const nome = params.nome?.trim() ?? '';
  const codigoBarras = params.codigoBarras?.trim() ?? '';
  return useQuery({
    queryKey: ['produtos-duplicados', nome, codigoBarras],
    queryFn: () => catalogApi.getDuplicados({ nome: nome || undefined, codigoBarras: codigoBarras || undefined }),
    // Um nome de 1–2 letras coincide com demasiado e não ajuda ninguém.
    enabled: (options?.enabled ?? true) && (nome.length >= 3 || codigoBarras.length >= 8),
    staleTime: 30_000,
  });
}

export function useUpdateProduct() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: ({ id, data }: { id: string; data: any }) => catalogApi.updateProduct(id, data),
    onSuccess: () => {
      toast.success(t('mensagens.produto_actualizado'));
      queryClient.invalidateQueries({ queryKey: ['products'] });
    },
    onError: (error: any) => {
      if (error.response?.status === 403) {
        toast.error(t('mensagens.sem_permissao_actualizar'));
      } else {
        toast.error(error.response?.data?.message || t('mensagens.erro_actualizar'));
      }
    }
  });
}

export function useCarregarImagemProduto() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: ({ produtoId, ficheiro }: { produtoId: string; ficheiro: File }) =>
      catalogApi.carregarImagemProduto(produtoId, ficheiro),
    onSuccess: () => {
      toast.success(t('mensagens.imagem_carregada'));
      queryClient.invalidateQueries({ queryKey: ['products'] });
      queryClient.invalidateQueries({ queryKey: ['produto-detalhe'] });
    },
    onError: (error: any) => {
      toast.error(error.response?.data?.message || t('mensagens.erro_carregar_imagem'));
    },
  });
}

export function useRemoverImagemProduto() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: ({ produtoId, imagemId }: { produtoId: string; imagemId: string }) =>
      catalogApi.removerImagemProduto(produtoId, imagemId),
    onSuccess: () => {
      toast.success(t('mensagens.imagem_removida'));
      queryClient.invalidateQueries({ queryKey: ['products'] });
      queryClient.invalidateQueries({ queryKey: ['produto-detalhe'] });
    },
    onError: (error: any) => {
      toast.error(error.response?.data?.message || t('mensagens.erro_remover_imagem'));
    },
  });
}

export function useDefinirImagemPrincipal() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: ({ produtoId, imagemId }: { produtoId: string; imagemId: string }) =>
      catalogApi.definirImagemPrincipal(produtoId, imagemId),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['products'] });
      queryClient.invalidateQueries({ queryKey: ['produto-detalhe'] });
    },
    onError: (error: any) => {
      toast.error(error.response?.data?.message || t('mensagens.erro_carregar_imagem'));
    },
  });
}

export function useReordenarImagensProduto() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: ({ produtoId, imagemIds }: { produtoId: string; imagemIds: string[] }) =>
      catalogApi.reordenarImagensProduto(produtoId, imagemIds),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['products'] });
      queryClient.invalidateQueries({ queryKey: ['produto-detalhe'] });
    },
    onError: (error: any) => {
      toast.error(error.response?.data?.message || t('mensagens.erro_carregar_imagem'));
    },
  });
}

export function useCreateProduct() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (data: CreateProductPayload) => catalogApi.createProduct(data),
    onSuccess: (_produto, variaveis) => {
      const comStock = (variaveis.quantidadeInicial ?? 0) > 0;

      toast.success(
        comStock
          ? t('mensagens.produto_criado_stock', { count: variaveis.quantidadeInicial })
          : t('mensagens.produto_criado'),
      );

      queryClient.invalidateQueries({ queryKey: ['products'] });

      // A criação abre posições de stock em todos os armazéns (e dá entrada num deles,
      // se pedido), pelo que o separador dos saldos ao lado ficaria desactualizado.
      queryClient.invalidateQueries({ queryKey: ['stocks'] });
      if (comStock) {
        queryClient.invalidateQueries({ queryKey: ['all-stock-movements'] });
      }
    },
    onError: (error: any) => {
      if (error.response?.status === 403) {
        toast.error(t('mensagens.sem_permissao_criar'));
      } else {
        toast.error(error.response?.data?.message || t('mensagens.erro_criar'));
      }
    }
  });
}

export function useCreateCategory() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: catalogApi.createCategory,
    onSuccess: () => {
      toast.success(t('mensagens.categoria_criada'));
      queryClient.invalidateQueries({ queryKey: ['categories'] });
    },
    onError: (error: any) => {
      toast.error(error.response?.data?.message || t('mensagens.erro_criar_categoria'));
    },
  });
}

export function useUpdateCategory() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: ({ id, dto }: { id: string; dto: Parameters<typeof catalogApi.updateCategory>[1] }) =>
      catalogApi.updateCategory(id, dto),
    onSuccess: () => {
      toast.success(t('mensagens.categoria_actualizada'));
      queryClient.invalidateQueries({ queryKey: ['categories'] });
    },
    onError: (error: any) => {
      toast.error(error.response?.data?.message || t('mensagens.erro_actualizar_categoria'));
    },
  });
}

export function useDeleteCategory() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: catalogApi.deleteCategory,
    onSuccess: () => {
      toast.success(t('mensagens.categoria_apagada'));
      queryClient.invalidateQueries({ queryKey: ['categories'] });
    },
    onError: (error: any) => {
      toast.error(error.response?.data?.message || t('mensagens.erro_apagar_categoria'));
    },
  });
}

export function useDeleteProduct() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (id: string) => catalogApi.deleteProduct(id),
    onSuccess: () => {
      toast.success(t('mensagens.produto_eliminado'));
      queryClient.invalidateQueries({ queryKey: ['products'] });
    },
    onError: (error: any) => {
      if (error.response?.status === 403) {
        toast.error(t('mensagens.sem_permissao_eliminar'));
      } else {
        toast.error(error.response?.data?.message || t('mensagens.erro_eliminar'));
      }
    }
  });
}
