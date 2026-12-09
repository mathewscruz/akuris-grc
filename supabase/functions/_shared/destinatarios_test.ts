import { destinatariosDaEmpresa, pessoaDaEmpresa } from "./destinatarios.ts";

function assertEquals(a: unknown, b: unknown, msg?: string) {
  if (JSON.stringify(a) !== JSON.stringify(b)) {
    throw new Error(`${msg ?? "assertEquals"}: ${JSON.stringify(a)} !== ${JSON.stringify(b)}`);
  }
}

function clienteFalso(resposta: { data: unknown; error: { message: string } | null }) {
  const chamadas: Array<{ fn: string; args: Record<string, unknown> }> = [];
  return {
    chamadas,
    rpc(fn: string, args: Record<string, unknown>) {
      chamadas.push({ fn, args });
      return Promise.resolve(resposta);
    },
  };
}

Deno.test("destinatariosDaEmpresa pergunta à base quem recebe os avisos da empresa", async () => {
  const linha = { user_id: "u1", nome: "Ana", email: "ana@x.pt", notificar_por_email: true, notificar_na_aplicacao: true };
  const db = clienteFalso({ data: [linha], error: null });
  const r = await destinatariosDaEmpresa(db, "emp-1", { soAdmins: true });
  assertEquals(db.chamadas, [{ fn: "destinatarios_da_empresa", args: { p_empresa: "emp-1", p_so_admins: true } }]);
  assertEquals(r, [linha]);
});

Deno.test("destinatariosDaEmpresa sem dados devolve lista vazia", async () => {
  const r = await destinatariosDaEmpresa(clienteFalso({ data: null, error: null }), "emp-1", { soAdmins: false });
  assertEquals(r, []);
});

Deno.test("destinatariosDaEmpresa propaga o erro da base", async () => {
  let erro = "";
  try {
    await destinatariosDaEmpresa(clienteFalso({ data: null, error: { message: "boom" } }), "emp-1", { soAdmins: true });
  } catch (e) {
    erro = (e as Error).message;
  }
  assertEquals(erro.includes("boom"), true, "a mensagem da base chega a quem chama");
});

Deno.test("pessoaDaEmpresa devolve o booleano da base", async () => {
  const db = clienteFalso({ data: true, error: null });
  assertEquals(await pessoaDaEmpresa(db, "u1", "emp-1"), true);
  assertEquals(db.chamadas, [{ fn: "pessoa_da_empresa", args: { p_user: "u1", p_empresa: "emp-1" } }]);
  assertEquals(await pessoaDaEmpresa(clienteFalso({ data: null, error: { message: "x" } }), "u1", "e"), false);
});
