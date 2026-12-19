import { useState, type FormEvent, type KeyboardEvent, type ReactNode } from 'react';
import { useQuery, useQueryClient } from '@tanstack/react-query';
import { AlertTriangle, ChevronDown, X } from 'lucide-react';
import { useTranslation } from 'react-i18next';
import { getUsers } from '@/features/users';
import { getLojas } from '@/features/lojas/api/lojas.api';
import { usePermissions } from '@/features/auth';
import { useDebounce } from '@/shared/hooks';
import { cn, mensagemDeErro } from '@/shared/utils';
import { useCreateCliente, useSugestoesCliente, useUpdateCliente } from '../hooks/useClientes';
import {
  CANAIS_COMERCIAIS,
  TIPOS_CLIENTE,
  obterCliente,
  type CampoSugeridoCliente,
  type CanalComercial,
  type Cliente,
  type ClienteCoincidente,
  type TipoCliente,
} from '../api/clientes.api';
import { duplicadosDoErro } from '../domain/duplicados';
import { AvisoDuplicados } from './AvisoDuplicados';
import {
  eCampoDoFormulario,
  formularioDoCliente,
  juntarEtiqueta,
  payloadDoFormulario,
  problemaDoFormulario,
  temDadosComerciais,
  type CampoFormularioCliente,
  type ClienteEditavel,
  type FormularioCliente,
} from '../domain/formulario-cliente';

const ENTRADA =
  'w-full rounded-lg border px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-slate-900';

const BASICOS: CampoFormularioCliente[] = ['nome', 'telefone', 'email', 'nuit'];

/** Os campos por onde se procuram duplicados: mudá-los torna o aviso antigo inválido. */
const CONTACTOS: CampoFormularioCliente[] = ['telefone', 'email', 'nuit'];

/** Um campo com rótulo, e por baixo o erro ou a ajuda. */
function Campo({
  id,
  rotulo,
  erro,
  ajuda,
  children,
}: {
  id: string;
  rotulo: string;
  erro?: string;
  ajuda?: string;
  children: ReactNode;
}) {
  return (
    <div>
      <label htmlFor={id} className="mb-1 block text-sm font-medium text-slate-700">
        {rotulo}
      </label>
      {children}
      {erro ? (
        <p id={`${id}-erro`} className="mt-1 text-xs text-rose-600">
          {erro}
        </p>
      ) : (
        ajuda && <p className="mt-1 text-xs text-slate-400">{ajuda}</p>
      )}
    </div>
  );
}

/**
 * Texto livre com os valores que a empresa já usa como sugestão (plano §4.17, F1.2): sem
 * isto, «Polana», «polana» e «Polana Cimento» viravam três zonas.
 */
function TextoComSugestoes({
  id,
  campo,
  valor,
  onChange,
  placeholder,
  invalido,
}: {
  id: string;
  campo: CampoSugeridoCliente;
  valor: string;
  onChange: (valor: string) => void;
  placeholder?: string;
  invalido?: boolean;
}) {
  const termo = useDebounce(valor.trim(), 300);
  const { data: sugestoes = [] } = useSugestoesCliente(campo, termo);
  return (
    <>
      <input
        id={id}
        list={`${id}-sugestoes`}
        value={valor}
        onChange={(e) => onChange(e.target.value)}
        placeholder={placeholder}
        autoComplete="off"
        aria-invalid={invalido}
        className={cn(ENTRADA, invalido ? 'border-rose-400' : 'border-slate-300')}
      />
      <datalist id={`${id}-sugestoes`}>
        {sugestoes
          .filter((s) => s !== valor)
          .map((s) => (
            <option key={s} value={s} />
          ))}
      </datalist>
    </>
  );
}

