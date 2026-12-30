import { useCallback, useRef, useState } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { Minus, Plus } from 'lucide-react';
import { useAuth } from '@/features/auth';
import {
  ESPACOS_DOS_ROTULOS,
  enderecoDaSubseccao,
  subseccaoAberta,
  subseccoesVisiveis,
  type Subseccao,
} from '@/router/subseccoes';
import { useRegrasDeAcesso } from '@/router/useSubseccao';
import { useFecharAoSair } from '@/shared/hooks';
import { cn } from '@/shared/utils';
import { caminhoActivo } from './caminhoActivo';
import { entradaVisivel } from './entradaVisivel';
import { ROTAS_DA_PLATAFORMA, navGroups, type NavItem } from './menu';

const FOCO = 'focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-500 focus-visible:ring-inset';

interface MenuDeSeccoesProps {
  /** Só os ícones (computador, menu recolhido). */
  colapsado: boolean;
  /** Trabalho à espera, por caminho da entrada. Zero ou ausente não mostra selo. */
  selos?: Record<string, number | undefined>;
  /** Depois de escolher uma página: a gaveta do telemóvel fecha-se. */
  aoNavegar?: () => void;
}

/**
 * As entradas do menu e, em cada uma que as tenha, as suas sub-secções.
 *
 * Carregar numa entrada com sub-secções só a abre («+») ou fecha («−»): não muda de página, para
 * no telemóvel a gaveta não se fechar antes de se escolher, e para um toque a mais não tirar
 * ninguém do meio de uma venda. Está uma aberta de cada vez, e a da página actual abre-se sozinha.
 *
 * Recolhido, não há largura para as sub-secções por baixo: abrem num painel ao lado do ícone.
 */
