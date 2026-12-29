import { PaginaLegal } from '@/features/legal/components/PaginaLegal';
import { PRIVACIDADE } from '@/features/legal/privacidade';

export function PrivacidadePage() {
  return <PaginaLegal caminho="/privacidade" documento={PRIVACIDADE} />;
}
