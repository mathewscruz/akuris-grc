import { temCreditoIA } from "./creditos.ts";

function assertEquals(a: unknown, b: unknown, msg?: string) {
  if (a !== b) throw new Error(`${msg ?? "assertEquals"}: ${a} !== ${b}`);
}

// Cliente falso: devolve a linha da empresa pedida em .eq('id', x).
function cliente(linhas: Record<string, unknown>) {
  return {
    from: () => ({
      select: () => ({
        eq: (_c: string, id: string) => ({ maybeSingle: async () => ({ data: linhas[id] ?? null, error: null }) }),
      }),
    }),
  };
}

Deno.test("empresa B2B: decide pelo próprio consumo", async () => {
  const c = cliente({ b: { consultoria_id: null, creditos_consumidos: 10, planos: { creditos_franquia: 10 } } });
  assertEquals(await temCreditoIA(c, "b"), false);
});

Deno.test("espaço de cliente: decide pelo consumo da consultoria que paga", async () => {
  const c = cliente({
    e1: { consultoria_id: "c", creditos_consumidos: 0, planos: { creditos_franquia: 50 } },
    c: { consultoria_id: null, creditos_consumidos: 50, planos: { creditos_franquia: 50 } },
  });
  assertEquals(await temCreditoIA(c, "e1"), false, "a consultoria esgotou: o espaço também");
});

Deno.test("espaço com a consultoria ainda com saldo: passa", async () => {
  const c = cliente({
    e1: { consultoria_id: "c", creditos_consumidos: 0, planos: { creditos_franquia: 50 } },
    c: { consultoria_id: null, creditos_consumidos: 49, planos: { creditos_franquia: 50 } },
  });
  assertEquals(await temCreditoIA(c, "e1"), true);
});
