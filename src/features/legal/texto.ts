export type Parte =
  | { tipo: 'texto' | 'destaque'; texto: string }
  | { tipo: 'ligacao'; texto: string; para: string };

/** Separa `[palavras](/caminho)` e `**destaque**` do resto do texto. */
export function partesDoTexto(texto: string): Parte[] {
  return texto
    .split(/(\[[^\]]+\]\([^)]+\)|\*\*[^*]+\*\*)/)
    .filter(Boolean)
    .map((p): Parte => {
      const ligacao = /^\[([^\]]+)\]\(([^)]+)\)$/.exec(p);
      if (ligacao) return { tipo: 'ligacao', texto: ligacao[1], para: ligacao[2] };
      const destaque = /^\*\*([^*]+)\*\*$/.exec(p);
      if (destaque) return { tipo: 'destaque', texto: destaque[1] };
      return { tipo: 'texto', texto: p };
    });
}