export function MenuDeSeccoes({ colapsado, selos = {}, aoNavegar }: MenuDeSeccoesProps) {
  const { t } = useTranslation(ESPACOS_DOS_ROTULOS);
  const { user } = useAuth();
  const { temCargo, temPermissao } = useRegrasDeAcesso();
  const { pathname, search } = useLocation();

  /**
   * Fora do modo suporte, o Super Admin vê só o que é da plataforma (plano §4.15, S3). Não tem
   * empresa: vendas, stock ou caixa ou lhe mostravam as de todos os clientes misturadas, ou
   * davam erro. Para operar numa empresa entra em modo suporte — e aí `user.role` já é ADMIN
   * (ver `useAuth`), pelo que o filtro não se aplica e vê os menus dela.
   */
  const visivel = (item: NavItem) =>
    entradaVisivel(item, temCargo, temPermissao) &&
    (user?.role !== 'SUPER_ADMIN' || ROTAS_DA_PLATAFORMA.has(item.path));

  const grupos = navGroups
    .map((g) => ({ ...g, items: g.items.filter(visivel) }))
    .filter((g) => g.items.length > 0);

  // Uma só entrada acesa: a mais específica (ver `caminhoActivo`).
  const activa = caminhoActivo(pathname, grupos.flatMap((g) => g.items.map((i) => i.path)));

  const [expandida, setExpandida] = useState(activa);
  const [activaAnterior, setActivaAnterior] = useState(activa);
  if (activa !== activaAnterior) {
    setActivaAnterior(activa);
    setExpandida(activa);
  }

  // O painel ao lado do ícone, com o menu recolhido.
  const [painel, setPainel] = useState<{ caminho: string; topo: number } | null>(null);
  const raiz = useRef<HTMLDivElement>(null);
  const fecharPainel = useCallback(() => setPainel(null), []);
  useFecharAoSair(raiz, painel !== null, fecharPainel);

  const navegar = () => {
    fecharPainel();
    aoNavegar?.();
  };

  const abrirPainel = (caminho: string, botao: HTMLElement, quantas: number) => {
    if (painel?.caminho === caminho) return fecharPainel();
    // Preso à janela: perto do fundo, sobe o que for preciso para caber inteiro.
    const altura = quantas * 40 + 56;
    const topo = Math.max(8, Math.min(botao.getBoundingClientRect().top, window.innerHeight - altura - 8));
    setPainel({ caminho, topo });
  };

  return (
    <div ref={raiz}>
      {grupos.map((grupo, indice) => (
        <div key={grupo.chave}>
          {indice > 0 && <Divisoria className="my-4" />}
          {!colapsado && (
            <h3 className="mb-1.5 px-3 text-xs font-medium text-slate-400">{t(`menu.grupo.${grupo.chave}`)}</h3>
          )}

          <ul className="space-y-1">
            {grupo.items.map((item) => {
              const rotulo = t(`menu.item.${item.chave}`);
              const naPagina = item.path === activa;
              const filhas = subseccoesVisiveis(item.path, temCargo, temPermissao);
              // Com uma só não há o que escolher: é uma entrada simples.
              const temFilhas = filhas.length > 1;
              // Numa página de dentro (`/stock/:id`) nenhuma sub-secção está aberta.
              const filhaAberta =
                pathname === item.path
                  ? subseccaoAberta(filhas, new URLSearchParams(search).get('tab'))?.id
                  : undefined;
              const aberta = colapsado ? painel?.caminho === item.path : expandida === item.path;
              const idDaLista = `menu${item.path.replaceAll('/', '-')}`;
              const selo = selos[item.path];
              const Icon = item.icon;

              const classe = cn(
                'group relative flex items-center rounded-full text-left text-sm font-medium transition-colors duration-150',
                FOCO,
                colapsado ? 'mx-auto h-11 w-11 justify-center' : 'min-h-10 w-full gap-3 px-3 py-2',
                naPagina
                  ? 'bg-slate-900 text-white'
                  : temFilhas && aberta
                    ? 'bg-slate-100 text-slate-900'
                    : 'text-slate-600 hover:bg-slate-50 hover:text-slate-900',
              );

              const conteudo = (
                <>
                  <Icon
                    size={colapsado ? 20 : 18}
                    className={cn(
                      'shrink-0 transition-colors',
                      naPagina ? 'text-white' : 'text-slate-400 group-hover:text-slate-600',
                    )}
                  />
                  {!colapsado && <span className="min-w-0 flex-1 leading-snug">{rotulo}</span>}
                  {/* Âmbar e não verde: é trabalho à espera, não uma novidade a celebrar. Zero não
                      mostra selo — um «0» permanente treina quem o vê a ignorar o sítio. */}
                  {selo && !colapsado ? (
                    <span className="grid h-5 min-w-5 place-items-center rounded-full border border-amber-200 bg-amber-50 px-1.5 text-[10px] font-semibold text-amber-700">
                      {selo}
                    </span>
                  ) : selo ? (
                    <span className="absolute right-2 top-2 h-2 w-2 rounded-full bg-amber-500 ring-2 ring-white" />
                  ) : null}
                </>
              );

              if (!temFilhas) {
                return (
                  <li key={item.path}>
                    <Link
                      to={item.path}
                      onClick={navegar}
                      aria-current={naPagina ? 'page' : undefined}
                      aria-label={colapsado ? rotulo : undefined}
                      title={colapsado ? rotulo : undefined}
                      className={classe}
                    >
                      {conteudo}
                    </Link>
                  </li>
                );
              }

              const lista = (
                <ListaDeSubseccoes
                  pagina={item.path}
                  filhas={filhas}
                  aberta={filhaAberta}
                  aoNavegar={navegar}
                />
              );

              return (
                <li key={item.path} className="scroll-my-2">
                  <button
                    type="button"
                    aria-expanded={aberta}
                    aria-controls={idDaLista}
                    aria-label={colapsado ? rotulo : undefined}
                    title={colapsado ? rotulo : undefined}
                    onClick={(e) =>
                      colapsado
                        ? abrirPainel(item.path, e.currentTarget, filhas.length)
                        : setExpandida(aberta ? undefined : item.path)
                    }
                    className={classe}
                  >
                    {conteudo}
                    {!colapsado &&
                      (aberta ? (
                        <Minus size={16} className="shrink-0 opacity-70" />
                      ) : (
                        <Plus size={16} className="shrink-0 opacity-70" />
                      ))}
                  </button>

                  {colapsado ? (
                    <>
                      {naPagina && (
                        <LinhaDoActivo
                          quantas={filhas.length}
                          posicao={filhas.findIndex((f) => f.id === filhaAberta)}
                        />
                      )}
                      {aberta && painel && (
                        <div
                          id={idDaLista}
                          style={{ top: painel.topo }}
                          className="fixed left-[76px] z-50 w-60 rounded-2xl border border-slate-200 bg-white p-2 shadow-xl"
                        >
                          <p className="px-3 pb-1 pt-1.5 text-sm font-semibold text-slate-900">{rotulo}</p>
                          {lista}
                        </div>
                      )}
                    </>
                  ) : (
                    // `invisible` quando fechada: as ligações escondidas não recebem o foco do teclado.
                    <div
                      id={idDaLista}
                      onTransitionEnd={(e) => {
                        if (aberta && e.target === e.currentTarget && e.propertyName === 'grid-template-rows') {
                          e.currentTarget.parentElement?.scrollIntoView({ block: 'nearest', behavior: 'smooth' });
                        }
                      }}
                      className={cn(
                        'grid transition-[grid-template-rows,visibility] duration-200 ease-out motion-reduce:transition-none',
                        aberta ? 'visible grid-rows-[1fr]' : 'invisible grid-rows-[0fr]',
                      )}
                    >
                      <div className="min-h-0 overflow-hidden">{lista}</div>
                    </div>
                  )}
                </li>
              );
            })}
          </ul>
        </div>
      ))}
    </div>
  );
}

