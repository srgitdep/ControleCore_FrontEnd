import { useState } from 'react';
import { Download, Share, X } from 'lucide-react';
import { cn } from '@/shared/utils';
import { useInstalacao } from '@/shared/pwa/instalacao';

interface Props {
  /** O manifest da aplicação a instalar. */
  manifest: string;
  /** Onde fica guardado que a pessoa dispensou o convite, neste aparelho. */
  chaveDispensado: string;
  textos: { titulo: string; ios: string; android: string; botao: string; dispensar: string };
  className?: string;
}

function foiDispensado(chave: string): boolean {
  try {
    return localStorage.getItem(chave) === '1';
  } catch {
    return false;
  }
}

/**
 * Convida a instalar a aplicação. Existe porque os dois sistemas fazem isto de maneira diferente: o
 * Chrome (computador e Android) oferece um botão; o iPhone **não tem** esse evento — a única via é
 * «Partilhar → Adicionar ao ecrã principal», e sem instalar o iOS apaga o armazenamento da página ao
 * fim de 7 dias sem uso e não deixa receber avisos. Instalada ou dispensada, não aparece.
 */
export function AjudaDeInstalacao({ manifest, chaveDispensado, textos, className }: Props) {
  const { estado, instalar } = useInstalacao(manifest);
  const [dispensado, setDispensado] = useState(() => foiDispensado(chaveDispensado));

  if (dispensado || estado === 'nao') return null;

  const dispensar = () => {
    try {
      localStorage.setItem(chaveDispensado, '1');
    } catch {
      // Sem armazenamento: dispensa-se só até recarregar.
    }
    setDispensado(true);
  };

  const Icone = estado === 'iphone' ? Share : Download;

  return (
    <div className={cn('flex items-start gap-3 rounded-2xl border border-blue-200 bg-blue-50 p-4 text-sm text-blue-900', className)}>
      <Icone size={18} className="mt-0.5 shrink-0" />
      <div className="min-w-0 flex-1">
        <p className="font-semibold">{textos.titulo}</p>
        <p className="mt-0.5 text-xs text-blue-800">{estado === 'iphone' ? textos.ios : textos.android}</p>
        {estado === 'pronta' && (
          <button
            type="button"
            onClick={() => void instalar()}
            className="mt-2 h-10 rounded-xl bg-blue-600 px-4 text-xs font-semibold text-white"
          >
            {textos.botao}
          </button>
        )}
      </div>
      <button type="button" onClick={dispensar} aria-label={textos.dispensar} className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl text-blue-700">
        <X size={16} />
      </button>
    </div>
  );
}
