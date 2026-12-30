import { useSubseccao } from '@/router/useSubseccao';
import { FacturasTab } from '../components/FacturasTab';
import { ExcepcoesTab } from '../components/ExcepcoesTab';
import { ToleranciasTab } from '../components/ToleranciasTab';

/**
 * Conferência de facturas e Centro de Excepções.
 *
 * ## Porque é uma secção própria e não uma sub-secção das Compras
 *
 * Compras trata do que se vai comprar. Isto trata do que se vai pagar — outro momento, outras
 * pessoas, e a segregação de funções di-lo pelo nome: quem regista a factura não a pode aprovar.
 * Metê-las no mesmo ecrã convidaria a que fosse a mesma pessoa a fazer as duas coisas.
 *
 * As sub-secções escolhem-se no menu (`router/subseccoes.ts`).
 */
export function ConferenciaPage() {
  const aba = useSubseccao('/conferencia');

  return (
    <div className="space-y-6">
      {aba === 'facturas' && <FacturasTab />}
      {aba === 'excepcoes' && <ExcepcoesTab />}
      {aba === 'tolerancias' && <ToleranciasTab />}
    </div>
  );
}
