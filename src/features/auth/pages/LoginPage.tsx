import { useEffect, useMemo, useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import toast from 'react-hot-toast';
import { useTranslation } from 'react-i18next';
import { ArrowLeft, Eye, EyeOff, Loader2 } from 'lucide-react';

import { useAuth } from '../index';
import { entrarApi, configurarMfaApi, verificarMfaApi } from '../api/auth.api';
import type { AuthUser, ConfiguracaoMfa, DesafioMfa } from '../types';
import { mensagemDeErro } from '@/shared/utils';
import { usePortal } from '@/features/portal-fornecedor/store/usePortalStore';
import { useEstafetaStore } from '@/features/estafeta-app/store/useEstafetaStore';
import { cn } from '@/shared/utils';
import { useBreakpoint } from '@/shared/hooks';
import { idiomaActivo } from '@/i18n';
import { caminhoNaLingua } from '@/seo/paginas';
import { SelectorIdioma } from '@/shared/ui';
import { EMPRESA } from '@/shared/config/empresa';
import { useCopy } from '@/shared/hooks/useCopy';
import { Marca } from '@/features/landing';
import videoLancamento from '@/assets/videos/controlbusiness-lancamento.webm';
import videoLancamentoOpaco from '@/assets/videos/controlbusiness-lancamento-opaco.webm';

import '@/features/landing/site.css';

/**
 * O ecrã de entrada.
 *
 * ## O que mudou, e porquê
 *
 * A versão anterior era um cartão claro à direita e um painel decorativo à
 * esquerda com quatro linhas de funcionalidades. Dois problemas:
 *
 * 1. **Não parecia o sítio.** A landing tem uma identidade — o jogo de azuis, a
 *    marca, a tipografia — e o login não a partilhava. Quem clicava em «Entrar»
 *    aterrava noutro produto.
 * 2. **Dizia «Gestão Industrial Inteligente».** O produto é de retalho. O texto
 *    vinha de quando o ecrã foi copiado de outro projecto, e ninguém reparou porque
 *    estava escrito à mão dentro do JSX, sem passar por sítio nenhum onde se lesse.
 *
 * Agora o painel da esquerda é o **mesmo escuro** das secções invertidas da landing,
 * com a marca em cima, e roda entre as quatro promessas de `auth:login.slides` — que
 * são as quatro dores da landing ditas em duas linhas. O formulário fica à direita,
 * em branco, porque um campo de texto sobre fundo escuro custa a ler.
 *
 * ## A ligação de volta
 *
 * O `Voltar ao início` existe porque não existia: chegado aqui por engano, o único
 * caminho de regresso era o botão do browser. É a mesma razão do `Link` na marca.
 */

// As mensagens do Zod vêm da língua activa: o schema constrói-se dentro do componente.
const criarLoginSchema = (t: (chave: 'validacao.codigo_obrigatorio' | 'validacao.senha_minimo_6') => string) =>
  z.object({
    code: z.string().trim().min(1, t('validacao.codigo_obrigatorio')),
    password: z.string().min(6, t('validacao.senha_minimo_6')),
  });

type LoginForm = z.infer<ReturnType<typeof criarLoginSchema>>;

export function LoginPage() {
  const COPY = useCopy();
  const { entrarComSessao } = useAuth();
  const { entrarComSessao: entrarNoPortal } = usePortal();
  const entrarComoEstafeta = useEstafetaStore((s) => s.entrarComSessao);
  const navigate = useNavigate();
  const [showPassword, setShowPassword] = useState(false);
  const [desafioMfa, setDesafioMfa] = useState<DesafioMfa | null>(null);
  const { t } = useTranslation('auth');

  const concluirEntrada = (user: AuthUser) => {
    entrarComSessao(user);
    toast.success(t('login.sucesso'), { duration: 2000 });

    // `/` e não `/dashboard`: a raiz encaminha cada cargo para o ecrã que lhe serve
    // (`RootRedirectOrLanding`, em `router/index.tsx`) — o Caixa para o Ponto de Venda, o
    // Armazenista para os produtos.
    //
    // O painel só aceita SUPER_ADMIN, ADMIN e MANAGER. Mandando toda a gente para lá, um
    // Operador de Caixa aterrava numa rota que lhe era recusada: via o aviso vermelho «Sem
    // permissão para aceder a esta página» e só depois era reencaminhado para o POS. O
    // acesso estava certo; o erro era o caminho até lá.
    navigate('/', { replace: true });
  };
  const loginSchema = useMemo(() => criarLoginSchema(t), [t]);
  const emEcraLargo = useBreakpoint('sm');

  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm<LoginForm>({ resolver: zodResolver(loginSchema) });

  // Um ecrã só: o código ou e-mail escrito aqui pode ser de um comprador, de um
  // fornecedor ou de um estafeta (`E####`) — `POST /auth/entrar` descobre qual (ver `ResolverEntradaUseCase` no
  // backend) e diz `tipo`, que é o que decide para onde navegar a seguir. O utilizador
  // nunca escolhe o portal: o próprio identificador já o diz.
  const onSubmit = async (data: LoginForm) => {
    try {
      const resposta = await entrarApi({ identificador: data.code, password: data.password });

      if (resposta.tipo === 'ESTAFETA') {
        entrarComoEstafeta(resposta.utilizador);
        toast.success(t('login.sucesso'), { duration: 2000 });
        navigate('/estafeta', { replace: true });
        return;
      }

      if (resposta.tipo === 'FORNECEDOR') {
        await entrarNoPortal(resposta.utilizador);
        toast.success(t('login.sucesso'), { duration: 2000 });
        navigate('/fornecedor', { replace: true });
        return;
      }

      // A senha está certa mas falta o código: não há sessão ainda, só o desafio.
      if ('mfa' in resposta) {
        setDesafioMfa(resposta.mfa);
        return;
      }

      concluirEntrada(resposta.user);
    } catch (err: unknown) {
      let message = (err as { response?: { data?: { message?: string | string[] } } })?.response?.data?.message;
      if (Array.isArray(message)) message = message[0];
      toast.error(message || t('login.erro_generico'));
    }
  };

  return (
    <div className="cc-sitio cc-entrada">
      <PainelDaMarca />

        {/* ── O formulário ─────────────────────────────────────────────────
            `justify-center` centra verticalmente, o que num monitor é o correcto mas
            num telemóvel deixava a metade de cima vazia e o formulário a meio do ecrã.
            A classe alinha ao topo abaixo de `sm` e centra a partir daí. */}
        <div
          className="cc-entrada-form"
          style={{
            display: 'flex',
            flexDirection: 'column',
            alignItems: 'center',
            background: '#fff',
          }}
        >
          <div style={{ width: '100%', maxWidth: 380 }}>
            {/* Sem sessão ainda: a escolha fica neste browser, e o login aplica depois a da conta. */}
            <div style={{ display: 'flex', justifyContent: 'flex-end', marginBottom: 12 }}>
              <SelectorIdioma />
            </div>

            {/* A marca repete-se aqui, e só aparece quando o painel escuro
                desaparece — em telemóvel, sem isto, o ecrã não diz onde se está. */}
            <Link
              to={caminhoNaLingua('/', idiomaActivo())}
              className="cc-entrada-marca-movel"
              style={{ display: 'none', alignItems: 'center', gap: 10, textDecoration: 'none', marginBottom: 32 }}
            >
              <Marca tamanho={30} />
              <span style={{ fontSize: 18, fontWeight: 800, letterSpacing: '-0.025em', color: 'var(--tinta)' }}>
                {COPY.MARCA.NOME}
              </span>
            </Link>

            <h1
              style={{
                margin: 0,
                fontSize: 26,
                fontWeight: 700,
                letterSpacing: '-0.03em',
                color: 'var(--tinta)',
              }}
            >
              {t('login.titulo')}
            </h1>
            <p style={{ margin: '8px 0 0', fontSize: 14.5, lineHeight: 1.55, color: 'var(--tinta-suave)' }}>
              {t('login.subtitulo')}
            </p>

            {desafioMfa ? (
              <PassoMfa
                desafio={desafioMfa}
                onSessao={concluirEntrada}
                onRecomecar={() => setDesafioMfa(null)}
              />
            ) : (
            <form onSubmit={handleSubmit(onSubmit)} noValidate style={{ display: 'grid', gap: 18, marginTop: 30 }}>
              <div style={{ display: 'grid', gap: 7 }}>
                <label htmlFor="code" style={etiquetaCampo}>
                  {t('login.campo_codigo')}
                </label>
                <input
                  id="code"
                  type="text"
                  autoComplete="username"
                  // Só em ecrã largo: num telemóvel, `autoFocus` abre o teclado
                  // virtual ao carregar a página, que tapa metade do ecrã antes de o
                  // utilizador ter visto onde está.
                  autoFocus={emEcraLargo}
                  // `characters` e não `words`: um código de acesso como «S001» não é
                  // uma palavra, e o teclado do telemóvel capitalizaria a primeira
                  // letra do que se escrevesse.
                  autoCapitalize="characters"
                  autoCorrect="off"
                  spellCheck={false}
                  placeholder={t('login.campo_codigo_dica')}
                  aria-invalid={!!errors.code}
                  {...register('code')}
                  className={cn('cc-campo', errors.code && 'cc-campo--erro')}
                />
                {errors.code && <p style={erroCampo}>{errors.code.message}</p>}
              </div>

              <div style={{ display: 'grid', gap: 7 }}>
                <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 12 }}>
                  <label htmlFor="password" style={etiquetaCampo}>
                    {t('login.campo_senha')}
                  </label>
                  <Link
                    to="/recuperar-senha"
                    style={{ fontSize: 12.5, fontWeight: 600, color: 'var(--azul-fundo)', textDecoration: 'none' }}
                  >
                    {t('login.esqueceu')}
                  </Link>
                </div>
                <div style={{ position: 'relative' }}>
                  <input
                    id="password"
                    type={showPassword ? 'text' : 'password'}
                    autoComplete="current-password"
                    placeholder={t('login.campo_senha_dica')}
                    aria-invalid={!!errors.password}
                    {...register('password')}
                    className={cn('cc-campo', 'cc-campo--com-botao', errors.password && 'cc-campo--erro')}
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword((v) => !v)}
                    tabIndex={-1}
                    aria-label={showPassword ? t('login.ocultar_senha') : t('login.mostrar_senha')}
                    style={{
                      position: 'absolute',
                      right: 12,
                      top: '50%',
                      transform: 'translateY(-50%)',
                      display: 'grid',
                      placeItems: 'center',
                      background: 'none',
                      border: 0,
                      cursor: 'pointer',
                      color: 'var(--tinta-tenue)',
                      padding: 2,
                    }}
                  >
                    {showPassword ? <EyeOff size={17} /> : <Eye size={17} />}
                  </button>
                </div>
                {errors.password && <p style={erroCampo}>{errors.password.message}</p>}
              </div>

              <button
                type="submit"
                disabled={isSubmitting}
                className="cc-botao cc-botao--cheio"
                style={{ width: '100%', marginTop: 4, opacity: isSubmitting ? 0.65 : 1 }}
              >
                {isSubmitting ? (
                  <>
                    <Loader2 size={16} className="cc-gira" />
                    {t('login.a_submeter')}
                  </>
                ) : (
                  t('login.submeter')
                )}
              </button>
            </form>
            )}

            <Link
              to={caminhoNaLingua('/', idiomaActivo())}
              style={{
                display: 'inline-flex',
                alignItems: 'center',
                gap: 6,
                marginTop: 26,
                fontSize: 13,
                color: 'var(--tinta-tenue)',
                textDecoration: 'none',
              }}
            >
              <ArrowLeft size={14} />
              {t('login.voltar')}
            </Link>

            <p style={{ marginTop: 14, fontSize: 12.5, color: 'var(--tinta-tenue)' }}>
              {t('login.quer_comprar')}{' '}
              <Link to="/loja" style={{ fontWeight: 600, color: 'var(--azul-fundo)', textDecoration: 'none' }}>
                {t('login.ir_a_loja')}
              </Link>
            </p>
          </div>
        </div>
    </div>
  );
}

