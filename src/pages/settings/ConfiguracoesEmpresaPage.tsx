import { useEffect, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { Loader2, Settings, Shield } from 'lucide-react';
import { useAuth, usePermissions } from '@/features/auth';
import type { Role } from '@/features/auth';
import { useMinhaEmpresa, useUpdateEmpresa } from '@/features/empresas';
import { RelatorioDiarioPreferencias } from '@/features/lojas';
import { Tabs, type TabDefinition } from '@/shared/ui';
import { PermissionsPage } from './PermissionsPage';
import {
  separadorAberto,
  separadoresVisiveis,
  type SeparadorDasConfiguracoes,
} from './separadoresDasConfiguracoes';

/**
 * As configurações da própria empresa — distinto de `/empresas`, que é a plataforma a gerir
 * os seus clientes. Dois separadores:
 *
 * - **Geral**: o interruptor de IVA e, para cada administrador ou gestor, como recebe o
 *   relatório diário de vendas.
 * - **Permissões**: os perfis de acesso e a matriz de cada um. Era uma entrada própria do
 *   menu até 10/12/2026; o endereço antigo (`/permissoes`) abre este separador.
 *
 * Cada separador aparece a quem o podia ver antes (`separadoresDasConfiguracoes.ts`).
 */
export function ConfiguracoesEmpresaPage() {
  const { t } = useTranslation('configuracoesEmpresa');
  const [searchParams, setSearchParams] = useSearchParams();
  const { hasRole } = useAuth();
  const { hasPermission } = usePermissions();

  const visiveis = separadoresVisiveis(
    (roles) => hasRole(roles as Role[]),
    (p) => hasPermission(...(p.split(':') as [string, string])),
  );
  const aberto = separadorAberto(visiveis, searchParams.get('tab'));

  const definicoes: Record<SeparadorDasConfiguracoes, TabDefinition<SeparadorDasConfiguracoes>> = {
    geral: { id: 'geral', label: t('separadores.geral'), icon: Settings },
    permissoes: { id: 'permissoes', label: t('separadores.permissoes'), icon: Shield },
  };

  return (
    <div className="space-y-6 p-4 sm:p-6">
      <div className="flex items-center gap-2">
        <Settings size={20} className="text-slate-500" />
        <h1 className="text-lg font-bold text-slate-900">{t('titulo')}</h1>
      </div>

      {/* Com um só separador (um gestor sem `manage:users`), a barra não diz nada: a página
          fica como era antes. */}
      {visiveis.length > 1 && aberto && (
        <Tabs
          tabs={visiveis.map((s) => definicoes[s])}
          active={aberto}
          onChange={(id) => setSearchParams({ tab: id }, { replace: true })}
          label={t('separadores.etiqueta')}
        />
      )}

      {/* Montagem condicional: cada separador busca os seus dados ao montar. */}
      {aberto === 'geral' && <ConfiguracoesGerais />}
      {aberto === 'permissoes' && <PermissionsPage dentroDasConfiguracoes />}
    </div>
  );
}

/** O separador Geral: a fiscalidade da empresa e a preferência do relatório diário. */
function ConfiguracoesGerais() {
  const { t } = useTranslation('configuracoesEmpresa');
  const { data: empresa, isLoading } = useMinhaEmpresa();
  const actualizar = useUpdateEmpresa();

  const [cobraIva, setCobraIva] = useState(true);

  // O que o servidor diz só volta a mandar no interruptor quando não há gravação a
  // decorrer. A meio de uma, qualquer releitura da empresa (o `invalidate` do
  // `useUpdateEmpresa`, uma remontagem, o separador a ganhar foco) trazia o valor antigo
  // e desfazia o que o utilizador tinha acabado de carregar — o botão saltava para trás
  // sozinho e parecia avariado.
  useEffect(() => {
    if (empresa && !actualizar.isPending) setCobraIva(empresa.cobraIva);
  }, [empresa, actualizar.isPending]);

  const aoMudarCobraIva = (valor: boolean) => {
    if (!empresa || actualizar.isPending) return;
    setCobraIva(valor);
    actualizar.mutate(
      { id: empresa.id, data: { cobraIva: valor } },
      // Falhando, o interruptor volta ao que está gravado: deixá-lo na posição nova
      // mostrava um IVA desligado que o servidor continua a cobrar.
      { onError: () => setCobraIva(empresa.cobraIva) },
    );
  };

  if (isLoading) {
    return (
      <div className="flex min-h-[40vh] items-center justify-center">
        <Loader2 size={22} className="animate-spin text-slate-400" />
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div className="max-w-xl rounded-xl border border-slate-200 bg-white p-5">
        <h2 className="text-sm font-semibold text-slate-900">{t('fiscalidade.titulo')}</h2>
        <p className="mt-1 text-sm text-slate-500">{t('fiscalidade.descricao')}</p>

        <label className="mt-4 flex items-start justify-between gap-4 rounded-lg border border-slate-200 p-3">
          <span>
            <span className="block text-sm font-medium text-slate-800">{t('fiscalidade.cobra_iva')}</span>
            <span className="block text-xs text-slate-500">{t('fiscalidade.cobra_iva_ajuda')}</span>
          </span>
          <button
            type="button"
            role="switch"
            aria-checked={cobraIva}
            onClick={() => aoMudarCobraIva(!cobraIva)}
            disabled={actualizar.isPending}
            className={`relative h-6 w-11 shrink-0 rounded-full transition-colors disabled:opacity-50 ${
              cobraIva ? 'bg-blue-600' : 'bg-slate-200'
            }`}
          >
            <span
              className={`absolute top-0.5 h-5 w-5 rounded-full bg-white shadow transition-transform ${
                cobraIva ? 'translate-x-5' : 'translate-x-0.5'
              }`}
            />
          </button>
        </label>
      </div>

      <RelatorioDiarioPreferencias />
    </div>
  );
}
