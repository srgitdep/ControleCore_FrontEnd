import { useSubseccao } from '@/router/useSubseccao';
import { PedidosCommercePage } from '@/features/compra-facil-gestao';
import { AcertosPage, EntregasPage, EstafetasDaPlataformaPage, EstafetasPage, ZonasEntregaPage } from '@/features/entrega-gestao';
import { ProcuraPage, ProcuraSistemaPage } from '@/features/procura-online';

/**
 * E-Commerce: a operação da loja online (Compra Fácil) num só sítio.
 *
 * Eram sete entradas soltas no menu lateral — pedidos, entregas, estafetas, acertos, zonas e
 * procura (mais a da plataforma) — todas sobre a mesma coisa: o que se vende online e como
 * chega ao cliente. São sub-secções do menu (`router/subseccoes.ts`), e as rotas antigas
 * redireccionam para a respectiva (há notificações e ligações gravadas que apontam
 * para elas).
 */
export function ECommercePage() {
  const aba = useSubseccao('/e-commerce');

  if (!aba) return null;

  return (
    <div className="space-y-6">
      <div className="overflow-hidden rounded-xl border border-slate-200 bg-white shadow-sm">
        {/* Montagem condicional e não `hidden`: cada uma busca os seus dados (e algumas abrem
            ligações em tempo real) ao montar; todas montadas seria pagar isso por todas de
            cada vez que se abre a secção. */}
        <div className="p-4 sm:p-6">
          {aba === 'pedidos' && <PedidosCommercePage />}
          {aba === 'entregas' && <EntregasPage />}
          {aba === 'estafetas' && <EstafetasPage />}
          {aba === 'estafetas_plataforma' && <EstafetasDaPlataformaPage />}
          {aba === 'acertos' && <AcertosPage />}
          {aba === 'zonas' && <ZonasEntregaPage />}
          {aba === 'procura' && <ProcuraPage />}
          {aba === 'procura_sistema' && <ProcuraSistemaPage />}
        </div>
      </div>
    </div>
  );
}