/**
 * O painel escuro da esquerda.
 *
 * Roda entre os slides a cada 5 segundos. O texto muda com uma transição de
 * opacidade em vez de aparecer de golpe, e a altura é reservada — sem isso, slides
 * de comprimentos diferentes fazem os pontos saltar de posição.
 */
function PainelDaMarca() {
  const COPY = useCopy();
  const { t } = useTranslation('auth');
  // O `0|1|2|3` fixa os índices no tipo: o catálogo guarda os slides como `slides.0`…`slides.3`.
  const slides = ([0, 1, 2, 3] as const).map((i) => ({
    titulo: t(`login.slides.${i}.titulo`),
    descricao: t(`login.slides.${i}.descricao`),
  }));
  const [actual, setActual] = useState(0);
  const reduzirMovimento = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const [painelVisivel, setPainelVisivel] = useState(() => window.matchMedia('(min-width: 961px)').matches);

  useEffect(() => {
    const mq = window.matchMedia('(min-width: 961px)');
    const aoMudar = () => setPainelVisivel(mq.matches);
    mq.addEventListener('change', aoMudar);
    return () => mq.removeEventListener('change', aoMudar);
  }, []);

  useEffect(() => {
    // `prefers-reduced-motion` desliga a rotação por completo: aqui o movimento não
    // transporta informação que se perca — os quatro slides dizem o mesmo de quatro
    // maneiras, e ficar no primeiro não priva ninguém de nada.
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    const t = setInterval(() => setActual((a) => (a + 1) % slides.length), 5000);
    return () => clearInterval(t);
  }, [slides.length]);

  return (
    <div
      className="cc-entrada-painel"
      style={{
        position: 'relative',
        display: 'flex',
        flexDirection: 'column',
        justifyContent: 'space-between',
        gap: 40,
        padding: 'clamp(32px, 4vw, 56px)',
        background: 'linear-gradient(160deg, var(--escuro) 0%, var(--escuro-alt) 100%)',
        overflow: 'hidden',
      }}
    >
      {/* Duas manchas de azul e uma grelha de pontos. É o que dá profundidade a um
          fundo liso sem meter uma fotografia que não diz nada. */}
      <div
        aria-hidden
        style={{
          position: 'absolute',
          inset: 0,
          opacity: 0.16,
          backgroundImage: 'radial-gradient(circle at 1px 1px, #93c5fd 1px, transparent 0)',
          backgroundSize: '30px 30px',
        }}
      />
      <div
        aria-hidden
        style={{
          position: 'absolute',
          top: -140,
          right: -140,
          width: 420,
          height: 420,
          borderRadius: 999,
          background: 'rgb(37 99 235 / 0.28)',
          filter: 'blur(90px)',
        }}
      />
      <div
        aria-hidden
        style={{
          position: 'absolute',
          bottom: -160,
          left: -120,
          width: 400,
          height: 400,
          borderRadius: 999,
          background: 'rgb(96 165 250 / 0.16)',
          filter: 'blur(90px)',
        }}
      />

      <Link
        to={caminhoNaLingua('/', idiomaActivo())}
        style={{ position: 'relative', display: 'flex', alignItems: 'center', gap: 11, textDecoration: 'none' }}
      >
        <Marca tamanho={34} />
        <span style={{ fontSize: 19, fontWeight: 800, letterSpacing: '-0.025em', color: '#f4f8ff' }}>
          {COPY.MARCA.NOME}
        </span>
      </Link>

      {/* O vídeo é 16:9 e este painel é quase quadrado: como fundo com `cover` cortava-o
          a uma fatia e o texto do próprio vídeo chocava com os slides. Aqui mostra-se
          inteiro (`contain`), entre a marca e os slides, a ocupar a altura que sobra.
          Só é montado quando o painel é visível (acima de 960px, ver `site.css`) — em
          telemóvel o painel está escondido e o ficheiro nem se descarrega.
          Sem sombra nem cantos, para não parecer uma caixa: o vídeo tem fundo
          transparente e o deste painel vê-se por trás. Onde a transparência não existe
          (WebKit, ver `semVideoTransparente`) vai a versão opaca, já com o fundo do
          painel, e a máscara esbate-lhe as bordas. Os 4%/7% só apanham fundo — o
          conteúdo do vídeo fica a ≥62px da borda dos lados e ≥76px em cima e em baixo
          (ver `scripts/video-login`). */}
      <div style={{ position: 'relative', flex: 1, minHeight: 0, display: 'flex', alignItems: 'center' }}>
        {painelVisivel && (
          <video
            aria-hidden
            autoPlay={!reduzirMovimento}
            loop
            muted
            playsInline
            preload="auto"
            style={{
              width: '100%',
              maxHeight: '100%',
              aspectRatio: '16 / 9',
              objectFit: 'contain',
              ...bordasEsbatidas,
            }}
          >
            <source src={semVideoTransparente() ? videoLancamentoOpaco : videoLancamento} type="video/webm" />
          </video>
        )}
      </div>

      <div style={{ position: 'relative' }}>
        {/* Altura reservada para o slide mais alto. */}
        <div style={{ minHeight: 148 }}>
          {slides.map((s, i) => (
            <div
              key={s.titulo}
              aria-hidden={i !== actual}
              style={{
                display: i === actual ? 'block' : 'none',
                animation: 'cc-aparece 520ms ease-out',
              }}
            >
              <h2
                style={{
                  margin: 0,
                  maxWidth: '20ch',
                  fontSize: 'clamp(26px, 3vw, 34px)',
                  fontWeight: 700,
                  lineHeight: 1.15,
                  letterSpacing: '-0.03em',
                  color: '#f4f8ff',
                }}
              >
                {s.titulo}
              </h2>
              <p
                style={{
                  margin: '14px 0 0',
                  maxWidth: '44ch',
                  fontSize: 15,
                  lineHeight: 1.65,
                  color: '#9fb3cf',
                }}
              >
                {s.descricao}
              </p>
            </div>
          ))}
        </div>

        <div role="tablist" aria-label={t('login.destaques')} style={{ display: 'flex', gap: 7, marginTop: 26 }}>
          {slides.map((s, i) => (
            <button
              key={s.titulo}
              type="button"
              role="tab"
              aria-selected={i === actual}
              aria-label={s.titulo}
              onClick={() => setActual(i)}
              style={{
                width: i === actual ? 26 : 8,
                height: 4,
                padding: 0,
                borderRadius: 999,
                border: 0,
                cursor: 'pointer',
                background: i === actual ? 'var(--azul-claro)' : 'rgb(148 197 253 / 0.28)',
                transition: 'width 300ms, background-color 300ms',
              }}
            />
          ))}
        </div>
      </div>

      <p style={{ position: 'relative', margin: 0, fontSize: 12, color: '#617ea6' }}>
        © {new Date().getFullYear()} {EMPRESA.NOME_LEGAL}. {t('login.direitos')}
      </p>
    </div>
  );
}

