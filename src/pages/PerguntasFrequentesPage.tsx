import { PaginaDeConteudo } from '@/features/conteudo/PaginaDeConteudo';
import { PERGUNTAS_FREQUENTES } from '@/features/conteudo/perguntasFrequentes';

export function PerguntasFrequentesPage() {
  return <PaginaDeConteudo caminho="/perguntas-frequentes" documento={PERGUNTAS_FREQUENTES} />;
}
