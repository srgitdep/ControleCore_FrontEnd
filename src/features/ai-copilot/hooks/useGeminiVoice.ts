import { useState, useRef, useCallback, useEffect } from 'react';
import { io, Socket } from 'socket.io-client';
import i18n from 'i18next';
import {
  podeVoltarAOuvir,
  calcularRms,
  contarBlocoDeFala,
  deveInterromper,
} from '../escuta';
import { enderecoDoSocket } from '../../../shared/config/enderecoSocket';
import { PCMPlayer } from '@/shared/utils';
import { api } from '@/shared/config';
import { idiomaActivo } from '@/i18n';
import {
  detectarIdioma,
  escolherVoz,
  expandirParaFala,
  idiomaDeVozDaInterface,
  type IdiomaDeVoz,
} from '../utils/idioma';
import { executeHitlActionApi, type HitlActionPayload, type PassoProgresso } from '../api/copilot.api';

export type VoiceState =
  | 'DISCONNECTED'
  | 'CONNECTING'
  | 'LISTENING'
  | 'EXECUTING_TOOL'
  | 'SPEAKING'
  | 'ERROR';

export interface UseGeminiVoiceReturn {
  state: VoiceState;
  transcript: string;
  interimTranscript: string;
  /** O que a Mayra está a fazer enquanto consulta o sistema, em passos gerais. */
  passos: PassoProgresso[];
  errorMessage: string | null;
  isFallback: boolean;
  startVoiceSession: () => void;
  endVoiceSession: () => void;
  sendTextMessage: (text: string) => void;
  /**
   * Uma acção de escrita à espera de confirmação. Na voz, um «sim» dito não executa nada:
   * só o botão do cartão chama `POST /copilot/action/execute` (ver `hitl-voz.ts` no servidor).
   */
  confirmacao: HitlActionPayload | null;
  /** A confirmação está a ser executada. */
  aConfirmar: boolean;
  /** O desfecho da última confirmação, para o ecrã o mostrar por instantes. */
  desfechoConfirmacao: 'feita' | 'cancelada' | null;
  erroConfirmacao: string | null;
  confirmarAccao: () => Promise<void>;
  cancelarAccao: () => void;
}

