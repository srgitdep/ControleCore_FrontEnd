import { useQuery } from '@tanstack/react-query';

const INTERVALO_MS = 10 * 60_000;

/**
 * Se a página publicada pede ficheiros que esta aba não tem, saiu uma versão nova.
 *
 * Cada compilação dá aos ficheiros um nome que muda com o conteúdo. Por isso não é preciso
 * numerar as versões, e uma publicação que só mexe na documentação não incomoda ninguém.
 */
export function pedeFicheirosNovos(html: string, temFicheiro: (caminho: string) => boolean): boolean {
  const pedidos = [...html.matchAll(/(?:src|href)="(\/assets\/[^"]+\.(?:js|css))"/g)].map(([, caminho]) => caminho);
  // Sem nenhum não é a nossa página: um erro, ou o ecrã de entrada de uma rede Wi-Fi.
  return pedidos.some((caminho) => !temFicheiro(caminho));
}

function temNestaPagina(caminho: string): boolean {
  return document.querySelector(`script[src="${caminho}"], link[href="${caminho}"]`) !== null;
}

/**
 * Se já há uma versão nova publicada. Pergunta de 10 em 10 minutos e quando se volta à aplicação,
 * que no telemóvel é o momento em que ela esteve horas em segundo plano. Uma falha não diz nada:
 * tenta-se da próxima vez.
 */
export function useVersaoNova(): boolean {
  const { data } = useQuery({
    queryKey: ['versao-publicada'],
    queryFn: async () => {
      // A `app.html` é a página que o servidor entrega em toda a aplicação (`vercel.json`).
      const resposta = await fetch('/app.html', { cache: 'no-store' });
      if (!resposta.ok) throw new Error(`HTTP ${resposta.status}`);
      return pedeFicheirosNovos(await resposta.text(), temNestaPagina);
    },
    // Em desenvolvimento não há ficheiros compilados nem `app.html`.
    enabled: import.meta.env.PROD,
    // Depois de saber que há, não volta a perguntar.
    refetchInterval: (q) => (q.state.data ? false : INTERVALO_MS),
    refetchOnWindowFocus: (q) => !q.state.data,
    staleTime: 60_000,
    retry: false,
  });
  return data ?? false;
}
