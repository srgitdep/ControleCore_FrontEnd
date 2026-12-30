import type { ElementType } from 'react';
import type { ParseKeys } from 'i18next';
import {
  AlertTriangle, Banknote, BarChart3, Bike, Boxes, Calculator, CalendarClock, CalendarDays, ChartLine, ClipboardList,
  Clock, FileChartColumn, FileSpreadsheet, FileText, GitMerge, Globe2, HandCoins, HeartPulse, History, Layers, MapPin,
  Megaphone, MessageCircleQuestion, MonitorSmartphone, Package, PackageCheck, PackageX, PieChart, Receipt, RefreshCw,
  ScrollText, Settings, Shield, ShieldCheck, ShoppingCart, SlidersHorizontal, Sparkles, Store, Tag, Timer, TrendingUp,
  Truck, Users, Wallet,
} from 'lucide-react';
import type { Role } from '@/features/auth/types';
import { CARGOS_DA_MAYRA } from '@/features/ai-copilot/utils/acesso';
import { entradaVisivel, type RegraDaEntrada } from '@/app/layout/entradaVisivel';
import { ACESSO_AS_CONFIGURACOES } from './permissaoDaPagina';

/**
 * As sub-secções de cada página da gestão, pela ordem em que aparecem.
 *
 * ## Um só sítio para o menu e para a página
 *
 * Eram barras de separadores dentro de cada página. Desde 30/12/2026 vivem no menu lateral
 * (`app/layout/MenuDeSeccoes.tsx`), e a página limita-se a mostrar a que está aberta
 * (`useSubseccao`). Com a lista e as permissões aqui, o menu não mostra uma sub-secção que a
 * página não abre, nem o contrário.
 *
 * A aberta vive no endereço (`?tab=<id>`): os `id` estão em ligações gravadas e em
 * notificações (`shared/notificacoes/texto.ts`), por isso não se mudam. Sem `?tab=`, abre a
 * primeira que a pessoa vê.
 *
 * Fora dos componentes para ter testes: o projecto corre os testes em `node`, sem DOM.
 */

/** Os catálogos onde estão os rótulos. Quem os traduz faz `useTranslation(ESPACOS_DOS_ROTULOS)`. */
export const ESPACOS_DOS_ROTULOS = [
  'shell', 'pos', 'crm', 'precificacao', 'financeiro', 'stock', 'compras', 'conferencia', 'lojas', 'rh',
  'configuracoesEmpresa',
] as const;

export interface Subseccao extends RegraDaEntrada {
  /** O valor de `?tab=`. */
  id: string;
  rotulo: ParseKeys<typeof ESPACOS_DOS_ROTULOS>;
  icon: ElementType;
  roles?: readonly Role[];
}

const GESTAO = ['SUPER_ADMIN', 'ADMIN', 'MANAGER'] as const;
const GESTAO_E_LOJA = [...GESTAO, 'CASHIER', 'STOCK_KEEPER'] as const;

/**
 * Os dados dos colaboradores incluem salário, BI e NUIT, e os contratos o cargo e o salário-base:
 * um gestor de loja que só processa vencimentos não tem de os ver.
 */
const VER_COLABORADORES = { roles: ['SUPER_ADMIN', 'ADMIN'], permissao: 'read:users' } as const;

