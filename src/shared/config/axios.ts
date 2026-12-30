import axios, { type AxiosInstance } from 'axios';
import { reduzirParaCaminhoSeOutroSitio } from './enderecoApi';
import { idiomaActivo } from '@/i18n';

/**
 * O endereço da API.
 *
 * `VITE_API_URL` continua a mandar quando está definido — é assim que produção e os
 * ambientes de teste apontam para o seu servidor.
 *
 * Quando **não** está definido, deduz-se do endereço que serve a página em vez de fixar
 * `localhost`. É o que permite ao operador de caixa abrir o sistema no telemóvel: um
 * `localhost` gravado no pacote significaria, no telemóvel, o próprio telemóvel — que não
 * tem API a correr. Deduzido, o telemóvel chama o mesmo computador de onde carregou a
 * página.
 *
 * Em produção há um passo a mais: um endereço que aponte para outro sítio é reduzido ao
 * seu caminho, para que os pedidos saiam pela própria origem e os cookies de sessão
 * contem como *first-party*. Sem isso o login não sobrevive num iPhone — o motivo está
 * em `enderecoApi.ts`, junto às funções que fazem a redução.
 *
 * Em desenvolvimento não se reduz nada: é onde apontar para outra máquina da rede é
 * legítimo, e é o que permite testar no telemóvel contra o computador.
 */
function resolverEnderecoDaApi(): string {
  const configurado = import.meta.env.VITE_API_URL as string | undefined;

  if (configurado) {
    if (!import.meta.env.PROD || typeof window === 'undefined') return configurado;
    return reduzirParaCaminhoSeOutroSitio(configurado, window.location.hostname);
  }

  // Sem `window` (testes, ou renderização fora do browser) não há de onde deduzir.
  if (typeof window === 'undefined') return '/api/v1';

  const { protocol, hostname } = window.location;
  const porta = (import.meta.env.VITE_API_PORT as string | undefined) ?? '3100';

  // O protocolo acompanha o da página, e não é uma escolha estética: uma página servida
  // em HTTPS não pode chamar um endereço em HTTP — o browser bloqueia como conteúdo
  // misto, sem pedir nada ao servidor.
  //
  // Consequência prática: com `VITE_HTTPS=true` (necessário para a câmara funcionar num
  // endereço de rede), a API também tem de responder em HTTPS. Ver a secção de acesso
  // móvel no README.
  return `${protocol}//${hostname}:${porta}/api/v1`;
}

const BASE_URL = resolverEnderecoDaApi();

// ── Instância base do Axios ──────────────────────────────────────────────────
// withCredentials: true é obrigatório para que o browser envie os cookies
// HttpOnly automaticamente em cada request (incluindo cross-origin para a API).
export const api = axios.create({
  baseURL: BASE_URL,
  withCredentials: true,
  headers: { 'Content-Type': 'application/json' },
});

// ── Língua dos pedidos ───────────────────────────────────────────────────────
// O servidor responde na língua deste cabeçalho (mensagens de erro, validação). É a
// língua activa da interface, que já parte da preferência da pessoa; sem ele o browser
// mandava a sua, e quem escolheu inglês num browser em português via erros em português.
//
// Exportado porque há instâncias do axios à parte (Compra Fácil, portal, mercado, adesão —
// cookies e tratamento de 401 próprios): cada uma tem de o chamar, senão responde na
// língua do browser e não na escolhida.
export function enviarLinguaActiva(instancia: AxiosInstance) {
  instancia.interceptors.request.use((config) => {
    config.headers.set('Accept-Language', idiomaActivo());
    return config;
  });
}

enviarLinguaActiva(api);

// ── Lógica de fila para pedidos que falham durante o refresh ────────────────
let isRefreshing = false;
type QueueItem = { resolve: () => void; reject: (reason?: unknown) => void };
let failedQueue: QueueItem[] = [];

const processQueue = (error: unknown) => {
  failedQueue.forEach(({ resolve, reject }) => {
    if (error) reject(error);
    else resolve();
  });
  failedQueue = [];
};

