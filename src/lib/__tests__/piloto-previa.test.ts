import { describe, expect, it } from 'vitest';
import { hostDePrevia } from '@/lib/piloto-previa';

describe('piloto só na prévia', () => {
  it('fica ligado no desenvolvimento e nas prévias', () => {
    for (const host of [
      'localhost',
      'id-preview--e64d00f7-1631-421a-bcc8-86aa27d8fb2a.lovable.app',
      'id-preview-6--e64d00f7-1631-421a-bcc8-86aa27d8fb2a.lovable.app',
      'preview--akuris-grc.lovable.app',
      'e64d00f7-1631-421a-bcc8-86aa27d8fb2a.lovableproject.com',
    ]) expect(hostDePrevia(host), host).toBe(true);
  });
  it('fica desligado no site publicado', () => {
    for (const host of ['akuris.pt', 'akuris.com.br', 'www.akuris.com.br', 'akuris-grc.lovable.app', 'id-preview--x.evil.com'])
      expect(hostDePrevia(host), host).toBe(false);
  });
});
