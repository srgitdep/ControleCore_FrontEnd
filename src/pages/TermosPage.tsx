import { PaginaLegal } from '@/features/legal/components/PaginaLegal';
import { TERMOS } from '@/features/legal/termos';

export function TermosPage() {
  return <PaginaLegal caminho="/termos" documento={TERMOS} />;
}
