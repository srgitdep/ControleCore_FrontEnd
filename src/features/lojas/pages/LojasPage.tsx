import React, { useState, useEffect } from 'react';
import { Store, Plus, MapPin, Search, Edit2, Box, MonitorSmartphone, X, Ban, CheckCircle2, Lock } from 'lucide-react';
import { getLojas, createLoja, updateLoja, deleteLoja } from '@/features/lojas';
import { getAllCaixas, removerCaixa, atualizarCaixa, FecharSessaoPeloGestorModal } from '@/features/vendas';
import type { SessaoAFechar } from '@/features/vendas';
import { usePermissions } from '@/features/auth';
import { getUsers } from '@/features/users';
import toast from 'react-hot-toast';
import { useTranslation } from 'react-i18next';
import { LojaDetailsModal } from '../components/LojaDetailsModal';
import type { AbaLoja } from '../components/LojaDetailsModal';
import { ConfirmDialog } from '@/shared/ui';
import { MenuExportar } from '@/shared/exportacao';
import { ExportarStockDaLoja } from '../components/ExportarStockDaLoja';
import { formatDataHora, mensagemDeErro } from '@/shared/utils';

export function LojasPage() {
  const { t } = useTranslation('lojas');
  const [activeTab, setActiveTab] = useState<'LOJAS' | 'CAIXAS'>('LOJAS');
  
  const [lojas, setLojas] = useState<any[]>([]);
  const [caixas, setCaixas] = useState<any[]>([]);
  const [users, setUsers] = useState<any[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');
  
  const [showCreateModal, setShowCreateModal] = useState(false);
  const [showEditModal, setShowEditModal] = useState(false);
  const [showCreateCaixaModal, setShowCreateCaixaModal] = useState(false);
  
  const [newLoja, setNewLoja] = useState({ nome: '', endereco: '', cidade: '', gestorId: '' });
  const [editingLoja, setEditingLoja] = useState({ id: '', nome: '', endereco: '', cidade: '', gestorId: '' });
  const [newCaixa, setNewCaixa] = useState({ nome: '', lojaId: '' });
  
  const [selectedLoja, setSelectedLoja] = useState<any | null>(null);
  const [abaDoModal, setAbaDoModal] = useState<AbaLoja>('CAIXAS');
  const [lojaADesactivar, setLojaADesactivar] = useState<any | null>(null);
  const [aDesactivar, setADesactivar] = useState(false);
  // Fechar a sessão de outro operador é da gestão de caixas (`GERIR_CAIXA` → `manage:caixas`).
  const podeGerirCaixas = usePermissions().hasPermission('manage', 'caixas');
  const [sessaoAFechar, setSessaoAFechar] = useState<SessaoAFechar | null>(null);
  const [caixaAEditar, setCaixaAEditar] = useState<{ id: string; nome: string } | null>(null);
  const [aGuardarCaixa, setAGuardarCaixa] = useState(false);

  useEffect(() => {
    fetchData();
  }, []);

  const fetchData = async () => {
    setIsLoading(true);
    try {
      const [lojasData, usersData, caixasData] = await Promise.all([
        getLojas(),
        getUsers(), // Assumes getUsers() is exported from users.api.ts
        getAllCaixas()
      ]);
      setLojas(lojasData);
      setCaixas(caixasData);
      setUsers(usersData.filter((u: any) => u.role === 'MANAGER' || u.role === 'ADMIN'));
    } catch (error) {
      toast.error(mensagemDeErro(error, t('pagina.erro_carregar')));
    } finally {
      setIsLoading(false);
    }
  };

  const handleCreate = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      // Campos vazios não se enviam: o servidor valida `gestorId` como UUID e recusava `''` (loja sem gestor).
      const { gestorId, endereco, cidade, nome } = newLoja;
      await createLoja({
        nome: nome.trim(),
        ...(endereco.trim() ? { endereco: endereco.trim() } : {}),
        ...(cidade.trim() ? { cidade: cidade.trim() } : {}),
        ...(gestorId ? { gestorId } : {}),
      });
      toast.success(t('pagina.loja_criada'));
      setShowCreateModal(false);
      setNewLoja({ nome: '', endereco: '', cidade: '', gestorId: '' });
      fetchData();
    } catch (error) {
      toast.error(mensagemDeErro(error, t('pagina.erro_criar_loja')));
    }
  };

  const handleCreateCaixa = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newCaixa.lojaId) return toast.error(t('pagina.escolher_loja'));
    try {
      // Assuming criarCaixa is imported from @/api/caixas.api
      const { criarCaixa } = await import('@/features/vendas');
      await criarCaixa(newCaixa);
      toast.success(t('pagina.caixa_criado'));
      setShowCreateCaixaModal(false);
      setNewCaixa({ nome: '', lojaId: '' });
      fetchData();
    } catch (error) {
      toast.error(mensagemDeErro(error, t('pagina.erro_criar_caixa')));
    }
  };

  const handleUpdate = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      await updateLoja(editingLoja.id, {
        nome: editingLoja.nome,
        endereco: editingLoja.endereco,
        cidade: editingLoja.cidade,
        gestorId: editingLoja.gestorId
      });
      toast.success(t('pagina.loja_actualizada'));
      setShowEditModal(false);
      fetchData();
    } catch (error) {
      toast.error(mensagemDeErro(error, t('pagina.erro_actualizar_loja')));
    }
  };

  const desactivarLoja = async () => {
    if (!lojaADesactivar) return;
    setADesactivar(true);
    try {
      await deleteLoja(lojaADesactivar.id);
      toast.success(t('pagina.loja_desactivada'));
      setLojaADesactivar(null);
      fetchData();
    } catch (error) {
      toast.error(mensagemDeErro(error, t('pagina.erro_desactivar_loja')));
    } finally {
      setADesactivar(false);
    }
  };

  const openEditModal = (loja: any) => {
    setEditingLoja({
      id: loja.id,
      nome: loja.nome,
      endereco: loja.endereco || '',
      cidade: loja.cidade || '',
      gestorId: loja.gestorId || ''
    });
    setShowEditModal(true);
  };

  const filteredLojas = lojas.filter(loja => 
    loja.nome.toLowerCase().includes(searchTerm.toLowerCase()) ||
    loja.cidade?.toLowerCase().includes(searchTerm.toLowerCase())
  );

  const filteredCaixas = caixas.filter(caixa => 
    caixa.nome.toLowerCase().includes(searchTerm.toLowerCase()) ||
    caixa.loja?.nome.toLowerCase().includes(searchTerm.toLowerCase())
  );

  const handleToggleCaixaStatus = async (caixa: any) => {
    if (!confirm(caixa.isActive ? t('pagina.confirmar_desativar_caixa') : t('pagina.confirmar_reativar_caixa'))) return;
    try {
      if (caixa.isActive) {
        // O backend recusa se o caixa estiver aberto, dizendo por quem.
        await removerCaixa(caixa.id);
        toast.success(t('pagina.caixa_desativado'));
      } else {
        // Recusado se, entretanto, outro caixa activo da loja ficou com o mesmo nome.
        await atualizarCaixa(caixa.id, { isActive: true });
        toast.success(t('pagina.caixa_reativado'));
      }
      fetchData();
    } catch (error) {
      toast.error(mensagemDeErro(error, t('pagina.erro_estado_caixa')));
    }
  };

  const guardarNomeDoCaixa = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!caixaAEditar || !caixaAEditar.nome.trim()) return;
    setAGuardarCaixa(true);
    try {
      await atualizarCaixa(caixaAEditar.id, { nome: caixaAEditar.nome.trim() });
      toast.success(t('pagina.caixa_renomeado'));
      setCaixaAEditar(null);
      fetchData();
    } catch (error) {
      toast.error(mensagemDeErro(error, t('pagina.erro_renomear_caixa')));
    } finally {
      setAGuardarCaixa(false);
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
        {/* O nome e a descrição saíram: o cabeçalho da aplicação já diz «Lojas &
            Caixas», e os separadores abaixo dizem o resto melhor do que uma frase. */}
        <div className="flex flex-wrap gap-2">
          {activeTab === 'LOJAS' && (
            <>
              <ExportarStockDaLoja />
              <MenuExportar lista="lojas" titulo={t('pagina.titulo_exportar')} filtros={{ search: searchTerm }} />
            </>
          )}
          {activeTab === 'LOJAS' && (
            <button 
              onClick={() => setShowCreateModal(true)}
              className="bg-blue-600 text-white px-4 py-2 rounded-lg font-medium hover:bg-blue-700 transition-colors flex items-center gap-2"
            >
              <Plus size={20} />
              {t('pagina.nova_loja')}
            </button>
          )}
          {activeTab === 'CAIXAS' && (
            <button 
              onClick={() => setShowCreateCaixaModal(true)}
              className="bg-blue-600 text-white px-4 py-2 rounded-lg font-medium hover:bg-blue-700 transition-colors flex items-center gap-2"
            >
              <Plus size={20} />
              {t('pagina.novo_caixa')}
            </button>
          )}
        </div>
      </div>

      <div className="flex border-b border-slate-200">
        <button 
          onClick={() => setActiveTab('LOJAS')}
          className={`px-6 py-3 font-medium border-b-2 transition-colors flex items-center gap-2 ${activeTab === 'LOJAS' ? 'border-blue-600 text-blue-600' : 'border-transparent text-slate-500 hover:text-slate-700'}`}
        >
          <Store size={18} /> {t('pagina.aba_lojas')}
        </button>
        <button 
          onClick={() => setActiveTab('CAIXAS')}
          className={`px-6 py-3 font-medium border-b-2 transition-colors flex items-center gap-2 ${activeTab === 'CAIXAS' ? 'border-blue-600 text-blue-600' : 'border-transparent text-slate-500 hover:text-slate-700'}`}
        >
          <MonitorSmartphone size={18} /> {t('pagina.aba_caixas')}
        </button>
      </div>

      <div className="bg-white rounded-xl shadow-sm border border-slate-200 overflow-hidden">
        <div className="p-4 border-b border-slate-200 flex items-center gap-4">
          <div className="relative flex-1 max-w-md">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-slate-400" />
            <input 
              type="text" 
              placeholder={activeTab === 'LOJAS' ? t('pagina.pesquisar_loja') : t('pagina.pesquisar_caixa')} 
              value={searchTerm}
              onChange={e => setSearchTerm(e.target.value)}
              className="w-full pl-10 pr-4 py-2 border border-slate-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
            />
          </div>
        </div>

        <div className="overflow-x-auto">
          {activeTab === 'LOJAS' ? (
            <table className="w-full text-left text-sm text-slate-600">
              <thead className="bg-slate-50 border-b border-slate-200 text-slate-500 uppercase text-xs font-semibold">
                <tr>
                <th className="px-6 py-4">{t('pagina.col_nome_loja')}</th>
                <th className="px-6 py-4">{t('pagina.col_localizacao')}</th>
                <th className="px-6 py-4">{t('pagina.col_gestor')}</th>
                <th className="px-6 py-4">{t('pagina.col_infraestrutura')}</th>
                <th className="px-6 py-4 text-right">{t('pagina.col_accoes')}</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {isLoading ? (
                <tr>
                  <td colSpan={5} className="px-6 py-8 text-center text-slate-400">{t('pagina.a_carregar_lojas')}</td>
                </tr>
              ) : filteredLojas.length === 0 ? (
                <tr>
                  <td colSpan={5} className="px-6 py-8 text-center text-slate-400">{t('pagina.sem_lojas')}</td>
                </tr>
              ) : (
                filteredLojas.map(loja => (
                  <tr key={loja.id} className="hover:bg-slate-50 transition-colors">
                    <td className="px-6 py-4 font-medium text-slate-900">
                      {loja.nome}
                      {!loja.isActive && <span className="ml-2 px-2 py-0.5 text-[10px] bg-rose-100 text-rose-700 rounded-full">{t('pagina.inativa')}</span>}
                    </td>
                    <td className="px-6 py-4">
                      <div className="flex items-center gap-1.5 text-slate-500">
                        <MapPin size={16} />
                        {loja.cidade || '-'}
                      </div>
                      {/* A localização decide se a loja pode fazer entregas: por isso o estado
                          e o atalho estão à vista, e não só dentro de «Gerir Infraestrutura». */}
                      <button
                        type="button"
                        onClick={() => {
                          setAbaDoModal('LOCALIZACAO');
                          setSelectedLoja(loja);
                        }}
                        className={`mt-1 text-xs font-medium hover:underline ${loja.latitude != null && loja.longitude != null ? 'text-emerald-700' : 'text-amber-700'}`}
                      >
                        {loja.latitude != null && loja.longitude != null ? t('pagina.localizacao_definida') : t('pagina.definir_localizacao')}
                      </button>
                    </td>
                    <td className="px-6 py-4">
                      {loja.gestor ? (
                        <div className="flex items-center gap-2">
                          <div className="w-6 h-6 rounded-full bg-indigo-100 text-indigo-700 flex items-center justify-center font-bold text-xs">
                            {loja.gestor.name.charAt(0)}
                          </div>
                          <span>{loja.gestor.name}</span>
                        </div>
                      ) : (
                        <span className="text-slate-400 italic">{t('pagina.sem_gestor')}</span>
                      )}
                    </td>
                    <td className="px-6 py-4">
                      <div className="flex gap-4">
                        <div className="flex items-center gap-1.5 text-blue-600 bg-blue-50 px-2 py-1 rounded-md text-xs font-medium" title={t('pagina.armazens')}>
                          <Box size={14} /> {loja.armazens?.length || 0}
                        </div>
                        <div className="flex items-center gap-1.5 text-emerald-600 bg-emerald-50 px-2 py-1 rounded-md text-xs font-medium" title={t('pagina.caixas_fisicos')}>
                          <MonitorSmartphone size={14} /> {loja.caixas?.length || 0}
                        </div>
                      </div>
                    </td>
                    <td className="px-6 py-4 text-right">
                      <div className="flex items-center justify-end gap-2">
                        <ExportarStockDaLoja lojaId={loja.id} compacto />
                        <button 
                          onClick={() => openEditModal(loja)}
                          className="text-slate-400 hover:text-blue-600 p-2 hover:bg-blue-50 rounded-lg transition-colors"
                          title={t('pagina.editar_loja')}
                        >
                          <Edit2 size={16} />
                        </button>
                        <button
                          onClick={() => {
                            setAbaDoModal('CAIXAS');
                            setSelectedLoja(loja);
                          }}
                          className="text-blue-600 hover:text-blue-800 font-medium text-xs px-3 py-1.5 bg-blue-50 hover:bg-blue-100 rounded-lg transition-colors"
                        >
                          {t('pagina.gerir_infraestrutura')}
                        </button>
                        {loja.isActive ? (
                          <button
                            onClick={() => setLojaADesactivar(loja)}
                            className="text-slate-400 hover:text-rose-600 p-2 hover:bg-rose-50 rounded-lg transition-colors"
                            title={t('pagina.desactivar_loja')}
                          >
                            <Ban size={16} />
                          </button>
                        ) : (
                          <button
                            onClick={() => updateLoja(loja.id, { isActive: true }).then(() => { toast.success(t('pagina.loja_reactivada')); fetchData(); }).catch((error) => toast.error(mensagemDeErro(error, t('pagina.erro_reactivar_loja'))))}
                            className="text-slate-400 hover:text-emerald-600 p-2 hover:bg-emerald-50 rounded-lg transition-colors"
                            title={t('pagina.reactivar_loja')}
                          >
                            <CheckCircle2 size={16} />
                          </button>
                        )}
                      </div>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
          ) : (
          <table className="w-full text-left text-sm text-slate-600">
            <thead className="bg-slate-50 border-b border-slate-200 text-slate-500 uppercase text-xs font-semibold">
              <tr>
                <th className="px-6 py-4">{t('pagina.col_terminal')}</th>
                <th className="px-6 py-4">{t('pagina.col_loja_associada')}</th>
                <th className="px-6 py-4">{t('pagina.col_estado')}</th>
                <th className="px-6 py-4 text-right">{t('pagina.col_accoes')}</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {isLoading ? (
                <tr>
                  <td colSpan={4} className="px-6 py-8 text-center text-slate-400">{t('pagina.a_carregar_caixas')}</td>
                </tr>
              ) : filteredCaixas.length === 0 ? (
                <tr>
                  <td colSpan={4} className="px-6 py-8 text-center text-slate-400">{t('pagina.sem_caixas')}</td>
                </tr>
              ) : (
                filteredCaixas.map(caixa => (
                  <tr key={caixa.id} className="hover:bg-slate-50 transition-colors">
                    <td className="px-6 py-4 font-medium text-slate-900">
                      {caixa.nome}
                    </td>
                    <td className="px-6 py-4">
                      {caixa.loja?.nome} {caixa.loja?.cidade && `(${caixa.loja.cidade})`}
                    </td>
                    <td className="px-6 py-4">
                      <span className={`px-2.5 py-1 rounded-full text-xs font-medium ${caixa.isActive ? 'bg-emerald-100 text-emerald-700' : 'bg-rose-100 text-rose-700'}`}>
                        {caixa.isActive ? t('pagina.ativo') : t('pagina.inativo')}
                      </span>
                      {/* Quem o tem aberto: é o que o caixeiro precisa de saber quando o PDV diz
                          que o caixa «está aberto por outra pessoa». */}
                      {caixa.sessaoAberta && (
                        <p className="mt-1.5 text-xs text-blue-700">
                          {t('pagina.aberto_por', {
                            operador: caixa.sessaoAberta.operadorNome,
                            desde: formatDataHora(caixa.sessaoAberta.desde),
                          })}
                        </p>
                      )}
                    </td>
                    <td className="px-6 py-4">
                      <div className="flex flex-wrap justify-end gap-2">
                        {caixa.sessaoAberta && podeGerirCaixas && (
                          <button
                            onClick={() =>
                              setSessaoAFechar({
                                sessaoId: caixa.sessaoAberta.sessaoId,
                                caixaNome: caixa.nome,
                                operadorNome: caixa.sessaoAberta.operadorNome,
                                desde: caixa.sessaoAberta.desde,
                              })
                            }
                            className="flex items-center gap-1.5 text-rose-600 hover:text-rose-800 font-medium text-xs px-3 py-1.5 bg-rose-50 hover:bg-rose-100 rounded-lg transition-colors"
                          >
                            <Lock size={14} /> {t('pagina.fechar_sessao')}
                          </button>
                        )}
                        <button
                          onClick={() => setCaixaAEditar({ id: caixa.id, nome: caixa.nome })}
                          className="text-slate-600 hover:text-slate-900 font-medium text-xs px-3 py-1.5 bg-slate-100 hover:bg-slate-200 rounded-lg transition-colors"
                        >
                          {t('pagina.renomear')}
                        </button>
                        {caixa.isActive ? (
                          <button 
                            onClick={() => handleToggleCaixaStatus(caixa)}
                            className="text-rose-600 hover:text-rose-800 font-medium text-xs px-3 py-1.5 bg-rose-50 hover:bg-rose-100 rounded-lg transition-colors"
                          >
                            {t('pagina.desativar')}
                          </button>
                        ) : (
                          <button
                            onClick={() => handleToggleCaixaStatus(caixa)}
                            className="text-emerald-700 hover:text-emerald-900 font-medium text-xs px-3 py-1.5 bg-emerald-50 hover:bg-emerald-100 rounded-lg transition-colors"
                          >
                            {t('pagina.reativar')}
                          </button>
                        )}
                      </div>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
          )}
        </div>
      </div>

      {/* Modal Criar Loja */}
      {showCreateModal && (
        <div className="fixed inset-0 z-50 bg-slate-900/50 flex items-center justify-center p-4 backdrop-blur-sm">
          <div className="bg-white rounded-2xl w-full max-w-md shadow-xl overflow-hidden">
            <div className="p-6 border-b border-slate-100">
              <h2 className="text-xl font-bold text-slate-900">{t('pagina.nova_loja')}</h2>
            </div>
            <form onSubmit={handleCreate} className="p-6 space-y-4">
              <div>
                <label className="block text-sm font-medium text-slate-700 mb-1">{t('pagina.nome_loja_obrig')}</label>
                <input required type="text" value={newLoja.nome} onChange={e => setNewLoja({...newLoja, nome: e.target.value})} className="w-full px-3 py-2 border rounded-lg focus:ring-2 focus:ring-blue-500" placeholder={t('pagina.nome_loja_exemplo')} />
              </div>
              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                <div>
                  <label className="block text-sm font-medium text-slate-700 mb-1">{t('pagina.cidade')}</label>
                  <input type="text" value={newLoja.cidade} onChange={e => setNewLoja({...newLoja, cidade: e.target.value})} className="w-full px-3 py-2 border rounded-lg focus:ring-2 focus:ring-blue-500" />
                </div>
                <div>
                  <label className="block text-sm font-medium text-slate-700 mb-1">{t('pagina.endereco')}</label>
                  <input type="text" value={newLoja.endereco} onChange={e => setNewLoja({...newLoja, endereco: e.target.value})} className="w-full px-3 py-2 border rounded-lg focus:ring-2 focus:ring-blue-500" />
                </div>
              </div>
              <div>
                <label className="block text-sm font-medium text-slate-700 mb-1">{t('pagina.gestor_opcional')}</label>
                <select value={newLoja.gestorId} onChange={e => setNewLoja({...newLoja, gestorId: e.target.value})} className="w-full px-3 py-2 border rounded-lg focus:ring-2 focus:ring-blue-500">
                  <option value="">{t('sem_gestor')}</option>
                  {users.map(u => <option key={u.id} value={u.id}>{u.name}</option>)}
                </select>
              </div>
              
              <div className="pt-4 flex justify-end gap-3">
                <button type="button" onClick={() => setShowCreateModal(false)} className="px-4 py-2 text-slate-600 hover:bg-slate-100 rounded-lg font-medium">{t('acoes.cancelar')}</button>
                <button type="submit" className="px-4 py-2 bg-blue-600 text-white rounded-lg font-medium hover:bg-blue-700">{t('pagina.criar_loja')}</button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Modal Editar Loja */}
      {showEditModal && (
        <div className="fixed inset-0 z-50 bg-slate-900/50 flex items-center justify-center p-4 backdrop-blur-sm">
          <div className="bg-white rounded-2xl w-full max-w-md shadow-xl overflow-hidden">
            <div className="p-6 border-b border-slate-100">
              <h2 className="text-xl font-bold text-slate-900">{t('pagina.editar_loja')}</h2>
            </div>
            <form onSubmit={handleUpdate} className="p-6 space-y-4">
              <div>
                <label className="block text-sm font-medium text-slate-700 mb-1">{t('pagina.nome_loja_obrig')}</label>
                <input required type="text" value={editingLoja.nome} onChange={e => setEditingLoja({...editingLoja, nome: e.target.value})} className="w-full px-3 py-2 border rounded-lg focus:ring-2 focus:ring-blue-500" />
              </div>
              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                <div>
                  <label className="block text-sm font-medium text-slate-700 mb-1">{t('pagina.cidade')}</label>
                  <input type="text" value={editingLoja.cidade} onChange={e => setEditingLoja({...editingLoja, cidade: e.target.value})} className="w-full px-3 py-2 border rounded-lg focus:ring-2 focus:ring-blue-500" />
                </div>
                <div>
                  <label className="block text-sm font-medium text-slate-700 mb-1">{t('pagina.endereco')}</label>
                  <input type="text" value={editingLoja.endereco} onChange={e => setEditingLoja({...editingLoja, endereco: e.target.value})} className="w-full px-3 py-2 border rounded-lg focus:ring-2 focus:ring-blue-500" />
                </div>
              </div>
              <div>
                <label className="block text-sm font-medium text-slate-700 mb-1">{t('pagina.gestor_principal')}</label>
                <select value={editingLoja.gestorId} onChange={e => setEditingLoja({...editingLoja, gestorId: e.target.value})} className="w-full px-3 py-2 border rounded-lg focus:ring-2 focus:ring-blue-500">
                  <option value="">{t('sem_gestor')}</option>
                  {users.map(u => <option key={u.id} value={u.id}>{u.name}</option>)}
                </select>
              </div>
              
              <div className="pt-4 flex justify-end gap-3">
                <button type="button" onClick={() => setShowEditModal(false)} className="px-4 py-2 text-slate-600 hover:bg-slate-100 rounded-lg font-medium">{t('acoes.cancelar')}</button>
                <button type="submit" className="px-4 py-2 bg-blue-600 text-white rounded-lg font-medium hover:bg-blue-700">{t('pagina.actualizar_loja')}</button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Modal Gerir Infraestrutura (Caixas / Armazéns) */}
      {selectedLoja && (
        <LojaDetailsModal 
          loja={selectedLoja} 
          abaInicial={abaDoModal}
          users={users}
          onClose={() => setSelectedLoja(null)} 
          onUpdate={fetchData} 
        />
      )}
      {/* Modal Adicionar Caixa */}
      {showCreateCaixaModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/50 backdrop-blur-sm">
          <div className="bg-white rounded-2xl shadow-xl w-full max-w-md overflow-hidden animate-in zoom-in-95 duration-200">
            <div className="flex justify-between items-center p-6 border-b border-gray-100">
              <h2 className="text-xl font-bold text-gray-800">{t('pagina.adicionar_caixa_titulo')}</h2>
              <button onClick={() => setShowCreateCaixaModal(false)} className="text-gray-400 hover:text-gray-600 transition-colors">
                <X className="h-5 w-5" />
              </button>
            </div>
            
            <form onSubmit={handleCreateCaixa} className="p-6 space-y-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">{t('pagina.nome_caixa')}</label>
                <input 
                  type="text" 
                  required 
                  className="w-full p-2 border border-gray-200 rounded-lg focus:ring-2 focus:ring-blue-500 outline-none" 
                  placeholder={t('pagina.nome_caixa_exemplo')}
                  value={newCaixa.nome}
                  onChange={e => setNewCaixa({...newCaixa, nome: e.target.value})}
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">{t('pagina.loja_associada_obrig')}</label>
                <select 
                  required
                  className="w-full p-2 border border-gray-200 rounded-lg focus:ring-2 focus:ring-blue-500 outline-none"
                  value={newCaixa.lojaId}
                  onChange={e => setNewCaixa({...newCaixa, lojaId: e.target.value})}
                >
                  <option value="">{t('pagina.selecionar_loja')}</option>
                  {lojas.map(loja => (
                    <option key={loja.id} value={loja.id}>{loja.nome}</option>
                  ))}
                </select>
              </div>

              <div className="pt-4 flex gap-3">
                <button 
                  type="button" 
                  onClick={() => setShowCreateCaixaModal(false)}
                  className="flex-1 px-4 py-2 border border-gray-200 text-gray-600 rounded-lg font-medium hover:bg-gray-50 transition-colors"
                >
                  {t('acoes.cancelar')}
                </button>
                <button 
                  type="submit" 
                  className="flex-1 px-4 py-2 bg-blue-600 text-white rounded-lg font-medium hover:bg-blue-700 transition-colors shadow-md shadow-blue-500/20"
                >
                  {t('acoes.adicionar')}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {sessaoAFechar && (
        <FecharSessaoPeloGestorModal
          sessao={sessaoAFechar}
          onClose={() => setSessaoAFechar(null)}
          onFechada={fetchData}
        />
      )}

      {caixaAEditar && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/50 backdrop-blur-sm">
          <div className="bg-white rounded-2xl shadow-xl w-full max-w-md overflow-hidden" role="dialog" aria-modal="true" aria-labelledby="renomear-caixa-titulo">
            <div className="flex justify-between items-center p-6 border-b border-gray-100">
              <h2 id="renomear-caixa-titulo" className="text-xl font-bold text-gray-800">{t('pagina.renomear_caixa_titulo')}</h2>
              <button onClick={() => setCaixaAEditar(null)} className="text-gray-400 hover:text-gray-600 transition-colors" aria-label={t('acoes.cancelar')}>
                <X className="h-5 w-5" />
              </button>
            </div>
            <form onSubmit={guardarNomeDoCaixa} className="p-6 space-y-4">
              <div>
                <label htmlFor="renomear-caixa-nome" className="block text-sm font-medium text-gray-700 mb-1">{t('pagina.nome_caixa')}</label>
                <input
                  id="renomear-caixa-nome"
                  type="text"
                  required
                  maxLength={60}
                  autoFocus
                  className="w-full p-2 border border-gray-200 rounded-lg focus:ring-2 focus:ring-blue-500 outline-none"
                  value={caixaAEditar.nome}
                  onChange={e => setCaixaAEditar({ ...caixaAEditar, nome: e.target.value })}
                />
              </div>
              <div className="pt-4 flex gap-3">
                <button type="button" onClick={() => setCaixaAEditar(null)} className="flex-1 px-4 py-2 border border-gray-200 text-gray-600 rounded-lg font-medium hover:bg-gray-50 transition-colors">
                  {t('acoes.cancelar')}
                </button>
                <button type="submit" disabled={aGuardarCaixa || !caixaAEditar.nome.trim()} className="flex-1 px-4 py-2 bg-blue-600 text-white rounded-lg font-medium hover:bg-blue-700 transition-colors disabled:opacity-50">
                  {t('acoes.guardar')}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      <ConfirmDialog
        isOpen={lojaADesactivar !== null}
        title={t('pagina.desactivar_loja')}
        message={
          lojaADesactivar
            ? t('pagina.desactivar_mensagem', { nome: lojaADesactivar.nome })
            : ''
        }
        confirmText={t('acoes.desactivar')}
        variant="warning"
        isLoading={aDesactivar}
        onConfirm={desactivarLoja}
        onCancel={() => setLojaADesactivar(null)}
      />
    </div>
  );
}
