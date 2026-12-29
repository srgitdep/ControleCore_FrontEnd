/**
 * Quem presta o serviço, tal como a lei pede que se identifique (Lei n.º 3/2017, artigo 44).
 *
 * Num sítio só: o rodapé, a página de entrada, os termos, a política de privacidade e a ficha que
 * o Google lê dizem todos o mesmo. Não vai para os catálogos de tradução porque não se traduz.
 *
 * `null` = ainda por indicar. A linha não aparece, em vez de aparecer «a confirmar».
 */
export const EMPRESA = {
  NOME_LEGAL: 'S.R.G Logística e Serviços',
  NUIT: '401632859',
  EMAIL: 'itdep@srg.co.mz',
  TELEFONES: [
    { texto: '+258 21 083 657', ligar: '+25821083657' },
    { texto: '+258 84 219 4655', ligar: '+258842194655' },
  ],
  MORADA: null as string | null,
  /** O número de entidade legal, da Conservatória do Registo das Entidades Legais. */
  REGISTO: null as string | null,
  REPRESENTANTE: null as string | null,
} as const;
