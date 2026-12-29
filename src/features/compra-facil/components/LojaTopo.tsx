import { useState } from 'react';
import { useTranslation } from 'react-i18next';
import { Link, useNavigate } from 'react-router-dom';
import { ClipboardList, Heart, LogOut, Search, ShoppingCart, UserCircle2 } from 'lucide-react';
import { useDebounce } from '@/shared/hooks/useDebounce';
import { SelectorIdioma, SinoDeNotificacoes } from '@/shared/ui';
import { useFonteDoCliente } from '../hooks/useFonteDoCliente';
import { conta } from '../api/conta.api';
import { useContaClienteStore } from '../store/useContaClienteStore';
import { useCarrinhoStore } from '../store/useCarrinhoStore';
import { useProdutosLoja } from '../hooks/useCatalogoCommerce';
import { SugestoesBusca } from './SugestoesBusca';

interface LojaTopoProps {
  lojaId: string;
  lojaNome?: string;
  busca?: string;
  onBuscaChange?: (valor: string) => void;
}

/**
 * O cabeçalho comum a todos os ecrãs de uma loja: nome, pesquisa, carrinho e conta.
 *
 * Um componente só porque as quatro páginas (catálogo, produto, carrinho, pedidos)
 * precisavam da mesma barra — repeti-la em cada uma divergiria na primeira alteração.
 */
export function LojaTopo({ lojaId, lojaNome, busca, onBuscaChange }: LojaTopoProps) {
  const navegar = useNavigate();
  const { cliente, autenticado, sair } = useContaClienteStore();
  const fonteDeNotificacoes = useFonteDoCliente();
  const { t } = useTranslation('loja');
  const totalItens = useCarrinhoStore((s) => s.itens.reduce((acc, i) => acc + i.quantidade, 0));

  const [buscaFocada, setBuscaFocada] = useState(false);
  const termoSugestoes = useDebounce((busca ?? '').trim(), 300);
  const { data: sugestoesData, isFetching: aCarregarSugestoes } = useProdutosLoja(
    lojaId,
    { search: termoSugestoes, limit: 6 },
    { enabled: buscaFocada && termoSugestoes.length >= 2 },
  );

  return (
    <div className="border-b border-slate-200 bg-white">
      <div className="cc-caixa flex flex-wrap items-center gap-3 py-3">
        <Link to={`/loja/${lojaId}`} className="shrink-0 font-semibold text-slate-900">
          {lojaNome ?? t('topo.a_minha_loja')}
        </Link>

        {onBuscaChange && (
          <div className="relative min-w-[180px] flex-1">
            <Search
              size={15}
              className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-slate-400"
            />
            <input
              type="search"
              value={busca ?? ''}
              onChange={(e) => onBuscaChange(e.target.value)}
              onFocus={() => setBuscaFocada(true)}
              onBlur={() => setTimeout(() => setBuscaFocada(false), 120)}
              placeholder={t('busca.placeholder')}
              className="w-full rounded-md border border-slate-300 py-2 pl-9 pr-3 text-sm focus:border-blue-500 focus:outline-none"
            />

            <SugestoesBusca
              aberto={buscaFocada}
              aCarregar={aCarregarSugestoes}
              termo={termoSugestoes}
              sugestoes={(sugestoesData?.data ?? []).map((p) => ({ ...p, lojaId }))}
              onEscolher={() => setBuscaFocada(false)}
            />
          </div>
        )}

        <div className="ml-auto flex shrink-0 items-center gap-2 max-[359px]:gap-1">
          {/* Com sessão grava na conta (também a língua dos e-mails de pedido); sem ela, só
              neste browser. */}
          <SelectorIdioma compacto aoMudar={autenticado ? conta.definirIdioma : undefined} />
          {autenticado ? (
            <>
              <Link
                to={`/loja/${lojaId}/pedidos`}
                title={t('pedidos.os_meus')}
                className="inline-flex items-center text-sm text-slate-600 hover:text-blue-600"
              >
                {/* Num telemóvel só o ícone: escondida, a ligação deixava o cliente sem caminho
                    nenhum até às suas encomendas. */}
                <ClipboardList size={16} aria-hidden="true" className="sm:hidden" />
                <span className="sr-only sm:not-sr-only">{t('pedidos.os_meus')}</span>
              </Link>
              <SinoDeNotificacoes
                fonte={fonteDeNotificacoes}
                verTodasHref={`/loja/${lojaId}/notificacoes`}
              />
              <Link
                to={`/loja/${lojaId}/favoritos`}
                title={t('favoritos.titulo')}
                className="inline-flex items-center text-slate-500 hover:text-rose-500"
              >
                <Heart size={16} />
              </Link>
              <button
                type="button"
                onClick={() => void sair().then(() => navegar(`/loja/${lojaId}`))}
                title={cliente?.nome}
                className="inline-flex items-center gap-1.5 rounded-md border border-slate-200 px-2.5 py-1.5 text-xs text-slate-600 hover:bg-slate-50"
              >
                <UserCircle2 size={14} />
                <span className="hidden sm:inline">{cliente?.nome?.split(' ')[0]}</span>
                <LogOut size={13} />
              </button>
            </>
          ) : (
            <Link
              to={`/loja/${lojaId}/entrar`}
              className="inline-flex items-center gap-1.5 rounded-md border border-slate-200 px-2.5 py-1.5 text-xs font-medium text-slate-700 hover:bg-slate-50"
            >
              <UserCircle2 size={14} />
              {t('conta.entrar')}
            </Link>
          )}

          <Link
            to={`/loja/${lojaId}/carrinho`}
            className="relative inline-flex items-center gap-1.5 rounded-md bg-blue-600 px-3 py-1.5 text-xs font-medium text-white hover:bg-blue-700 max-[359px]:px-2.5"
          >
            <ShoppingCart size={14} />
            {t('topo.carrinho')}
            {totalItens > 0 && (
              <span className="absolute -right-1.5 -top-1.5 flex h-4 min-w-4 items-center justify-center rounded-full bg-amber-500 px-1 text-[10px] font-bold text-white">
                {totalItens}
              </span>
            )}
          </Link>
        </div>
      </div>
    </div>
  );
}
