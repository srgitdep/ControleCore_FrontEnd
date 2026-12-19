import type { ReactNode } from 'react';

/**
 * Um campo de formulário com rótulo e, por baixo, o erro ou a ajuda. Usado nos formulários
 * do cliente e dos contactos, para que os dois mostrem os erros do servidor da mesma forma.
 */
export function Campo({
  id,
  rotulo,
  obrigatorio,
  erro,
  ajuda,
  children,
}: {
  id: string;
  rotulo: string;
  obrigatorio?: boolean;
  erro?: string;
  ajuda?: string;
  children: ReactNode;
}) {
  return (
    <div>
      <label htmlFor={id} className="mb-1 block text-sm font-medium text-slate-700">
        {rotulo}
        {obrigatorio && (
          <span className="ml-0.5 text-rose-500" aria-hidden="true">
            *
          </span>
        )}
      </label>
      {children}
      {erro ? (
        <p id={`${id}-erro`} className="mt-1 text-xs text-rose-600">
          {erro}
        </p>
      ) : (
        ajuda && <p className="mt-1 text-xs text-slate-400">{ajuda}</p>
      )}
    </div>
  );
}
