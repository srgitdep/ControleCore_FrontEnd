import { useEffect, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import {
  ChevronDown,
  Download,
  FileSpreadsheet,
  FileText,
  Loader2,
  Mail,
  MessageCircle,
  Printer,
  Share2,
  Sheet,
} from 'lucide-react';
import { useTranslation } from 'react-i18next';
import toast from 'react-hot-toast';
import { cn } from '@/shared/utils/cn';
import { mensagemDeErro } from '@/shared/utils/mensagemDeErro';
import { EnviarPorEmailModal } from './EnviarPorEmailModal';
import { descarregarLista, FORMATOS_EXPORTACAO } from './exportacao.api';
import type { FicheiroExportado, FiltrosExportacao, FormatoExportacao } from './exportacao.api';
import {
  abrirJanelaParaPdf,
  eEcraTactil,
  guardarFicheiro,
  imprimirPdf,
  ligacaoWhatsApp,
  partilharFicheiro,
  podePartilharFicheiros,
} from './partilha';

export interface MenuExportarProps {
  /** A chave da lista no servidor (`GET /exportacoes/<lista>`), ex.: `produtos`, `stock-da-loja`. */
  lista: string;
  /** Os filtros que o ecrã está a aplicar — o ficheiro leva o mesmo, mas todas as páginas. */
  filtros?: FiltrosExportacao;
  /** O nome da lista para quem a recebe (texto da partilha, cabeçalho do e-mail). */
  titulo: string;
  /** Texto do botão; por omissão «Exportar». */
  rotulo?: string;
  /** Só o ícone (barras estreitas, linhas de tabela). */
  compacto?: boolean;
  desactivado?: boolean;
  /** Formatos oferecidos; por omissão PDF, Excel e CSV. */
  formatos?: readonly FormatoExportacao[];
  /** Para que lado abre o menu. */
  alinhar?: 'direita' | 'esquerda';
  className?: string;
}

type Accao = FormatoExportacao | 'imprimir' | 'partilhar' | 'whatsapp';

const ICONE_DO_FORMATO = {
  pdf: FileText,
  xlsx: FileSpreadsheet,
  csv: Sheet,
} as const;

/**
 * Descarregar, imprimir e partilhar uma lista — o mesmo menu em todos os ecrãs com listas.
 *
 * O ficheiro gera-se no servidor, com os filtros do ecrã e **todas** as páginas (até ao
 * limite de linhas, que o ficheiro declara). Partilhar usa a folha de partilha do sistema
 * quando o browser a tem (telemóveis: WhatsApp, e-mail, Drive…); no computador, o WhatsApp
 * abre com o texto escrito e o ficheiro fica descarregado para anexar, e o e-mail é enviado
 * pelo servidor com o ficheiro em anexo.
 */
export function MenuExportar({
  lista,
  filtros,
  titulo,
  rotulo,
  compacto = false,
  desactivado = false,
  formatos = FORMATOS_EXPORTACAO,
  alinhar = 'direita',
  className,
}: MenuExportarProps) {
  const { t } = useTranslation();
  const [aberto, setAberto] = useState(false);
  const [aCorrer, setACorrer] = useState<Accao | null>(null);
  const [emailAberto, setEmailAberto] = useState(false);
  /** Ficheiro pronto à espera de um toque para partilhar (ver `ResultadoPartilha`). */
  const [porPartilhar, setPorPartilhar] = useState<FicheiroExportado | null>(null);
  const raiz = useRef<HTMLDivElement>(null);
  const menu = useRef<HTMLDivElement>(null);
  /**
   * Onde o menu aparece, em coordenadas do ecrã. O menu vai para o `body` (portal): dentro
   * de uma tabela com scroll ou de um cartão com `overflow-hidden` ficaria cortado.
   */
  const [posicao, setPosicao] = useState<React.CSSProperties>({});

  const partilhaNativa = podePartilharFicheiros();
  const textoDaPartilha = t('exportar.partilha_texto', { titulo });

  const abrirOuFechar = () => {
    if (aberto) {
      setAberto(false);
      return;
    }
    const caixa = raiz.current?.getBoundingClientRect();
    if (caixa) {
      // Abre para cima quando não cabe por baixo (botões no fundo do ecrã, telemóveis).
      const paraCima = window.innerHeight - caixa.bottom < 340 && caixa.top > 340;
      const vertical = paraCima
        ? { bottom: window.innerHeight - caixa.top + 4 }
        : { top: caixa.bottom + 4 };
      const largura = 240;
      const esquerda =
        alinhar === 'direita' ? Math.max(8, caixa.right - largura) : Math.max(8, caixa.left);
      setPosicao({
        ...vertical,
        left: Math.min(esquerda, window.innerWidth - largura - 8),
      });
    }
    setAberto(true);
  };

  useEffect(() => {
    if (!aberto) return;
    const fora = (e: PointerEvent) => {
      const alvo = e.target as Node;
      if (!raiz.current?.contains(alvo) && !menu.current?.contains(alvo)) setAberto(false);
    };
    const tecla = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setAberto(false);
    };
    // A posição foi medida na abertura: com a página a mexer, o menu ficaria a flutuar.
    const aoDeslocar = (e: Event) => {
      if (!menu.current?.contains(e.target as Node)) setAberto(false);
    };
    // À parte do scroll: o alvo do `resize` é a `window`, que não é um `Node`, e o `contains`
    // lançava um erro em vez de fechar.
    const aoRedimensionar = () => setAberto(false);
    document.addEventListener('pointerdown', fora);
    document.addEventListener('keydown', tecla);
    window.addEventListener('scroll', aoDeslocar, true);
    window.addEventListener('resize', aoRedimensionar);
    return () => {
      document.removeEventListener('pointerdown', fora);
      document.removeEventListener('keydown', tecla);
      window.removeEventListener('scroll', aoDeslocar, true);
      window.removeEventListener('resize', aoRedimensionar);
    };
  }, [aberto]);

  const gerar = async (accao: Accao, formato: FormatoExportacao, janela?: Window | null) => {
    setAberto(false);
    setACorrer(accao);
    try {
      return await descarregarLista(lista, formato, filtros);
    } catch (erro) {
      janela?.close();
      toast.error(mensagemDeErro(erro, t('exportar.erro')));
      return null;
    } finally {
      setACorrer(null);
    }
  };

  const descarregar = async (formato: FormatoExportacao) => {
    const ficheiro = await gerar(formato, formato);
    if (!ficheiro) return;
    guardarFicheiro(ficheiro.blob, ficheiro.nome);
    toast.success(t('exportar.descarregado', { nome: ficheiro.nome }));
  };

  const imprimir = async () => {
    const janela = eEcraTactil() ? abrirJanelaParaPdf() : null;
    const ficheiro = await gerar('imprimir', 'pdf', janela);
    if (ficheiro) imprimirPdf(ficheiro.blob, janela);
  };

  const partilhar = async (ficheiro: FicheiroExportado) => {
    try {
      const resultado = await partilharFicheiro(
        ficheiro.blob,
        ficheiro.nome,
        titulo,
        textoDaPartilha,
      );
      if (resultado === 'sem-gesto') setPorPartilhar(ficheiro);
      else setPorPartilhar(null);
    } catch (erro) {
      setPorPartilhar(null);
      toast.error(mensagemDeErro(erro, t('exportar.erro_partilha')));
    }
  };

  const partilharNativo = async () => {
    const ficheiro = await gerar('partilhar', 'pdf');
    if (ficheiro) await partilhar(ficheiro);
  };

  const whatsapp = async () => {
    if (partilhaNativa) {
      // A folha do sistema leva o PDF em anexo, e o WhatsApp está lá.
      const ficheiro = await gerar('whatsapp', 'pdf');
      if (ficheiro) await partilhar(ficheiro);
      return;
    }
    // Computador: o WhatsApp (Web ou a aplicação) abre com o texto; o PDF fica descarregado
    // para anexar. A janela abre-se já, no clique — depois do `await` seria um pop-up bloqueado.
    const janela = window.open('', '_blank');
    const ficheiro = await gerar('whatsapp', 'pdf', janela);
    if (!ficheiro) return;
    guardarFicheiro(ficheiro.blob, ficheiro.nome);
    const endereco = ligacaoWhatsApp(t('exportar.whatsapp_texto', { titulo, nome: ficheiro.nome }));
    if (janela) janela.location.href = endereco;
    else window.open(endereco, '_blank', 'noopener');
    toast.success(t('exportar.whatsapp_anexar', { nome: ficheiro.nome }), {
      duration: 6000,
    });
  };

  const ocupado = aCorrer !== null;

  const item = (
    chave: string,
    Icone: typeof FileText,
    texto: string,
    aoClicar: () => void,
    detalhe?: string,
  ) => (
    <button
      key={chave}
      type="button"
      role="menuitem"
      onClick={aoClicar}
      className="flex w-full items-center gap-3 px-3 py-2 text-left text-sm text-gray-700 hover:bg-gray-50 focus:bg-gray-50 focus:outline-none"
    >
      <Icone size={16} className="shrink-0 text-gray-500" />
      <span className="flex-1">{texto}</span>
      {detalhe && <span className="text-xs text-gray-400">{detalhe}</span>}
    </button>
  );

  return (
    <div ref={raiz} className={cn('relative inline-block', className)}>
      <button
        type="button"
        onClick={abrirOuFechar}
        disabled={desactivado || ocupado}
        aria-haspopup="menu"
        aria-expanded={aberto}
        title={compacto ? (rotulo ?? t('exportar.menu')) : undefined}
        aria-label={compacto ? (rotulo ?? t('exportar.menu')) : undefined}
        className={cn(
          'flex items-center gap-2 rounded-lg border border-gray-300 bg-white text-sm font-medium text-gray-700 shadow-sm transition-colors hover:bg-gray-50 disabled:opacity-60',
          compacto ? 'p-2' : 'px-3 py-2',
        )}
      >
        {ocupado ? <Loader2 size={16} className="animate-spin" /> : <Download size={16} />}
        {!compacto && (
          <>
            <span>{ocupado ? t('exportar.a_gerar') : (rotulo ?? t('exportar.menu'))}</span>
            <ChevronDown size={14} className="text-gray-400" />
          </>
        )}
      </button>

      {aberto &&
        createPortal(
          <div
            ref={menu}
            role="menu"
            style={posicao}
            className="fixed z-[65] w-60 overflow-hidden rounded-lg border border-gray-200 bg-white py-1 text-left shadow-lg"
          >
            <p className="px-3 pb-1 pt-1.5 text-[11px] font-semibold uppercase tracking-wide text-gray-400">
              {t('exportar.descarregar')}
            </p>
            {formatos.map((f) =>
              item(f, ICONE_DO_FORMATO[f], t(`exportar.formatos.${f}`), () => void descarregar(f)),
            )}
            {formatos.includes('pdf') && (
              <>
                <div className="my-1 border-t border-gray-100" />
                {item('imprimir', Printer, t('exportar.imprimir'), () => void imprimir())}
              </>
            )}
            <div className="my-1 border-t border-gray-100" />
            <p className="px-3 pb-1 pt-1.5 text-[11px] font-semibold uppercase tracking-wide text-gray-400">
              {t('exportar.partilhar_titulo')}
            </p>
            {partilhaNativa &&
              formatos.includes('pdf') &&
              item('partilhar', Share2, t('exportar.partilhar'), () => void partilharNativo())}
            {formatos.includes('pdf') &&
              item('whatsapp', MessageCircle, t('exportar.whatsapp'), () => void whatsapp(), 'PDF')}
            {item('email', Mail, t('exportar.email.menu'), () => {
              setAberto(false);
              setEmailAberto(true);
            })}
          </div>,
          document.body,
        )}

      {emailAberto && (
        <EnviarPorEmailModal
          lista={lista}
          titulo={titulo}
          filtros={filtros}
          formatos={formatos}
          onClose={() => setEmailAberto(false)}
        />
      )}

      {porPartilhar &&
        createPortal(
          <div
            className="fixed inset-0 z-[70] flex items-end justify-center bg-slate-900/40 p-4 sm:items-center"
            role="dialog"
            aria-modal="true"
          >
            <div className="w-full max-w-sm rounded-xl bg-white p-5 shadow-xl">
              <p className="text-sm font-semibold text-gray-800">{t('exportar.pronto')}</p>
              <p className="mt-1 truncate text-xs text-gray-500">{porPartilhar.nome}</p>
              <div className="mt-4 flex gap-2">
                <button
                  type="button"
                  onClick={() => {
                    guardarFicheiro(porPartilhar.blob, porPartilhar.nome);
                    setPorPartilhar(null);
                  }}
                  className="flex-1 rounded-lg border border-gray-300 px-3 py-2 text-sm font-medium text-gray-700 hover:bg-gray-50"
                >
                  {t('exportar.guardar')}
                </button>
                <button
                  type="button"
                  autoFocus
                  onClick={() => void partilhar(porPartilhar)}
                  className="flex flex-1 items-center justify-center gap-2 rounded-lg bg-blue-600 px-3 py-2 text-sm font-medium text-white hover:bg-blue-700"
                >
                  <Share2 size={16} />
                  {t('exportar.partilhar')}
                </button>
              </div>
              <button
                type="button"
                onClick={() => setPorPartilhar(null)}
                className="mt-2 w-full py-1 text-xs text-gray-500 hover:text-gray-700"
              >
                {t('exportar.cancelar')}
              </button>
            </div>
          </div>,
          document.body,
        )}
    </div>
  );
}
