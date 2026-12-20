import { useId, useMemo, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { useQuery } from '@tanstack/react-query';
import toast from 'react-hot-toast';
import { Briefcase, KeyRound, Loader2, UserPlus, X } from 'lucide-react';
import { usePerfis } from '@/features/permissoes';
import { getLojas } from '@/features/lojas/api/lojas.api';
import {
  useActualizarFuncionario,
  useCriarFuncionario,
  useDarAcessoAoSistema,
  useFuncionarios,
} from '../hooks/useFuncionarios';

const campo =
  'w-full rounded-xl border border-slate-200 px-4 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-300';
const rotulo = 'mb-1 block text-sm font-medium text-slate-700';
const EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

function Moldura({
  titulo,
  icone: Icone,
  aGuardar,
  textoGuardar,
  onClose,
  onSubmit,
  children,
}: {
  titulo: string;
  icone: React.ElementType;
  aGuardar: boolean;
  textoGuardar: string;
  onClose: () => void;
  onSubmit: (e: React.FormEvent) => void;
  children: React.ReactNode;
}) {
  const { t } = useTranslation('rh');
  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/50 p-4 backdrop-blur-sm">
      <form
        onSubmit={onSubmit}
        className="flex max-h-[90vh] w-full max-w-lg flex-col overflow-hidden rounded-2xl bg-white shadow-2xl"
      >
        <div className="flex items-center justify-between border-b border-slate-100 p-6">
          <div className="flex items-center gap-3">
            <div className="rounded-lg bg-indigo-100 p-2">
              <Icone className="h-5 w-5 text-indigo-600" />
            </div>
            <h2 className="text-lg font-bold text-slate-900">{titulo}</h2>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label={t('funcionario.cancelar')}
            className="rounded-lg p-2 text-slate-400 hover:bg-slate-100 hover:text-slate-600"
          >
            <X size={20} />
          </button>
        </div>
        <div className="space-y-4 overflow-y-auto p-6">{children}</div>
        <div className="flex justify-end gap-3 border-t border-slate-100 bg-slate-50 p-6">
          <button
            type="button"
            onClick={onClose}
            className="rounded-xl px-5 py-2.5 text-sm font-medium text-slate-600 hover:bg-slate-100"
          >
            {t('funcionario.cancelar')}
          </button>
          <button
            type="submit"
            disabled={aGuardar}
            className="flex items-center gap-2 rounded-xl bg-indigo-600 px-5 py-2.5 text-sm font-medium text-white hover:bg-indigo-700 disabled:opacity-50"
          >
            {aGuardar && <Loader2 size={16} className="animate-spin" />}
            {textoGuardar}
          </button>
        </div>
      </form>
    </div>
  );
}

/**
 * O cargo é texto livre (cada empresa tem os seus), mas sugere os que a empresa já usa —
 * para «Caixa» não aparecer também como «caixa» e «Operador de caixa».
 */
function CampoCargo({ valor, onChange }: { valor: string; onChange: (v: string) => void }) {
  const { t } = useTranslation('rh');
  const lista = useId();
  const { data: funcionarios = [] } = useFuncionarios();
  const sugestoes = useMemo(
    () =>
      [...new Set(funcionarios.map((f) => f.cargo?.trim()).filter((c): c is string => !!c))].sort(
        (a, b) => a.localeCompare(b),
      ),
    [funcionarios],
  );
  return (
    <div>
      <label className={rotulo}>{t('funcionario.cargo')}</label>
      <input
        type="text"
        value={valor}
        onChange={(e) => onChange(e.target.value)}
        placeholder={t('funcionario.cargo_exemplo')}
        list={lista}
        maxLength={80}
        className={campo}
      />
      <datalist id={lista}>
        {sugestoes.map((c) => (
          <option key={c} value={c} />
        ))}
      </datalist>
    </div>
  );
}

/**
 * A loja onde o funcionário trabalha. Decide onde contam os seus salários na rentabilidade
 * das lojas; sem loja, contam nos custos da sede. Só as lojas activas, mais a que ele já
 * tem — para uma loja fechada não desaparecer do formulário de quem ainda lá está.
 */
