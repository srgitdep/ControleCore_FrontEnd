import { PaginaDeConteudo } from '@/features/conteudo/PaginaDeConteudo';
import { CONTROLO_DE_STOCK } from '@/features/conteudo/controloDeStock';

export function ControloDeStockPage() {
  return <PaginaDeConteudo caminho="/controlo-de-stock" documento={CONTROLO_DE_STOCK} />;
}
