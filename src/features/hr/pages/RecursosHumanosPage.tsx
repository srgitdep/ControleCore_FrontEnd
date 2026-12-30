import { useSubseccao } from '@/router/useSubseccao';
import { EmployeeListPage } from './EmployeeListPage';
import { ShiftManagementPage } from './ShiftManagementPage';
import { SalariosPage } from './SalariosPage';
import { ContratosPage } from './ContratosPage';
import { TurnosPage } from './TurnosPage';

/**
 * Recursos Humanos: colaboradores, escalas e salários.
 *
 * ## O que estava dividido
 *
 * Eram três páginas independentes em três rotas planas, e **`/rh/escalas` era
 * inalcançável pela interface** — não tinha entrada no menu e nenhuma página lhe
 * apontava; só se chegava lá escrevendo o URL. Salários estava no menu como secção
 * própria, ao lado de RH, quando é RH.
 *
 * ## A decisão de permissões
 *
 * O menu dava `/rh` a `SUPER_ADMIN` e `ADMIN`, mas `/rh/salarios` também a `MANAGER` —
 * ou seja, um gestor via Salários e não via os colaboradores. Ao unificar, a entrada
 * fica acessível a `MANAGER` e são os **colaboradores** (e os contratos) que se condicionam,
 * para o gestor não perder o acesso que tinha. As sub-secções escolhem-se no menu, e essa
 * regra vive com elas (`router/subseccoes.ts`).
 */
export function RecursosHumanosPage() {
  const aba = useSubseccao('/rh');

  return (
    <div className="space-y-6">
      <div className="overflow-hidden rounded-xl border border-slate-200 bg-white shadow-sm">
        {/* Montagem condicional e não `hidden`: cada separador busca os seus dados ao
            montar, e mantê-los todos montados faria três pedidos de cada vez que se
            abre a secção. */}
        <div className="p-4 sm:p-6">
          {aba === 'colaboradores' && <EmployeeListPage />}
          {aba === 'contratos' && <ContratosPage />}
          {aba === 'turnos' && <TurnosPage />}
          {aba === 'escalas' && <ShiftManagementPage />}
          {aba === 'salarios' && <SalariosPage />}
        </div>
      </div>
    </div>
  );
}