function CampoLoja({
  valor,
  onChange,
  lojaActual,
}: {
  valor: string;
  onChange: (v: string) => void;
  lojaActual?: string | null;
}) {
  const { t } = useTranslation('rh');
  const { data: lojas = [], isLoading } = useQuery<
    { id: string; nome: string; isActive?: boolean }[]
  >({ queryKey: ['lojas'], queryFn: getLojas });
  const visiveis = lojas.filter((l) => l.isActive !== false || l.id === lojaActual);

  return (
    <div>
      <label className={rotulo}>{t('funcionario.loja')}</label>
      <select
        value={valor}
        onChange={(e) => onChange(e.target.value)}
        disabled={isLoading}
        className={campo}
      >
        <option value="">{t('funcionario.sem_loja')}</option>
        {visiveis.map((l) => (
          <option key={l.id} value={l.id}>
            {l.nome}
          </option>
        ))}
      </select>
      <p className="mt-1 text-xs text-slate-500">{t('funcionario.loja_ajuda')}</p>
    </div>
  );
}

/** E-mail e perfil: o que quem vai usar o sistema precisa — na criação e ao dar acesso. */
function CamposDeAcesso({
  email,
  perfilId,
  onEmail,
  onPerfil,
}: {
  email: string;
  perfilId: string;
  onEmail: (v: string) => void;
  onPerfil: (v: string) => void;
}) {
  const { t } = useTranslation('rh');
  const { data: perfis = [], isLoading } = usePerfis();
  return (
    <>
      <div>
        <label className={rotulo}>{t('funcionario.email')}</label>
        <input
          type="email"
          value={email}
          onChange={(e) => onEmail(e.target.value)}
          placeholder="nome@empresa.co.mz"
          className={campo}
        />
      </div>
      <div>
        <label className={rotulo}>{t('funcionario.perfil')}</label>
        <select
          value={perfilId}
          onChange={(e) => onPerfil(e.target.value)}
          disabled={isLoading}
          className={campo}
        >
          <option value="">{t('funcionario.escolha_perfil')}</option>
          {perfis.map((p) => (
            <option key={p.id} value={p.id}>
              {p.nome}
            </option>
          ))}
        </select>
      </div>
      <p className="text-xs text-slate-500">{t('funcionario.ajuda_onboarding')}</p>
    </>
  );
}

/** O que falta para dar acesso, como chave de tradução; `null` se está tudo. */
function erroDeAcesso(email: string, perfilId: string) {
  if (!EMAIL.test(email.trim())) return 'funcionario.email_invalido' as const;
  if (!perfilId) return 'funcionario.indique_perfil' as const;
  return null;
}

/**
 * Adicionar um funcionário. Nem todos usam o sistema: sem acesso, fica só no RH (contratos,
 * salários, escalas e ponto por biometria); com acesso, segue o processo de entrada de um
 * utilizador — código e senha inicial por e-mail, com o perfil escolhido.
 */
export function NovoFuncionarioModal({ onClose }: { onClose: () => void }) {
  const { t } = useTranslation('rh');
  const criar = useCriarFuncionario();
  const [nome, setNome] = useState('');
  const [bi, setBi] = useState('');
  const [nuit, setNuit] = useState('');
  const [telefone, setTelefone] = useState('');
  const [cargo, setCargo] = useState('');
  const [lojaId, setLojaId] = useState('');
  const [acessoSistema, setAcessoSistema] = useState(false);
  const [email, setEmail] = useState('');
  const [perfilId, setPerfilId] = useState('');

  const submeter = (e: React.FormEvent) => {
    e.preventDefault();
    if (!nome.trim()) return toast.error(t('funcionario.indique_nome'));
    if (!cargo.trim()) return toast.error(t('funcionario.indique_cargo'));
    const erro = acessoSistema ? erroDeAcesso(email, perfilId) : null;
    if (erro) return toast.error(t(erro));

    criar.mutate(
      {
        nome: nome.trim(),
        bi: bi.trim() || undefined,
        nuit: nuit.trim() || undefined,
        telefone: telefone.trim() || undefined,
        cargo: cargo.trim(),
        lojaId: lojaId || undefined,
        acessoSistema,
        ...(acessoSistema ? { email: email.trim(), perfilId } : {}),
      },
      { onSuccess: onClose },
    );
  };

  return (
    <Moldura
      titulo={t('funcionario.titulo_novo')}
      icone={UserPlus}
      aGuardar={criar.isPending}
      textoGuardar={t('funcionario.adicionar')}
      onClose={onClose}
      onSubmit={submeter}
    >
      <div>
        <label className={rotulo}>{t('funcionario.nome')}</label>
        <input
          type="text"
          value={nome}
          onChange={(e) => setNome(e.target.value)}
          className={campo}
        />
      </div>
      <CampoCargo valor={cargo} onChange={setCargo} />
      <CampoLoja valor={lojaId} onChange={setLojaId} />
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
        <div>
          <label className={rotulo}>{t('funcionario.bi')}</label>
          <input type="text" value={bi} onChange={(e) => setBi(e.target.value)} className={campo} />
        </div>
        <div>
          <label className={rotulo}>{t('funcionario.nuit')}</label>
          <input
            type="text"
            value={nuit}
            onChange={(e) => setNuit(e.target.value)}
            className={campo}
          />
        </div>
        <div>
          <label className={rotulo}>{t('funcionario.telefone')}</label>
          <input
            type="tel"
            value={telefone}
            onChange={(e) => setTelefone(e.target.value)}
            className={campo}
          />
        </div>
      </div>

      <fieldset className="rounded-xl border border-slate-200 p-4">
        <legend className="px-1 text-sm font-medium text-slate-700">
          {t('funcionario.vai_usar_sistema')}
        </legend>
        <div className="flex gap-4">
          {[false, true].map((valor) => (
            <label
              key={String(valor)}
              className="flex cursor-pointer items-center gap-2 text-sm text-slate-700"
            >
              <input
                type="radio"
                name="acesso-sistema"
                checked={acessoSistema === valor}
                onChange={() => setAcessoSistema(valor)}
                className="text-indigo-600 focus:ring-indigo-500"
              />
              {valor ? t('funcionario.sim') : t('funcionario.nao')}
            </label>
          ))}
        </div>
        <p className="mt-2 text-xs text-slate-500">
          {acessoSistema ? t('funcionario.com_acesso_ajuda') : t('funcionario.sem_acesso_ajuda')}
        </p>
      </fieldset>

      {acessoSistema && (
        <CamposDeAcesso
          email={email}
          perfilId={perfilId}
          onEmail={setEmail}
          onPerfil={setPerfilId}
        />
      )}
    </Moldura>
  );
}

