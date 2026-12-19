import { useState, type FormEvent, type ReactNode } from 'react';
import { useTranslation } from 'react-i18next';
import { EscolherArtigo, type ValorDoArtigo } from '@/features/produtos/components/EscolherArtigo';
// Pelos ficheiros e não por `@/features/crm`: o CRM importa este formulário na aba
// «Procura», e o índice do CRM traria a página inteira de volta (importação circular).
import { useMotivosCrm } from '@/features/crm/hooks/useMotivos';
import { nomeDoMotivo } from '@/features/crm/domain/motivos';
import { cn, mensagemDeErro } from '@/shared/utils';
import type { CamposDaProcura } from '../api/pedidosCliente.api';

const ENTRADA =
  'w-full rounded-lg border px-3 py-2.5 text-base focus:outline-none focus:ring-2 focus:ring-blue-600';

type CampoDoFormulario =
  | 'nomeProduto'
  | 'produtoId'
  | 'quantidade'
  | 'unidade'
  | 'causaId'
  | 'avisarQuandoDisponivel'
  | 'observacao';

const CAMPOS: readonly string[] = [
  'nomeProduto',
  'produtoId',
  'quantidade',
  'unidade',
  'causaId',
  'avisarQuandoDisponivel',
  'observacao',
];

interface Props {
  /** Há um cliente identificado: só então se pode pedir o aviso. */
  comCliente: boolean;
  /** Ver a lista de causas pede acesso às oportunidades; sem ele, o servidor sugere. */
  podeEscolherCausa: boolean;
  aRegistar: boolean;
  textoBotao: string;
  /** A loja do registo, para as sugestões de artigos (no POS, a do caixa). */
  lojaId?: string;
  /** Campos de quem usa o formulário, antes dos da procura (no CRM: loja, canal, cliente). */
  antes?: ReactNode;
  /**
   * Regista. Resolve quando correu bem; rejeita com o erro do servidor, que aparece junto
   * ao campo que ele indicar.
   */
  onRegistar: (campos: CamposDaProcura) => Promise<unknown>;
  /** Um erro de um campo de quem usa o formulário (ex.: `lojaId`), para mostrar lá. */
  onErroDeOutroCampo?: (campo: string, mensagem: string) => void;
}

/**
 * Os campos de um pedido de procura, os mesmos no POS e no CRM (plano §4.17, F2.3):
 * o artigo (do catálogo ou texto livre), a quantidade e a unidade, a causa e o pedido de
 * aviso. Valida o que o servidor também valida, para o erro aparecer antes de enviar.
 */
