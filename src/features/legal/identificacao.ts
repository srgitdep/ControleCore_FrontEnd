import { EMPRESA } from '@/shared/config/empresa';

/** As linhas que identificam a empresa nos documentos legais. O que falta não aparece. */
export function identificacao(): string[] {
  return [
    `Empresa: ${EMPRESA.NOME_LEGAL}`,
    `NUIT: ${EMPRESA.NUIT}`,
    EMPRESA.REGISTO && `Número de registo: ${EMPRESA.REGISTO}`,
    EMPRESA.REPRESENTANTE && `Representante: ${EMPRESA.REPRESENTANTE}`,
    `Morada: ${EMPRESA.MORADA ?? 'Maputo, Moçambique'}`,
    `E-mail: [${EMPRESA.EMAIL}](mailto:${EMPRESA.EMAIL})`,
    `Telefone: ${EMPRESA.TELEFONES.map((t) => `[${t.texto}](tel:${t.ligar})`).join(' ou ')}`,
  ].filter((linha): linha is string => !!linha);
}
