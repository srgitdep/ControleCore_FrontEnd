import { useState, useEffect, useRef } from 'react';
import { useSearchParams } from 'react-router-dom';
import { useIsMutating } from '@tanstack/react-query';
import { Search, ShoppingCart, Plus, Minus, Trash2, RefreshCcw, CheckCircle, X, Lock, Store, History, ScanLine, ArrowLeft, ChevronUp, UserPlus, UserCheck, MessageCircleQuestion } from 'lucide-react';
import { useProducts, useCategories, catalogApi, urlImagemProduto } from '@/features/produtos';
import { usePosStore, getStockDisponivel, getStockNoutrosArmazens, mensagemDeRecusa, precoUnitarioDoItem } from '@/features/vendas';
import type { CartResult, VendaProcessada } from '@/features/vendas';
import { useSocket, useBreakpoint, useUIStore } from '@/shared/hooks';
import { useCopilotStore } from '@/features/ai-copilot/store/copilotStore';
import { classeMargemDaMayra } from '@/features/ai-copilot/utils/margem-layout';
import { useProcessarVenda } from '@/features/vendas';
import { useFiscalidade } from '@/features/empresas';
import { useMinhaSessao, useCaixasDisponiveis, useAbrirSessao, useFecharSessao, useRegistrarSangria, useRegistrarReforco } from '@/features/vendas';
import toast from 'react-hot-toast';
import type { Product } from '@/features/produtos';
import { CaixasHistoricoPage } from './CaixasHistoricoPage';
import { ReceiptModal } from '../components/ReceiptModal';
import { LeitorCameraModal } from '../components/LeitorCameraModal';
import { IdentificarClienteModal } from '../components/IdentificarClienteModal';
import { PedirProdutoModal } from '../components/PedirProdutoModal';
import { useSaldoPontos, useResgatarPontos } from '@/features/crm';
import { useTranslation } from 'react-i18next';
import { cn, formatDataHora, formatInteiro, formatMoeda, mensagemDeErro, nomeDeExibicao } from '@/shared/utils';
import { ConfirmDialog } from '@/shared/ui';
import { jaRegistadaDiferente } from '../utils/cobranca';
import { formatNumero2 } from '../utils/formatNumero';
import { estadoDaSessao } from '../utils/estadoDaSessao';
import { CHAVE_PROCESSAR_VENDA } from '../hooks/useVendas';

// Meio cêntimo de MZN: o backend aceita esta mesma tolerância ao comparar o pago com o
// total (`processar-venda.use-case.ts`), porque a soma por linha com IVA em vírgula
// flutuante pode divergir na última casa consoante a ordem das operações. Sem a mesma
// tolerância aqui, o operador paga exactamente o valor mostrado no ecrã e o botão fica
// activo (o total do frontend bate consigo mesmo), mas o backend recusa com
// `venda.pago_insuficiente` porque recalculou um total a um cêntimo de distância.
const TOLERANCIA_DE_PAGAMENTO = 0.005;

// O rótulo de cada método vem do catálogo (`metodos.<id>`), não deste array.
//
// NÃO tirar a escolha do método, nem fixá-lo em NUMERARIO: o fecho de caixa
// (`fechar-sessao-caixa.use-case.ts` no backend) conta só o numerário no saldo
// esperado da gaveta. Uma venda paga com cartão, M-Pesa ou e-Mola gravada como
// numerário aparece no fecho como quebra igual ao seu valor (aconteceu entre
// 2026-11-21 e 2026-11-22), e os relatórios por método ficam errados.
const PAYMENT_METHODS = [
  { id: 'NUMERARIO' },
  { id: 'CARTAO' },
  { id: 'MPESA' },
  { id: 'EMOLA' },
] as const;

// Hook de Debounce
function useDebounce<T>(value: T, delay: number): T {
  const [debouncedValue, setDebouncedValue] = useState<T>(value);
  useEffect(() => {
    const handler = setTimeout(() => {
      setDebouncedValue(value);
    }, delay);
    return () => clearTimeout(handler);
  }, [value, delay]);
  return debouncedValue;
}

