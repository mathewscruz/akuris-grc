import { defineConfig, type Plugin } from "vite";
import react from "@vitejs/plugin-react-swc";
import path from "path";
import { componentTagger } from "lovable-tagger";
import { politicaCspParaMeta } from "./src/lib/seguranca/politica-csp";
import { publicPrerender } from './scripts/public-prerender';

/**
 * Injeta o `<meta>` de CSP APENAS no build de produção.
 *
 * Em desenvolvimento o Vite precisa de `eval` e de inline para o HMR — um CSP
 * estrito partiria o servidor de dev. Por isso a política não vive no
 * `index.html` (que o dev também serve); é colada aqui, e só quando `apply` é
 * `build`. O dev fica intacto, a produção fica trancada.
 *
 * Os ficheiros de header do host (`public/_headers`, `vercel.json`) servem a
 * mesma política como cabeçalho HTTP — que é mais forte, e é onde o
 * `frame-ancestors` vale. O `<meta>` é a rede de segurança para o caso de o
 * host não aplicar os ficheiros.
 */
function cspNoBuild(): Plugin {
  return {
    name: "akuris-csp-meta",
    apply: "build",
    transformIndexHtml(html) {
      const meta = `<meta http-equiv="Content-Security-Policy" content="${politicaCspParaMeta()}" />`;
      return html.replace("</head>", `  ${meta}\n  </head>`);
    },
  };
}

/**
 * Identificador do build: vai dentro do código (`__APP_VERSION__`) e num
 * `version.json` servido ao lado. Uma aba compara os dois para saber que foi
 * publicada uma versão nova e atualizar-se.
 */
const VERSAO_DO_BUILD = Date.now().toString(36);
function versaoNoBuild(): Plugin {
  return {
    name: "akuris-versao",
    apply: "build",
    generateBundle() {
      this.emitFile({ type: "asset", fileName: "version.json", source: JSON.stringify({ version: VERSAO_DO_BUILD }) });
    },
  };
}

// https://vitejs.dev/config/
export default defineConfig(({ mode }) => ({
  server: {
    host: "::",
    // 8080 continua a ser a porta do Lovable; PORT permite subir uma segunda
    // instância local sem colidir com a que já estiver a correr.
    port: Number(process.env.PORT) || 8080,
  },
  plugins: [
    react(),
    mode === 'development' &&
    componentTagger(),
    cspNoBuild(),
    versaoNoBuild(),
    publicPrerender(),
  ].filter(Boolean),
  define: {
    __APP_VERSION__: JSON.stringify(mode === 'production' ? VERSAO_DO_BUILD : 'dev'),
  },
  resolve: {
    alias: {
      "@": path.resolve(__dirname, "./src"),
    },
  },
  build: {
    rollupOptions: {
      output: {
        // Pure dictionaries change less often than operational code. Keep their
        // cache separate; this does not pretend to reduce total download bytes.
        manualChunks(id) {
          const normalized = id.replace(/\\/g, '/');
          if (/\/src\/i18n\/modules\/(publico|site)\.ts$/.test(normalized)) return 'public-translations';
          if (normalized.includes('/src/i18n/')) return 'app-translations';
        },
      },
    },
  },
}));
