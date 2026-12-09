import { podeExcluirPessoa } from "./exclusao-de-pessoa.ts";

function assertEquals(a: unknown, b: unknown, msg?: string) {
  if (a !== b) throw new Error(`${msg ?? "assertEquals"}: ${a} !== ${b}`);
}

const C = "casa-c", E1 = "espaco-e1", B = "empresa-b";

Deno.test("admin B2B exclui um usuário da própria empresa", () => {
  assertEquals(podeExcluirPessoa({ role: "admin", empresa_id: B, empresa_origem_id: null },
    { role: "user", empresa_id: B, empresa_origem_id: null }), true);
});

Deno.test("admin dentro de um cliente não exclui ninguém (o cliente não tem utilizadores próprios)", () => {
  assertEquals(podeExcluirPessoa({ role: "admin", empresa_id: E1, empresa_origem_id: C },
    { role: "admin", empresa_id: E1, empresa_origem_id: C }), false);
});

Deno.test("admin da consultoria, em casa, exclui um consultor seu que está num cliente", () => {
  assertEquals(podeExcluirPessoa({ role: "admin", empresa_id: C, empresa_origem_id: null },
    { role: "user", empresa_id: E1, empresa_origem_id: C }), true);
});

Deno.test("admin de outra empresa não exclui", () => {
  assertEquals(podeExcluirPessoa({ role: "admin", empresa_id: B, empresa_origem_id: null },
    { role: "user", empresa_id: E1, empresa_origem_id: C }), false);
});

Deno.test("ninguém além do super-admin exclui um super-admin; user nunca exclui", () => {
  assertEquals(podeExcluirPessoa({ role: "admin", empresa_id: B, empresa_origem_id: null },
    { role: "super_admin", empresa_id: B, empresa_origem_id: null }), false);
  assertEquals(podeExcluirPessoa({ role: "user", empresa_id: B, empresa_origem_id: null },
    { role: "user", empresa_id: B, empresa_origem_id: null }), false);
  assertEquals(podeExcluirPessoa({ role: "super_admin", empresa_id: B, empresa_origem_id: null },
    { role: "user", empresa_id: E1, empresa_origem_id: C }), true);
});
