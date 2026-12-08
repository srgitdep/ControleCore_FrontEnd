import { useState, useEffect } from 'react';
import { Send, Loader2, Mic } from 'lucide-react';
import { useTranslation } from 'react-i18next';

interface ChatInputProps {
  onSend: (message: string) => void;
  isLoading: boolean;
  onOpenVoice?: () => void;
}

export function ChatInput({ onSend, isLoading, onOpenVoice }: ChatInputProps) {
  const { t } = useTranslation('copiloto');
  const [inputMessage, setInputMessage] = useState('');
  const [currentPath, setCurrentPath] = useState('');

  useEffect(() => {
    setCurrentPath(typeof window !== 'undefined' ? window.location.pathname : '');
  }, []);

  const handleSend = (e?: React.FormEvent) => {
    e?.preventDefault();
    if (!inputMessage.trim() || isLoading) return;
    onSend(inputMessage);
    setInputMessage('');
  };

  const handleKeyDown = (e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      handleSend();
    }
  };

  return (
    <div className="p-4 bg-white border-t border-slate-100 shrink-0">
      {(currentPath.includes('/rh') || currentPath.includes('/funcionarios')) && (
        <div className="flex flex-wrap gap-2 mb-3">
          <button
            onClick={() => onSend(t('entrada.rh_escala_pergunta'))}
            className="text-xs bg-slate-50 border border-slate-200 text-slate-600 px-3 py-1.5 rounded-full hover:bg-slate-100 hover:text-slate-900 transition-colors"
          >
            {t('entrada.rh_escala_rotulo')}
          </button>
          <button
            onClick={() => onSend(t('entrada.rh_anomalias_pergunta'))}
            className="text-xs bg-slate-50 border border-slate-200 text-slate-600 px-3 py-1.5 rounded-full hover:bg-slate-100 hover:text-slate-900 transition-colors"
          >
            {t('entrada.rh_anomalias_rotulo')}
          </button>
        </div>
      )}
      <form
        onSubmit={handleSend}
        className="flex items-center gap-2 relative bg-slate-50 p-1.5 rounded-full border border-slate-200 focus-within:border-indigo-400 focus-within:ring-2 focus-within:ring-indigo-100 transition-all shadow-sm"
      >
        <input
          type="text"
          value={inputMessage}
          onChange={(e) => setInputMessage(e.target.value)}
          onKeyDown={handleKeyDown}
          // O mesmo máximo do servidor (`MAXIMO_CARACTERES_DA_MENSAGEM`): acima dele a
          // mensagem seria recusada depois de escrita.
          maxLength={4000}
          placeholder={t('entrada.placeholder')}
          className="flex-1 bg-transparent border-0 focus:ring-0 px-4 py-1.5 text-sm text-slate-700 placeholder:text-slate-400 outline-none"
          disabled={isLoading}
        />
        {onOpenVoice && (
          <button
            type="button"
            onClick={onOpenVoice}
            title={t('entrada.voz')}
            className="p-2.5 bg-indigo-50 text-indigo-600 rounded-full hover:bg-indigo-100 transition-colors"
          >
            <Mic className="w-4 h-4" />
          </button>
        )}
        <button
          type="submit"
          disabled={!inputMessage.trim() || isLoading}
          className="p-2.5 bg-indigo-600 text-white rounded-full hover:bg-indigo-700 disabled:opacity-50 disabled:cursor-not-allowed transition-colors shadow-sm"
        >
          {isLoading ? <Loader2 className="w-4 h-4 animate-spin" /> : <Send className="w-4 h-4" />}
        </button>
      </form>
      <div className="text-center mt-3">
        <span className="text-[10px] text-slate-400 font-medium">
          {t('entrada.aviso')}
        </span>
      </div>
    </div>
  );
}