/** As etiquetas: escreve-se e carrega-se em Enter; as já usadas na empresa aparecem como sugestão. */
function CampoEtiquetas({
  id,
  etiquetas,
  onChange,
}: {
  id: string;
  etiquetas: string[];
  onChange: (etiquetas: string[]) => void;
}) {
  const { t } = useTranslation('crm');
  const [texto, setTexto] = useState('');
  const termo = useDebounce(texto.trim(), 300);
  const { data: sugestoes = [] } = useSugestoesCliente('etiquetas', termo);

  const juntar = () => {
    if (!texto.trim()) return;
    onChange(juntarEtiqueta(etiquetas, texto));
    setTexto('');
  };

  const teclas = (e: KeyboardEvent<HTMLInputElement>) => {
    // Enter juntaria a etiqueta e gravaria o formulário de uma vez.
    if (e.key === 'Enter' || e.key === ',') {
      e.preventDefault();
      juntar();
    } else if (e.key === 'Backspace' && !texto && etiquetas.length > 0) {
      onChange(etiquetas.slice(0, -1));
    }
  };

  const jaTem = new Set(etiquetas.map((e) => e.toLocaleLowerCase('pt')));

  return (
    <div className="rounded-lg border border-slate-300 px-2 py-1.5 focus-within:ring-2 focus-within:ring-slate-900">
      <div className="flex flex-wrap items-center gap-1.5">
        {etiquetas.map((etiqueta) => (
          <span
            key={etiqueta}
            className="flex items-center gap-1 rounded-md bg-slate-100 px-2 py-0.5 text-xs font-medium text-slate-700"
          >
            {etiqueta}
            <button
              type="button"
              onClick={() => onChange(etiquetas.filter((e) => e !== etiqueta))}
              className="text-slate-400 hover:text-slate-700"
              aria-label={t('clientes.form.etiqueta_remover', { etiqueta })}
            >
              <X size={12} />
            </button>
          </span>
        ))}
        <input
          id={id}
          list={`${id}-sugestoes`}
          value={texto}
          onChange={(e) => setTexto(e.target.value)}
          onKeyDown={teclas}
          // O que ficou escrito sem Enter também conta, para não se perder ao gravar.
          onBlur={juntar}
          autoComplete="off"
          className="min-w-[8rem] flex-1 border-0 px-1 py-0.5 text-sm focus:outline-none"
        />
        <datalist id={`${id}-sugestoes`}>
          {sugestoes
            .filter((s) => !jaTem.has(s.toLocaleLowerCase('pt')))
            .map((s) => (
              <option key={s} value={s} />
            ))}
        </datalist>
      </div>
    </div>
  );
}

/**
 * Criar ou editar um cliente (plano §4.17, F1.1/F1.2).
 *
 * - Basta o nome **ou** o telefone; os dados comerciais ficam em «Mais dados», opcionais.
 * - Os erros do servidor aparecem junto ao campo, e o que foi escrito nunca se perde: o
 *   formulário só fecha quando grava.
 * - Se outra pessoa gravou entretanto (409), diz-se — e escolhe-se entre gravar por cima
 *   ou ver a versão actual, em vez de apagar em silêncio o que a outra gravou.
 * - Ao criar, se já há clientes com o mesmo telefone, e-mail ou NUIT (F1.3), mostram-se:
 *   abre-se a ficha do que existe, ou cria-se mesmo assim com um motivo.
 *
 * Serve a lista de clientes e a ficha (Visão 360), que passam o cliente na forma que têm.
 */
