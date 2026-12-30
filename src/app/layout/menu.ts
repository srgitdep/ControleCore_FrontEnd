import type { ElementType } from 'react';
import {
  AlertTriangle, ArrowLeftRight, BarChart2, Blocks, Box, Building2, ClipboardList, History, Inbox, LayoutDashboard,
  Package, PackageCheck, Percent, Scale, Settings, ShoppingCart, Store, Tag, Users, UserSquare,
} from 'lucide-react';
import type { Role } from '@/features/auth';
import { ACESSO_AS_CONFIGURACOES, PERMISSAO_DA_PAGINA } from '@/router/permissaoDaPagina';

type ChaveItem =
  | 'dashboard' | 'empresas' | 'adesoes' | 'modulos' | 'utilizadores' | 'permissoes' | 'configuracoesEmpresa'
  | 'vendas' | 'crm' | 'financeiro' | 'stock' | 'armazens' | 'transferencias'
  | 'ecommerce' | 'promocao' | 'precificacao' | 'necessidades' | 'requisicoes' | 'compras' | 'conferencia'
  | 'lojas' | 'rh' | 'historico';

export interface NavItem {
  /** Chave do rótulo no catálogo (`menu.item.<chave>`): o texto vem da língua activa. */
  chave: ChaveItem;
  icon: ElementType;
  path: string;
  roles?: Role[];
  /**
   * `acção:recurso` que também dá acesso a esta entrada, para lá do cargo.
   *
   * Sem isto, um perfil próprio da empresa (Permissões, Parte 2) dava permissões que o
   * servidor aceitava mas que o menu não mostrava: um «Utilizador» com um perfil que inclui
   * o Financeiro tinha a permissão e nenhuma forma de lá chegar. As entradas da plataforma
   * não levam permissão — essas são só por cargo.
   *
   * Pode ser mais do que uma: basta **uma** delas. O Ponto de Venda exigia `read:vendas`,
   * mas na matriz «Caixas / POS» e «Vendas» são duas linhas distintas — a empresa que só
   * marcava Caixas ao seu Caixa ficava sem a entrada do POS no menu, apesar de o servidor
   * o deixar vender.
   *
   * Nas entradas `soPelaPermissao` vem de `PERMISSAO_DA_PAGINA`, a mesma que a rota exige.
   */
  permissao?: string | readonly string[];
  /**
   * O cargo não chega: só a `permissao` mostra a entrada (ver `entradaVisivel.ts`), e os
   * `roles` deixam de contar. Para as páginas em que o servidor não aceita ninguém pelo cargo,
   * só pela permissão do perfil (ADMIN e SUPER_ADMIN passam sempre) — todas as que têm
   * permissão, desde 08/12/2026, menos as Configurações da Empresa. A rota de cada uma exige
   * a mesma permissão (`router/permissaoDaPagina.ts`).
   */
  soPelaPermissao?: boolean;
}

/**
 * O que é da plataforma e não de uma empresa: o que um Super Admin fora do modo suporte vê.
 * `/e-commerce` fica porque o separador dos estafetas da plataforma vive lá; `/historico`
 * porque a auditoria global é dele.
 */
export const ROTAS_DA_PLATAFORMA = new Set([
  '/dashboard',
  '/empresas',
  '/adesoes',
  '/modulos',
  '/utilizadores',
  '/permissoes',
  '/historico',
  '/e-commerce',
]);

export interface NavGroup {
  chave: 'gestao' | 'operacao' | 'empresa';
  items: NavItem[];
}

/**
 * O menu.
 *
 * Tinha quinze entradas, três delas duplicadas ou vazias: **Fornecedores** aparecia
 * aqui e como separador das Compras, **Histórico de Sessões** aqui e como separador do
 * POS (nos dois casos era o mesmo componente montado em dois sítios), e
 * **Configurações** apontava para um placeholder que nunca foi construído. **Produtos**
 * e **Stock** eram a mesma matéria vista de dois ângulos, e **Salários** vivia fora do
 * RH quando é RH.
 *
 * O que saiu continua alcançável: as rotas antigas redireccionam para a sub-secção respectiva.
 *
 * As sub-secções de cada entrada (as que eram separadores dentro da página) não estão aqui:
 * vêm de `router/subseccoes.ts`, a mesma lista que a página usa.
 */
