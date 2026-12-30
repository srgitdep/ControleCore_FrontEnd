import { PLANOS, type Escalao } from '@/features/landing/precos.dados';
import { EMPRESA } from '@/shared/config/empresa';

/**
 * O que os textos das páginas de conteúdo citam. Os preços saem da tabela: escritos à mão, ficavam
 * errados na primeira vez que ela mudasse.
 */

/** Sempre à portuguesa, ao contrário do `formatMoeda`: o texto à volta só existe em português. */
export const emMeticais = (valor: number) => `${new Intl.NumberFormat('pt-MZ', { useGrouping: 'always' }).format(valor)} MT`;

export const plano = (codigo: Escalao) => PLANOS.find((p) => p.codigo === codigo)!;

export const PRECO_MINIMO = emMeticais(Math.min(...PLANOS.map((p) => p.mensal)));

export const CONTACTO = `[${EMPRESA.EMAIL}](mailto:${EMPRESA.EMAIL}) ou [${EMPRESA.TELEFONES[0].texto}](tel:${EMPRESA.TELEFONES[0].ligar})`;