export function ClienteFormModal({
  cliente,
  onClose,
  onGuardado,
  onVerCliente,
}: {
  cliente?: ClienteEditavel | null;
  onClose: () => void;
  onGuardado?: (cliente: Cliente) => void;
  /** Abrir a ficha de um cliente que já existe (no aviso de duplicados). */
  onVerCliente?: (id: string) => void;
}) {
  const { t } = useTranslation('crm');
  const { hasPermission } = usePermissions();
  const queryClient = useQueryClient();

  const [form, setForm] = useState<FormularioCliente>(() => formularioDoCliente(cliente));
  const [maisDados, setMaisDados] = useState(() => temDadosComerciais(formularioDoCliente(cliente)));
  const [erros, setErros] = useState<Partial<Record<CampoFormularioCliente, string>>>({});
  const [erroGeral, setErroGeral] = useState<string | null>(null);
  const [conflito, setConflito] = useState(false);
  const [duplicados, setDuplicados] = useState<ClienteCoincidente[] | null>(null);
  const [erroMotivo, setErroMotivo] = useState<string | undefined>();

  const criar = useCreateCliente({ avisarErros: false });
  const actualizar = useUpdateCliente({ avisarErros: false });
  const [aVerificar, setAVerificar] = useState(false);
  const aGravar = criar.isPending || actualizar.isPending || aVerificar;

  // A loja e o responsável só se escolhem de uma lista a quem a pode ver; os outros veem
  // o valor actual, sem o poder trocar.
  const podeListarLojas = hasPermission('read', 'lojas');
  const podeListarUtilizadores = hasPermission('read', 'users');
  const { data: lojas = [] } = useQuery({
    queryKey: ['lojas'],
    queryFn: getLojas,
    enabled: maisDados && podeListarLojas,
  });
  const { data: utilizadores = [] } = useQuery({
    queryKey: ['users'],
    queryFn: getUsers,
    enabled: maisDados && podeListarUtilizadores,
  });

  const muda = <K extends CampoFormularioCliente>(campo: K, valor: FormularioCliente[K]) => {
    setForm((f) => ({ ...f, [campo]: valor }));
    setErros((e) => (e[campo] ? { ...e, [campo]: undefined } : e));
    if (CONTACTOS.includes(campo)) setDuplicados(null);
  };

  const tratarErro = (erro: unknown) => {
    const resposta = (
      erro as { response?: { status?: number; data?: { codigo?: string; campo?: unknown } } }
    )?.response;
    if (resposta?.status === 409 && resposta.data?.codigo === 'crm.conflito_versao') {
      setConflito(true);
      return;
    }
    const lista = duplicadosDoErro(erro);
    if (lista && lista.length > 0) {
      setDuplicados(lista);
      return;
    }
    const mensagem = mensagemDeErro(erro, t('clientes.form.erro_gravar'));
    const campo = resposta?.data?.campo;
    if (campo === 'motivoDuplicado') {
      setErroMotivo(mensagem);
    } else if (eCampoDoFormulario(campo)) {
      setErros((e) => ({ ...e, [campo]: mensagem }));
      if (!BASICOS.includes(campo)) setMaisDados(true);
    } else {
      setErroGeral(mensagem);
    }
  };

  const gravar = (
    versao = cliente?.versao,
    duplicado?: { confirmarDuplicado: true; motivoDuplicado: string },
  ) => {
    setErroGeral(null);
    setErroMotivo(undefined);
    const problema = problemaDoFormulario(form, cliente?.telefone);
    if (problema) {
      setErros({ [problema.campo]: t(`clientes.form.${problema.chave}`) });
      return;
    }
    const quando = {
      onSuccess: (guardado: Cliente) => {
        onGuardado?.(guardado);
        onClose();
      },
      onError: tratarErro,
    };
    if (cliente && versao !== undefined) {
      actualizar.mutate({ id: cliente.id, data: payloadDoFormulario(form, versao) }, quando);
    } else {
      criar.mutate({ ...payloadDoFormulario(form), ...duplicado }, quando);
    }
  };

  const submeter = (e: FormEvent) => {
    e.preventDefault();
    gravar();
  };

  /** Grava o que está no ecrã sobre a versão que outra pessoa acabou de gravar. */
  const gravarPorCima = async () => {
    if (!cliente) return;
    setAVerificar(true);
    try {
      const actual = await obterCliente(cliente.id);
      setConflito(false);
      gravar(actual.versao);
    } catch (erro) {
      tratarErro(erro);
    } finally {
      setAVerificar(false);
    }
  };

  const verVersaoActual = () => {
    if (cliente) {
      queryClient.invalidateQueries({ queryKey: ['clientes'] });
      queryClient.invalidateQueries({ queryKey: ['cliente-360', cliente.id] });
    }
    onClose();
  };

  const entrada = (campo: CampoFormularioCliente) =>
    cn(ENTRADA, erros[campo] ? 'border-rose-400' : 'border-slate-300');

  // A loja ou o responsável actuais podem já não estar na lista (loja fechada, pessoa
  // desactivada): continuam como opção, para o campo não parecer vazio.
  const opcoesLojas = (lojas as Array<{ id: string; nome: string }>).map((l) => ({
    id: l.id,
    nome: l.nome,
  }));
  if (cliente?.lojaOrigem && !opcoesLojas.some((l) => l.id === cliente.lojaOrigem?.id)) {
    opcoesLojas.push(cliente.lojaOrigem);
  }
  const opcoesUtilizadores = utilizadores
    .filter((u) => u.isActive)
    .map((u) => ({ id: u.id, nome: u.name }));
  if (
    cliente?.responsavel &&
    !opcoesUtilizadores.some((u) => u.id === cliente.responsavel?.id)
  ) {
    opcoesUtilizadores.push(cliente.responsavel);
  }

  return (
    <div className="fixed inset-0 z-50 flex items-start justify-center bg-black/50 p-4 pt-[5vh] backdrop-blur-sm">
      <div className="flex max-h-[90vh] w-full max-w-lg flex-col overflow-hidden rounded-2xl bg-white shadow-2xl">
        <div className="flex shrink-0 items-center justify-between border-b border-slate-100 p-5">
          <h2 className="text-lg font-bold text-slate-900">
            {cliente ? t('clientes.editar_cliente') : t('clientes.novo_cliente')}
          </h2>
          <button
            type="button"
            onClick={onClose}
            className="rounded-lg p-1.5 text-slate-400 hover:bg-slate-100"
            aria-label={t('comum.cancelar')}
          >
            <X size={18} />
          </button>
        </div>

        <form onSubmit={submeter} className="flex min-h-0 flex-1 flex-col">
          <div className="flex-1 space-y-4 overflow-y-auto p-5">
            {conflito && (
              <div className="rounded-xl border border-amber-200 bg-amber-50 p-3 text-sm" role="alert">
                <p className="flex items-center gap-2 font-semibold text-amber-800">
                  <AlertTriangle size={16} /> {t('clientes.form.conflito_titulo')}
                </p>
                <p className="mt-1 text-amber-700">{t('clientes.form.conflito_texto')}</p>
                <div className="mt-3 flex flex-wrap gap-2">
                  <button
                    type="button"
                    onClick={gravarPorCima}
                    disabled={aGravar}
                    className="rounded-lg bg-amber-600 px-3 py-1.5 text-xs font-semibold text-white hover:bg-amber-700 disabled:opacity-50"
                  >
                    {t('clientes.form.conflito_gravar_por_cima')}
                  </button>
                  <button
                    type="button"
                    onClick={verVersaoActual}
                    className="rounded-lg border border-amber-300 px-3 py-1.5 text-xs font-semibold text-amber-800 hover:bg-amber-100"
                  >
                    {t('clientes.form.conflito_ver_actual')}
                  </button>
                </div>
              </div>
            )}

            {duplicados && duplicados.length > 0 && (
              <AvisoDuplicados
                duplicados={duplicados}
                rotuloAccao={onVerCliente ? t('clientes.duplicados.ver_ficha') : undefined}
                onAccao={
                  onVerCliente
                    ? (id) => {
                        onVerCliente(id);
                        onClose();
                      }
                    : undefined
                }
                onCriarMesmoAssim={(motivo) =>
                  gravar(undefined, { confirmarDuplicado: true, motivoDuplicado: motivo })
                }
                aGravar={aGravar}
                erroMotivo={erroMotivo}
              />
            )}

            {erroGeral && (
              <p className="rounded-lg border border-rose-200 bg-rose-50 px-3 py-2 text-sm text-rose-700" role="alert">
                {erroGeral}
              </p>
            )}

            <Campo
              id="cliente-nome"
              rotulo={t('clientes.campo_nome')}
              erro={erros.nome}
              ajuda={t('clientes.form.nome_ou_telefone')}
            >
              <input
                id="cliente-nome"
                autoFocus
                value={form.nome}
                onChange={(e) => muda('nome', e.target.value)}
                placeholder={t('clientes.exemplo_nome')}
                aria-invalid={!!erros.nome}
                className={entrada('nome')}
              />
            </Campo>
            <Campo id="cliente-telefone" rotulo={t('clientes.campo_telefone')} erro={erros.telefone}>
              <input
                id="cliente-telefone"
                type="tel"
                inputMode="tel"
                value={form.telefone}
                onChange={(e) => muda('telefone', e.target.value)}
                placeholder="+258 84 000 0000"
                aria-invalid={!!erros.telefone}
                className={entrada('telefone')}
              />
            </Campo>
            <Campo id="cliente-email" rotulo={t('clientes.campo_email')} erro={erros.email}>
              <input
                id="cliente-email"
                type="email"
                value={form.email}
                onChange={(e) => muda('email', e.target.value)}
                placeholder={t('clientes.exemplo_email')}
                aria-invalid={!!erros.email}
                className={entrada('email')}
              />
            </Campo>
            <Campo id="cliente-nuit" rotulo={t('clientes.campo_nuit')} erro={erros.nuit}>
              <input
                id="cliente-nuit"
                value={form.nuit}
                onChange={(e) => muda('nuit', e.target.value)}
                placeholder="000000000"
                aria-invalid={!!erros.nuit}
                className={entrada('nuit')}
              />
            </Campo>

            <div className="rounded-xl border border-slate-200">
              <button
                type="button"
                onClick={() => setMaisDados((v) => !v)}
                aria-expanded={maisDados}
                className="flex w-full items-center justify-between px-4 py-3 text-left"
              >
                <span>
                  <span className="block text-sm font-semibold text-slate-800">
                    {t('clientes.form.mais_dados')}
                  </span>
                  <span className="block text-xs text-slate-500">{t('clientes.form.mais_dados_ajuda')}</span>
                </span>
                <ChevronDown
                  size={18}
                  className={cn('shrink-0 text-slate-400 transition-transform', maisDados && 'rotate-180')}
                />
              </button>

              {maisDados && (
                <div className="grid grid-cols-1 gap-4 border-t border-slate-100 p-4 sm:grid-cols-2">
                  <Campo id="cliente-tipo" rotulo={t('clientes.form.tipo')} erro={erros.tipo}>
                    <select
                      id="cliente-tipo"
                      value={form.tipo}
                      onChange={(e) => muda('tipo', e.target.value as TipoCliente | '')}
                      className={entrada('tipo')}
                    >
                      <option value="">{t('clientes.form.nenhum')}</option>
                      {TIPOS_CLIENTE.map((tipo) => (
                        <option key={tipo} value={tipo}>
                          {t(`clientes.tipo_cliente.${tipo}`)}
                        </option>
                      ))}
                    </select>
                  </Campo>
                  <Campo id="cliente-canal" rotulo={t('clientes.form.canal_origem')} erro={erros.canalOrigem}>
                    <select
                      id="cliente-canal"
                      value={form.canalOrigem}
                      onChange={(e) => muda('canalOrigem', e.target.value as CanalComercial | '')}
                      className={entrada('canalOrigem')}
                    >
                      <option value="">{t('clientes.form.nenhum')}</option>
                      {CANAIS_COMERCIAIS.map((canal) => (
                        <option key={canal} value={canal}>
                          {t(`clientes.canal_comercial.${canal}`)}
                        </option>
                      ))}
                    </select>
                  </Campo>
                  <div className="sm:col-span-2">
                    <Campo
                      id="cliente-referencia"
                      rotulo={t('clientes.form.referencia_origem')}
                      erro={erros.referenciaOrigem}
                    >
                      <input
                        id="cliente-referencia"
                        value={form.referenciaOrigem}
                        onChange={(e) => muda('referenciaOrigem', e.target.value)}
                        placeholder={t('clientes.form.referencia_exemplo')}
                        className={entrada('referenciaOrigem')}
                      />
                    </Campo>
                  </div>
                  <Campo id="cliente-zona" rotulo={t('clientes.form.zona')} erro={erros.zona}>
                    <TextoComSugestoes
                      id="cliente-zona"
                      campo="zona"
                      valor={form.zona}
                      onChange={(v) => muda('zona', v)}
                      invalido={!!erros.zona}
                    />
                  </Campo>
                  <Campo id="cliente-cidade" rotulo={t('clientes.form.cidade')} erro={erros.cidade}>
                    <TextoComSugestoes
                      id="cliente-cidade"
                      campo="cidade"
                      valor={form.cidade}
                      onChange={(v) => muda('cidade', v)}
                      invalido={!!erros.cidade}
                    />
                  </Campo>
                  <Campo id="cliente-pais" rotulo={t('clientes.form.pais')} erro={erros.pais}>
                    <input
                      id="cliente-pais"
                      value={form.pais}
                      onChange={(e) => muda('pais', e.target.value.toUpperCase())}
                      maxLength={2}
                      placeholder={t('clientes.form.pais_exemplo')}
                      className={entrada('pais')}
                    />
                  </Campo>
                  <Campo
                    id="cliente-perfil"
                    rotulo={t('clientes.form.perfil_comercial')}
                    erro={erros.perfilComercial}
                  >
                    <TextoComSugestoes
                      id="cliente-perfil"
                      campo="perfilComercial"
                      valor={form.perfilComercial}
                      onChange={(v) => muda('perfilComercial', v)}
                      placeholder={t('clientes.form.perfil_exemplo')}
                      invalido={!!erros.perfilComercial}
                    />
                  </Campo>
                  <Campo
                    id="cliente-loja"
                    rotulo={t('clientes.form.loja_origem')}
                    erro={erros.lojaOrigemId}
                    ajuda={podeListarLojas ? undefined : t('clientes.form.sem_permissao_mudar')}
                  >
                    {podeListarLojas ? (
                      <select
                        id="cliente-loja"
                        value={form.lojaOrigemId}
                        onChange={(e) => muda('lojaOrigemId', e.target.value)}
                        className={entrada('lojaOrigemId')}
                      >
                        <option value="">{t('clientes.form.nenhum')}</option>
                        {opcoesLojas.map((l) => (
                          <option key={l.id} value={l.id}>
                            {l.nome}
                          </option>
                        ))}
                      </select>
                    ) : (
                      <p id="cliente-loja" className="py-2 text-sm text-slate-700">
                        {cliente?.lojaOrigem?.nome ?? t('clientes.form.nenhum')}
                      </p>
                    )}
                  </Campo>
                  <Campo
                    id="cliente-responsavel"
                    rotulo={t('clientes.form.responsavel')}
                    erro={erros.responsavelId}
                    ajuda={podeListarUtilizadores ? undefined : t('clientes.form.sem_permissao_mudar')}
                  >
                    {podeListarUtilizadores ? (
                      <select
                        id="cliente-responsavel"
                        value={form.responsavelId}
                        onChange={(e) => muda('responsavelId', e.target.value)}
                        className={entrada('responsavelId')}
                      >
                        <option value="">{t('clientes.form.nenhum')}</option>
                        {opcoesUtilizadores.map((u) => (
                          <option key={u.id} value={u.id}>
                            {u.nome}
                          </option>
                        ))}
                      </select>
                    ) : (
                      <p id="cliente-responsavel" className="py-2 text-sm text-slate-700">
                        {cliente?.responsavel?.nome ?? t('clientes.form.nenhum')}
                      </p>
                    )}
                  </Campo>
                  <div className="sm:col-span-2">
                    <Campo
                      id="cliente-etiquetas"
                      rotulo={t('clientes.form.etiquetas')}
                      erro={erros.etiquetas}
                      ajuda={t('clientes.form.etiquetas_ajuda')}
                    >
                      <CampoEtiquetas
                        id="cliente-etiquetas"
                        etiquetas={form.etiquetas}
                        onChange={(v) => muda('etiquetas', v)}
                      />
                    </Campo>
                  </div>
                </div>
              )}
            </div>
          </div>

          <div className="flex shrink-0 gap-3 border-t border-slate-100 p-4">
            <button
              type="button"
              onClick={onClose}
              className="flex-1 rounded-lg border border-slate-200 px-4 py-2.5 text-sm font-medium text-slate-700 hover:bg-slate-50"
            >
              {t('comum.cancelar')}
            </button>
            <button
              type="submit"
              disabled={aGravar || conflito || !!duplicados?.length}
              className="flex-1 rounded-lg bg-slate-900 px-4 py-2.5 text-sm font-medium text-white hover:bg-slate-800 disabled:opacity-50"
            >
              {aGravar ? t('comum.a_guardar') : t('comum.guardar')}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
