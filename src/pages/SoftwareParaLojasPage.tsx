import { PaginaDeConteudo } from '@/features/conteudo/PaginaDeConteudo';
import { SOFTWARE_PARA_LOJAS } from '@/features/conteudo/softwareParaLojas';

export function SoftwareParaLojasPage() {
  return <PaginaDeConteudo caminho="/software-para-supermercados-e-lojas" documento={SOFTWARE_PARA_LOJAS} />;
}