export function FormularioProcura({
  comCliente,
  podeEscolherCausa,
  aRegistar,
  textoBotao,
  lojaId,
  antes,
  onRegistar,
  onErroDeOutroCampo,
}: Props) {
  const { t } = useTranslation('crm');
  const [artigo, setArtigo] = useState<ValorDoArtigo>({ texto: '', artigo: null });
  const [quantidade, setQuantidade] = useState('1');
  const [unidade, setUnidade] = useState('');
  const [causaId, setCausaId] = useState('');
  const [avisar, setAvisar] = useState(false);
  const [observacao, setObservacao] = useState('');
  const [erros, setErros] = useState<Partial<Record<CampoDoFormulario, string>>>({});
  const [erroGeral, setErroGeral] = useState<string | null>(null);
  const { data: causas = [] } = useMotivosCrm({ tipo: 'PROCURA' }, podeEscolherCausa);

  const limpar = (campo: CampoDoFormulario) =>
    setErros((e) => (e[campo] ? { ...e, [campo]: undefined } : e));

  const submeter = (e: FormEvent) => {
    e.preventDefault();
    setErroGeral(null);

    const nome = artigo.texto.trim();
    const qtd = Number(quantidade.replace(',', '.'));
    const problemas: Partial<Record<CampoDoFormulario, string>> = {};
    if (!nome && !artigo.artigo) problemas.nomeProduto = t('procura.form.artigo_obrigatorio');
    if (!Number.isFinite(qtd) || qtd <= 0) problemas.quantidade = t('procura.form.quantidade_invalida');
    if (avisar && !comCliente) problemas.avisarQuandoDisponivel = t('procura.form.aviso_sem_cliente');
    if (Object.keys(problemas).length > 0) {
      setErros(problemas);
      return;
    }

    onRegistar({
      nomeProduto: nome || undefined,
      produtoId: artigo.artigo?.id,
      quantidade: qtd,
      unidade: unidade.trim() || undefined,
      causaId: causaId || undefined,
      avisarQuandoDisponivel: avisar && comCliente,
      observacao: observacao.trim() || undefined,
    }).catch((erro: unknown) => {
      const mensagem = mensagemDeErro(erro, t('procura.form.erro_registar'));
      const campo = (erro as { response?: { data?: { campo?: unknown } } })?.response?.data?.campo;
      if (typeof campo === 'string' && CAMPOS.includes(campo)) {
        setErros((atual) => ({ ...atual, [campo]: mensagem }));
      } else if (typeof campo === 'string' && onErroDeOutroCampo) {
        onErroDeOutroCampo(campo, mensagem);
      } else {
        setErroGeral(mensagem);
      }
    });
  };

  const erro = (campo: CampoDoFormulario) =>
    erros[campo] ? <p className="mt-1 text-xs text-rose-600">{erros[campo]}</p> : null;

  return (
    <form onSubmit={submeter} className="space-y-4 p-5" noValidate>
      {antes}

      <div>
        <label htmlFor="procura-artigo" className="mb-1 block text-sm font-medium text-slate-700">
          {t('procura.form.artigo')}
        </label>
        <EscolherArtigo
          id="procura-artigo"
          autoFocus
          lojaId={lojaId}
          valor={artigo}
          invalido={!!erros.nomeProduto || !!erros.produtoId}
          placeholder={t('procura.form.artigo_exemplo')}
          onChange={(valor) => {
            setArtigo(valor);
            limpar('nomeProduto');
            limpar('produtoId');
          }}
        />
        {erro('nomeProduto') ?? erro('produtoId')}
        {!artigo.artigo && (
          <p className="mt-1 text-xs text-slate-400">{t('procura.form.artigo_ajuda')}</p>
        )}
      </div>

      <div className="grid grid-cols-2 gap-3">
        <div>
          <label htmlFor="procura-quantidade" className="mb-1 block text-sm font-medium text-slate-700">
            {t('procura.form.quantidade')}
          </label>
          <input
            id="procura-quantidade"
            inputMode="decimal"
            value={quantidade}
            onChange={(e) => {
              setQuantidade(e.target.value);
              limpar('quantidade');
            }}
            className={cn(ENTRADA, erros.quantidade ? 'border-rose-400' : 'border-slate-300')}
          />
          {erro('quantidade')}
        </div>
        <div>
          <label htmlFor="procura-unidade" className="mb-1 block text-sm font-medium text-slate-700">
            {t('procura.form.unidade')}
          </label>
          <input
            id="procura-unidade"
            value={unidade}
            maxLength={10}
            onChange={(e) => {
              setUnidade(e.target.value);
              limpar('unidade');
            }}
            placeholder={artigo.artigo?.unidadeMedida ?? 'UN'}
            className={cn(ENTRADA, erros.unidade ? 'border-rose-400' : 'border-slate-300')}
          />
          {erro('unidade')}
        </div>
      </div>

      {podeEscolherCausa && (
        <div>
          <label htmlFor="procura-causa" className="mb-1 block text-sm font-medium text-slate-700">
            {t('procura.form.causa')}
          </label>
          <select
            id="procura-causa"
            value={causaId}
            onChange={(e) => {
              setCausaId(e.target.value);
              limpar('causaId');
            }}
            className={cn(ENTRADA, 'bg-white', erros.causaId ? 'border-rose-400' : 'border-slate-300')}
          >
            <option value="">{t('procura.form.causa_automatica')}</option>
            {causas.map((causa) => (
              <option key={causa.id} value={causa.id}>
                {nomeDoMotivo(causa, t)}
              </option>
            ))}
          </select>
          {erro('causaId')}
        </div>
      )}

      <div>
        <label
          className={cn(
            'flex items-start gap-2 text-sm',
            comCliente ? 'cursor-pointer text-slate-700' : 'cursor-not-allowed text-slate-400',
          )}
        >
          <input
            type="checkbox"
            checked={avisar && comCliente}
            disabled={!comCliente}
            onChange={(e) => {
              setAvisar(e.target.checked);
              limpar('avisarQuandoDisponivel');
            }}
            className="mt-0.5 h-4 w-4 rounded border-slate-300 text-blue-600 focus:ring-blue-500"
          />
          <span>
            {t('procura.form.avisar')}
            {!comCliente && (
              <span className="block text-xs">{t('procura.form.avisar_sem_cliente')}</span>
            )}
          </span>
        </label>
        {erro('avisarQuandoDisponivel')}
      </div>

      <div>
        <label htmlFor="procura-observacao" className="mb-1 block text-sm font-medium text-slate-700">
          {t('procura.form.observacao')}
        </label>
        <input
          id="procura-observacao"
          value={observacao}
          maxLength={500}
          onChange={(e) => {
            setObservacao(e.target.value);
            limpar('observacao');
          }}
          placeholder={t('procura.form.observacao_exemplo')}
          className={cn(ENTRADA, erros.observacao ? 'border-rose-400' : 'border-slate-300')}
        />
        {erro('observacao')}
      </div>

      {erroGeral && (
        <p role="alert" className="rounded-lg bg-rose-50 px-3 py-2 text-sm text-rose-700">
          {erroGeral}
        </p>
      )}

      <button
        type="submit"
        disabled={aRegistar}
        className="w-full rounded-xl bg-blue-600 py-3 text-sm font-bold text-white transition-colors hover:bg-blue-700 disabled:opacity-50"
      >
        {aRegistar ? t('procura.form.a_registar') : textoBotao}
      </button>
    </form>
  );
}
