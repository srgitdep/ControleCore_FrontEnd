import { useTranslation } from 'react-i18next';

/** O que se vê ao abrir o sistema directamente numa página, enquanto ela se descarrega. */
export function PaginaAEspera() {
  const { t } = useTranslation('shell');
  return (
    <div role="status" className="flex min-h-screen items-center justify-center bg-white">
      <div className="h-10 w-10 animate-spin rounded-full border-4 border-blue-600 border-t-transparent" />
      <span className="sr-only">{t('rota.a_carregar')}</span>
    </div>
  );
}
