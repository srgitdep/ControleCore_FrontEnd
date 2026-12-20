import { useState } from 'react';
import { useTranslation } from 'react-i18next';
import { Users, Search, Shield, UserCheck, UserX, Eye, UserPlus, KeyRound, Pencil } from 'lucide-react';
import { useFuncionarios } from '../hooks/useFuncionarios';
import type { Employee } from '../types';
import { EmployeeProfileDrawer } from '../components/EmployeeProfileDrawer';
import {
  DarAcessoModal,
  EditarFuncionarioModal,
  NovoFuncionarioModal,
} from '../components/FuncionarioModais';
import { TableScroll } from '@/shared/ui';
import { MenuExportar } from '@/shared/exportacao';

/** O cargo na empresa — não o papel técnico de login, que é coisa da página Utilizadores. */
function Cargo({ emp }: { emp: Employee }) {
  const { t } = useTranslation('rh');
  return emp.cargo ? (
    <span className="text-slate-700">{emp.cargo}</span>
  ) : (
    <span className="italic text-slate-400">{t('funcionario.sem_cargo')}</span>
  );
}

/** A loja onde trabalha, por baixo do cargo; sem loja, os salários contam na sede. */
function LojaDoFuncionario({ emp }: { emp: Employee }) {
  const { t } = useTranslation('rh');
  return (
    <span className="block text-xs text-slate-500">
      {emp.loja ? emp.loja.nome : t('funcionario.sem_loja')}
    </span>
  );
}

function SkeletonRow() {
  return (
    <tr className="animate-pulse">
      {[...Array(4)].map((_, i) => (
        <td key={i} className="px-6 py-4">
          <div className="h-4 bg-slate-200 rounded w-3/4" />
        </td>
      ))}
    </tr>
  );
}

/** O e-mail, ou — num funcionário que não usa o sistema — um selo a dizê-lo. */
function ContactoOuSemAcesso({ emp }: { emp: Employee }) {
  const { t } = useTranslation('rh');
  if (emp.acessoSistema && emp.email) return <>{emp.email}</>;
  return (
    <span className="inline-flex items-center rounded-full bg-slate-100 px-2 py-0.5 text-xs font-medium text-slate-600">
      {t('funcionario.sem_acesso')}
      {emp.telefone ? ` · ${emp.telefone}` : ''}
    </span>
  );
}