export function POSPage() {
  const { t } = useTranslation('pos');
  useSocket();

  const {
    searchTerm, setSearchTerm,
    selectedCategoryId, setSelectedCategory,
    cartItems, addItem, removeItem, updateQuantity,
    descontoGlobal, getTotal,
    clienteIdentificado, associarCliente,
    pontosAResgatar, setPontosAResgatar, valorPontosAResgatar, setValorPontosAResgatar,
    setCobraIva,
    metodoPagamento, setMetodoPagamento,
    cobrancaPorConfirmar, iniciarCobranca, esquecerCobranca,
  } = usePosStore();

  // A fiscalidade da empresa (Configurações da Empresa → «Cobrar IVA»). Sem isto, o
  // servidor deixava de cobrar IVA mas o ecrã continuava a somá-lo: o operador via um
  // total que não era o que ia ser cobrado.
  //
  // Rota própria e não `useMinhaEmpresa`: essa pede `VER_EMPRESA`, que o Operador de
  // Caixa não tem. Dava 403, o valor nunca chegava, e o ecrã ficava no caso por omissão
  // (cobra) — exactamente para quem mais usa o POS.
  const { data: fiscalidade } = useFiscalidade();
  useEffect(() => {
    if (fiscalidade) setCobraIva(fiscalidade.cobraIva);
  }, [fiscalidade, setCobraIva]);

  // Fidelização: só pede o saldo quando há cliente na venda.
  const { data: saldoPontos } = useSaldoPontos(clienteIdentificado?.id);
  const resgatarPontosMutation = useResgatarPontos();

  // O store é a fonte única do total: aplica descontos de linha e desconto global,
  // que este ecrã antes ignorava ao recalcular por si.
  const total = getTotal();
  const debouncedSearchTerm = useDebounce(searchTerm, 300);

  // Se o carrinho encolher depois de aplicar pontos — um item removido, a
  // quantidade reduzida — o resgate pode passar a valer mais do que a venda.
  // Reduz para caber, em vez de deixar o total ir a negativo em silêncio.
  useEffect(() => {
    if (valorPontosAResgatar === 0 || !saldoPontos) return;

    const totalSemPontos = total + valorPontosAResgatar;
    if (valorPontosAResgatar <= totalSemPontos) return;

    const valorPorPonto = saldoPontos.valorEmMeticais / saldoPontos.pontos;
    const pontosAjustados = Math.floor(totalSemPontos / valorPorPonto);
    const valorAjustado = Math.round(pontosAjustados * valorPorPonto * 100) / 100;

    setPontosAResgatar(pontosAjustados);
    setValorPontosAResgatar(valorAjustado);
  }, [total, valorPontosAResgatar, saldoPontos, setPontosAResgatar, setValorPontosAResgatar]);

  const { data: categoriesData } = useCategories();
  // Cada PDV vende de uma loja e só deve ver o stock dessa loja. Sem `lojaId`, a listagem
  // trazia as posições de todas as lojas: um produto que só existia noutra aparecia aqui
  // com «restam 5» e a venda era recusada pelo backend. Até a sessão dizer qual é a loja
  // não se carrega o catálogo, para não mostrar saldos que não são deste PDV.
  const {
    data: minhaSessao,
    isLoading: isSessaoLoading,
    isError: erroAVerificarSessao,
    refetch: verificarSessaoDeNovo,
    isFetching: aVerificarSessao,
  } = useMinhaSessao();
  const lojaDoPdv: string | undefined = minhaSessao?.caixa?.lojaId;
  const { data: productsData, isLoading: isLoadingProducts } = useProducts(
    {
      search: debouncedSearchTerm,
      categoryId: selectedCategoryId || undefined,
      limit: 50,
      lojaId: lojaDoPdv,
      // Produtos desactivados (ex.: cópias fundidas de duplicados) não se vendem — e o
      // backend recusa-os na venda.
      activos: true,
    },
    { enabled: !!lojaDoPdv },
  );

  const products = productsData?.data || [];
  const categories = categoriesData || [];

  // Estado de Checkout — um único pagamento por venda, no mesmo método (sem secção para
  // dividir em várias parcelas): o valor acompanha o total até alguém o editar à mão
  // (para registar troco).
  const [currentAmountPaid, setCurrentAmountPaid] = useState<number>(0);
  
  // Abas do painel principal (Catálogo vs Histórico)
  const [activeTab, setActiveTab] = useState<'CATALOG' | 'HISTORY'>('CATALOG');

  // O carrinho é uma coluna `fixed` de altura total (≥ lg), por cima da faixa do cabeçalho: com a lista de artigos
  // a começar abaixo do cabeçalho e dos separadores, a venda com muitas linhas deixava pouco espaço para as ver.
  // Sendo `fixed`, não herda a margem que a Mayra aberta dá ao conteúdo — aplica-se-lhe a mesma classe.
  const margemDaMayra = classeMargemDaMayra(useCopilotStore());
  const definirCarrinhoLateral = useUIStore((s) => s.definirCarrinhoLateral);
  useEffect(() => {
    definirCarrinhoLateral(activeTab === 'CATALOG');
    return () => definirCarrinhoLateral(false);
  }, [activeTab, definirCarrinhoLateral]);

  const [receiptData, setReceiptData] = useState<VendaProcessada | null>(null);

  // Estado da Sessão de Caixa
  const [hasSession, setHasSession] = useState<boolean>(true);
  const [showOpenSessionModal, setShowOpenSessionModal] = useState<boolean>(false);
  const [caixas, setCaixas] = useState<any[]>([]);
  const [selectedCaixaId, setSelectedCaixaId] = useState<string>('');
  const [saldoInicial, setSaldoInicial] = useState<number>(0);


  // Estado para Fechar Sessão
  const [showCloseSessionModal, setShowCloseSessionModal] = useState<boolean>(false);
  const [showSangriaModal, setShowSangriaModal] = useState<boolean>(false);
  const [showReforcoModal, setShowReforcoModal] = useState<boolean>(false);
  const [movimentoValor, setMovimentoValor] = useState<number>(0);
  const [movimentoMotivo, setMovimentoMotivo] = useState<string>('');
  const [saldoDeclarado, setSaldoDeclarado] = useState<number>(0);
  const [observacoesClose, setObservacoesClose] = useState('');

  const [currentSessaoId, setCurrentSessaoId] = useState<string | null>(null);

  // Esc key handler para fechar o modal
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape' && showOpenSessionModal) {
        setShowOpenSessionModal(false);
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [showOpenSessionModal]);

  const { data: caixasDisponiveis } = useCaixasDisponiveis();

  const abrirSessaoMutation = useAbrirSessao();
  const fecharSessaoMutation = useFecharSessao();
  const sangriaMutation = useRegistrarSangria();
  const reforcoMutation = useRegistrarReforco();
  const processarVendaMutation = useProcessarVenda();
  // E não `processarVendaMutation.isPending`: esse recomeça a `false` se o ecrã se montar de novo
  // com a cobrança a meio, e o botão deixava cobrar a mesma venda outra vez.
  const aProcessarVenda = useIsMutating({ mutationKey: CHAVE_PROCESSAR_VENDA }) > 0;
  // O que o servidor disse da venda que já tem registada, quando não é a que está no carrinho.
  const [outraJaRegistada, setOutraJaRegistada] = useState<string | null>(null);

  // Verifica a sessão ao montar
  useEffect(() => {
    const estado = estadoDaSessao({
      sessao: minhaSessao,
      aCarregar: isSessaoLoading,
      erro: erroAVerificarSessao,
    });
    if (estado !== 'a_verificar') {
      if (estado === 'desconhecida') {
        // Não se sabe se há sessão (rede ou servidor em baixo): não se pede para abrir caixa a
        // quem talvez já o tenha aberto. O cabeçalho mostra o erro e o botão «Tentar de novo».
        setHasSession(false);
        setShowOpenSessionModal(false);
      } else if (estado === 'sem_sessao') {
        setHasSession(false);
        setShowOpenSessionModal(true);
        setCaixas(caixasDisponiveis || []);
        // Pré-selecciona o primeiro caixa livre: os ocupados aparecem na lista, mas não se
        // escolhem — abri-los só dava «está aberto por outra pessoa».
        const livre = (caixasDisponiveis || []).find((c: any) => !c.sessaoAberta);
        setSelectedCaixaId(livre?.id ?? '');
      } else {
        setHasSession(true);
        setCurrentSessaoId(minhaSessao.id);
        setShowOpenSessionModal(false);
      }
    }
  }, [minhaSessao, isSessaoLoading, erroAVerificarSessao, caixasDisponiveis]);

  // O valor a pagar acompanha o total do carrinho por omissão — só se desvia dele se o
  // operador o editar à mão, para registar o valor entregue quando há troco.
  useEffect(() => {
    setCurrentAmountPaid(total);
  }, [total]);

  // Declarado antes do ouvinte de teclado, que o consulta para se calar enquanto o
  // leitor da câmara está aberto.
  const [leitorAberto, setLeitorAberto] = useState(false);

  /**
   * O carrinho como painel de baixo, no telemóvel.
   *
   * No computador o carrinho é a coluna da direita e está sempre à vista. Num ecrã de
   * 375 px não cabem 420 px de carrinho e a grelha de produtos ao mesmo tempo, pelo que
   * o carrinho passa a subir de baixo quando o operador o quer ver.
   */
  const [carrinhoAberto, setCarrinhoAberto] = useState(false);

  /** `lg` é onde o carrinho volta a ser coluna fixa e este estado deixa de contar. */
  const ecraGrande = useBreakpoint('lg');

  // O checkout mobile (o carrinho ocupa o ecrã inteiro abaixo de `lg`) é minimalista de propósito:
  // sem o cabeçalho global (hambúrguer + sino) nem o cabeçalho de abas do POS por cima — incluindo
  // o botão «Abrir Sessão», que só faz sentido no ecrã anterior (catálogo), nunca a meio do pagamento.
  const definirCabecalhoOculto = useUIStore((s) => s.definirCabecalhoOculto);
  useEffect(() => {
    const oculto = activeTab === 'CATALOG' && carrinhoAberto && !ecraGrande;
    definirCabecalhoOculto(oculto);
    return () => definirCabecalhoOculto(false);
  }, [activeTab, carrinhoAberto, ecraGrande, definirCabecalhoOculto]);

  // Um produto escolhido na pesquisa do cabeçalho (`destinoDoResultado`): procura-se na grelha,
  // onde se vê o preço e o stock desta loja antes de o juntar à venda. O parâmetro sai logo do
  // endereço, para escolher o mesmo produto outra vez voltar a funcionar.
  const [parametros, setParametros] = useSearchParams();
  const aProcurar = parametros.get('procurar');
  useEffect(() => {
    if (!aProcurar) return;
    setSearchTerm(aProcurar);
    setSelectedCategory(null);
    setActiveTab('CATALOG');
    setCarrinhoAberto(false);
    setParametros({}, { replace: true });
  }, [aProcurar, setSearchTerm, setSelectedCategory, setParametros]);

  const [showClienteModal, setShowClienteModal] = useState(false);
  const [showPedirProdutoModal, setShowPedirProdutoModal] = useState(false);

  // ──â”€ Barcode Listener ──────────────────────────────────────────────────â”€
  const barcodeBuffer = useRef('');
  const timeoutRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      // Com o leitor da câmara aberto, este ouvinte fica calado: senão, escrever a
      // quantidade no painel acrescentaria produtos ao carrinho a cada `Enter`.
      if (
        e.target instanceof HTMLInputElement ||
        e.target instanceof HTMLTextAreaElement ||
        receiptData ||
        leitorAberto
      ) {
        return;
      }

      if (e.key === 'Enter') {
        if (barcodeBuffer.current.length > 0) {
          const barcode = barcodeBuffer.current;
          barcodeBuffer.current = '';

          // Procura-se no servidor, não na lista da grelha: essa está filtrada pela
          // pesquisa e limitada a 50 linhas, pelo que um código válido de um produto
          // fora dessa fatia dava «produto não encontrado» — com uma pesquisa activa,
          // falhava quase sempre.
          catalogApi
            .getProductByBarcode(barcode)
            .then((foundProduct) => {
              if (!foundProduct) {
                toast.error(t('pdv.produto_nao_encontrado'));
                return;
              }

              const r = addItem(foundProduct);
              if (!r.ok) {
                toast.error(mensagemDeRecusa(r));
              }
            })
            .catch(() => {
              toast.error(t('leitor.erro_consulta'));
            });
        }
      } else if (e.key.length === 1) {
        barcodeBuffer.current += e.key;
        if (timeoutRef.current) clearTimeout(timeoutRef.current);
        timeoutRef.current = setTimeout(() => {
          barcodeBuffer.current = '';
        }, 100);
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
    // `products` saiu das dependências: a busca é feita no servidor e já não depende da
    // lista da grelha.
  }, [addItem, receiptData, leitorAberto, t]);

  // ─── Leitura pela câmara ──────────────────────────────────────────────────

  /**
   * Se este dispositivo tem alguma câmara.
   *
   * `mediaDevices` existe em todos os browsers modernos, incluindo os de máquinas sem
   * câmara nenhuma — pelo que a sua presença não basta. `enumerateDevices` responde pela
   * lista real. Antes de dada a permissão os nomes vêm vazios, mas o `kind` já diz que o
   * dispositivo existe, que é tudo o que aqui se pergunta.
   *
   * ## Serve para rotular o botão, não para o esconder
   *
   * Ao início escondia o botão quando não havia câmara, com o argumento de que um botão
   * que abre e falha é pior do que botão nenhum. Estava errado por uma razão que só se vê
   * ao usar: num computador sem webcam a funcionalidade ficava **invisível**, e
   * indistinguível de nunca ter sido feita — foi exactamente o que aconteceu.
   *
   * O botão fica sempre. Sem câmara, o leitor abre na entrada manual do código, que é
   * útil por si (embalagem rasgada, código gasto) e não depende de hardware nenhum.
   */
  const [temCamara, setTemCamara] = useState(false);

  useEffect(() => {
    if (!navigator.mediaDevices?.enumerateDevices) return;

    navigator.mediaDevices
      .enumerateDevices()
      .then((dispositivos) => {
        setTemCamara(dispositivos.some((d) => d.kind === 'videoinput'));
      })
      .catch(() => setTemCamara(false));
  }, []);

  /**
   * Acrescenta ao carrinho o produto lido, na quantidade indicada.
   *
   * Devolve a mensagem de erro, ou `null` se entrou. O leitor usa isso para decidir se
   * limpa o painel: com stock insuficiente, o produto fica à vista para o operador
   * corrigir a quantidade em vez de reler o código.
   */
  const adicionarLido = (produto: Product, quantidade: number): string | null => {
    const r = addItem(produto, quantidade);

    if (!r.ok) {
      const mensagem = mensagemDeRecusa(r);
      toast.error(mensagem);
      return mensagem;
    }

    toast.success(`${quantidade}× ${produto.nome}`);
    return null;
  };

  // ──â”€ Actions ────────────────────────────────────────────────────────────â”€

  /** Avisa o operador quando o carrinho recusa a alteração por falta de stock. */
  const avisarSeRecusado = (resultado: CartResult) => {
    if (!resultado.ok) {
      toast.error(mensagemDeRecusa(resultado));
    }
    return resultado.ok;
  };

  const handleOpenSession = async () => {
    if (!selectedCaixaId) return toast.error(t('pdv.selecione_caixa'));
    abrirSessaoMutation.mutate(
      { caixaId: selectedCaixaId, saldoInicial },
      {
        onSuccess: (sessao) => {
          setCurrentSessaoId(sessao.id);
          setHasSession(true);
          setShowOpenSessionModal(false);
          toast.custom(() => (
            <div className="bg-white p-4 rounded-xl shadow-lg border-l-4 border-emerald-500 max-w-sm w-full">
              <div className="flex gap-3">
                <CheckCircle className="w-6 h-6 text-emerald-500 shrink-0" />
                <div>
                  <p className="font-bold text-slate-800">{t('pdv.sessao_iniciada')}</p>
                  <p className="text-sm text-slate-500">{t('pdv.caixa_pronto')}</p>
                  <div className="mt-2 bg-slate-50 p-2 rounded text-xs font-mono text-slate-600">
                    {t('recibo.pdf_data', { data: formatDataHora(new Date()) })}<br/>
                    {t('pdv.fundo_maneio', { valor: formatMoeda(saldoInicial) })}
                  </div>
                </div>
              </div>
            </div>
          ), { duration: 5000 });
        }
      }
    );
  };

  const handleCloseSession = async () => {
    if (!currentSessaoId) return;
    // Um zero esquecido no campo lança como quebra todo o dinheiro da gaveta.
    if (saldoDeclarado === 0 && !confirm(t('fechar.confirmar_zero'))) return;
    fecharSessaoMutation.mutate(
      { sessaoId: currentSessaoId, payload: { saldoDeclarado, observacoes: observacoesClose } },
      {
        onSuccess: (result) => {
          toast.custom(() => (
            <div className="bg-white p-4 rounded-xl shadow-lg border-l-4 border-blue-500 max-w-sm w-full">
              <div className="flex gap-3">
                <CheckCircle className="w-6 h-6 text-blue-500 shrink-0" />
                <div>
                  <p className="font-bold text-slate-800">{t('pdv.sessao_fechada')}</p>
                  <p className="text-sm text-slate-500">{t('pdv.turno_encerrado')}</p>
                  <div className="mt-2 bg-slate-50 p-2 rounded text-xs font-mono text-slate-600 space-y-1">
                    <p>{t('recibo.pdf_data', { data: formatDataHora(result.dataFecho) })}</p>
                    {/* As vendas em numerário, e não «saldo − fundo»: esse incluía reforços e
                        deixava de fora cartão e M-Pesa, e passava por «total faturado». */}
                    <p>{t('pdv.vendas_numerario')} <span className="font-bold">{formatMoeda(result.apuramento?.vendasNumerario ?? 0)}</span></p>
                    <p>{t('pdv.saldo_gaveta')} <span className="font-bold text-slate-900">{formatMoeda(result.saldoFinalCalculado)}</span></p>
                    <p>{t('pdv.saldo_declarado')} <span className="font-bold">{formatMoeda(result.saldoFinalDeclarado)}</span></p>
                    <p>{t('pdv.quebra_sobras')} <span className={`font-bold ${result.quebra < 0 ? 'text-rose-600' : result.quebra > 0 ? 'text-emerald-600' : 'text-slate-600'}`}>{formatMoeda(result.quebra)}</span></p>
                  </div>
                </div>
              </div>
            </div>
          ), { duration: 10000 });
    
          setHasSession(false);
          setShowCloseSessionModal(false);
          setCurrentSessaoId(null);
          setSaldoDeclarado(0);
          setObservacoesClose('');
          // Force user to open a new one if they want
          setShowOpenSessionModal(true);
        }
      }
    );
  };

  const handleSangria = async () => {
    if (!currentSessaoId || movimentoValor <= 0 || !movimentoMotivo) {
      toast.error(t('pdv.preencha_valor_motivo'));
      return;
    }
    sangriaMutation.mutate(
      { sessaoId: currentSessaoId, payload: { valor: movimentoValor, motivo: movimentoMotivo } },
      {
        onSuccess: () => {
          setShowSangriaModal(false);
          setMovimentoValor(0);
          setMovimentoMotivo('');
        }
      }
    );
  };

  const handleReforco = async () => {
    if (!currentSessaoId || movimentoValor <= 0 || !movimentoMotivo) {
      toast.error(t('pdv.preencha_valor_motivo'));
      return;
    }
    reforcoMutation.mutate(
      { sessaoId: currentSessaoId, payload: { valor: movimentoValor, motivo: movimentoMotivo } },
      {
        onSuccess: () => {
          setShowReforcoModal(false);
          setMovimentoValor(0);
          setMovimentoMotivo('');
        }
      }
    );
  };

  const handleCheckout = async () => {
    if (!hasSession) {
      toast.error(t('pdv.sem_sessao'));
      setShowOpenSessionModal(true);
      return;
    }
    if (cartItems.length === 0) return;
    if (currentAmountPaid + TOLERANCIA_DE_PAGAMENTO < total) {
      toast.error(t('pdv.valor_inferior'));
      return;
    }

    const payload = {
      itens: cartItems.map(item => ({
        produtoId: item.id,
        quantidade: item.cartQuantity,
        desconto: item.desconto,
      })),
      pagamentos: [{ metodo: metodoPagamento, valorEntregue: currentAmountPaid }],
      // O valor dos pontos entra aqui como desconto: é o que faz o cliente
      // pagar menos por causa deles. O resgate em si — o que desconta o saldo
      // de pontos e fica no histórico — só acontece depois da venda existir,
      // porque precisa do vendaId dela.
      descontoGlobal: descontoGlobal + valorPontosAResgatar,
      // Liga a venda ao cliente: é o que a faz entrar no histórico dele, contar
      // para os pontos e chegar ao CRM. Sem isto a venda fica anónima.
      clienteId: clienteIdentificado?.id,
    };

    const pontosParaResgatar = pontosAResgatar;
    const clienteParaResgate = clienteIdentificado?.id;

    processarVendaMutation.mutate({ venda: payload, chave: iniciarCobranca() }, {
      onError: (erro) => {
        if (jaRegistadaDiferente(erro)) setOutraJaRegistada(mensagemDeErro(erro, ''));
      },
      onSuccess: (venda) => {
        setReceiptData(venda);

        if (pontosParaResgatar > 0 && clienteParaResgate) {
          resgatarPontosMutation.mutate({
            clienteId: clienteParaResgate,
            pontos: pontosParaResgatar,
            vendaId: venda.vendaCriada.id,
          });
        }
      }
    });
  };

  // O carrinho já ficou vazio quando o servidor respondeu (`useProcessarVenda`).
  const handleCloseReceipt = () => {
    setReceiptData(null);
    setCurrentAmountPaid(0);
  };

  return (
    <div className="h-full flex flex-col bg-slate-50 overflow-hidden">
      
      {/* ── Header ──────────────────────────────────────────────────────────── */}
      {/* No telemóvel o cabeçalho é comprimido: com o tamanho de computador sobravam
          menos de 200 px dos 667 para os produtos, e não cabia uma linha inteira. O
          subtítulo desaparece — a barra de navegação já diz «Ponto de Venda».

          Escondido por completo no checkout mobile (carrinho a ocupar o ecrã, abaixo de
          `lg`): é o ecrã anterior a este que mostra as abas e o botão «Abrir Sessão», não
          o checkout — um ecrã minimalista não arrasta consigo controlos de outro ecrã. */}
      {!(activeTab === 'CATALOG' && carrinhoAberto && !ecraGrande) && (
      <div className={cn('bg-white border-b border-slate-200 px-4 pt-3 pb-0 shrink-0 sm:px-6 sm:pt-5', activeTab === 'CATALOG' && 'lg:mr-[420px]')}>
        {/* O «Vendas» saiu com o subtítulo, e pela mesma razão: a barra de navegação
            já diz «Ponto de Venda». Neste ecrã o espaço vale ainda mais — cada linha
            recuperada no topo é uma linha de produtos a mais no telemóvel. */}
        <div className="flex items-center justify-end gap-2 mb-2 sm:mb-4">
          <div className="flex items-center gap-3">
            {hasSession ? (
              <>
                {/* `whitespace-nowrap`: sem isto quebrava em «Sessão / Aberta» e o
                    cabeçalho crescia uma linha no telemóvel. */}
                <span className="whitespace-nowrap rounded-lg border border-emerald-200 bg-emerald-50 px-2.5 py-1.5 text-xs font-semibold text-emerald-600 sm:px-3 sm:text-sm">
                  {t('pdv.sessao_aberta')}
                </span>
              </>
            ) : erroAVerificarSessao ? (
              <div className="flex items-center gap-2 rounded-lg border border-amber-200 bg-amber-50 px-3 py-1.5 text-xs text-amber-800 sm:text-sm" role="alert">
                <span>{t('pdv.erro_verificar_sessao')}</span>
                <button
                  onClick={() => verificarSessaoDeNovo()}
                  disabled={aVerificarSessao}
                  className="font-semibold underline underline-offset-2 disabled:opacity-50"
                >
                  {t('pdv.tentar_de_novo')}
                </button>
              </div>
            ) : (
              <button
                onClick={() => setShowOpenSessionModal(true)}
                className="bg-emerald-600 text-white hover:bg-emerald-700 text-sm font-bold px-4 py-2 rounded-lg flex items-center gap-2 transition-colors"
              >
                {t('pdv.abrir_sessao')}
              </button>
            )}
          </div>
        </div>

        <div className="flex gap-1 relative">
          <button
            onClick={() => setActiveTab('CATALOG')}
            className={cn(
              // `whitespace-nowrap`: «Ponto de Venda» quebrava em duas linhas e os
              // separadores ficavam com o dobro da altura.
              'flex items-center gap-2 whitespace-nowrap px-3 py-2.5 text-sm font-medium border-b-2 transition-all duration-150 -mb-px sm:px-4 sm:py-3',
              activeTab === 'CATALOG'
                ? 'border-slate-900 text-slate-900'
                : 'border-transparent text-slate-500 hover:text-slate-700'
            )}
          >
            <Store size={16} />
            {t('pdv.tab_pdv')}
          </button>
          <button
            onClick={() => setActiveTab('HISTORY')}
            className={cn(
              // `whitespace-nowrap`: «Ponto de Venda» quebrava em duas linhas e os
              // separadores ficavam com o dobro da altura.
              'flex items-center gap-2 whitespace-nowrap px-3 py-2.5 text-sm font-medium border-b-2 transition-all duration-150 -mb-px sm:px-4 sm:py-3',
              activeTab === 'HISTORY'
                ? 'border-slate-900 text-slate-900'
                : 'border-transparent text-slate-500 hover:text-slate-700'
            )}
          >
            <History size={16} />
            {t('pdv.tab_historico')}
          </button>
          <div className="absolute bottom-0 left-0 right-0 h-px bg-slate-200" />
        </div>
      </div>
      )}

      {/* ── Tab Content ──────────────────────────────────────────────────────â”€ */}
      <div className="flex-1 overflow-hidden relative">
        {/* Tab: Ponto de Venda */}
        {activeTab === 'CATALOG' && (
          // `relative` ancora o carrinho, que abaixo de `lg` é posicionado por cima.
          <div className="relative flex h-full w-full overflow-hidden">
            <div className="flex-1 flex flex-col overflow-hidden relative lg:mr-[420px]">
              
              {/* Search Header */}
              <div className="bg-white p-4 shadow-sm z-10 border-b border-gray-100">
                <div className="relative max-w-2xl mx-auto flex items-center gap-4">
                  <div className="relative w-full">
                    <Search className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-400 h-5 w-5" />
                    <input 
                      type="text" 
                      placeholder={t('pdv.pesquisar')}
                      className="w-full pl-12 pr-4 py-3 bg-gray-100/80 border-transparent rounded-2xl focus:bg-white focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-all shadow-sm"
                      value={searchTerm}
                      onChange={(e) => setSearchTerm(e.target.value)}
                    />
                  </div>

                  {/* Sempre visível, mesmo sem câmara: escondê-lo tornava a
                      funcionalidade invisível num computador sem webcam, e
                      indistinguível de não existir. Sem câmara abre na entrada manual do
                      código, que serve para embalagens rasgadas e códigos gastos. */}
                  <button
                    onClick={() => setLeitorAberto(true)}
                    className="flex shrink-0 items-center gap-2 rounded-2xl bg-blue-600 px-4 py-3 font-semibold text-white shadow-sm shadow-blue-200 transition-colors hover:bg-blue-700"
                    title={
                      temCamara
                        ? t('pdv.ler_codigo_titulo_camara')
                        : t('pdv.ler_codigo_titulo_sem_camara')
                    }
                  >
                    <ScanLine className="h-5 w-5" />
                    <span className="hidden sm:inline">{t('pdv.ler_codigo')}</span>
                  </button>
              </div>
            </div>
            <div className="bg-white border-b border-gray-100 px-6 py-3 flex gap-3 overflow-x-auto hide-scrollbar shrink-0">
              <button
                onClick={() => setSelectedCategory(null)}
                className={`px-6 py-2 rounded-full whitespace-nowrap text-sm font-semibold transition-all ${
                  selectedCategoryId === null 
                    ? 'bg-blue-600 text-white shadow-md shadow-blue-200' 
                    : 'bg-gray-100 text-gray-600 hover:bg-gray-200'
                }`}
              >
                {t('pdv.todas')}
              </button>
              {categories.map((cat) => (
                <button
                  key={cat.id}
                  onClick={() => setSelectedCategory(cat.id)}
                  className={`px-5 py-2 rounded-full whitespace-nowrap text-sm font-semibold transition-all ${
                    selectedCategoryId === cat.id 
                      ? 'bg-blue-600 text-white shadow-md shadow-blue-200' 
                      : 'bg-gray-100 text-gray-600 hover:bg-gray-200'
                  }`}
                >
                  {cat.nome}
                </button>
              ))}
            </div>

            {/* Product Grid */}
            {/* `pb-24` no telemóvel: a barra do carrinho é sobreposta e taparia a última
                linha de produtos, que ficaria inalcançável no fim da lista. */}
            <div className="flex-1 overflow-y-auto p-4 pb-[calc(7rem+env(safe-area-inset-bottom))] sm:p-6 lg:pb-6">
              {isLoadingProducts ? (
                <div className="flex justify-center items-center h-full">
                  <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600"></div>
                </div>
              ) : (
                <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5 gap-6 auto-rows-max">
                  {products.map((product) => (
                    <ProductCard
                      key={product.id}
                      product={product}
                      onAdd={() => avisarSeRecusado(addItem(product))}
                    />
                  ))}
                </div>
              )}
            </div>
            </div>

            {/* ──â”€ Cart Sidebar ──â”€
                No computador é a coluna da direita, sempre visível. No telemóvel passa a
                painel que sobe de baixo: 420 px fixos não cabem num ecrã de 375 px, e
                deixavam a grelha de produtos e o botão de leitura fora do ecrã.

                Fica montado nos dois casos — só muda de sítio. Desmontá-lo perderia o
                estado do pagamento a cada vez que o operador voltasse aos produtos. */}
            <div
              className={cn(
                'bg-white shadow-2xl flex flex-col z-20 border-gray-200',
                'lg:w-[420px] lg:border-l lg:shrink-0 lg:fixed lg:inset-y-0 lg:left-auto lg:right-0 lg:z-30 lg:translate-y-0',
                // Só em ecrã grande: abaixo de lg o painel está dentro do conteúdo, que já encolheu para a Mayra.
                ecraGrande && margemDaMayra,
                // Abaixo de lg: painel sobreposto, com transição para o gesto ser legível.
                'absolute inset-x-0 bottom-0 top-0 transition-transform duration-300 lg:transition-none',
                carrinhoAberto ? 'translate-y-0' : 'translate-y-full lg:translate-y-0',
              )}
              // Escondido dos leitores de ecrã quando fechado no telemóvel, para o foco
              // não entrar num painel que não se vê.
              aria-hidden={!carrinhoAberto && !ecraGrande}
            >
        {/* Cart Header */}
        <div className="flex items-center justify-between gap-2 border-b border-gray-100 bg-white p-3 sm:p-5">
          <h2 className="text-xl font-bold text-gray-800 flex items-center gap-2 shrink-0">
            {/* Voltar aos produtos, no telemóvel. No computador não é preciso: o
                carrinho e a grelha estão lado a lado. */}
            <button
              onClick={() => setCarrinhoAberto(false)}
              className="flex h-11 w-11 items-center justify-center rounded-lg text-gray-500 hover:bg-gray-100 lg:hidden"
              aria-label={t('pdv.voltar_produtos')}
            >
              <ArrowLeft className="h-5 w-5" />
            </button>
            <ShoppingCart className="h-6 w-6 text-blue-600" />
            <span className="hidden sm:inline">{t('pdv.carrinho')}</span>
          </h2>
          {/* Deslizável no telemóvel: os três botões de sessão mais o contador não cabem
              em 375 px, e sem isto o «Fechar» ficava cortado no bordo do ecrã. */}
          <div className="flex min-w-0 items-center gap-2 overflow-x-auto hide-scrollbar">
            {hasSession && (
              <>
                <button 
                  onClick={() => setShowSangriaModal(true)}
                  className="bg-orange-50 text-orange-600 hover:bg-orange-100 hover:text-orange-700 text-xs font-bold px-3 h-11 shrink-0 rounded-lg flex items-center gap-1 transition-colors sm:h-auto sm:py-1.5"
                  title={t('pdv.sangria_titulo')}
                >
                  <Minus className="w-3.5 h-3.5" />
                  {t('pdv.sangria')}
                </button>
                <button 
                  onClick={() => setShowReforcoModal(true)}
                  className="bg-indigo-50 text-indigo-600 hover:bg-indigo-100 hover:text-indigo-700 text-xs font-bold px-3 h-11 shrink-0 rounded-lg flex items-center gap-1 transition-colors sm:h-auto sm:py-1.5"
                  title={t('pdv.reforco_titulo')}
                >
                  <Plus className="w-3.5 h-3.5" />
                  {t('pdv.reforco')}
                </button>
                <button 
                  onClick={() => setShowCloseSessionModal(true)}
                  className="bg-rose-50 text-rose-600 hover:bg-rose-100 hover:text-rose-700 text-xs font-bold px-3 h-11 shrink-0 rounded-lg flex items-center gap-1 transition-colors sm:h-auto sm:py-1.5"
                  title={t('pdv.fechar_titulo')}
                >
                  <Lock className="w-3.5 h-3.5" />
                  {t('pdv.fechar')}
                </button>
              </>
            )}
            <span className="bg-blue-100 text-blue-800 text-xs font-bold px-3 py-1.5 rounded-lg flex items-center">
              {t('pdv.itens', { count: cartItems.length })}
            </span>
          </div>
        </div>

        {/* Cliente da venda
            Sem isto, a venda fica anónima: não entra no histórico de ninguém, não
            conta para fidelização e o CRM não a vê. */}
        <div className="border-b border-gray-100 bg-white px-3 pb-3 sm:px-5">
          {clienteIdentificado ? (
            <div className="rounded-xl border border-blue-200 bg-blue-50 p-2.5">
              <div className="flex items-center gap-2">
                <UserCheck className="h-5 w-5 shrink-0 text-blue-600" />
                <div className="min-w-0 flex-1">
                  <p className="truncate text-sm font-bold text-blue-900">
                    {nomeDeExibicao(clienteIdentificado)}
                  </p>
                  <p className="truncate text-xs text-blue-600">
                    {clienteIdentificado.telefone || clienteIdentificado.email || t('identificar.sem_contacto')}
                    {clienteIdentificado.pontos > 0 && ` · ${t('pdv.cliente_pontos', { n: clienteIdentificado.pontos })}`}
                  </p>
                </div>
                <button
                  onClick={() => associarCliente(null)}
                  className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg text-blue-400 hover:bg-blue-100 hover:text-blue-700"
                  aria-label={t('pdv.remover_cliente_aria')}
                >
                  <X className="h-4 w-4" />
                </button>
              </div>

              {/* Resgate de pontos: só aparece se a empresa tem fidelização
                  activa e o cliente já atinge o mínimo. Sem isso o botão só
                  confundiria — ninguém percebe "não pode" sem contexto. */}
              {saldoPontos?.fidelizacaoActiva && saldoPontos.podeResgatar && (() => {
                // Nunca resgata mais do que a venda vale: sem este limite, uma
                // compra pequena com saldo alto deixaria o total negativo. O
                // total de referência é sem os pontos já aplicados, para o
                // botão continuar a oferecer o máximo real a cada clique.
                const totalSemPontos = total + valorPontosAResgatar;
                const valorPorPonto = saldoPontos.valorEmMeticais / saldoPontos.pontos;
                const cabeTudo = saldoPontos.valorEmMeticais <= totalSemPontos;
                const pontosAOferecer = cabeTudo
                  ? saldoPontos.pontos
                  : Math.floor(totalSemPontos / valorPorPonto);
                const valorAOferecer = cabeTudo
                  ? saldoPontos.valorEmMeticais
                  : Math.round(pontosAOferecer * valorPorPonto * 100) / 100;

                // Sem cobertura nenhuma (venda a zero, ou saldo abaixo de 1
                // ponto de valor): não há nada de útil a oferecer.
                if (pontosAOferecer <= 0) return null;

                return (
                  <div className="mt-2 border-t border-blue-200 pt-2">
                    {pontosAResgatar === 0 ? (
                      <button
                        onClick={() => {
                          setPontosAResgatar(pontosAOferecer);
                          setValorPontosAResgatar(valorAOferecer);
                        }}
                        className="flex w-full items-center justify-center gap-1.5 rounded-lg border border-emerald-300 bg-emerald-50 py-2 text-xs font-semibold text-emerald-700 hover:bg-emerald-100"
                      >
                        {t('pdv.usar_pontos', {
                          pontos: formatInteiro(pontosAOferecer),
                          valor: formatMoeda(valorAOferecer),
                        })}
                      </button>
                    ) : (
                      <div className="flex items-center justify-between gap-2 rounded-lg bg-emerald-100 px-3 py-2">
                        <span className="text-xs font-semibold text-emerald-800">
                          {t('pdv.pontos_aplicados', {
                            pontos: formatInteiro(pontosAResgatar),
                            valor: formatMoeda(valorPontosAResgatar),
                          })}
                        </span>
                        <button
                          onClick={() => {
                            setPontosAResgatar(0);
                            setValorPontosAResgatar(0);
                          }}
                          className="shrink-0 text-xs font-semibold text-emerald-700 underline hover:text-emerald-900"
                        >
                          {t('pdv.remover')}
                        </button>
                      </div>
                    )}
                  </div>
                );
              })()}
            </div>
          ) : (
            <button
              onClick={() => setShowClienteModal(true)}
              className="flex w-full items-center justify-center gap-2 rounded-xl border border-dashed border-gray-300 py-2.5 text-sm font-semibold text-gray-500 transition-colors hover:border-blue-400 hover:bg-blue-50/50 hover:text-blue-700"
            >
              <UserPlus className="h-4 w-4" />
              {t('identificar.titulo')}
            </button>
          )}

          {/* Independente do carrinho e da venda: o cliente pode nunca comprar nada e o
              pedido continua a valer como sinal do que falta no catálogo. Por isso fica
              sempre acessível aqui, e não condicionado a haver sessão ou itens no carrinho. */}
          {hasSession && (
            <button
              onClick={() => setShowPedirProdutoModal(true)}
              className="mt-2 flex w-full items-center justify-center gap-2 rounded-xl py-2 text-xs font-semibold text-gray-400 transition-colors hover:text-blue-600"
            >
              <MessageCircleQuestion className="h-3.5 w-3.5" />
              {t('pedidoCliente.abrir')}
            </button>
          )}
        </div>

        {/* Lista do carrinho — minimalista: imagem pequena, nome, quantidade e preço final
            por linha, sobrepostas (divisores finos em vez de cartões separados). */}
        <div className="flex-1 overflow-y-auto bg-slate-50/50">
          {cartItems.length === 0 ? (
            <div className="text-center text-gray-400 mt-20">
              <ShoppingCart className="h-16 w-16 mx-auto mb-4 opacity-20" />
              <p className="font-medium text-gray-500">{t('pdv.carrinho_vazio')}</p>
              <p className="text-sm mt-1">{t('pdv.carrinho_vazio_dica')}</p>
            </div>
          ) : (
            <ul className="divide-y divide-gray-100 bg-white">
              {cartItems.map((item) => (
                <li key={item.id} className="flex items-center gap-3 px-4 py-2.5">
                  <div className="h-9 w-9 shrink-0 overflow-hidden rounded-lg bg-gray-50 border border-gray-100">
                    {item.imagemUrl ? (
                      <img src={item.imagemUrl} alt={item.nome} className="h-full w-full object-cover" />
                    ) : (
                      <div className="flex h-full w-full items-center justify-center text-gray-300">
                        <ShoppingCart className="h-3.5 w-3.5" />
                      </div>
                    )}
                  </div>

                  <div className="min-w-0 flex-1">
                    <p className="truncate text-sm font-semibold text-gray-800">{item.nome}</p>
                    {precoUnitarioDoItem(item) < item.precoVenda && (
                      <p className="text-[10px] font-semibold text-emerald-600">
                        {t('pdv.atacado_aplicado', { preco: formatMoeda(precoUnitarioDoItem(item)) })}
                      </p>
                    )}
                    <div className="mt-0.5 flex items-center gap-1.5">
                      <button
                        onClick={() => avisarSeRecusado(updateQuantity(item.id, item.cartQuantity - 1))}
                        className="flex h-5 w-5 items-center justify-center rounded bg-gray-100 text-gray-500 hover:bg-gray-200"
                      >
                        <Minus className="h-3 w-3" />
                      </button>
                      {/* Editável e não só um contador: uma venda de 100 unidades não se
                          faz a clicar «+» cem vezes. */}
                      <input
                        type="number"
                        min="1"
                        step="1"
                        value={item.cartQuantity}
                        onChange={(e) => {
                          const valor = Number(e.target.value);
                          if (!Number.isNaN(valor) && valor > 0) {
                            avisarSeRecusado(updateQuantity(item.id, valor));
                          }
                        }}
                        onFocus={(e) => e.target.select()}
                        className="w-8 bg-transparent text-center text-xs font-bold text-gray-700 outline-none [appearance:textfield] [&::-webkit-inner-spin-button]:appearance-none [&::-webkit-outer-spin-button]:appearance-none"
                      />
                      <button
                        onClick={() => avisarSeRecusado(updateQuantity(item.id, item.cartQuantity + 1))}
                        disabled={item.stockDisponivel !== undefined && item.cartQuantity >= item.stockDisponivel}
                        title={
                          item.stockDisponivel !== undefined && item.cartQuantity >= item.stockDisponivel
                            ? t('pdv.apenas_stock', { n: item.stockDisponivel })
                            : undefined
                        }
                        className="flex h-5 w-5 items-center justify-center rounded bg-gray-100 text-gray-500 hover:bg-gray-200 disabled:opacity-40 disabled:cursor-not-allowed"
                      >
                        <Plus className="h-3 w-3" />
                      </button>
                      {item.stockDisponivel !== undefined && item.cartQuantity >= item.stockDisponivel && (
                        <span className="text-[10px] font-semibold text-amber-600">{t('pdv.max_stock')}</span>
                      )}
                    </div>
                  </div>

                  <span className="shrink-0 text-sm font-bold text-gray-900">
                    {formatMoeda(precoUnitarioDoItem(item) * item.cartQuantity - item.desconto)}
                  </span>

                  <button
                    onClick={() => removeItem(item.id)}
                    className="shrink-0 text-gray-300 hover:text-red-500"
                  >
                    <Trash2 className="h-4 w-4" />
                  </button>
                </li>
              ))}
            </ul>
          )}
        </div>

        {/* Pagamento — minimalista: um único método (sem ícones grandes), o valor assume
            o total por omissão e só se edita para registar troco. `overflow-y-auto` e
            `shrink-0`: num ecrã de 667 px esta secção não cabe inteira, e sem scroll
            próprio o botão «Finalizar» ficava inalcançável. */}
        <div className="max-h-[65%] shrink-0 overflow-y-auto border-t border-gray-200 bg-white p-4 shadow-[0_-10px_40px_-15px_rgba(0,0,0,0.1)] sm:p-5 lg:max-h-none">

          <div className="mb-4 flex gap-1 rounded-xl bg-gray-100 p-1">
            {PAYMENT_METHODS.map(pm => (
              <button
                key={pm.id}
                onClick={() => setMetodoPagamento(pm.id)}
                className={`flex-1 rounded-lg py-2 text-xs font-bold transition-colors ${
                  metodoPagamento === pm.id
                    ? 'bg-white text-blue-700 shadow-sm'
                    : 'text-gray-500 hover:text-gray-700'
                }`}
              >
                {t(`metodos.${pm.id}`)}
              </button>
            ))}
          </div>

          <div className="mb-5 flex gap-3">
            <div className="flex-1 rounded-2xl border border-gray-200 bg-gray-50 p-3">
              <span className="mb-1 block text-[11px] font-bold uppercase text-gray-400">{t('pdv.total_pagar')}</span>
              <span className="text-xl font-black text-gray-900">{formatMoeda(total)}</span>
            </div>
            <div className="flex-1 rounded-2xl border border-blue-100 bg-blue-50 p-3">
              <span className="mb-1 block text-[11px] font-bold uppercase text-blue-500">{t('pdv.valor')}</span>
              <input
                type="number"
                min="0"
                step="0.01"
                value={currentAmountPaid || ''}
                onChange={(e) => setCurrentAmountPaid(parseFloat(e.target.value) || 0)}
                className="w-full bg-transparent text-xl font-black text-blue-700 outline-none"
                placeholder="0.00"
              />
            </div>
          </div>

          {cobrancaPorConfirmar && !aProcessarVenda && (
            <p role="status" className="mb-3 rounded-xl border border-amber-200 bg-amber-50 px-3 py-2 text-sm text-amber-800">
              {t('venda.por_confirmar')}
            </p>
          )}

          <button
            disabled={cartItems.length === 0 || currentAmountPaid + TOLERANCIA_DE_PAGAMENTO < total || aProcessarVenda}
            onClick={handleCheckout}
            className="w-full bg-blue-600 text-white font-black text-lg py-4 rounded-2xl hover:bg-blue-700 transition-all disabled:opacity-50 disabled:cursor-not-allowed shadow-xl shadow-blue-600/20 active:scale-[0.98] flex justify-center items-center gap-2"
          >
            {aProcessarVenda ? (
              <RefreshCcw className="w-5 h-5 animate-spin" />
            ) : (
              <>{t('pdv.finalizar')}</>
            )}
          </button>
        </div>
      </div>

      {/* ─── Barra do carrinho, no telemóvel ───────────────────────────────────
          Com o carrinho fechado não haveria nada a indicar o que já foi lido nem como
          chegar ao pagamento. Mostra a conta e abre o painel.

          Só no separador de vendas: no histórico de sessões não há carrinho.

          `fixed`, e não `absolute`: presa à janela, não ao contentor. Em `absolute`
          bastava um antepassado ganhar `position` ou o contentor ficar mais alto do que
          o ecrã para a barra ser desenhada fora do que se vê — e é o que acontecia no
          Safari do iOS, onde `100vh` conta a altura sem as barras do browser. A barra
          sumia ao rolar e a venda não se podia fechar.

          `pb-[env(safe-area-inset-bottom)]` mantém o conteúdo acima da barra de gestos
          do iPhone, que de outro modo fica por cima do total. */}
      {activeTab === 'CATALOG' && !carrinhoAberto && (
        <button
          onClick={() => setCarrinhoAberto(true)}
          className="fixed inset-x-0 bottom-0 z-30 flex items-center justify-between gap-3 border-t border-blue-700 bg-blue-600 px-5 pt-4 pb-[calc(1rem+env(safe-area-inset-bottom))] text-white shadow-2xl lg:hidden"
        >
          <span className="flex items-center gap-2 font-semibold">
            <ShoppingCart className="h-5 w-5" />
            {t('pdv.artigos', { count: cartItems.length })}
          </span>
          <span className="flex items-center gap-2 font-black">
            {formatMoeda(total)}
            <ChevronUp className="h-5 w-5" />
          </span>
        </button>
      )}

      {/* ──â”€ Receipt Modal ──â”€ */}
      {receiptData && (
        <ReceiptModal receiptData={receiptData} onClose={handleCloseReceipt} />
      )}

      <ConfirmDialog
        isOpen={outraJaRegistada !== null}
        title={t('venda.outra_titulo')}
        message={`${outraJaRegistada} ${t('venda.outra_texto')}`}
        confirmText={t('venda.outra_cobrar')}
        cancelText={t('venda.outra_voltar')}
        onCancel={() => setOutraJaRegistada(null)}
        onConfirm={() => {
          setOutraJaRegistada(null);
          esquecerCobranca();
          handleCheckout();
        }}
      />

      {/* ─── Leitor de código de barras pela câmara ─── */}
      {leitorAberto && (
        <LeitorCameraModal
          onConfirmar={adicionarLido}
          onFechar={() => setLeitorAberto(false)}
        />
      )}

      {/* ─── Identificação do cliente da venda ─── */}
      {showClienteModal && (
        <IdentificarClienteModal
          onClose={() => setShowClienteModal(false)}
          onEscolher={(cliente) => {
            associarCliente(cliente);
            setShowClienteModal(false);
            toast.success(t('pdv.cliente_associado', { nome: nomeDeExibicao(cliente) }));
          }}
        />
      )}

      {showPedirProdutoModal && currentSessaoId && (
        <PedirProdutoModal
          sessaoId={currentSessaoId}
          clienteId={clienteIdentificado?.id}
          lojaId={lojaDoPdv}
          onClose={() => setShowPedirProdutoModal(false)}
        />
      )}
          </div>
        )}

        {/* Tab: Histórico de Sessões */}
        {activeTab === 'HISTORY' && (
          <div className="h-full w-full overflow-y-auto bg-gray-50 p-6 custom-scrollbar">
            <CaixasHistoricoPage />
          </div>
        )}
      </div>

      {/* ──â”€ Open Session Modal ──â”€ */}
      {showOpenSessionModal && (
        <div className="fixed inset-0 z-50 bg-slate-900/40 flex items-center justify-center p-4 backdrop-blur-sm">
          <div className="bg-white rounded-3xl p-8 max-w-md w-full shadow-2xl animate-in zoom-in-95 duration-200 relative">
            
            {/* Close Button */}
            <button 
              onClick={() => setShowOpenSessionModal(false)}
              className="absolute top-4 right-4 p-2 text-slate-400 hover:text-slate-600 hover:bg-slate-100 rounded-full transition-colors"
              aria-label={t('identificar.fechar')}
            >
              <X className="w-5 h-5" />
            </button>

            <h2 className="text-2xl font-black text-slate-800 text-center mb-1">{t('abrir.titulo')}</h2>
            <p className="text-slate-500 text-center text-sm font-medium mb-6">{t('abrir.obrigatorio')}</p>
            
            {caixas.length === 0 ? (
              <div className="bg-amber-50 text-amber-800 p-4 rounded-xl border border-amber-200 text-sm mb-6">
                <p className="font-semibold mb-1">{t('abrir.sem_caixa')}</p>
                <p>{t('abrir.sem_caixa_detalhe')}</p>
              </div>
            ) : (
              <>
                <div className="space-y-4 mb-6">
                  <div>
                    <label className="block text-xs font-bold text-slate-500 uppercase tracking-wider mb-2">{t('abrir.selecione_caixa')}</label>
                    <select
                      value={selectedCaixaId}
                      onChange={e => setSelectedCaixaId(e.target.value)}
                      className="w-full px-4 py-3 bg-slate-50 border border-slate-200 rounded-xl focus:ring-2 focus:ring-blue-500 outline-none text-sm font-medium"
                    >
                      {caixas.map(c => (
                        <option key={c.id} value={c.id} disabled={!!c.sessaoAberta}>
                          {c.nome} ({c.loja?.nome})
                          {c.sessaoAberta &&
                            ` — ${t('abrir.ocupado_por', {
                              operador: c.sessaoAberta.operadorNome,
                              desde: formatDataHora(c.sessaoAberta.desde),
                            })}`}
                        </option>
                      ))}
                    </select>
                    {caixas.every(c => c.sessaoAberta) && (
                      <p className="mt-2 text-xs text-amber-700">{t('abrir.todos_ocupados')}</p>
                    )}
                  </div>
                  <div>
                    <label className="block text-xs font-bold text-slate-500 uppercase tracking-wider mb-2">{t('abrir.fundo')}</label>
                    <input 
                      type="number" 
                      min="0"
                      step="0.01"
                      value={saldoInicial || ''}
                      onChange={e => setSaldoInicial(parseFloat(e.target.value) || 0)}
                      className="w-full px-4 py-3 bg-white border border-slate-200 rounded-xl focus:ring-2 focus:ring-blue-500 outline-none text-sm font-medium"
                      placeholder="0.00"
                    />
                  </div>
                </div>

                <button 
                  disabled={abrirSessaoMutation.isPending || !selectedCaixaId}
                  onClick={handleOpenSession}
                  className="w-full bg-blue-600 text-white font-black py-4 rounded-xl hover:bg-blue-700 transition-all disabled:opacity-50 flex items-center justify-center gap-2 shadow-md"
                >
                  {abrirSessaoMutation.isPending ? <RefreshCcw className="w-5 h-5 animate-spin" /> : t('abrir.confirmar')}
                </button>
              </>
            )}
          </div>
        </div>
      )}

      {/* ──â”€ Close Session Modal ──â”€ */}
      {showCloseSessionModal && (
        <div className="fixed inset-0 z-50 bg-slate-900/40 flex items-center justify-center p-4 backdrop-blur-sm">
          <div className="bg-white rounded-3xl p-8 max-w-md w-full shadow-2xl animate-in zoom-in-95 duration-200 relative">
            
            <button 
              onClick={() => setShowCloseSessionModal(false)}
              className="absolute top-4 right-4 p-2 text-slate-400 hover:text-slate-600 hover:bg-slate-100 rounded-full transition-colors"
            >
              <X className="w-5 h-5" />
            </button>

            <h2 className="text-2xl font-black text-slate-800 text-center mb-1">{t('fechar.titulo')}</h2>
            <p className="text-slate-500 text-center text-sm font-medium mb-6">{t('fechar.subtitulo')}</p>
            
            <div className="space-y-4 mb-6">
              <div>
                <label className="block text-xs font-bold text-slate-500 uppercase tracking-wider mb-2">{t('fechar.valor_fisico')}</label>
                <input 
                  type="number" 
                  min="0"
                  step="0.01"
                  value={saldoDeclarado || ''}
                  onChange={e => setSaldoDeclarado(parseFloat(e.target.value) || 0)}
                  className="w-full px-4 py-3 bg-slate-50 border border-slate-200 rounded-xl focus:ring-2 focus:ring-rose-500 outline-none text-sm font-bold text-slate-800"
                  placeholder="0.00"
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-500 uppercase tracking-wider mb-2">{t('fechar.observacoes')}</label>
                <textarea 
                  value={observacoesClose}
                  onChange={e => setObservacoesClose(e.target.value)}
                  className="w-full px-4 py-3 bg-white border border-slate-200 rounded-xl focus:ring-2 focus:ring-rose-500 outline-none text-sm font-medium resize-none h-20"
                  placeholder={t('fechar.observacoes_ph')}
                />
              </div>
            </div>

            <button 
              disabled={fecharSessaoMutation.isPending}
              onClick={handleCloseSession}
              className="w-full bg-rose-600 text-white font-black py-4 rounded-xl hover:bg-rose-700 transition-all disabled:opacity-50 flex items-center justify-center gap-2 shadow-md shadow-rose-600/20"
            >
              {fecharSessaoMutation.isPending ? <RefreshCcw className="w-5 h-5 animate-spin" /> : t('fechar.encerrar')}
            </button>
          </div>
        </div>
      )}

      {/* â–ªï¸â–ªï¸â–ªï¸ Sangria Modal â–ªï¸â–ªï¸â–ªï¸ */}
        {showSangriaModal && (
          <div className="fixed inset-0 z-50 bg-slate-900/40 flex items-center justify-center p-4 backdrop-blur-sm">
            <div className="bg-white rounded-3xl p-8 max-w-md w-full shadow-2xl animate-in zoom-in-95 duration-200 relative">
              <button 
                onClick={() => setShowSangriaModal(false)}
                className="absolute top-4 right-4 p-2 text-slate-400 hover:text-slate-600 hover:bg-slate-100 rounded-full transition-colors"
              >
                <X className="w-5 h-5" />
              </button>
              <h2 className="text-2xl font-black text-slate-800 text-center mb-1">{t('movimento.sangria_titulo')}</h2>
              <p className="text-slate-500 text-center text-sm font-medium mb-6">{t('movimento.sangria_subtitulo')}</p>
              
              <div className="space-y-4 mb-6">
                <div>
                  <label className="block text-xs font-bold text-slate-500 uppercase tracking-wider mb-2">{t('movimento.valor_mt')}</label>
                  <input 
                    type="number" min="0" step="0.01"
                    value={movimentoValor || ''}
                    onChange={e => setMovimentoValor(parseFloat(e.target.value) || 0)}
                    className="w-full px-4 py-3 bg-slate-50 border border-slate-200 rounded-xl focus:ring-2 focus:ring-orange-500 outline-none text-sm font-bold text-slate-800"
                    placeholder="0.00"
                  />
                </div>
                <div>
                  <label className="block text-xs font-bold text-slate-500 uppercase tracking-wider mb-2">{t('movimento.motivo')}</label>
                  <textarea 
                    value={movimentoMotivo}
                    onChange={e => setMovimentoMotivo(e.target.value)}
                    className="w-full px-4 py-3 bg-slate-50 border border-slate-200 rounded-xl focus:ring-2 focus:ring-orange-500 outline-none text-sm text-slate-700 min-h-[100px]"
                    placeholder={t('movimento.sangria_ph')}
                  />
                </div>
              </div>
              <button onClick={handleSangria} className="w-full bg-orange-600 hover:bg-orange-700 text-white font-bold py-3.5 px-6 rounded-xl transition-all shadow-lg shadow-orange-600/20 active:scale-[0.98]">
                {t('movimento.sangria_confirmar')}
              </button>
            </div>
          </div>
        )}

        {/* â–ªï¸â–ªï¸â–ªï¸ Reforço Modal â–ªï¸â–ªï¸â–ªï¸ */}
        {showReforcoModal && (
          <div className="fixed inset-0 z-50 bg-slate-900/40 flex items-center justify-center p-4 backdrop-blur-sm">
            <div className="bg-white rounded-3xl p-8 max-w-md w-full shadow-2xl animate-in zoom-in-95 duration-200 relative">
              <button 
                onClick={() => setShowReforcoModal(false)}
                className="absolute top-4 right-4 p-2 text-slate-400 hover:text-slate-600 hover:bg-slate-100 rounded-full transition-colors"
              >
                <X className="w-5 h-5" />
              </button>
              <h2 className="text-2xl font-black text-slate-800 text-center mb-1">{t('movimento.reforco_titulo')}</h2>
              <p className="text-slate-500 text-center text-sm font-medium mb-6">{t('movimento.reforco_subtitulo')}</p>
              
              <div className="space-y-4 mb-6">
                <div>
                  <label className="block text-xs font-bold text-slate-500 uppercase tracking-wider mb-2">{t('movimento.valor_mt')}</label>
                  <input 
                    type="number" min="0" step="0.01"
                    value={movimentoValor || ''}
                    onChange={e => setMovimentoValor(parseFloat(e.target.value) || 0)}
                    className="w-full px-4 py-3 bg-slate-50 border border-slate-200 rounded-xl focus:ring-2 focus:ring-indigo-500 outline-none text-sm font-bold text-slate-800"
                    placeholder="0.00"
                  />
                </div>
                <div>
                  <label className="block text-xs font-bold text-slate-500 uppercase tracking-wider mb-2">{t('movimento.motivo')}</label>
                  <textarea 
                    value={movimentoMotivo}
                    onChange={e => setMovimentoMotivo(e.target.value)}
                    className="w-full px-4 py-3 bg-slate-50 border border-slate-200 rounded-xl focus:ring-2 focus:ring-indigo-500 outline-none text-sm text-slate-700 min-h-[100px]"
                    placeholder={t('movimento.reforco_ph')}
                  />
                </div>
              </div>
              <button onClick={handleReforco} className="w-full bg-indigo-600 hover:bg-indigo-700 text-white font-bold py-3.5 px-6 rounded-xl transition-all shadow-lg shadow-indigo-600/20 active:scale-[0.98]">
                {t('movimento.reforco_confirmar')}
              </button>
            </div>
          </div>
        )}
      </div>
  );
}

