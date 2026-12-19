import { describe, expect, it } from 'vitest';
import type { TFunction } from 'i18next';
import ptCrm from '@/locales/pt/crm.json';
import { nomeDoMotivo } from './motivos';

/** Um `t` mínimo que lê o catálogo português, com o `defaultValue` como o i18next faz. */
const t = ((chave: string, opcoes?: { defaultValue?: string }) => {
  const valor = chave
    .split('.')
    .reduce<unknown>((no, parte) => (no as Record<string, unknown> | undefined)?.[parte], ptCrm);
  return typeof valor === 'string' ? valor : (opcoes?.defaultValue ?? chave);
}) as unknown as TFunction<'crm'>;

describe('nomeDoMotivo', () => {
  it('um motivo inicial sem nome sai traduzido pelo código', () => {
    expect(nomeDoMotivo({ tipo: 'PERDA', codigo: 'falta_stock', nome: null }, t)).toBe('Falta de stock');
  });

  it('o nome dado pela empresa ganha à tradução', () => {
    expect(nomeDoMotivo({ tipo: 'PERDA', codigo: 'preco', nome: 'Caro demais' }, t)).toBe('Caro demais');
  });

  it('um nome só de espaços conta como sem nome', () => {
    expect(nomeDoMotivo({ tipo: 'ESPERA', codigo: 'aguarda_stock', nome: '   ' }, t)).toBe('Aguarda stock');
  });

  it('um código sem tradução mostra o próprio código em vez de uma chave', () => {
    expect(nomeDoMotivo({ tipo: 'PROCURA', codigo: 'marca_rara', nome: null }, t)).toBe('marca_rara');
  });

  it('todos os motivos iniciais do servidor têm tradução', () => {
    // Espelho de `MOTIVOS_INICIAIS` no backend (`crm/motivos/domain/motivos-iniciais.ts`).
    const iniciais = {
      PERDA: ['preco', 'falta_stock', 'fora_catalogo', 'incompatibilidade', 'prazo', 'escolha_fornecedor', 'cliente_desistiu', 'sem_resposta', 'desconhecido'],
      ESPERA: ['aguarda_stock', 'aguarda_aprovacao_cliente', 'aguarda_prazo', 'outro_evento'],
      PROCURA: ['sem_stock', 'fora_catalogo', 'preco', 'prazo', 'incompatibilidade', 'desconhecido'],
    } as const;
    for (const [tipo, codigos] of Object.entries(iniciais)) {
      for (const codigo of codigos) {
        expect(nomeDoMotivo({ tipo: tipo as 'PERDA', codigo, nome: null }, t)).not.toBe(codigo);
      }
    }
  });
});