// ── Response Interceptor: refresh automático em caso de 401 ────────────────
// Com cookies HttpOnly, o browser gere os tokens de forma transparente.
// O interceptor apenas precisa de disparar o refresh quando o accessToken expirar.
/**
 * Lançado quando um pedido responde 403 «assinatura bloqueada» (plano §4.15, S2b). A
 * plataforma pode suspender a meio do dia: sem isto, a aplicação continuava aberta em
 * ecrãs que só respondem erros até à próxima consulta de 5 minutos. `features/assinatura`
 * escuta-o e volta a perguntar o estado — o axios não importa features, a feature é que
 * escuta o axios.
 */
export const EVENTO_ASSINATURA_BLOQUEADA = 'controlbusiness:assinatura-bloqueada';

/**
 * Lançado quando um pedido responde 403 `auth.guard.mudar_senha`: a senha provisória foi
 * reposta (ou a conta é nova) e a sessão só serve para a mudar. Como acima, o axios não importa
 * features — o `useAuthStore` é que escuta.
 */
export const EVENTO_MUDAR_SENHA = 'controlbusiness:mudar-senha';

/** Se a renovação falhou porque o servidor recusou a sessão, e não por não ter respondido. */
function sessaoRecusada(erro: unknown): boolean {
  const status = axios.isAxiosError(erro) ? erro.response?.status : undefined;
  return status === 401 || status === 403;
}

api.interceptors.response.use(
  (response) => response,
  async (error) => {
    const originalRequest = error.config;
    if (
      error.response?.status === 403 &&
      error.response?.data?.codigo === 'auth.guard.assinatura_bloqueada'
    ) {
      window.dispatchEvent(new Event(EVENTO_ASSINATURA_BLOQUEADA));
    }
    if (error.response?.status === 403 && error.response?.data?.codigo === 'auth.guard.mudar_senha') {
      window.dispatchEvent(new Event(EVENTO_MUDAR_SENHA));
    }
    // `/auth/entrar` é o ecrã de entrada único (comprador ou fornecedor, ver
    // `ResolverEntradaUseCase` no backend) — um 401 aí é senha errada, exactamente como em
    // `/auth/login`, e não uma sessão que caiu. Sem esta linha, uma senha errada disparava
    // `/auth/refresh` (que falha, porque nunca houve sessão) e um redirect para `/login` a
    // meio da própria tentativa de entrar. O mesmo para `/auth/mfa/*`: um 401 aí é um código
    // errado ou um desafio expirado, e o redirect deitava fora o passo do código.
    const isLoginRequest =
      originalRequest.url?.includes('/auth/login') ||
      originalRequest.url?.includes('/auth/entrar') ||
      originalRequest.url?.includes('/auth/mfa/');
    const isRefreshRequest = originalRequest.url?.includes('/auth/refresh');

    // Só tenta refresh se for 401, não for login/refresh e ainda não reentrou
    if (
      error.response?.status === 401 &&
      !originalRequest._retry &&
      !isLoginRequest &&
      !isRefreshRequest
    ) {
      if (isRefreshing) {
        // Encadeia pedidos que chegam enquanto o refresh está em curso
        return new Promise((resolve, reject) => {
          failedQueue.push({
            resolve: () => resolve(api(originalRequest)),
            reject,
          });
        });
      }

      originalRequest._retry = true;
      isRefreshing = true;

      try {
        // O refreshToken é enviado automaticamente via cookie HttpOnly.
        // Não é necessário ler nem enviar nenhum token manualmente.
        await api.post('/auth/refresh');

        // O backend emitiu novos cookies — repetir o pedido original.
        // O novo accessToken já está no cookie e será enviado automaticamente.
        processQueue(null);
        return api(originalRequest);
      } catch (refreshError) {
        processQueue(refreshError);
        // Só quando o servidor recusa a sessão (expirada ou revogada). Sem rede, ou com a API
        // em baixo, a sessão continua válida: o pedido falha e o seguinte volta a tentar. Isto
        // corre a cada 15 minutos, e uma quebra nesse instante tirava o caixa do PDV.
        if (sessaoRecusada(refreshError) && window.location.pathname !== '/login') {
          window.location.href = '/login';
        }
        return Promise.reject(refreshError);
      } finally {
        isRefreshing = false;
      }
    }

    return Promise.reject(error);
  },
);