// ──â”€ Componente Interno: ProductCard ────────────────────────────────────────
function ProductCard({ product, onAdd }: { product: Product, onAdd: () => void }) {
  const { t } = useTranslation('pos');
  const disponivel = getStockDisponivel(product);
  const semSaldoNaLoja = disponivel !== undefined && disponivel <= 0;

  // Há quanto do produto fora do ponto de venda. Distingue duas situações que antes se
  // liam as duas como «ESGOTADO»: o produto acabou de facto, ou está no Armazém Reserva
  // e falta transferi-lo. Dizer «esgotado» quando existem 1500 unidades a um armazém de
  // distância mandava o operador recusar uma venda que podia fazer, e fazia a listagem
  // de Stock — que mostra o total da empresa — parecer contraditória.
  const noutrosArmazens = semSaldoNaLoja ? getStockNoutrosArmazens(product) : 0;
  const soEmArmazem = semSaldoNaLoja && noutrosArmazens > 0;

  // Em qualquer dos casos não se pode vender daqui: o backend recusa, e com razão.
  const esgotado = semSaldoNaLoja;

  return (
    <button
      onClick={onAdd}
      disabled={esgotado}
      className={cn(
        'group bg-white rounded-2xl p-3 border border-gray-100 shadow-sm transition-all duration-300 flex flex-col h-full relative text-left w-full focus:outline-none focus:ring-2 focus:ring-blue-500',
        esgotado
          ? 'opacity-60 cursor-not-allowed'
          : 'hover:shadow-xl transform hover:-translate-y-1',
      )}
    >

      <div className="relative bg-gray-50 rounded-xl aspect-square mb-3 overflow-hidden flex items-center justify-center p-4">

        {/* Âmbar e não vermelho: o produto existe, só não está aqui. O vermelho fica
            reservado para o que acabou de verdade. */}
        {soEmArmazem && (
          <span
            className="absolute top-2 left-2 z-10 rounded-md bg-amber-600 px-2 py-0.5 text-[10px] font-bold uppercase tracking-wide text-white"
            title={t('produto.so_em_armazem_titulo', { n: noutrosArmazens })}
          >
            {t('produto.so_em_armazem')}
          </span>
        )}
        {esgotado && !soEmArmazem && (
          <span className="absolute top-2 left-2 z-10 rounded-md bg-red-600 px-2 py-0.5 text-[10px] font-bold uppercase tracking-wide text-white">
            {t('produto.esgotado')}
          </span>
        )}
        {!esgotado && disponivel !== undefined && disponivel <= 5 && (
          <span className="absolute top-2 left-2 z-10 rounded-md bg-amber-500 px-2 py-0.5 text-[10px] font-bold uppercase tracking-wide text-white">
            {t('produto.restam', { n: disponivel })}
          </span>
        )}

        {urlImagemProduto(product) ? (
          <img 
            src={urlImagemProduto(product)} 
            alt={product.nome} 
            className="w-full h-full object-contain group-hover:scale-110 transition-transform duration-500" 
          />
        ) : (
          <span className="text-gray-400 text-[10px] font-medium text-center uppercase tracking-wide">{t('produto.sem_imagem')}</span>
        )}
      </div>

      <div className="flex-1 flex flex-col relative pb-8">
        <h3 className="text-sm font-bold text-gray-800 mb-1 line-clamp-2 leading-snug pr-2">{product.nome}</h3>
        <p className="text-[11px] text-gray-400 font-medium mb-2">{t('produto.ref', { codigo: product.codigoBarras || t('recibo.nd') })}</p>
        
        <div className="mt-auto">
          <div className="flex items-baseline gap-1">
            <p className="text-lg font-black text-gray-900">
              {formatNumero2(product.precoVenda)}
            </p>
            <span className="text-[11px] font-bold text-gray-400 uppercase tracking-wide">MT</span>
          </div>
          {product.precoAtacado != null && product.quantidadeMinimaAtacado != null && (
            <p className="text-[10px] font-semibold text-emerald-600">
              {t('produto.atacado_a_partir', {
                n: product.quantidadeMinimaAtacado,
                preco: formatNumero2(product.precoAtacado),
              })}
            </p>
          )}
        </div>
        
        {/* Plus Button inside Card */}
        <div 
          className="absolute bottom-0 right-0 w-10 h-10 bg-blue-50 text-blue-600 rounded-full flex items-center justify-center hover:bg-blue-600 hover:text-white transition-all shadow-sm active:scale-95 group-hover:shadow-md"
          title={t('produto.adicionar_carrinho')}
        >
          <Plus className="w-5 h-5" />
        </div>
      </div>
    </button>
  );
}