export const SUBSECCOES = {
  '/configuracoes-empresa': [
    // Também pelo cargo: o gestor escolhe lá o seu relatório diário, que o servidor aceita pelo cargo.
    { id: 'geral', rotulo: 'configuracoesEmpresa:separadores.geral', icon: Settings, roles: ACESSO_AS_CONFIGURACOES.cargos, permissao: ACESSO_AS_CONFIGURACOES.geral },
    { id: 'permissoes', rotulo: 'configuracoesEmpresa:separadores.permissoes', icon: Shield, permissao: ACESSO_AS_CONFIGURACOES.permissoes, soPelaPermissao: true },
  ],
  '/vendas': [
    { id: 'pdv', rotulo: 'pos:pdv.tab_pdv', icon: Store },
    { id: 'historico', rotulo: 'pos:pdv.tab_historico', icon: History },
  ],
  '/crm': [
    { id: 'clientes', rotulo: 'crm:clientes.aba_clientes', icon: Users },
    { id: 'procura', rotulo: 'crm:clientes.aba_procura', icon: ClipboardList, permissao: 'read:oportunidades', soPelaPermissao: true },
    { id: 'analise', rotulo: 'crm:clientes.aba_mayra', icon: Sparkles, roles: CARGOS_DA_MAYRA },
    { id: 'segmentos', rotulo: 'crm:clientes.aba_segmentos', icon: PieChart },
    { id: 'campanhas', rotulo: 'crm:clientes.aba_campanhas', icon: Megaphone },
    // Quem decide fusões é quem tem `manage` sobre clientes — a mesma permissão que apaga um
    // cliente, e não a de o editar: fundir apaga um dos dois de facto.
    { id: 'duplicados', rotulo: 'crm:clientes.aba_duplicados', icon: GitMerge, permissao: 'manage:clientes', soPelaPermissao: true },
    { id: 'definicoes', rotulo: 'crm:clientes.aba_definicoes', icon: SlidersHorizontal },
  ],
  '/precificacao': [
    { id: 'politicas', rotulo: 'precificacao:separador.politicas', icon: ScrollText },
    { id: 'simulacao', rotulo: 'precificacao:separador.simulacao', icon: Calculator },
    { id: 'excecoes', rotulo: 'precificacao:separador.excecoes', icon: AlertTriangle },
    { id: 'reprecificacao', rotulo: 'precificacao:separador.reprecificacao', icon: RefreshCw },
    { id: 'simulacaoEmLote', rotulo: 'precificacao:separador.simulacaoEmLote', icon: Layers },
    { id: 'historico', rotulo: 'precificacao:separador.historico', icon: History },
  ],
  '/financeiro': [
    { id: 'dre', rotulo: 'financeiro:abas.dre', icon: FileChartColumn },
    { id: 'cashflow', rotulo: 'financeiro:abas.fluxo', icon: ChartLine },
    { id: 'receber', rotulo: 'financeiro:abas.receber', icon: HandCoins },
    { id: 'pagar', rotulo: 'financeiro:abas.pagar', icon: Receipt },
    { id: 'lojas', rotulo: 'financeiro:abas.lojas', icon: Store },
    { id: 'rentabilidade', rotulo: 'financeiro:abas.rentabilidade', icon: TrendingUp },
  ],
  // «Produtos» é a lista do que se vende (nome, preço, IVA); «Stock» são as quantidades por
  // armazém. Vem primeiro o produto: é por onde se começa.
  '/stock': [
    { id: 'produtos', rotulo: 'stock:lista.tab_produtos', icon: Boxes },
    { id: 'categorias', rotulo: 'stock:lista.tab_categorias', icon: Tag },
    { id: 'estoque', rotulo: 'stock:lista.tab_estoque', icon: Package },
    { id: 'reservas', rotulo: 'stock:lista.tab_reservas', icon: Timer },
    { id: 'saude', rotulo: 'stock:lista.tab_saude', icon: HeartPulse },
    { id: 'validade', rotulo: 'stock:lista.tab_validade', icon: CalendarClock },
    { id: 'movimentos', rotulo: 'stock:lista.tab_movimentos', icon: BarChart3 },
    { id: 'inventario', rotulo: 'stock:lista.tab_inventario', icon: ClipboardList },
    { id: 'pedidos-cliente', rotulo: 'stock:lista.tab_pedidos_cliente', icon: MessageCircleQuestion },
  ],
  // Pela ordem do fluxo: o pedido chega, entrega-se, quem entrega, o dinheiro que ele traz, e só
  // depois a configuração e a análise. A autorização fina continua a ser do servidor.
  '/e-commerce': [
    { id: 'pedidos', rotulo: 'ecommerce.abas.pedidos', icon: PackageCheck, roles: GESTAO_E_LOJA },
    { id: 'entregas', rotulo: 'ecommerce.abas.entregas', icon: Truck, roles: GESTAO_E_LOJA },
    { id: 'estafetas', rotulo: 'ecommerce.abas.estafetas', icon: Bike, roles: GESTAO },
    // Os estafetas que não são de nenhuma empresa (plano §4.9): só o Super Admin, e o servidor também o exige.
    { id: 'estafetas_plataforma', rotulo: 'ecommerce.abas.estafetas_plataforma', icon: Users, roles: ['SUPER_ADMIN'] },
    // Sem CASHIER nem STOCK_KEEPER: quem mexe no dinheiro do caixa de outros é gestão.
    { id: 'acertos', rotulo: 'ecommerce.abas.acertos', icon: Banknote, roles: GESTAO },
    { id: 'zonas', rotulo: 'ecommerce.abas.zonas', icon: MapPin, roles: ['SUPER_ADMIN', 'ADMIN'] },
    { id: 'procura', rotulo: 'ecommerce.abas.procura', icon: TrendingUp, roles: GESTAO },
    // A visão entre empresas: só o Super Admin (o servidor também o exige).
    { id: 'procura_sistema', rotulo: 'ecommerce.abas.procura_sistema', icon: Globe2, roles: ['SUPER_ADMIN'] },
  ],
  '/compras': [
    { id: 'pedidos', rotulo: 'compras:pagina.aba_pedidos', icon: ShoppingCart },
    // O que se consulta para decidir o que encomendar, e a seguir o que já vem a caminho.
    { id: 'reposicao', rotulo: 'compras:pagina.aba_reposicao', icon: PackageX },
    { id: 'expedicoes', rotulo: 'compras:pagina.aba_expedicoes', icon: Truck },
    // As rotas de fornecedor exigem `VER_FORNECEDOR`: sem ela, a sub-secção só dava 403.
    { id: 'catalogo', rotulo: 'compras:pagina.aba_catalogo', icon: FileSpreadsheet, permissao: 'read:fornecedores', soPelaPermissao: true },
    { id: 'fornecedores', rotulo: 'compras:pagina.aba_fornecedores', icon: Truck, permissao: 'read:fornecedores', soPelaPermissao: true },
    // A fila de fornecedores por verificar. Um que se registou sozinho não tem relação com nenhuma
    // empresa e não aparece em «Fornecedores»: sem esta fila ficava à espera para sempre.
    { id: 'qualificacao', rotulo: 'compras:pagina.aba_qualificacao', icon: ShieldCheck, permissao: 'read:vitrines', soPelaPermissao: true },
  ],
  // A ordem do trabalho: entra-se pelas facturas, a conferência produz as excepções, e as
  // tolerâncias configuram-se uma vez.
  '/conferencia': [
    { id: 'facturas', rotulo: 'conferencia:pagina.aba_facturas', icon: FileText },
    { id: 'excepcoes', rotulo: 'conferencia:pagina.aba_excepcoes', icon: AlertTriangle },
    { id: 'tolerancias', rotulo: 'conferencia:pagina.aba_tolerancias', icon: SlidersHorizontal },
  ],
  '/lojas': [
    { id: 'lojas', rotulo: 'lojas:pagina.aba_lojas', icon: Store },
    { id: 'caixas', rotulo: 'lojas:pagina.aba_caixas', icon: MonitorSmartphone },
  ],
  '/rh': [
    { id: 'colaboradores', rotulo: 'rh:abas.colaboradores', icon: Users, ...VER_COLABORADORES },
    { id: 'contratos', rotulo: 'rh:abas.contratos', icon: FileText, ...VER_COLABORADORES },
    { id: 'turnos', rotulo: 'rh:abas.turnos', icon: Clock },
    { id: 'escalas', rotulo: 'rh:abas.escalas', icon: CalendarDays },
    { id: 'salarios', rotulo: 'rh:abas.salarios', icon: Wallet },
  ],
} as const satisfies Record<string, readonly Subseccao[]>;

