import { afterEach, describe, expect, it, vi } from 'vitest';
import { novoUuid } from './novoUuid';

const UUID_V4 = /^[0-9a-f]{8}-[0-9a-f]{4}-4[0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/;

describe('novoUuid', () => {
  afterEach(() => vi.unstubAllGlobals());

  it('é um UUID v4, diferente de cada vez', () => {
    expect(novoUuid()).toMatch(UUID_V4);
    expect(novoUuid()).not.toBe(novoUuid());
  });

  it('também sem `crypto.randomUUID` (HTTP na rede local)', () => {
    const { getRandomValues } = crypto;
    vi.stubGlobal('crypto', { getRandomValues: getRandomValues.bind(crypto) });
    expect(novoUuid()).toMatch(UUID_V4);
    expect(novoUuid()).not.toBe(novoUuid());
  });
});
