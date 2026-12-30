import { useEffect, useMemo, useState } from 'react';
import { vendaSobreviveARecarga } from '@/features/vendas/store/posStore';
import { eFalhaDeCarregamento } from './falhaDeCarregamento';

/**
 * Recarregar sem perguntar quando sai uma versão nova.
 *
 * Cada publicação muda o nome dos ficheiros das páginas, e os antigos deixam de existir. Quem
 * tem o sistema aberto o dia todo — o caixa — recebia o ecrã «Não foi possível abrir esta
 * página» em cada página nova que abrisse, até recarregar à mão. Recarregar é a solução, e só
 * há uma coisa a perder com isso: a venda do PDV. Fica guardada na aba; se por algum motivo não
 * estiver, ou se estiver a ser cobrada, é a pessoa que decide.
 */
export const INTERVALO_ENTRE_RECARGAS_MS = 60_000;

const CHAVE = 'controlbusiness:recarregado-em';
const ESPERA_PELO_SERVIDOR_MS = 5_000;

export function deveRecarregarSozinho({
  porDescarregar,
  vendaSegura,
  comLigacao,
  ultimaRecarga,
  agora,
}: {
  porDescarregar: boolean;
  /** Recarregar não perde a venda em curso (`vendaSobreviveARecarga`). */
  vendaSegura: boolean;
  comLigacao: boolean;
  /** Quando esta aba recarregou sozinha pela última vez. */
  ultimaRecarga: number | null;
  agora: number;
}): boolean {
  if (!porDescarregar || !vendaSegura || !comLigacao) return false;
  // Acabou de recarregar e a página continua a falhar: não é uma versão nova.
  return ultimaRecarga === null || agora - ultimaRecarga >= INTERVALO_ENTRE_RECARGAS_MS;
}

function decidirAgora(erro: unknown): boolean {
  try {
    const guardada = Number(sessionStorage.getItem(CHAVE));
    return deveRecarregarSozinho({
      porDescarregar: eFalhaDeCarregamento(erro),
      vendaSegura: vendaSobreviveARecarga(),
      comLigacao: navigator.onLine,
      ultimaRecarga: guardada || null,
      agora: Date.now(),
    });
  } catch {
    // Sem `sessionStorage` não há como travar um ciclo de recargas.
    return false;
  }
}

/**
 * Recarrega a página que não abriu, se for seguro. Devolve `true` enquanto o tenta (mostra-se
 * a espera em vez do erro) e `false` quando é a pessoa que decide.
 */
export function useRecarregarSozinho(erro: unknown): boolean {
  const tentar = useMemo(() => decidirAgora(erro), [erro]);
  const [erroSemResposta, setErroSemResposta] = useState<unknown>(null);

  useEffect(() => {
    if (!tentar) return;
    let cancelado = false;

    // `navigator.onLine` só diz que há rede local. Sem o servidor responder, recarregar
    // trocava este ecrã, que tem botões, pela página de erro do browser.
    fetch(window.location.href, {
      method: 'HEAD',
      cache: 'no-store',
      signal: AbortSignal.timeout(ESPERA_PELO_SERVIDOR_MS),
    })
      .then((resposta) => {
        if (cancelado) return;
        if (!resposta.ok) throw new Error(`HTTP ${resposta.status}`);
        sessionStorage.setItem(CHAVE, String(Date.now()));
        window.location.reload();
      })
      .catch(() => {
        if (!cancelado) setErroSemResposta(erro);
      });

    return () => {
      cancelado = true;
    };
  }, [tentar, erro]);

  return tentar && erroSemResposta !== erro;
}