/**
 * O segundo passo, entre a senha aceite e a sessão.
 *
 * Na primeira vez (`CONFIGURAR`) pede o QR ao servidor e mostra-o com o segredo em texto ao
 * lado — num computador sem câmara não há como ler o QR, e o segredo escreve-se à mão na
 * aplicação. Depois disso, e em todas as entradas seguintes, é só o código de 6 dígitos.
 *
 * Um desafio expirado (5 min) ou recusado não se recupera aqui: volta-se à senha.
 */
function PassoMfa({
  desafio,
  onSessao,
  onRecomecar,
}: {
  desafio: DesafioMfa;
  onSessao: (user: AuthUser) => void;
  onRecomecar: () => void;
}) {
  const { t } = useTranslation('auth');
  const [configuracao, setConfiguracao] = useState<ConfiguracaoMfa | null>(null);
  const [erroConfiguracao, setErroConfiguracao] = useState<string | null>(null);
  const [codigo, setCodigo] = useState('');
  const [aVerificar, setAVerificar] = useState(false);
  const aConfigurar = desafio.etapa === 'CONFIGURAR';

  useEffect(() => {
    if (!aConfigurar) return;
    let cancelado = false;
    configurarMfaApi(desafio.desafio)
      .then((c) => !cancelado && setConfiguracao(c))
      .catch((e: unknown) => !cancelado && setErroConfiguracao(mensagemDeErro(e, t('login.mfa.erro_qr'))));
    return () => {
      cancelado = true;
    };
  }, [aConfigurar, desafio.desafio, t]);

  const verificar = async (e: React.FormEvent) => {
    e.preventDefault();
    setAVerificar(true);
    try {
      const { user } = await verificarMfaApi(desafio.desafio, codigo);
      onSessao(user);
    } catch (err) {
      toast.error(mensagemDeErro(err, t('login.mfa.erro_codigo')));
      setCodigo('');
    } finally {
      setAVerificar(false);
    }
  };

  const codigoCompleto = /^\d{6}$/.test(codigo);

  return (
    <div style={{ display: 'grid', gap: 18, marginTop: 30 }}>
      <div>
        <h2 style={{ margin: 0, fontSize: 18, fontWeight: 700, color: 'var(--tinta)' }}>
          {aConfigurar ? t('login.mfa.titulo_configurar') : t('login.mfa.titulo_codigo')}
        </h2>
        <p style={{ margin: '6px 0 0', fontSize: 13.5, lineHeight: 1.55, color: 'var(--tinta-suave)' }}>
          {aConfigurar ? t('login.mfa.texto_configurar') : t('login.mfa.texto_codigo')}
        </p>
      </div>

      {aConfigurar && (
        <div style={{ display: 'grid', justifyItems: 'center', gap: 10 }}>
          {configuracao ? (
            <>
              <img
                src={configuracao.qrCode}
                alt={t('login.mfa.qr_alt')}
                width={200}
                height={200}
                style={{ borderRadius: 8, border: '1px solid #e2e8f0' }}
              />
              <p style={{ margin: 0, fontSize: 12, color: 'var(--tinta-tenue)', textAlign: 'center' }}>
                {t('login.mfa.segredo_manual')}
              </p>
              <code
                style={{
                  fontSize: 13,
                  letterSpacing: '0.08em',
                  wordBreak: 'break-all',
                  textAlign: 'center',
                  color: 'var(--tinta)',
                }}
              >
                {configuracao.segredo.replace(/(.{4})/g, '$1 ').trim()}
              </code>
            </>
          ) : erroConfiguracao ? (
            <p style={erroCampo}>{erroConfiguracao}</p>
          ) : (
            <div
              aria-label={t('login.mfa.a_gerar')}
              style={{ width: 200, height: 200, borderRadius: 8, background: '#f1f5f9' }}
              className="animate-pulse"
            />
          )}
        </div>
      )}

      <form onSubmit={verificar} noValidate style={{ display: 'grid', gap: 14 }}>
        <div style={{ display: 'grid', gap: 7 }}>
          <label htmlFor="codigo-mfa" style={etiquetaCampo}>
            {t('login.mfa.campo_codigo')}
          </label>
          <input
            id="codigo-mfa"
            inputMode="numeric"
            autoComplete="one-time-code"
            autoFocus
            maxLength={6}
            placeholder="000000"
            value={codigo}
            onChange={(e) => setCodigo(e.target.value.replace(/\D/g, '').slice(0, 6))}
            className="cc-campo"
            style={{ letterSpacing: '0.3em', fontVariantNumeric: 'tabular-nums' }}
          />
        </div>
        <button
          type="submit"
          disabled={!codigoCompleto || aVerificar || (aConfigurar && !configuracao)}
          className="cc-botao cc-botao--cheio"
          style={{ width: '100%', opacity: !codigoCompleto || aVerificar ? 0.65 : 1 }}
        >
          {aVerificar ? (
            <>
              <Loader2 size={16} className="cc-gira" />
              {t('login.mfa.a_verificar')}
            </>
          ) : (
            t('login.mfa.verificar')
          )}
        </button>
      </form>

      <button
        type="button"
        onClick={onRecomecar}
        style={{
          justifySelf: 'start',
          display: 'inline-flex',
          alignItems: 'center',
          gap: 6,
          background: 'none',
          border: 0,
          padding: 0,
          cursor: 'pointer',
          fontSize: 13,
          color: 'var(--tinta-tenue)',
        }}
      >
        <ArrowLeft size={14} />
        {t('login.mfa.recomecar')}
      </button>
    </div>
  );
}