export const navGroups: NavGroup[] = [
  {
    chave: 'gestao',
    items: [
      { chave: 'dashboard', icon: LayoutDashboard, path: '/dashboard', permissao: PERMISSAO_DA_PAGINA['/dashboard'], soPelaPermissao: true },
      { chave: 'empresas', icon: Building2, path: '/empresas', roles: ['SUPER_ADMIN'] },
      // Ao lado de Empresas porque é a origem delas: um pedido aprovado é uma empresa nova.
      { chave: 'adesoes', icon: Inbox, path: '/adesoes', roles: ['SUPER_ADMIN'] },
      // O catálogo global do que uma empresa pode contratar — plataforma, não operação.
      { chave: 'modulos', icon: Blocks, path: '/modulos', roles: ['SUPER_ADMIN'] },
      { chave: 'utilizadores', icon: Users, path: '/utilizadores', permissao: PERMISSAO_DA_PAGINA['/utilizadores'], soPelaPermissao: true },
      // Só o Super Admin da plataforma, que edita lá os perfis de sistema e não tem
      // Configurações da Empresa. Numa empresa, as Permissões são um separador das
      // Configurações (10/12/2026) e saíram daqui.
      { chave: 'permissoes', icon: Settings, path: '/permissoes', roles: ['SUPER_ADMIN'] },
      // A própria empresa, não a lista de clientes da plataforma (essa é «empresas», acima).
      // Continua também pelo cargo: o gestor escolhe lá o seu relatório diário de vendas, que
      // o servidor aceita pelo cargo (`RolesGuard`), sem permissão do perfil. Aparece também a
      // quem só pode gerir as Permissões, que vivem lá.
      {
        chave: 'configuracoesEmpresa',
        icon: Settings,
        path: '/configuracoes-empresa',
        roles: [...ACESSO_AS_CONFIGURACOES.cargos],
        permissao: [ACESSO_AS_CONFIGURACOES.geral, ACESSO_AS_CONFIGURACOES.permissoes],
      },
    ]
  },
  {
    chave: 'operacao',
    items: [
      { chave: 'vendas', icon: Store, path: '/vendas', permissao: PERMISSAO_DA_PAGINA['/vendas'], soPelaPermissao: true },
      { chave: 'crm', icon: UserSquare, path: '/crm', permissao: PERMISSAO_DA_PAGINA['/crm'], soPelaPermissao: true },
      { chave: 'promocao', icon: Percent, path: '/promocoes', permissao: PERMISSAO_DA_PAGINA['/promocoes'], soPelaPermissao: true },
      { chave: 'precificacao', icon: Tag, path: '/precificacao', permissao: PERMISSAO_DA_PAGINA['/precificacao'], soPelaPermissao: true },
      { chave: 'financeiro', icon: BarChart2, path: '/financeiro', permissao: PERMISSAO_DA_PAGINA['/financeiro'], soPelaPermissao: true },
      // Produtos e Stock numa entrada: o catálogo é o primeiro separador.
      { chave: 'stock', icon: Package, path: '/stock', permissao: PERMISSAO_DA_PAGINA['/stock'], soPelaPermissao: true },
      { chave: 'armazens', icon: Box, path: '/armazens', permissao: PERMISSAO_DA_PAGINA['/armazens'], soPelaPermissao: true },
      // O workflow real por trás das oportunidades que o painel de Necessidades
      // mostra (DT01 §12/§15.1): aprovar, expedir, receber.
      { chave: 'transferencias', icon: ArrowLeftRight, path: '/transferencias', permissao: PERMISSAO_DA_PAGINA['/transferencias'], soPelaPermissao: true },
      // A loja online (Compra Fácil) num só item: pedidos, entregas, estafetas, acertos, zonas e
      // procura são separadores. Visível a quem vê pelo menos um (o POS vê a fila de pedidos,
      // porque o levantamento fecha exactamente como uma venda de balcão).
      { chave: 'ecommerce', icon: PackageCheck, path: '/e-commerce', permissao: PERMISSAO_DA_PAGINA['/e-commerce'], soPelaPermissao: true },
      // Necessidades **antes** de Requisições: é o painel que detecta o que precisa de
      // decisão e encaminha para lá — a requisição nasce de uma necessidade, não o
      // contrário (DT01 1).
      { chave: 'necessidades', icon: AlertTriangle, path: '/compras/necessidades', permissao: PERMISSAO_DA_PAGINA['/compras/necessidades'], soPelaPermissao: true },
      // Requisições **antes** de Compras, e é a ordem do processo: primeiro decide-se a
      // quem comprar, depois emite-se a ordem. A ordem inversa no menu sugeriria que a
      // requisição é um detalhe da ordem, quando é o contrário.
      { chave: 'requisicoes', icon: ClipboardList, path: '/requisicoes', permissao: PERMISSAO_DA_PAGINA['/requisicoes'], soPelaPermissao: true },
      // Compras leva Fornecedores como separador.
      { chave: 'compras', icon: ShoppingCart, path: '/compras', permissao: PERMISSAO_DA_PAGINA['/compras'], soPelaPermissao: true },
      // O perfil Armazenista não tem `facturas_fornecedor`: quem recebe mercadoria não deve
      // libertar o pagamento dela.
      { chave: 'conferencia', icon: Scale, path: '/conferencia', permissao: PERMISSAO_DA_PAGINA['/conferencia'], soPelaPermissao: true },
      { chave: 'lojas', icon: Store, path: '/lojas', permissao: PERMISSAO_DA_PAGINA['/lojas'], soPelaPermissao: true },
    ]
  },
  {
    chave: 'empresa',
    items: [
      // Salários, que era entrada própria, vive aqui. Dentro da secção, o separador de
      // colaboradores é condicionado.
      { chave: 'rh', icon: UserSquare, path: '/rh', permissao: PERMISSAO_DA_PAGINA['/rh'], soPelaPermissao: true },
      { chave: 'historico', icon: History, path: '/historico' },
    ]
  }
];
