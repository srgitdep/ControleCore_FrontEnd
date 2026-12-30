import { useEffect, type ReactNode } from 'react';
import { useTranslation } from 'react-i18next';
import { Link } from 'react-router-dom';

import { BarraDoSitio, RodapeDoSitio } from '@/features/landing/components/Cromo';
import { idiomaActivo } from '@/i18n';
import { paginaPublica } from '@/seo/paginas';
import { formatData } from '@/shared/utils/formatData';

import { partesDoTexto } from '../texto';
import type { Bloco, DocumentoLegal } from '../tipos';

import '@/features/landing/site.css';

interface PaginaDeTextoProps {
  caminho: string;
  documento: DocumentoLegal;
  /** O que se diz a quem está noutra língua: o texto só existe em português. */
  aviso: string;
  tituloDoIndice: string;
  /** Quem responde pelo texto, ao lado da data. */
  autor?: string;
  /** Depois do texto, a toda a largura. */
  fecho?: ReactNode;
}

/**
 * Uma página de texto corrido — os documentos legais e as páginas de conteúdo: índice, secções e a
 * data em que foi revista.
 *
 * Também corre em Node, para o texto sair já no HTML (`seo/gerar.tsx`): nada de `window` fora dos
 * efeitos.
 *
 * O texto está sempre em português, com `lang="pt"` para o browser de quem lê noutra língua poder
 * oferecer a tradução.
 */
export function PaginaDeTexto({ caminho, documento, aviso, tituloDoIndice, autor, fecho }: PaginaDeTextoProps) {
  useTranslation('site'); // volta a desenhar quando a língua muda
  const revistaEm = paginaPublica(caminho)?.revistaEm;

  // Quem chega por uma ligação a uma secção (`/termos#pagamento`) encontra-a, mesmo quando a página
  // se desenha depois de o browser a procurar. Sem `instant`: o browser já vai a caminho com o
  // deslocamento suave do `index.css`, e um salto a meio somava-se ao dele.
  useEffect(() => {
    document.getElementById(window.location.hash.slice(1))?.scrollIntoView();
  }, []);

  return (
    <div className="cc-sitio" style={{ background: '#fff', color: 'var(--tinta)' }}>
      <BarraDoSitio />

      <main className="cc-caixa cc-legal">
        {idiomaActivo() !== 'pt' && <p className="cc-legal-aviso">{aviso}</p>}

        <article lang="pt">
          <h1>{documento.titulo}</h1>
          <p className="cc-legal-resumo">{documento.resumo}</p>
          {revistaEm && (
            <p className="cc-legal-data">
              Revisto em {formatData(revistaEm)}
              {autor && ` por ${autor}`}
            </p>
          )}

          <details className="cc-legal-indice">
            <summary>{tituloDoIndice}</summary>
            <ol>
              {documento.seccoes.map((s) => (
                <li key={s.id}>
                  <a href={`#${s.id}`}>{s.titulo}</a>
                </li>
              ))}
            </ol>
          </details>

          {documento.seccoes.map((s, i) => (
            <section key={s.id} id={s.id}>
              <h2>
                {i + 1}. {s.titulo}
              </h2>
              {s.blocos.map((b, j) => (
                <BlocoLegal key={j} bloco={b} />
              ))}
            </section>
          ))}
        </article>
      </main>

      {fecho}
      <RodapeDoSitio />
    </div>
  );
}

function BlocoLegal({ bloco }: { bloco: Bloco }) {
  if (typeof bloco === 'string') return <p>{comLigacoes(bloco)}</p>;

  if ('pergunta' in bloco) {
    return (
      <>
        <h3>{bloco.pergunta}</h3>
        <p>{comLigacoes(bloco.resposta)}</p>
      </>
    );
  }

  if ('lista' in bloco) {
    return (
      <ul>
        {bloco.lista.map((item) => (
          <li key={item}>{comLigacoes(item)}</li>
        ))}
      </ul>
    );
  }

  const { cabecalho, linhas } = bloco.tabela;
  return (
    <table>
      <thead>
        <tr>
          {cabecalho.map((c) => (
            <th key={c} scope="col">
              {c}
            </th>
          ))}
        </tr>
      </thead>
      <tbody>
        {linhas.map(([nome, ...celulas]) => (
          <tr key={nome}>
            <th scope="row">{nome}</th>
            {/* No telemóvel a tabela passa a cartões e o cabeçalho sai de vista: o nome da coluna
                vem daqui (`site.css`). */}
            {celulas.map((c, i) => (
              <td key={cabecalho[i + 1]} data-coluna={cabecalho[i + 1]}>
                {comLigacoes(c)}
              </td>
            ))}
          </tr>
        ))}
      </tbody>
    </table>
  );
}

function comLigacoes(texto: string): ReactNode[] {
  return partesDoTexto(texto).map((p, i) => {
    if (p.tipo !== 'ligacao') return p.tipo === 'destaque' ? <strong key={i}>{p.texto}</strong> : p.texto;
    return p.para.startsWith('/') ? (
      <Link key={i} to={p.para}>
        {p.texto}
      </Link>
    ) : (
      <a key={i} href={p.para}>
        {p.texto}
      </a>
    );
  });
}