export function EmployeeListPage() {
  const { t } = useTranslation('rh');
  const { data: employees = [], isLoading, isError } = useFuncionarios();
  const [search, setSearch] = useState('');
  const [selectedEmployeeId, setSelectedEmployeeId] = useState<string | null>(null);
  const [aCriar, setACriar] = useState(false);
  const [aDarAcesso, setADarAcesso] = useState<Employee | null>(null);
  const [aEditarCargo, setAEditarCargo] = useState<Employee | null>(null);

  const termo = search.toLowerCase();
  const filtered = employees.filter(
    (e) =>
      e.nome.toLowerCase().includes(termo) ||
      (e.email ?? '').toLowerCase().includes(termo) ||
      (e.cargo ?? '').toLowerCase().includes(termo) ||
      (e.loja?.nome ?? '').toLowerCase().includes(termo) ||
      (e.telefone ?? '').includes(search),
  );

  return (
    // Sem padding próprio: esta página passou a ser um separador dentro do RH, e o
    // `AppLayout` já aplica `p-4 sm:p-6`. O `<h1>` passou a `<h2>` pela mesma razão —
    // o título da página é agora «Recursos Humanos», e dois `<h1>` são ambíguos.
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-3">
          <div className="p-2.5 bg-indigo-600 rounded-xl">
            <Users className="w-5 h-5 text-white" />
          </div>
          <div>
            <h2 className="text-xl font-semibold text-slate-900">{t('lista.titulo')}</h2>
            <p className="text-sm text-slate-500">
              {isLoading ? t('acoes.a_carregar') : t('lista.n_colaboradores', { count: employees.length })}
            </p>
          </div>
        </div>

        <div className="flex flex-wrap items-center justify-end gap-2">
          {/* Aviso de dados sensíveis ocultos */}
          <div className="hidden items-center gap-2 rounded-lg border border-slate-200 bg-slate-50 px-3 py-2 text-xs text-slate-500 md:flex">
            <Shield className="w-3.5 h-3.5 text-slate-400" />
            {t('lista.dados_sensiveis')}
          </div>
          <MenuExportar lista="funcionarios" titulo={t('lista.titulo')} filtros={{ search }} />
          <button
            id="btn-adicionar-funcionario"
            onClick={() => setACriar(true)}
            className="flex items-center gap-2 rounded-lg bg-indigo-600 px-4 py-2 text-sm font-semibold text-white transition-colors hover:bg-indigo-700"
          >
            <UserPlus className="h-4 w-4" />
            {t('funcionario.adicionar')}
          </button>
        </div>
      </div>

      {/* Search */}
      <div className="relative max-w-md">
        <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
        <input
          type="text"
          placeholder={t('lista.pesquisar')}
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          className="w-full pl-10 pr-4 py-2.5 text-sm border border-slate-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-indigo-300 focus:border-indigo-400 bg-white"
        />
      </div>

      {/* Error state */}
      {isError && (
        <div className="rounded-lg bg-red-50 border border-red-200 text-red-700 text-sm px-4 py-3">
          {t('lista.erro_carregar')}
        </div>
      )}

      {/* ── Cartões, em telemóvel ──────────────────────────────────────────────
          Cinco colunas com nome, email e dois badges não cabem em 343px (os 375 de um
          telemóvel menos o padding do layout). Deslizar na horizontal para ler um email
          é pior do que ler o registo inteiro de uma vez. */}
      <div className="space-y-2 sm:hidden">
        {isLoading ? (
          [...Array(4)].map((_, i) => (
            <div key={i} className="h-24 animate-pulse rounded-xl border border-slate-200 bg-white" />
          ))
        ) : filtered.length === 0 ? (
          <p className="rounded-xl border border-slate-200 bg-white px-4 py-12 text-center text-sm text-slate-400">
            {search ? t('lista.nenhum_para', { termo: search }) : t('lista.sem_funcionarios')}
          </p>
        ) : (
          filtered.map((emp) => (
            <div key={emp.id} className="space-y-1">
            <button
              type="button"
              onClick={() => setSelectedEmployeeId(emp.id)}
              className="flex w-full items-start gap-3 rounded-xl border border-l-[3px] border-slate-200 border-l-indigo-500 bg-white p-4 text-left transition-colors active:bg-slate-50"
            >
              <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-indigo-100 text-xs font-semibold text-indigo-600">
                {emp.nome.charAt(0).toUpperCase()}
              </div>

              <div className="min-w-0 flex-1">
                <p className="truncate font-semibold text-slate-800">{emp.nome}</p>
                {/* `break-all` porque um email longo sem espaços não envolve e alarga
                    o cartão para fora do ecrã. */}
                <p className="break-all text-xs text-slate-500">
                  <ContactoOuSemAcesso emp={emp} />
                </p>

                <div className="mt-2 flex flex-wrap items-center gap-2">
                  <span className="text-xs">
                    <Cargo emp={emp} />
                    {emp.loja && <span className="text-slate-500"> · {emp.loja.nome}</span>}
                  </span>
                  <span
                    className={`inline-flex items-center gap-1 text-xs font-medium ${
                      emp.isActive ? 'text-emerald-600' : 'text-slate-400'
                    }`}
                  >
                    {emp.isActive ? <UserCheck className="h-3 w-3" /> : <UserX className="h-3 w-3" />}
                    {emp.isActive ? t('lista.activo') : t('lista.inactivo')}
                  </span>
                </div>
              </div>

              <Eye className="mt-0.5 h-4 w-4 shrink-0 text-slate-300" />
            </button>
            {/* Fora do cartão: um botão dentro de outro não é HTML válido. */}
            <button
              type="button"
              onClick={() => setAEditarCargo(emp)}
              className="flex w-full items-center justify-center gap-2 rounded-lg border border-slate-200 bg-white px-3 py-2 text-xs font-semibold text-slate-600"
            >
              <Pencil className="h-3.5 w-3.5" />
              {t('funcionario.editar_cargo')}
            </button>
            {!emp.acessoSistema && (
              <button
                type="button"
                onClick={() => setADarAcesso(emp)}
                className="flex w-full items-center justify-center gap-2 rounded-lg border border-indigo-200 bg-indigo-50 px-3 py-2 text-xs font-semibold text-indigo-700"
              >
                <KeyRound className="h-3.5 w-3.5" />
                {t('funcionario.dar_acesso')}
              </button>
            )}
            </div>
          ))
        )}
      </div>

      {/* ── Tabela, a partir de sm ─────────────────────────────────────────── */}
      <div className="hidden overflow-hidden rounded-xl border border-slate-200 bg-white shadow-sm sm:block">
        <TableScroll>
        <table className="w-full text-sm">
          <thead>
            <tr className="border-b border-slate-100 bg-slate-50">
              <th className="px-6 py-3.5 text-left text-xs font-semibold text-slate-500 uppercase tracking-wide">
                {t('lista.col_nome')}
              </th>
              <th className="px-6 py-3.5 text-left text-xs font-semibold text-slate-500 uppercase tracking-wide">
                {t('lista.col_email')}
              </th>
              <th className="px-6 py-3.5 text-left text-xs font-semibold text-slate-500 uppercase tracking-wide">
                {t('lista.col_cargo')}
              </th>
              <th className="px-6 py-3.5 text-left text-xs font-semibold text-slate-500 uppercase tracking-wide">
                {t('lista.col_estado')}
              </th>
              <th className="px-6 py-3.5 text-right text-xs font-semibold text-slate-500 uppercase tracking-wide">
                {t('lista.col_acoes')}
              </th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100">
            {isLoading ? (
              [...Array(5)].map((_, i) => <SkeletonRow key={i} />)
            ) : filtered.length === 0 ? (
              <tr>
                {/* Cinco colunas, não quatro: com `colSpan` a menos, a mensagem de
                    lista vazia não ficava centrada na largura da tabela. */}
                <td colSpan={5} className="px-6 py-12 text-center text-slate-400 text-sm">
                  {search
                    ? t('lista.nenhum_para', { termo: search })
                    : t('lista.sem_funcionarios')}
                </td>
              </tr>
            ) : (
              filtered.map((emp) => (
                <tr
                  key={emp.id}
                  className="hover:bg-slate-50 transition-colors"
                >
                  <td className="px-6 py-4">
                    <div className="flex items-center gap-3">
                      <div className="w-8 h-8 rounded-full bg-indigo-100 flex items-center justify-center text-indigo-600 font-semibold text-xs shrink-0">
                        {emp.nome.charAt(0).toUpperCase()}
                      </div>
                      <span className="font-medium text-slate-800">{emp.nome}</span>
                    </div>
                  </td>
                  <td className="px-6 py-4 text-slate-500">
                    <ContactoOuSemAcesso emp={emp} />
                  </td>
                  <td className="px-6 py-4">
                    <Cargo emp={emp} />
                    <LojaDoFuncionario emp={emp} />
                  </td>
                  <td className="px-6 py-4">
                    <span
                      className={`inline-flex items-center gap-1.5 text-xs font-medium ${
                        emp.isActive ? 'text-emerald-600' : 'text-slate-400'
                      }`}
                    >
                      {emp.isActive ? (
                        <UserCheck className="w-3.5 h-3.5" />
                      ) : (
                        <UserX className="w-3.5 h-3.5" />
                      )}
                      {emp.isActive ? t('lista.activo') : t('lista.inactivo')}
                    </span>
                  </td>
                  <td className="px-6 py-4 text-right">
                    <button
                      onClick={() => setAEditarCargo(emp)}
                      className="mr-1 p-1.5 text-slate-400 hover:text-indigo-600 hover:bg-indigo-50 rounded-lg transition-colors"
                      title={t('funcionario.editar_cargo')}
                      aria-label={t('funcionario.editar_cargo')}
                    >
                      <Pencil className="w-4 h-4" />
                    </button>
                    {!emp.acessoSistema && (
                      <button
                        onClick={() => setADarAcesso(emp)}
                        className="mr-1 p-1.5 text-slate-400 hover:text-indigo-600 hover:bg-indigo-50 rounded-lg transition-colors"
                        title={t('funcionario.dar_acesso')}
                        aria-label={t('funcionario.dar_acesso')}
                      >
                        <KeyRound className="w-4 h-4" />
                      </button>
                    )}
                    <button
                      onClick={() => setSelectedEmployeeId(emp.id)}
                      className="p-1.5 text-slate-400 hover:text-indigo-600 hover:bg-indigo-50 rounded-lg transition-colors"
                      title={t('lista.ver_360')}
                    >
                      <Eye className="w-4 h-4" />
                    </button>
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
        </TableScroll>
      </div>

      {aCriar && <NovoFuncionarioModal onClose={() => setACriar(false)} />}
      {aDarAcesso && (
        <DarAcessoModal funcionario={aDarAcesso} onClose={() => setADarAcesso(null)} />
      )}
      {aEditarCargo && (
        <EditarFuncionarioModal
          funcionario={aEditarCargo}
          onClose={() => setAEditarCargo(null)}
        />
      )}

      <EmployeeProfileDrawer
        employeeId={selectedEmployeeId || ''}
        isOpen={!!selectedEmployeeId}
        onClose={() => setSelectedEmployeeId(null)}
      />
    </div>
  );
}