export type PaginaComSubseccoes = keyof typeof SUBSECCOES;
export type IdDaSubseccao<P extends PaginaComSubseccoes> = (typeof SUBSECCOES)[P][number]['id'];

/** As sub-secções de uma página que a pessoa vê; vazio para uma página que não as tem. */
export function subseccoesVisiveis(
  pagina: string,
  temCargo: (roles: readonly string[]) => boolean,
  temPermissao: (permissao: string) => boolean,
): readonly Subseccao[] {
  if (!(pagina in SUBSECCOES)) return [];
  const todas: readonly Subseccao[] = SUBSECCOES[pagina as PaginaComSubseccoes];
  return todas.filter((s) => entradaVisivel(s, temCargo, temPermissao));
}

/**
 * A sub-secção aberta: a do endereço (`?tab=`) se a pessoa a vê; senão a primeira que vê. Uma
 * inventada, ou que o perfil não abre, não deixa a página vazia.
 */
export function subseccaoAberta(
  visiveis: readonly Subseccao[],
  doEndereco: string | null,
): Subseccao | undefined {
  return visiveis.find((s) => s.id === doEndereco) ?? visiveis[0];
}

/** O endereço de uma sub-secção. A primeira é a própria página, sem `?tab=`. */
export function enderecoDaSubseccao(
  pagina: string,
  id: string,
  visiveis: readonly Subseccao[],
): string {
  return id === visiveis[0]?.id ? pagina : `${pagina}?tab=${id}`;
}