/** Dar acesso ao sistema a um funcionário que só existia no RH. */
export function DarAcessoModal({
  funcionario,
  onClose,
}: {
  funcionario: { id: string; nome: string };
  onClose: () => void;
}) {
  const { t } = useTranslation('rh');
  const darAcesso = useDarAcessoAoSistema();
  const [email, setEmail] = useState('');
  const [perfilId, setPerfilId] = useState('');

  const submeter = (e: React.FormEvent) => {
    e.preventDefault();
    const erro = erroDeAcesso(email, perfilId);
    if (erro) return toast.error(t(erro));
    darAcesso.mutate({ id: funcionario.id, email: email.trim(), perfilId }, { onSuccess: onClose });
  };

  return (
    <Moldura
      titulo={t('funcionario.titulo_acesso', { nome: funcionario.nome })}
      icone={KeyRound}
      aGuardar={darAcesso.isPending}
      textoGuardar={t('funcionario.dar_acesso')}
      onClose={onClose}
      onSubmit={submeter}
    >
      <CamposDeAcesso email={email} perfilId={perfilId} onEmail={setEmail} onPerfil={setPerfilId} />
    </Moldura>
  );
}

/** Corrigir o cargo ou a loja de um funcionário. Um contrato novo também actualiza o cargo. */
export function EditarFuncionarioModal({
  funcionario,
  onClose,
}: {
  funcionario: {
    id: string;
    nome: string;
    cargo: string | null;
    loja: { id: string; nome: string } | null;
  };
  onClose: () => void;
}) {
  const { t } = useTranslation('rh');
  const actualizar = useActualizarFuncionario();
  const [cargo, setCargo] = useState(funcionario.cargo ?? '');
  const [lojaId, setLojaId] = useState(funcionario.loja?.id ?? '');

  const submeter = (e: React.FormEvent) => {
    e.preventDefault();
    if (!cargo.trim()) return toast.error(t('funcionario.indique_cargo'));
    actualizar.mutate(
      { id: funcionario.id, cargo: cargo.trim(), lojaId: lojaId || null },
      { onSuccess: onClose },
    );
  };

  return (
    <Moldura
      titulo={t('funcionario.titulo_cargo', { nome: funcionario.nome })}
      icone={Briefcase}
      aGuardar={actualizar.isPending}
      textoGuardar={t('funcionario.guardar')}
      onClose={onClose}
      onSubmit={submeter}
    >
      <CampoCargo valor={cargo} onChange={setCargo} />
      <p className="text-xs text-slate-500">{t('funcionario.cargo_ajuda')}</p>
      <CampoLoja valor={lojaId} onChange={setLojaId} lojaActual={funcionario.loja?.id} />
    </Moldura>
  );
}
