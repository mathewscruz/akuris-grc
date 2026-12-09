import { describe, expect, it } from 'vitest';
import { perfilEmCasa } from '@/lib/consultoria/pessoas';

describe('perfil visto da casa da consultoria', () => {
  it('quem está num cliente aparece com a empresa, o papel e o perfil de casa', () => {
    expect(perfilEmCasa({ empresa_id: 'e1', role: 'admin', permission_profile_id: 'pf-espaco',
      empresa_origem_id: 'c', role_origem: 'user', permission_profile_origem_id: 'pf-casa' }))
      .toEqual({ empresa_id: 'c', role: 'user', permission_profile_id: 'pf-casa', emCliente: true });
  });
  it('quem está em casa fica como está', () => {
    expect(perfilEmCasa({ empresa_id: 'c', role: 'admin', permission_profile_id: null,
      empresa_origem_id: null, role_origem: null, permission_profile_origem_id: null }))
      .toEqual({ empresa_id: 'c', role: 'admin', permission_profile_id: null, emCliente: false });
  });
});
