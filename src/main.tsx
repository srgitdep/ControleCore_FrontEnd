import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { Toaster } from 'react-hot-toast';

import './app/index.css';
// Antes da aplicação: o primeiro render já sai na língua certa, e o `lang` da página
// fica certo antes de qualquer leitor de ecrã o ler.
import { carregarIdiomaActivo } from './i18n';
import App from './App';
import { rotaPronta } from './router';

export const queryClient = new QueryClient({
  defaultOptions: {
    queries: {
      retry: 1,
      staleTime: 1000 * 60 * 5, // 5 minutos
    },
  },
});

const raiz = document.getElementById('root')!;

// As páginas públicas já trazem o texto no HTML (`src/seo`). O React desenha por cima, e só
// quando a página está pronta: antes disso, trocava o texto que se está a ler por um sinal de
// espera. Nas outras a raiz vem vazia e desenha-se logo.
const podeDesenhar = () => (raiz.hasChildNodes() ? rotaPronta() : Promise.resolve());

// Quem tem o browser em inglês ou chinês espera pelo catálogo dessa língua (um só chunk) antes
// do primeiro render, para não ver um relâmpago de português. Em `pt` resolve na hora, e uma
// falha de rede não impede a aplicação de arrancar.
void carregarIdiomaActivo().then(podeDesenhar).then(() => createRoot(raiz).render(
  <StrictMode>
    <QueryClientProvider client={queryClient}>

        {/* Toaster global para notificaçíµes react-hot-toast */}
        <Toaster
          position="top-center"
          toastOptions={{
            duration: 4000,
            style: {
              fontSize: '14px',
              fontWeight: 500,
              borderRadius: '8px',
              padding: '12px 16px',
            },
            success: {
              style: {
                background: '#16a34a',
                color: '#ffffff',
                border: 'none',
              },
              iconTheme: {
                primary: '#ffffff',
                secondary: '#16a34a',
              },
            },
            error: {
              style: {
                background: '#dc2626',
                color: '#ffffff',
                border: 'none',
              },
              iconTheme: {
                primary: '#ffffff',
                secondary: '#dc2626',
              },
            },
          }}
        />
        <App />

    </QueryClientProvider>
  </StrictMode>,
));