export function useGeminiVoice(): UseGeminiVoiceReturn {
  const [state, setState] = useState<VoiceState>('DISCONNECTED');
  const [transcript, setTranscript] = useState<string>('');
  const [interimTranscript, setInterimTranscript] = useState<string>('');
  const [passos, setPassos] = useState<PassoProgresso[]>([]);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [isFallback, setIsFallback] = useState<boolean>(false);
  const [confirmacao, setConfirmacao] = useState<HitlActionPayload | null>(null);
  const [aConfirmar, setAConfirmar] = useState(false);
  const [desfechoConfirmacao, setDesfechoConfirmacao] = useState<'feita' | 'cancelada' | null>(null);
  const [erroConfirmacao, setErroConfirmacao] = useState<string | null>(null);

  const socketRef = useRef<Socket | null>(null);
  // O temporizador que desiste de ligar. Numa ref porque `endVoiceSession` tem de o
  // poder cancelar: sem isso, fechar o ecrã antes de ligar deixava-o a disparar e a
  // marcar ERROR numa sessão que já não existe.
  const esperaDeLigacaoRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  /**
   * Se a Mayra está a falar neste preciso momento.
   *
   * Sem este sinal, o microfone reabria enquanto ela falava e transcrevia a própria
   * voz: o texto dela chegava ao gateway como se fosse do utilizador, e ela respondia
   * às suas próprias frases. Nos registos via-se «Está correto ou se deseja que eu
   * procuro...» a entrar como pergunta — uma frase que ela tinha acabado de dizer.
   */
  const mayraAFalarRef = useRef(false);
  /**
   * Se o Gemini já acabou de gerar o turno em curso (`turn_complete`).
   *
   * Na voz nativa, a Mayra só deixa de estar a falar quando o turno terminou **e** o
   * player esvaziou a fila — o `turn_complete` chega com segundos de áudio ainda por
   * tocar, e um intervalo entre dois blocos esvazia a fila a meio de uma frase.
   */
  const turnoDoModeloTerminadoRef = useRef(false);
  /**
   * O MP3 da ElevenLabs que está a tocar.
   *
   * Era uma variável local dentro do handler, fora do alcance de `endVoiceSession` —
   * e por isso fechar a aba da voz não a calava: a síntese do browser era cancelada,
   * o reprodutor PCM era parado, e este `<audio>` continuava até ao fim.
   */
  const audioDaMayraRef = useRef<HTMLAudioElement | null>(null);
  /** Se há sessão de voz aberta. Nada deve reabrir o microfone depois de fechada. */
  const sessaoActivaRef = useRef(false);
  /** Blocos de áudio seguidos em que se ouviu alguém a falar por cima dela. */
  const blocosDeFalaRef = useRef(0);
  const pcmPlayerRef = useRef<PCMPlayer | null>(null);
  const audioContextRef = useRef<AudioContext | null>(null);
  const mediaStreamRef = useRef<MediaStream | null>(null);
  const processorRef = useRef<ScriptProcessorNode | null>(null);
  const recognitionRef = useRef<any>(null);
  const fallbackModeRef = useRef<boolean>(false);

  /**
   * O idioma da conversa em curso, deduzido da última resposta da Mayra.
   *
   * Numa `ref` e não em `state`: é lido dentro dos handlers do `SpeechRecognition` e do
   * socket, que são criados uma vez e capturariam um valor obsoleto de `state`. E
   * mudá-lo não deve provocar re-renderização — só afecta a próxima chamada.
   *
   * Começa na língua da interface — é a que a pessoa escolheu, e a que mais provavelmente
   * vai falar no primeiro turno, antes de a Mayra ter respondido. Em português (o
   * idioma por omissão do sistema) fica como sempre foi.
   */
  const idiomaDaConversaRef = useRef<IdiomaDeVoz>(idiomaDeVozDaInterface(idiomaActivo()));
  const isRefreshingTokenRef = useRef<boolean>(false);

  // Inicializar PCMPlayer (24kHz para Gemini Live Audio)
  useEffect(() => {
    const player = new PCMPlayer(24000);
    player.aoFicarEmSilencio = () => {
      // Fila vazia antes do fim do turno é só um intervalo entre blocos: ela continua.
      if (!turnoDoModeloTerminadoRef.current) return;
      mayraAFalarRef.current = false;
      setState('LISTENING');
    };
    pcmPlayerRef.current = player;
    return () => {
      if (pcmPlayerRef.current) {
        pcmPlayerRef.current.destroy();
      }
    };
  }, []);

  /**
   * Sanitiza o texto para leitura natural pelo sintetizador do browser.
   *
   * As expansões de abreviatura (`kg` → «quilos», `%` → «por cento») são por língua: a
   * detecção corre sobre o texto em bruto, antes de qualquer substituição, porque depois
   * de trocar siglas por palavras portuguesas o detector veria português mesmo numa
   * resposta em inglês. Sem isto, uma resposta em inglês lia "50%" como "50 por cento" —
   * a frase ficava com uma palavra portuguesa a meio de uma frase inglesa, pior do que
   * deixar o símbolo por expandir.
   */
  const cleanTextForSpeech = useCallback((rawText: string): string => {
    const idioma = detectarIdioma(rawText);

    let cleaned = rawText
      .replace(/\[PERSONA:[^\]]+\]/gi, '')
      .replace(/\*\*([^*]+)\*\*/g, '$1')
      .replace(/\*([^*]+)\*/g, '$1')
      .replace(/```[\s\S]*?```/g, '')
      .replace(/`([^`]+)`/g, '$1')
      .replace(/[\u{1F600}-\u{1F64F}\u{1F300}-\u{1F5FF}\u{1F680}-\u{1F6FF}\u{1F700}-\u{1F77F}\u{1F780}-\u{1F7FF}\u{1F800}-\u{1F8FF}\u{1F900}-\u{1F9FF}\u{1FA00}-\u{1FA6F}\u{1FA70}-\u{1FAFF}\u{2600}-\u{26FF}\u{2700}-\u{27BF}]/gu, '')
      .trim();
    cleaned = expandirParaFala(cleaned, idioma);

    if (cleaned.length > 350) {
      const lastPeriod = cleaned.lastIndexOf('.', 350);
      if (lastPeriod > 100) {
        cleaned = cleaned.substring(0, lastPeriod + 1);
      } else {
        cleaned = cleaned.substring(0, 350);
      }
    }
    return cleaned;
  }, []);

  /**
   * Converte Float32 (-1.0 a 1.0) para PCM Int16 Base64.
   */
  const float32ToBase64Pcm = (inputData: Float32Array): string => {
    const pcm16 = new Int16Array(inputData.length);
    for (let i = 0; i < inputData.length; i++) {
      const s = Math.max(-1, Math.min(1, inputData[i]));
      pcm16[i] = s < 0 ? s * 0x8000 : s * 0x7fff;
    }
    let binary = '';
    const bytes = new Uint8Array(pcm16.buffer);
    const chunkLength = 0x8000;
    for (let i = 0; i < bytes.length; i += chunkLength) {
      binary += String.fromCharCode.apply(
        null,
        Array.from(bytes.subarray(i, i + chunkLength)),
      );
    }
    return btoa(binary);
  };

  /**
   * Encerra todos os recursos de áudio e conexões.
   */
  /** Cala o microfone. O `onend` que isto dispara não o reabre — ver `voltarAOuvir`. */
  const pararDeOuvir = useCallback(() => {
    if (!recognitionRef.current) return;
    try {
      recognitionRef.current.stop();
    } catch (e) {}
  }, []);

  /**
   * Devolve o microfone à escuta — se, e só se, for seguro.
   *
   * Todas as condições têm de passar, e cada uma corresponde a uma avaria observada:
   * a sessão tem de estar aberta (fechar a aba deixava o microfone a reabrir-se),
   * a Mayra não pode estar a falar (senão ela ouve-se a si própria), e o socket tem
   * de estar ligado.
   *
   * O meio segundo de espera não é estético: o altifalante tem cauda, e um microfone
   * aberto cedo demais apanha o fim da frase dela.
   */
  const voltarAOuvir = useCallback(() => {
    setTimeout(() => {
      if (!recognitionRef.current) return;

      // A decisão vive em `escuta.ts`, com testes: cada condição corresponde a uma
      // avaria observada, e errar por excesso não dá erro — só faz a conversa começar
      // a falar sozinha.
      const seguro = podeVoltarAOuvir({
        sessaoActiva: sessaoActivaRef.current,
        emFallback: fallbackModeRef.current,
        mayraAFalar: mayraAFalarRef.current,
        socketLigado: socketRef.current?.connected ?? false,
      });
      if (!seguro) return;
      try {
        // O objecto é reutilizado entre turnos: sem isto o idioma do reconhecimento
        // ficaria preso ao da criação da sessão.
        recognitionRef.current.lang = idiomaDaConversaRef.current;
        recognitionRef.current.start();
      } catch (e) {}
    }, 500);
  }, []);

  /**
   * Cala a Mayra a meio da frase e passa a ouvir.
   *
   * Serve os dois modos, e em cada um há uma coisa diferente a calar: na voz nativa é
   * o reprodutor PCM e é preciso avisar o modelo (senão ele continua a gerar áudio de
   * uma frase que ninguém vai ouvir); no modo de recurso é o MP3 da ElevenLabs ou a
   * síntese do browser.
   */
  const interromperMayra = useCallback(() => {
    if (!mayraAFalarRef.current) return;
    mayraAFalarRef.current = false;
    blocosDeFalaRef.current = 0;

    // Avisa o modelo. Sem isto ele continua a debitar a resposta antiga, e o turno
    // seguinte chega por cima dela.
    if (socketRef.current?.connected) {
      socketRef.current.emit('client_interrupt');
    }

    if (pcmPlayerRef.current) {
      pcmPlayerRef.current.stop();
    }
    if (audioDaMayraRef.current) {
      audioDaMayraRef.current.pause();
      audioDaMayraRef.current = null;
    }
    if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
      window.speechSynthesis.cancel();
    }

    setState('LISTENING');

    // No modo de recurso o microfone estava fechado enquanto ela falava — reabri-lo é
    // o que dá sentido à interrupção. Na voz nativa ele nunca fechou.
    if (fallbackModeRef.current) {
      voltarAOuvir();
    }
  }, [voltarAOuvir]);

  const endVoiceSession = useCallback(() => {
    // Para microfone
    if (processorRef.current) {
      processorRef.current.disconnect();
      processorRef.current = null;
    }
    if (audioContextRef.current) {
      audioContextRef.current.close();
      audioContextRef.current = null;
    }
    if (mediaStreamRef.current) {
      mediaStreamRef.current.getTracks().forEach((track) => track.stop());
      mediaStreamRef.current = null;
    }

    // Para áudio e síntese
    //
    // A sessão fecha primeiro, e só depois se cala o que está a tocar: qualquer
    // `onended` que dispare a seguir encontra `sessaoActivaRef` a falso e não reabre
    // o microfone.
    sessaoActivaRef.current = false;
    mayraAFalarRef.current = false;

    if (pcmPlayerRef.current) {
      pcmPlayerRef.current.stop();
    }
    // O MP3 da ElevenLabs: sem isto, fechar a aba deixava-a a falar até ao fim.
    if (audioDaMayraRef.current) {
      audioDaMayraRef.current.pause();
      audioDaMayraRef.current.src = '';
      audioDaMayraRef.current = null;
    }
    if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
      window.speechSynthesis.cancel();
    }

    // Para SpeechRecognition
    if (recognitionRef.current) {
      try {
        recognitionRef.current.stop();
      } catch (e) {
        // Ignorar
      }
      recognitionRef.current = null;
    }

    // Desconecta socket
    if (esperaDeLigacaoRef.current) {
      clearTimeout(esperaDeLigacaoRef.current);
      esperaDeLigacaoRef.current = null;
    }

    if (socketRef.current) {
      socketRef.current.disconnect();
      socketRef.current = null;
    }

    setState('DISCONNECTED');
    setPassos([]);
    setInterimTranscript('');
    setIsFallback(false);
    fallbackModeRef.current = false;
    // Um cartão aberto não sobrevive à sessão: o servidor já não o espera.
    setConfirmacao(null);
    setAConfirmar(false);
    setDesfechoConfirmacao(null);
    setErroConfirmacao(null);
  }, []);

  /**
   * Inicia o reconhecimento local via SpeechRecognition (Modo Fallback).
   */
  const startFallbackRecognition = useCallback(() => {
    const SpeechRecognitionClass =
      (window as any).SpeechRecognition || (window as any).webkitSpeechRecognition;

    if (!SpeechRecognitionClass) {
      setErrorMessage(i18n.t('voz.erro.sem_reconhecimento', { ns: 'copiloto' }));
      return;
    }

    if (recognitionRef.current) {
      try {
        recognitionRef.current.stop();
      } catch (e) {}
    }

    const recognition = new SpeechRecognitionClass();

    // O `SpeechRecognition` só aceita um idioma de cada vez — não há forma de lhe
    // pedir «português, inglês ou mandarim». Usa-se o da última resposta da Mayra, que é o
    // da conversa em curso: se ela respondeu em inglês, é porque se falou inglês, e o
    // turno seguinte será provavelmente também em inglês.
    //
    // Começa na língua da interface (o valor inicial de `idiomaDaConversaRef`). Quem fala
    // outra língua na primeira frase é reconhecido pior nesse turno, mas a partir da
    // resposta a conversa passa para a língua em que a Mayra respondeu.
    recognition.lang = idiomaDaConversaRef.current;
    recognition.continuous = false;
    recognition.interimResults = true;
    recognition.maxAlternatives = 3;

    recognition.onresult = (event: any) => {
      // Segunda linha de defesa. Mesmo com o microfone bem gerido, um altifalante
      // alto chega a entrar no microfone antes de `pararDeOuvir` fazer efeito. Nada
      // do que se ouve enquanto ela fala pode ser tratado como fala do utilizador.
      if (mayraAFalarRef.current) return;

      let interim = '';
      for (let i = event.resultIndex; i < event.results.length; ++i) {
        if (event.results[i].isFinal) {
          // Selecionar alternativa com maior confiança
          let bestText = event.results[i][0].transcript;
          let bestConfidence = event.results[i][0].confidence;
          for (let j = 1; j < event.results[i].length; j++) {
            if (event.results[i][j].confidence > bestConfidence) {
              bestText = event.results[i][j].transcript;
              bestConfidence = event.results[i][j].confidence;
            }
          }

          if (bestText.trim().length > 2) {
            setTranscript(bestText.trim());
            setInterimTranscript('');
            setState('LISTENING');

            // Enviar texto para o gateway
            if (socketRef.current) {
              socketRef.current.emit('text_input', { text: bestText.trim() });
            }
          }
        } else {
          interim += event.results[i][0].transcript;
          setInterimTranscript(interim);
        }
      }
    };

    recognition.onerror = (event: any) => {
      if (event.error !== 'no-speech' && event.error !== 'aborted') {
        console.warn('Erro SpeechRecognition:', event.error);
      }
    };

    recognition.onend = () => {
      // Reabrir aqui incondicionalmente era o ciclo: o `stop()` que se faz quando a
      // Mayra começa a falar dispara este `onend`, que voltava a abrir o microfone
      // 300 ms depois — com ela ainda a falar. Ela ouvia-se, transcrevia-se, e
      // respondia a si própria. `voltarAOuvir` só reabre quando é seguro.
      voltarAOuvir();
    };

    recognitionRef.current = recognition;
    try {
      recognition.start();
    } catch (e) {}
  }, [voltarAOuvir]);

  /**
   * Captura áudio do microfone (16kHz PCM mono) para envio em tempo real.
   */
  const startMicrophone = useCallback(() => {
    navigator.mediaDevices
      .getUserMedia({
        audio: {
          channelCount: 1,
          echoCancellation: true,
          noiseSuppression: true,
          autoGainControl: true,
        },
      })
      .then((stream) => {
        mediaStreamRef.current = stream;

        const AudioCtxClass = window.AudioContext || (window as any).webkitAudioContext;
        const audioCtx = new AudioCtxClass({ sampleRate: 16000 });
        audioContextRef.current = audioCtx;

        const source = audioCtx.createMediaStreamSource(stream);
        const processor = audioCtx.createScriptProcessor(2048, 1, 1);
        processorRef.current = processor;

        source.connect(processor);
        processor.connect(audioCtx.destination);

        processor.onaudioprocess = (e) => {
          const inputData = e.inputBuffer.getChannelData(0);

          // 1. Deixar espaço para lhe cortar a palavra.
          //
          // A condição era `state === 'SPEAKING'`, e nunca era verdadeira: este
          // `onaudioprocess` fecha sobre o `state` do render em que foi criado — a
          // ligação ainda estava a abrir — e nunca vê os valores seguintes. O barge-in
          // existia no código e não funcionava uma única vez.
          //
          // Uma `ref` não tem esse problema: é sempre a leitura actual.
          //
          // Vale nos dois modos. Antes era excluído o de recurso, que é justamente
          // aquele em que o microfone fecha enquanto ela fala — ou seja, aquele em que
          // não havia mesmo maneira nenhuma de a interromper.
          if (mayraAFalarRef.current) {
            blocosDeFalaRef.current = contarBlocoDeFala(
              calcularRms(inputData),
              blocosDeFalaRef.current,
            );

            if (deveInterromper(mayraAFalarRef.current, blocosDeFalaRef.current)) {
              interromperMayra();
            }
          } else {
            blocosDeFalaRef.current = 0;
          }

          // 2. Enviar chunk de áudio para a Gemini Live API se não estiver em fallback
          if (!fallbackModeRef.current && socketRef.current?.connected) {
            const base64Pcm = float32ToBase64Pcm(inputData);
            socketRef.current.emit('audio_input', { data: base64Pcm });
          }
        };
      })
      .catch((err) => {
        console.error('Erro ao aceder ao microfone:', err);
        setErrorMessage(i18n.t('voz.erro.sem_microfone', { ns: 'copiloto' }));
        setState('ERROR');
      });
  }, [interromperMayra]);

  /**
   * Inicia a sessão de voz conectando ao WebSocket Gateway.
   */
  const startVoiceSession = useCallback(async () => {
    endVoiceSession();

    // Depois de `endVoiceSession`, que a fecha. Enquanto isto for falso, nada reabre
    // o microfone nem deixa um `onended` atrasado mexer no estado.
    sessaoActivaRef.current = true;

    setState('CONNECTING');
    setErrorMessage(null);

    // 1. Obter token de voz temporário via API REST (usa o cookie HttpOnly automaticamente)
    let voiceToken: string | undefined;
    try {
      const tokenRes = await api.get('/copilot/voice-token');
      voiceToken = tokenRes.data?.token;
    } catch (e) {
      console.warn('Aviso: Não foi possível obter token de voz via REST API:', e);
    }

    // O endereço do socket **não** segue a regra do REST, e é aqui que a voz partia.
    //
    // Os pedidos REST saem por caminho relativo (`VITE_API_URL=/api/v1`) para os
    // cookies contarem como *first-party* no iOS. Mas os `rewrites` do Vercel não
    // encaminham WebSockets: apontado à origem da página, o socket ficava pendurado no
    // handshake e este ecrã mostrava «A ligar…» indefinidamente.
    //
    // `enderecoDoSocket()` é o mesmo que o socket dos eventos usa, e conhece
    // `VITE_SOCKET_URL` — o endereço directo da API para exactamente este caso.
    const { endereco: socketHost, avisoDeConfiguracao } = enderecoDoSocket();

    if (avisoDeConfiguracao) {
      console.warn(`[Voz] ${avisoDeConfiguracao}`);
    }

    const socket = io(`${socketHost}/ai-copilot/voice`, {
      auth: { token: voiceToken },
      transports: ['websocket', 'polling'],
      withCredentials: true,
      reconnection: false,
    });

    socketRef.current = socket;

    // Sem isto, um socket que nunca liga deixa o ecrã em «A ligar…» para sempre: o
    // Socket.io não desiste sozinho, e `reconnection` está desligado. Foi assim que a
    // avaria chegou ao utilizador sem nada que a explicasse.
    esperaDeLigacaoRef.current = setTimeout(() => {
      if (socket.connected) return;
      socket.close();
      setErrorMessage(
        avisoDeConfiguracao ??
          i18n.t('voz.erro.tempo_esgotado', { ns: 'copiloto', host: socketHost }),
      );
      setState('ERROR');
    }, 12000);

    socket.on('connect', () => {
      if (esperaDeLigacaoRef.current) clearTimeout(esperaDeLigacaoRef.current);
      setState('LISTENING');
      startMicrophone();
    });

    socket.on('connect_error', (err) => {
      if (esperaDeLigacaoRef.current) clearTimeout(esperaDeLigacaoRef.current);
      setErrorMessage(avisoDeConfiguracao ??
          i18n.t('voz.erro.falha_ligar', { ns: 'copiloto', detalhe: err.message }),);
      setState('ERROR');
    });

    // 1. Chunk de Áudio Nativo (Gemini Live 24kHz)
    socket.on('audio_chunk', (payload: { mimeType: string; data: string }) => {
      // Sem marcar `mayraAFalarRef` aqui, o barge-in do `onaudioprocess` nunca via a
      // Mayra a falar na voz nativa — só no MP3 de recurso, que o marcava — e falar por
      // cima dela não a cortava.
      turnoDoModeloTerminadoRef.current = false;
      mayraAFalarRef.current = true;
      setPassos([]);
      setState('SPEAKING');
      if (pcmPlayerRef.current) {
        pcmPlayerRef.current.feed(payload.data);
      }
    });

    // 2. MP3 da ElevenLabs (TTS Fallback Primário)
    socket.on('system_audio_mp3', (payload: { data: string; text: string }) => {
      setPassos([]);
      setState('SPEAKING');
      mayraAFalarRef.current = true;
      pararDeOuvir();

      // Uma resposta nova cala a anterior: sem isto, duas respostas seguidas tocam
      // sobrepostas e nenhuma se percebe.
      if (audioDaMayraRef.current) {
        audioDaMayraRef.current.pause();
      }

      const audio = new Audio(`data:audio/mp3;base64,${payload.data}`);
      audioDaMayraRef.current = audio;

      const terminou = () => {
        // Só liberta se ainda for este o áudio em curso: uma resposta mais recente
        // pode já ter tomado o lugar, e não é este `onended` que a deve calar.
        if (audioDaMayraRef.current !== audio) return;
        audioDaMayraRef.current = null;
        mayraAFalarRef.current = false;
        if (!sessaoActivaRef.current) return;
        setState('LISTENING');
        voltarAOuvir();
      };

      audio.onended = terminou;
      // Sem isto, um MP3 que falhe a reproduzir deixava `mayraAFalarRef` preso a
      // verdadeiro e o microfone nunca mais reabria: a voz emudecia dos dois lados.
      audio.onerror = terminou;

      audio.play().catch((e) => {
        console.error('Erro ao reproduzir MP3 ElevenLabs:', e);
        terminou();
      });
    });

    // 3. Texto limpo para Web Speech API (TTS Fallback Secundário)
    socket.on('text_chunk', (payload: { text: string }) => {
      // Só o modo de recurso fala por aqui. Na voz nativa a fala é o áudio; um texto que
      // chegasse seria o raciocínio interno do modelo, e lê-lo em voz alta por cima do
      // áudio era exactamente o defeito.
      if (!fallbackModeRef.current) return;
      setPassos([]);
      if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
        window.speechSynthesis.cancel();
        const cleaned = cleanTextForSpeech(payload.text);
        const utterance = new SpeechSynthesisUtterance(cleaned);

        // O idioma sai do texto que a Mayra respondeu, e não de uma constante: se ela
        // responder em inglês (porque lhe falaram inglês), ler a frase com fonética
        // portuguesa torna-a incompreensível.
        //
        // Além do `lang`, escolhe-se a voz: definir `lang` sozinho não muda a voz já
        // seleccionada em alguns browsers, e o resultado seria uma voz portuguesa a
        // tentar ler inglês.
        const idioma = detectarIdioma(cleaned);
        utterance.lang = idioma;

        // Guarda o idioma para o reconhecimento do turno seguinte: se a Mayra
        // respondeu em inglês, é porque se falou inglês, e a pergunta seguinte será
        // provavelmente também em inglês.
        idiomaDaConversaRef.current = idioma;

        const voz = escolherVoz(idioma, window.speechSynthesis.getVoices());
        if (voz) utterance.voice = voz;

        utterance.pitch = 1.1;

        utterance.onstart = () => {
          setState('SPEAKING');
          mayraAFalarRef.current = true;
          pararDeOuvir();
        };

        const terminou = () => {
          mayraAFalarRef.current = false;
          if (!sessaoActivaRef.current) return;
          setState('LISTENING');
          voltarAOuvir();
        };

        utterance.onend = terminou;
        // Um `utterance` que rebente sem `onend` deixaria o microfone fechado para
        // sempre. `onerror` fecha essa porta.
        utterance.onerror = terminou;

        // `mayraAFalarRef` é marcado já aqui, e não só no `onstart`: entre `speak()` e
        // o disparo do `onstart` há uma janela em que o microfone ainda estaria a
        // ouvir, e é onde cabe o início da frase dela.
        mayraAFalarRef.current = true;
        pararDeOuvir();
        window.speechSynthesis.speak(utterance);
      }
    });

    // 4. O que a Mayra está a fazer (consultar dados, ler, interpretar). Chegam só como
    // fase e área — nunca o nome de uma ferramenta; as frases vêm das traduções. Um
    // `entender` abre um turno novo e apaga os passos do anterior.
    socket.on('progresso', (passo: PassoProgresso) => {
      // Um evento atrasado, já com ela a falar, não pode tirá-la do estado de fala.
      if (mayraAFalarRef.current) return;
      setState('EXECUTING_TOOL');
      setPassos((atuais) => {
        if (passo.fase === 'entender') return [passo];
        const ultimo = atuais[atuais.length - 1];
        const repetido = ultimo?.fase === passo.fase && ultimo?.area === passo.area;
        return repetido ? atuais : [...atuais, passo];
      });
    });

    // 5. Outros eventos de ciclo de vida
    // Decide por `ref`s, não por `state`: este handler fecha sobre o `state` do render em
    // que o socket foi criado (ainda «A ligar…») e nunca via o valor actual — a condição
    // `state !== 'SPEAKING'` era sempre verdadeira, e o ecrã passava a «a ouvir» com a
    // Mayra ainda a falar. É o mesmo defeito que já tinha partido o barge-in.
    socket.on('turn_complete', () => {
      turnoDoModeloTerminadoRef.current = true;
      setPassos([]);

      if (fallbackModeRef.current) {
        // No recurso quem sabe quando ela se calou é o `onended` do MP3 ou da síntese.
        // Mexer aqui em `mayraAFalarRef` reabria o microfone a meio da frase dela.
        if (!mayraAFalarRef.current) setState('LISTENING');
        return;
      }

      if (!pcmPlayerRef.current?.aTocar) {
        mayraAFalarRef.current = false;
        setState('LISTENING');
      }
      // Com áudio ainda em fila, é o `aoFicarEmSilencio` do player que fecha o turno.
    });

    socket.on('interrupted', () => {
      setPassos([]);
      mayraAFalarRef.current = false;
      blocosDeFalaRef.current = 0;
      if (pcmPlayerRef.current) {
        pcmPlayerRef.current.stop();
      }
      if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
        window.speechSynthesis.cancel();
      }
      setState('LISTENING');
    });

    socket.on('hitl_action', (pedido: HitlActionPayload) => {
      setConfirmacao(pedido);
      setDesfechoConfirmacao(null);
      setErroConfirmacao(null);
    });

    socket.on('fallback_active', () => {
      setIsFallback(true);
      fallbackModeRef.current = true;
      startFallbackRecognition();
    });

    socket.on('voice_error', async (payload: { message: string }) => {
      console.warn('Erro recebido do Voice Gateway:', payload.message);

      // Tentar auto-refresh se erro for de autenticação expirada
      if (
        (payload.message.includes('expirada') || payload.message.includes('token')) &&
        !isRefreshingTokenRef.current
      ) {
        isRefreshingTokenRef.current = true;
        try {
          await api.post('/auth/refresh');
          isRefreshingTokenRef.current = false;
          // Reconectar sessão após refresh bem-sucedido
          setTimeout(() => startVoiceSession(), 100);
          return;
        } catch (refreshErr) {
          isRefreshingTokenRef.current = false;
          setErrorMessage(i18n.t('voz.erro.sessao_expirada', { ns: 'copiloto' }));
          setState('ERROR');
          return;
        }
      }

      setErrorMessage(payload.message);
      setState('ERROR');
    });

    socket.on('disconnect', () => {
      if (state !== 'DISCONNECTED') {
        setState('DISCONNECTED');
      }
    });
  }, [endVoiceSession, startMicrophone, startFallbackRecognition, cleanTextForSpeech, state, pararDeOuvir, voltarAOuvir]);

  /**
   * Envia uma mensagem de texto alternativa pelo socket ativo.
   *
   * Fora do modo fallback, isto emitia `audio_input` com `data: ''` — um chunk de
   * áudio vazio, nunca o texto escrito. A Gemini Live recebia silêncio, nunca
   * detectava fala, e a sessão ficava muda (só `sessionResumptionUpdate` de rotina,
   * sem nenhum turno). O gateway (`ai-copilot-voice.gateway.ts`) já sabe encaminhar
   * `text_input` para a sessão nativa via `GeminiLiveSession.sendTextMessage` quando
   * ela existe — só faltava emitir o evento certo.
   */
  const sendTextMessage = useCallback((text: string) => {
    if (!text.trim() || !socketRef.current?.connected) return;
    setTranscript(text);
    socketRef.current.emit('text_input', { text: text.trim() });
  }, []);

  /**
   * Executa a acção pelo mesmo endpoint do chat escrito e conta o desfecho ao servidor de
   * voz, para a Mayra dizer «feito» só quando foi mesmo feito. Ao servidor vão apenas
   * booleanos; a frase que o modelo recebe é fixa do lado de lá.
   */
  const confirmarAccao = useCallback(async () => {
    if (!confirmacao || aConfirmar) return;
    if (!confirmacao.acaoId) {
      setErroConfirmacao(i18n.t('erro.confirmacao_expirada', { ns: 'copiloto' }));
      return;
    }
    setAConfirmar(true);
    setErroConfirmacao(null);
    try {
      await executeHitlActionApi(confirmacao.acaoId);
      socketRef.current?.emit('hitl_resultado', { executada: true });
      setConfirmacao(null);
      setDesfechoConfirmacao('feita');
    } catch (error: any) {
      // O cartão fica aberto e o servidor não é avisado: a pessoa pode tentar de novo, e o
      // pedido só fecha com uma confirmação que resulte ou com «Cancelar». Avisar aqui
      // fechava-o do lado do servidor, e um segundo toque bem-sucedido já não seria ouvido.
      setErroConfirmacao(
        error?.response?.data?.message || i18n.t('erro.executar_accao', { ns: 'copiloto' }),
      );
    } finally {
      setAConfirmar(false);
    }
  }, [confirmacao, aConfirmar]);

  // O «Feito» / «Cancelado» fica uns segundos no ecrã e sai.
  useEffect(() => {
    if (!desfechoConfirmacao) return;
    const espera = setTimeout(() => setDesfechoConfirmacao(null), 4000);
    return () => clearTimeout(espera);
  }, [desfechoConfirmacao]);

  const cancelarAccao = useCallback(() => {
    if (!confirmacao) return;
    socketRef.current?.emit('hitl_resultado', { executada: false, cancelada: true });
    setConfirmacao(null);
    setErroConfirmacao(null);
    setDesfechoConfirmacao('cancelada');
  }, [confirmacao]);

  return {
    state,
    transcript,
    interimTranscript,
    passos,
    errorMessage,
    isFallback,
    startVoiceSession,
    endVoiceSession,
    sendTextMessage,
    confirmacao,
    aConfirmar,
    desfechoConfirmacao,
    erroConfirmacao,
    confirmarAccao,
    cancelarAccao,
  };
}