const etiquetaCampo: React.CSSProperties = {
  fontSize: 13,
  fontWeight: 600,
  color: 'var(--tinta)',
};

const erroCampo: React.CSSProperties = {
  margin: 0,
  fontSize: 12,
  fontWeight: 500,
  color: '#dc2626',
};

/** O Safari, e todos os browsers do iPad e do iPhone (por baixo são WebKit), não
 *  mostram a transparência de um vídeo VP9: onde há sombra apareceria preto. Esses
 *  levam a versão opaca do vídeo; o Chrome, o Edge e o Firefox, a transparente. */
function semVideoTransparente(): boolean {
  const ua = navigator.userAgent;
  return /AppleWebKit/.test(ua) && !/Chrome\/|Chromium\//.test(ua);
}

/** Duas rampas (horizontal e vertical) cruzadas: o vídeo fica opaco ao centro e
 *  transparente nas quatro bordas, sem linha nem canto à vista. O prefixo
 *  `-webkit-` é para o Safari anterior ao 15.4. */
const rampaHorizontal = 'linear-gradient(to right, transparent, #000 4%, #000 96%, transparent)';
const rampaVertical = 'linear-gradient(to bottom, transparent, #000 7%, #000 93%, transparent)';
const bordasEsbatidas: React.CSSProperties = {
  maskImage: `${rampaHorizontal}, ${rampaVertical}`,
  maskComposite: 'intersect',
  WebkitMaskImage: `${rampaHorizontal}, ${rampaVertical}`,
  WebkitMaskComposite: 'source-in',
};