/** A linha que se desvanece nas pontas, entre grupos e por baixo da marca. */
export function Divisoria({ className }: { className?: string }) {
  return (
    <div
      aria-hidden="true"
      className={cn('h-px bg-gradient-to-r from-transparent via-slate-200 to-transparent', className)}
    />
  );
}

/** As sub-secções de uma entrada, presas a uma linha vertical com um ponto na que está aberta. */
function ListaDeSubseccoes({
  pagina,
  filhas,
  aberta,
  aoNavegar,
}: {
  pagina: string;
  filhas: readonly Subseccao[];
  aberta: string | undefined;
  aoNavegar: () => void;
}) {
  const { t } = useTranslation(ESPACOS_DOS_ROTULOS);
  return (
    <ul className="my-1 ml-[21px] space-y-0.5 border-l border-slate-300 pl-2.5">
      {filhas.map((filha) => {
        const eEsta = filha.id === aberta;
        const Icon = filha.icon;
        return (
          <li key={filha.id} className="relative">
            {eEsta && (
              <span
                aria-hidden="true"
                className="absolute -left-[10.5px] top-1/2 h-1.5 w-1.5 -translate-x-1/2 -translate-y-1/2 rounded-full bg-slate-900"
              />
            )}
            <Link
              to={enderecoDaSubseccao(pagina, filha.id, filhas)}
              onClick={aoNavegar}
              aria-current={eEsta ? 'page' : undefined}
              className={cn(
                'group flex min-h-9 items-center gap-2.5 rounded-full px-2.5 py-1.5 text-[13px] leading-snug transition-colors duration-150',
                FOCO,
                eEsta
                  ? 'bg-slate-100 font-semibold text-slate-900'
                  : 'font-medium text-slate-600 hover:bg-slate-50 hover:text-slate-900',
              )}
            >
              <Icon
                size={16}
                className={cn('shrink-0', eEsta ? 'text-slate-900' : 'text-slate-400 group-hover:text-slate-600')}
              />
              <span className="min-w-0">{t(filha.rotulo)}</span>
            </Link>
          </li>
        );
      })}
    </ul>
  );
}

/** No menu recolhido, a mesma linha com o ponto, por baixo do ícone da página actual. Decorativa. */
function LinhaDoActivo({ quantas, posicao }: { quantas: number; posicao: number }) {
  return (
    <div
      aria-hidden="true"
      className="relative mx-auto my-1.5 w-px bg-slate-300"
      style={{ height: quantas * 10 }}
    >
      {posicao >= 0 && (
        <span
          className="absolute left-1/2 h-1.5 w-1.5 -translate-x-1/2 -translate-y-1/2 rounded-full bg-slate-900"
          style={{ top: posicao * 10 + 5 }}
        />
      )}
    </div>
  );
}
