import { formatDateTime } from '@/lib/date-utils';
import { useCallback, useEffect, useState, type ReactNode } from "react";
import { type IntegrationState } from "./IntegrationStatusButton";
import { IntegrationCard } from "./IntegrationCard";
import { GoogleCloudIdentityCredential } from "./GoogleCloudIdentityCredential";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { useSearchParams } from "react-router-dom";
import { useLanguage } from "@/contexts/LanguageContext";
import { AkurisPulse } from "@/components/ui/AkurisPulse";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { DialogShell } from "@/components/ui/dialog-shell";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { EntidadeSelect } from "@/components/common/EntidadeSelect";
import {
  IconPlug,
  IconExternal as IconExternalLink,
  IconRefresh,
  IconSearch,
} from "@/components/icons";
import { toast } from "@/lib/toast";
import { supabase } from "@/integrations/supabase/client";
import { TeamsConfigDialog } from "./TeamsConfigDialog";
import { useConexoesAtivas } from "./ConexoesAtivas";
import {
  COLLECTION_PROVIDERS,
  LEGACY_MICROSOFT_PROVIDERS,
  PROVIDER_MODULES,
  LEGACY_GOOGLE_PROVIDERS,
  connectionNeedsAttention,
  integrationErrorKey,
  integrationRequest,
  type CollectionConnection,
  type CollectionDetails,
  type CollectionList,
  type CollectionProvider,
} from "@/lib/integration-platform";

function ProviderLogo({ provider }: { provider: CollectionProvider }) {
  const item = COLLECTION_PROVIDERS.find((p) => p.id === provider)!;
  return (
    <span className="flex h-12 w-12 shrink-0 items-center justify-center p-1">
      <img
        src={`/integrations/${item.logo}`}
        alt=""
        className="h-full w-full object-contain"
        width={28}
        height={28}
      />
    </span>
  );
}

export function IntegrationCollections({ empresaId, extraCards, toolbar }: { empresaId: string; extraCards?: ReactNode; toolbar?: ReactNode }) {
  // The server decides availability: a provider turns on by itself once its
  // platform credentials exist and the server-side release switch is on.
  const probe = useQuery({
    queryKey: ["integration-collections", empresaId],
    queryFn: () => integrationRequest<CollectionList>({ action: "list", client_providers: COLLECTION_PROVIDERS.map((p) => p.id) }),
    retry: false,
  });
  // Decide once: the catalog re-fetches the same query and must not bounce back.
  const [onHold, setOnHold] = useState(true);
  useEffect(() => {
    if (probe.data) setOnHold(false);
    else if (probe.isError)
      setOnHold((probe.error as Error).message === "integrations_coming_soon");
  }, [probe.data, probe.isError, probe.error]);
  return !onHold ? (
    <AvailableIntegrationCollections empresaId={empresaId} extraCards={extraCards} toolbar={toolbar} />
  ) : (
    <ComingSoonCollections empresaId={empresaId} extraCards={extraCards} toolbar={toolbar} />
  );
}

function ComingSoonCollections({ empresaId, extraCards, toolbar }: { empresaId: string; extraCards?: ReactNode; toolbar?: ReactNode }) {
  const { t } = useLanguage();
  const { data } = useConexoesAtivas(empresaId);
  const connectedProviders = new Set(data?.conns.map((connection) => connection.provider));
  const [search, setSearch] = useState("");
  const providers = COLLECTION_PROVIDERS.filter((provider) =>
    !LEGACY_MICROSOFT_PROVIDERS.has(provider.id) || connectedProviders.has(provider.id),
  ).filter((provider) =>
    `${provider.name} ${t(`collectionHub.family.${provider.family}`)}`
      .toLocaleLowerCase()
      .includes(search.trim().toLocaleLowerCase()),
  );

  // Read existing connections only; new connections and OAuth remain unavailable.
  return (
    <section className="space-y-6" aria-label={t("collectionHub.tab")}>
      <div className="flex flex-wrap items-start justify-between gap-4">
        <div className="max-w-2xl space-y-2">
          <h3 className="text-xl font-semibold tracking-tight">
            {t("collectionHub.title")}
          </h3>
          <p className="text-sm leading-relaxed text-muted-foreground">
            {t("collectionHub.comingSoonIntro")}
          </p>
        </div>
        <div className="flex w-full flex-wrap items-center gap-2 sm:w-auto">{toolbar}<div className="relative w-full sm:w-72">
          <IconSearch className="pointer-events-none absolute left-3 top-3 h-4 w-4 text-muted-foreground" />
          <Input
            className="pl-9"
            value={search}
            onChange={(event) => setSearch(event.target.value)}
            placeholder={t("collectionHub.search")}
            aria-label={t("collectionHub.search")}
          />
        </div></div>
      </div>
      <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
        {providers.map((provider) => (
          <IntegrationCard
            key={provider.id}
            logo={<ProviderLogo provider={provider.id} />}
            name={provider.name}
            description={t(`collectionHub.provider.${provider.id}`)}
            state={connectedProviders.has(provider.id) ? "connected" : "unavailable"}
            extra={provider.id === "microsoft" ? <TeamsAvisosButton empresaId={empresaId} /> : undefined}
          />
        ))}
        {extraCards}
      </div>
      {!providers.length && (
        <p role="status" className="py-8 text-center text-sm text-muted-foreground">
          {t("collectionHub.noMatch")}
        </p>
      )}
    </section>
  );
}

function AvailableIntegrationCollections({ empresaId, extraCards, toolbar }: { empresaId: string; extraCards?: ReactNode; toolbar?: ReactNode }) {
  const { t } = useLanguage();
  const [searchParams, setSearchParams] = useSearchParams();
  const [search, setSearch] = useState("");
  const [newProvider, setNewProvider] = useState<CollectionProvider | null>(
    null,
  );
  const [activeId, setActiveId] = useState<string | null>(null);
  const [connecting, setConnecting] = useState<CollectionProvider | null>(null);
  const client = useQueryClient();
  const key = ["integration-collections", empresaId];
  const query = useQuery({
    queryKey: key,
    queryFn: () => integrationRequest<CollectionList>({ action: "list", client_providers: COLLECTION_PROVIDERS.map((p) => p.id) }),
    retry: false,
  });
  const connections = query.data?.connections || [];
  const active = connections.find((c) => c.id === activeId);
  const reload = useCallback(
    () =>
      client.invalidateQueries({
        queryKey: ["integration-collections", empresaId],
      }),
    [client, empresaId],
  );
  // Authorization window: tell the Akuris tab that opened it and close itself.
  useEffect(() => {
    const id = searchParams.get("connection");
    const result = searchParams.get("integration_result");
    if (!id || !result) return;
    try {
      if (window.opener && window.opener !== window && window.opener.location.origin === window.location.origin) {
        window.opener.postMessage({ type: "akuris-oauth", result }, window.location.origin);
        window.close();
      }
    } catch { /* cross-origin opener: keep the normal in-page flow */ }
  }, [searchParams]);
  useEffect(() => {
    function onMessage(event: MessageEvent) {
      if (event.origin !== window.location.origin || event.data?.type !== "akuris-oauth") return;
      const result = String(event.data.result || "");
      setConnecting(null);
      void reload();
      if (result !== "authorized") toast.error(t(integrationErrorKey(result)));
      else toast.success(t("collectionHub.connectedBack"));
    }
    window.addEventListener("message", onMessage);
    return () => window.removeEventListener("message", onMessage);
  }, [reload, t]);
  // Fallback while the window is open: poll the list for up to 3 minutes.
  useEffect(() => {
    if (!connecting) return;
    const timer = window.setInterval(() => void reload(), 3000);
    const stop = window.setTimeout(() => setConnecting(null), 180000);
    return () => { window.clearInterval(timer); window.clearTimeout(stop); };
  }, [connecting, reload]);
  async function connectDirect(provider: CollectionProvider) {
    // Open synchronously on the click so the browser does not block the window.
    const popup = window.open("about:blank", "akuris-oauth", "popup,width=520,height=680");
    setConnecting(provider);
    try {
      const r = await integrationRequest<{ authorize_url: string }>({
        action: "start", return_origin: window.location.origin, provider,
        name: COLLECTION_PROVIDERS.find((p) => p.id === provider)!.name,
      });
      if (popup && !popup.closed) popup.location.href = r.authorize_url;
      else window.open(r.authorize_url, "_blank", "noopener");
    } catch (error) {
      popup?.close();
      setConnecting(null);
      toast.error(t(integrationErrorKey((error as Error).message)));
    }
  }
  useEffect(() => {
    const id = searchParams.get("connection");
    if (!id || !query.data) return;
    const result = searchParams.get("integration_result");
    // Back from OAuth: show "Connected" in the list; config opens only on click.
    if (result && result !== "authorized")
      toast.error(t(integrationErrorKey(result)));
    else toast.success(t("collectionHub.connectedBack"));
    const next = new URLSearchParams(searchParams);
    next.delete("connection");
    next.delete("integration_result");
    setSearchParams(next, { replace: true });
  }, [query.data, searchParams, setSearchParams, t]);
  const matches = (value: string) =>
    value.toLocaleLowerCase().includes(search.toLocaleLowerCase().trim());
  const providers = COLLECTION_PROVIDERS.filter(
    (p) =>
      !(LEGACY_MICROSOFT_PROVIDERS.has(p.id) || LEGACY_GOOGLE_PROVIDERS.has(p.id)) ||
      connections.some((c) => c.provider === p.id),
  ).filter((p) =>
    matches(`${p.name} ${t(`collectionHub.family.${p.family}`)}`),
  );
  // One card per tool; its label must describe the real authorization stage.
  const stateOf = (p: CollectionProvider): { state: IntegrationState; conn?: CollectionConnection } => {
    const list = connections.filter((c) => c.provider === p);
    const conn = list.find((c) => c.status === "error") ?? list.find(connectionNeedsAttention) ?? list[0];
    if (!conn) return { state: query.data?.availability[p] === true ? "disconnected" : "unavailable" };
    switch (conn.status) {
      case "pending": return { state: "pending", conn };
      case "paused": return { state: "paused", conn };
      case "error": return { state: "error", conn };
      case "partial": return { state: "attention", conn };
      case "authorized":
      case "connected":
        return { state: connectionNeedsAttention(conn) ? "attention" : "connected", conn };
    }
  };
  const ordered = [...providers].sort((a, b) => {
    const ra = stateOf(a.id).conn ? 0 : 1, rb = stateOf(b.id).conn ? 0 : 1;
    return ra - rb || a.name.localeCompare(b.name);
  });

  return (
    <section className="space-y-6" aria-label={t("collectionHub.tab")}>
      <div className="max-w-3xl space-y-2">
        <h3 className="text-xl font-semibold tracking-tight">
          {t("collectionHub.title")}
        </h3>
        <p className="text-sm leading-relaxed text-muted-foreground">
          {t("collectionHub.intro")}
        </p>
      </div>
      {query.isError && (
        <div
          role="alert"
          className="flex flex-wrap items-center justify-between gap-3 rounded-lg border border-destructive/25 bg-destructive/5 p-4 text-sm"
        >
          <span>{t("collectionHub.loadError")}</span>
          <Button variant="outline" onClick={() => void query.refetch()}>
            {t("collectionHub.retry")}
          </Button>
        </div>
      )}
      <div className="flex flex-wrap items-center justify-end gap-2">
        {toolbar}
        <div className="relative w-full sm:w-72">
          <IconSearch className="pointer-events-none absolute left-3 top-3 h-4 w-4 text-muted-foreground" />
          <Input
            className="pl-9"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder={t("collectionHub.search")}
            aria-label={t("collectionHub.search")}
          />
        </div>
      </div>
      {query.data && query.data.scheduler_ready !== true && (
        <p className="text-xs text-muted-foreground">{t("collectionHub.schedulerInactive")}</p>
      )}
      {query.isPending ? (
        <div role="status" className="flex justify-center py-8"><AkurisPulse size={28} /></div>
      ) : (
        <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
          {ordered.map((provider) => {
            const live = provider.id === "google_workspace" || provider.id === "microsoft";
            const { state: realState, conn: realConn } = stateOf(provider.id);
            const state: IntegrationState = live ? realState : "unavailable";
            const conn = live ? realConn : undefined;
            return (
              <IntegrationCard
                key={provider.id}
                logo={<ProviderLogo provider={provider.id} />}
                name={provider.name}
                description={provider.id === "google_workspace" && !conn
                  ? `${t("collectionHub.provider.google_workspace")} ${t(query.data?.scheduler_ready === true ? "collectionHub.googleDevicesAuto" : "collectionHub.googleDevicesAutoNoSchedule")}`
                  : t(`collectionHub.provider.${provider.id}`)}
                state={state}
                modules={conn?.settings?.imported_modules?.length ? conn.settings.imported_modules.map((m) => t(`collectionHub.microsoft.module.${m}`)).join(", ") : undefined}
                lastRun={conn ? (conn.last_success_at ? formatDateTime(conn.last_success_at) : t("collectionHub.never")) : undefined}
                onOpen={
                  conn
                    ? conn.status === "pending" && (provider.id === "aws" || provider.id === "github")
                      ? () => setActiveId(conn.id) // finish the provider's own setup step
                      : undefined
                    : provider.id === "aws" || provider.id === "github" ? () => setNewProvider(provider.id) : () => void connectDirect(provider.id)
                }
                extra={conn ? (
                  <ConnectionActions connection={conn} state={state} reload={reload} />
                ) : undefined}
              />
            );
          })}
          {extraCards}
        </div>
      )}
      {!ordered.length && !query.isPending && (
        <p role="status" className="py-8 text-center text-sm text-muted-foreground">{t("collectionHub.noMatch")}</p>
      )}
      <p className="max-w-4xl text-xs leading-relaxed text-muted-foreground">
        {t("collectionHub.caveat")}
      </p>
      {newProvider && (
        <NewConnection
          key={newProvider}
          provider={newProvider}
          ready={query.data?.availability[newProvider] === true}
          close={() => {
            setNewProvider(null);
            void reload();
          }}
          onCreated={async (id) => {
            await reload();
            if (newProvider === "aws" || newProvider === "github") setActiveId(id);
          }}
        />
      )}
      {active && (
        <ConnectionManager
          key={active.id}
          connection={active}
          empresaId={empresaId}
          schedulerReady={query.data?.scheduler_ready === true}
          close={() => setActiveId(null)}
          reload={reload}
        />
      )}
    </section>
  );
}

function NewConnection({
  provider,
  ready,
  close,
  onCreated,
}: {
  provider: CollectionProvider;
  ready: boolean;
  close: () => void;
  onCreated: (id: string) => Promise<void>;
}) {
  const { t } = useLanguage();
  const product = COLLECTION_PROVIDERS.find((p) => p.id === provider)!;
  const [name, setName] = useState<string>(product.name);
  const [account, setAccount] = useState("");
  const [busy, setBusy] = useState(false);
  const [authorization, setAuthorization] = useState<{
    authorize_url: string;
    connection_id: string;
    aws?: boolean;
    install_url?: string;
  } | null>(null);
  async function start() {
    setBusy(true);
    try {
      setAuthorization(
        await integrationRequest({
          action: "start",
          // OAuth returns to this same Akuris (preview or site), validated by the server.
          return_origin: window.location.origin,
          provider,
          name,
          account_id: account,
        }),
      );
    } catch (error) {
      toast.error(t(integrationErrorKey((error as Error).message)));
    } finally {
      setBusy(false);
    }
  }
  return (
    <DialogShell
      open
      onOpenChange={(open) => {
        if (!open && !busy) close();
      }}
      title={`${t("collectionHub.newTitle")} · ${product.name}`}
      description={t("collectionHub.authReturn")}
      icon={IconPlug}
      size="md"
      hideFooter
    >
      <div className="space-y-5 p-1">
        <ProviderLogo provider={provider} />
        <div>
          <h4 className="font-medium">{t("collectionHub.permissions")}</h4>
          <p className="mt-2 text-sm leading-relaxed text-muted-foreground">
            {t(`collectionHub.provider.${provider}`)}
          </p>
        </div>
        {product.family === "documents" && (
          <p className="rounded-lg bg-muted/40 p-3 text-sm">
            {t("collectionHub.metadataOnly")}
          </p>
        )}
        {!ready ? (
          <div role="status" className="rounded-lg border bg-muted/30 p-4">
            <h4 className="font-medium">{t("collectionHub.setup")}</h4>
            <p className="mt-2 text-sm text-muted-foreground">
              {t("collectionHub.setupDetail")}
            </p>
          </div>
        ) : authorization ? (
          <div className="space-y-4 rounded-lg border p-4">
            {authorization.install_url && (
              <div className="space-y-3 border-b pb-4">
                <p className="text-sm">{t("collectionHub.githubInstall")}</p>
                <Button variant="outline" asChild>
                  <a
                    href={authorization.install_url}
                    target="_blank"
                    rel="noopener noreferrer"
                  >
                    {t("collectionHub.install")}
                  </a>
                </Button>
              </div>
            )}
            <p className="text-sm">
              {t(
                authorization.aws
                  ? "collectionHub.awsReturn"
                  : "collectionHub.authReturn",
              )}
            </p>
            <Button asChild>
              <a
                href={authorization.authorize_url}
                // New top-level tab: Google/Microsoft refuse to load inside the preview frame.
                target="_blank"
                rel="noopener noreferrer"
              >
                {t("collectionHub.authorizedLink")}
                <IconExternalLink className="ml-2 h-4 w-4" />
              </a>
            </Button>
            {authorization.aws && (
              <Button
                variant="outline"
                className="ml-2"
                onClick={async () => {
                  await onCreated(authorization.connection_id);
                  close();
                }}
              >
                {t("collectionHub.manage")}
              </Button>
            )}
          </div>
        ) : (
          <form
            className="space-y-4"
            onSubmit={(event) => {
              event.preventDefault();
              void start();
            }}
          >
            <label className="block space-y-2 text-sm font-medium">
              <span>{t("collectionHub.name")}</span>
              <Input
                required
                maxLength={120}
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder={t("collectionHub.nameHint")}
              />
            </label>
            {provider === "aws" && (
              <label className="block space-y-2 text-sm font-medium">
                <span>{t("collectionHub.account")}</span>
                <Input
                  required
                  inputMode="numeric"
                  pattern="[0-9]{12}"
                  maxLength={12}
                  value={account}
                  onChange={(e) =>
                    setAccount(e.target.value.replace(/\D/g, ""))
                  }
                />
              </label>
            )}
            <Button type="submit" disabled={busy || !name.trim()}>
              {busy ? t("common.loading") : t("collectionHub.authorize")}
            </Button>
          </form>
        )}
      </div>
    </DialogShell>
  );
}

function ConnectionManager({
  connection,
  empresaId,
  schedulerReady,
  close,
  reload,
}: {
  connection: CollectionConnection;
  empresaId: string;
  schedulerReady: boolean;
  close: () => void;
  reload: () => Promise<unknown>;
}) {
  const { t } = useLanguage();
  const [page, setPage] = useState(0);
  const [scope, setScope] = useState(new Set(connection.scope_ids));
  const [frequency, setFrequency] = useState(connection.frequency);
  const [system, setSystem] = useState(connection.settings.system_id || "");
  const [region, setRegion] = useState(
    connection.settings.region || "us-east-1",
  );
  const moduleList = PROVIDER_MODULES[connection.provider] || [];
  const savedModules = connection.settings.modules || (connection.provider === "microsoft" ? ["intune", "entra"] : [...moduleList]);
  const moduleNs = connection.provider === "google_workspace" ? "google" : "microsoft";
  const [modules, setModules] = useState(new Set(savedModules));
  const [busy, setBusy] = useState(false);
  const [confirmDisconnect, setConfirmDisconnect] = useState(false);
  const [reconnectUrl, setReconnectUrl] = useState("");
  type Purge = { module: string; removidos: number; arquivados: number; limpos: number };
  const [purge, setPurge] = useState<Purge[] | null>(null);
  const [confirmModules, setConfirmModules] = useState(false);
  async function loadPurge(mods?: string[]) {
    setPurge(null);
    try {
      const r = await integrationRequest<{ modules: Purge[] }>({
        action: "purge_preview", connection_id: connection.id, ...(mods ? { modules: mods } : {}),
      });
      setPurge(r.modules || []);
    } catch {
      setPurge([]);
    }
  }
  const query = useQuery({
    queryKey: ["integration-details", empresaId, connection.id, page],
    queryFn: () =>
      integrationRequest<CollectionDetails>({
        action: "details",
        connection_id: connection.id,
        page,
      }),
    retry: false,
    refetchInterval: (q) =>
      q.state.data?.runs.some((run) =>
        ["queued", "running"].includes(run.status),
      )
        ? 5000
        : false,
  });
  const runs = query.data?.runs || [];
  const running = runs.some((run) =>
    ["queued", "running"].includes(run.status),
  );
  const scopeChanged =
    scope.size !== connection.scope_ids.length ||
    connection.scope_ids.some((id) => !scope.has(id));
  // Modules imported with no explicit selection collect everything ("all").
  const allModules = Object.entries((connection.settings as { module_scope?: Record<string, unknown> }).module_scope ?? {})
    .filter(([, v]) => v === "all").map(([m]) => m);
  const dirty =
    frequency !== connection.frequency ||
    region !== (connection.settings.region || "us-east-1") ||
    system !== (connection.settings.system_id || "") ||
    modules.size !== savedModules.length ||
    savedModules.some((m) => !modules.has(m)) ||
    scopeChanged;
  const latestStatus = runs[0]?.status;
  useEffect(() => {
    void reload();
  }, [latestStatus, reload]); // Refresh health after background collection.
  async function perform(action: string, extras: Record<string, unknown> = {}) {
    setBusy(true);
    try {
      const result = await integrationRequest<{
        authorize_url?: string;
        url?: string;
      }>({ action, connection_id: connection.id, ...(action === "start" ? { return_origin: window.location.origin } : {}), ...extras });
      if (result.authorize_url) setReconnectUrl(result.authorize_url);
      if (result.url) {
        // Signed URL includes Content-Disposition: attachment. A same-tab
        // download does not depend on a popup opened after an async request.
        const link = document.createElement("a");
        link.href = result.url;
        link.rel = "noreferrer";
        link.download = "";
        document.body.appendChild(link);
        link.click();
        link.remove();
      }
      if (action === "configure") toast.success(t("collectionHub.saved"));
      if (action === "collect") toast.success(t("collectionHub.queued"));
      if (action === "disconnect") {
        await reload();
        close();
        return;
      }
      await Promise.all([reload(), query.refetch()]);
    } catch (error) {
      toast.error(t(integrationErrorKey((error as Error).message)));
    } finally {
      setBusy(false);
    }
  }
  const resources = query.data?.resources || [];
  const changeSelection = (ids: string[], checked: boolean) =>
    setScope((previous) => {
      const next = new Set(previous);
      ids.forEach((id) => (checked ? next.add(id) : next.delete(id)));
      return next;
    });
  const locked = busy || running;
  const unified = moduleList.length > 0;
  const identity =
    ["microsoft365", "entra_id"].includes(connection.provider) ||
    (unified && (modules.has("entra") || modules.has("usuarios")));
  return (
    <>
      <DialogShell
        open
        onOpenChange={(open) => {
          if (!open) close();
        }}
        title={connection.name}
        icon={IconPlug}
        size="xl"
        description={t(`collectionHub.provider.${connection.provider}`)}
        isDirty={dirty}
        isSubmitting={busy}
        onSubmit={() => {
          const removed = unified ? savedModules.filter((m) => !modules.has(m)) : [];
          if (removed.length && !confirmModules) {
            setConfirmModules(true);
            void loadPurge(removed);
            return;
          }
          void perform("configure", {
            frequency,
            region,
            scope_ids: [...scope],
            scope_changed: scopeChanged,
            system_id: system || null,
            ...(unified ? { modules: [...modules] } : {}),
          });
        }}
        submitLabel={t("collectionHub.save")}
        submitDisabled={locked || !dirty}
      >
        <div className="space-y-6 p-1">
          <div className="flex flex-wrap items-center justify-between gap-3 border-b pb-4">
            <div className="flex items-center gap-3">
              <ProviderLogo provider={connection.provider} />
              <div>
                <p className="text-sm font-medium">
                  {t(`collectionHub.status.${connection.status}`)}
                </p>
                <p className="mt-1 text-xs text-muted-foreground">
                  {t("collectionHub.lastSuccess")}:{" "}
                  {connection.last_success_at
                    ? formatDateTime(connection.last_success_at)
                    : t("collectionHub.never")}
                </p>
                <p className="mt-1 text-xs text-muted-foreground">
                  {t(connection.settings.automatic_sync_enabled === true && connection.frequency !== "manual"
                    ? "collectionHub.autoSyncOn" : "collectionHub.autoSyncOff")}
                </p>
              </div>
            </div>
            <div className="flex flex-wrap gap-2">
              <Button
                variant="outline"
                disabled={busy}
                onClick={() => void query.refetch()}
                aria-label={t("collectionHub.refresh")}
              >
                <IconRefresh className="h-4 w-4" />
              </Button>
              <Button
                disabled={
                  locked ||
                  dirty ||
                  connection.status === "paused" ||
                  (connection.status === "pending" &&
                    connection.provider !== "aws")
                }
                onClick={() => void perform("collect")}
              >
                {running
                  ? t("collectionHub.status.running")
                  : t(
                      scope.size || (connection.settings.imported_modules?.length ?? 0) > 0
                        ? "collectionHub.collect"
                        : "collectionHub.discover",
                    )}
              </Button>
            </div>
          </div>
          <ol className="grid gap-2 text-xs text-muted-foreground sm:grid-cols-3">
            {["authorize", "scope", "collect"].map((step) => (
              <li key={step} className="rounded-md bg-muted/40 px-3 py-2">
                {t(`collectionHub.steps.${step}`)}
              </li>
            ))}
          </ol>
          {connection.error_code && (
            <p
              role="alert"
              className="rounded-lg border border-warning/25 bg-warning/5 p-3 text-sm"
            >
              {t(integrationErrorKey(connection.error_code))}
            </p>
          )}
          {unified && (
            <section className="space-y-3">
              <div>
                <h4 className="font-semibold">{t(`collectionHub.${moduleNs}.modulesTitle`)}</h4>
                <p className="mt-1 text-sm text-muted-foreground">
                  {t("collectionHub.microsoft.modulesHelp")}
                </p>
              </div>
              <div className="grid gap-2 sm:grid-cols-2 lg:grid-cols-3">
                {moduleList.map((m) => (
                  <label
                    key={m}
                    className="flex cursor-pointer items-start gap-3 rounded-lg border p-3 text-sm"
                  >
                    <input
                      type="checkbox"
                      className="mt-0.5 h-4 w-4 accent-primary"
                      checked={modules.has(m)}
                      disabled={locked}
                      onChange={(e) =>
                        setModules((prev) => {
                          const next = new Set(prev);
                          if (e.target.checked) next.add(m);
                          else next.delete(m);
                          return next;
                        })
                      }
                    />
                    <span>
                      <span className="block font-medium">{t(`collectionHub.microsoft.module.${m}`)}</span>
                      <span className="mt-0.5 block text-xs text-muted-foreground">
                        {t(`collectionHub.microsoft.moduleDest.${m}`)}
                      </span>
                      {connection.provider === "google_workspace" && m === "dispositivos" && (
                        <span className="mt-1 block text-xs text-muted-foreground">
                          {t(`collectionHub.cloudIdentity.state.${connection.settings.cloud_identity?.status === "active" ? "active"
                            : connection.settings.cloud_identity?.status === "delegation_pending" ? "delegation_pending"
                            : connection.settings.cloud_identity?.status === "unavailable" ? "unavailable" : "reauthorization_required"}`)}
                        </span>
                      )}
                      {connection.settings.module_status?.[m] && (
                        <span className="mt-1 block text-xs text-destructive">
                          {t(integrationErrorKey(moduleStatusCode(connection.settings.module_status[m])))}
                        </span>
                      )}
                    </span>
                  </label>
                ))}
              </div>
            </section>
          )}
          <section className="space-y-3">
            <div>
              <h4 className="font-semibold">{t("collectionHub.scope")}</h4>
              <p className="mt-1 text-sm text-muted-foreground">
                {t("collectionHub.scopeHelp")}
              </p>
            </div>
            <div className="flex flex-wrap items-center justify-between gap-2">
              <span className="text-sm">
                {!scopeChanged && scope.size === 0 && allModules.length
                  ? t("collectionHub.scopeAll")
                  : `${scope.size} ${t("collectionHub.selected")}`}
              </span>
              <div className="flex gap-2">
                <Button
                  variant="ghost"
                  size="sm"
                  disabled={locked || !resources.length}
                  onClick={() =>
                    changeSelection(
                      resources.map((r) => r.external_id),
                      true,
                    )
                  }
                >
                  {t("collectionHub.selectPage")}
                </Button>
                <Button
                  variant="ghost"
                  size="sm"
                  disabled={locked || !resources.length}
                  onClick={() =>
                    changeSelection(
                      resources.map((r) => r.external_id),
                      false,
                    )
                  }
                >
                  {t("collectionHub.clearPage")}
                </Button>
              </div>
            </div>
            {query.isError ? (
              <p role="alert" className="text-sm text-destructive">
                {t(integrationErrorKey((query.error as Error).message))}
              </p>
            ) : query.isPending ? (
              <p role="status">{t("common.loading")}</p>
            ) : !resources.length ? (
              <p className="rounded-lg border border-dashed p-5 text-sm text-muted-foreground">
                {t("collectionHub.noResources")}
              </p>
            ) : (
              <div className="overflow-hidden rounded-lg border">
                <Table>
                  <TableHeader>
                    <TableRow>
                      <TableHead className="w-12">
                        <span className="sr-only">
                          {t("collectionHub.scope")}
                        </span>
                      </TableHead>
                      <TableHead>{t("collectionHub.resources")}</TableHead>
                      <TableHead>{t("collectionHub.collectedAt")}</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {resources.map((resource) => (
                      <TableRow key={resource.id}>
                        <TableCell>
                          <input
                            type="checkbox"
                            className="h-4 w-4 accent-primary"
                            aria-label={resource.name}
                            disabled={locked}
                            checked={scope.has(resource.external_id)}
                            onChange={(e) =>
                              changeSelection(
                                [resource.external_id],
                                e.target.checked,
                              )
                            }
                          />
                        </TableCell>
                        <TableCell>
                          <p className="break-all font-medium">
                            {resource.name}
                          </p>
                          <p className="mt-1 text-xs text-muted-foreground">
                            {t(`collectionHub.kind.${resource.kind}`)}
                          </p>
                          {resource.source_url &&
                            /^https:\/\//.test(resource.source_url) && (
                              <a
                                href={resource.source_url}
                                target="_blank"
                                rel="noopener noreferrer"
                                className="mt-1 inline-flex items-center gap-1 text-xs text-primary underline-offset-4 hover:underline"
                              >
                                {t("collectionHub.source")}
                                <IconExternalLink className="h-3 w-3" />
                              </a>
                            )}
                          {!!resource.checks?.length && (
                            <details className="mt-2 text-xs">
                              <summary className="cursor-pointer text-muted-foreground">
                                {t("collectionHub.checksTitle")}
                              </summary>
                              <ul className="mt-2 space-y-1">
                                {resource.checks.map((check) => (
                                  <li
                                    key={check.key}
                                    className={
                                      check.status === "fail"
                                        ? "text-destructive"
                                        : check.status === "pass"
                                          ? "text-success"
                                          : "text-muted-foreground"
                                    }
                                  >
                                    {t(`collectionHub.checks.${check.key}`)}:{" "}
                                    {t(
                                      `collectionHub.checkStatus.${check.status}`,
                                    )}
                                  </li>
                                ))}
                              </ul>
                            </details>
                          )}
                        </TableCell>
                        <TableCell className="text-xs text-muted-foreground">
                          {formatDateTime(resource.collected_at)}
                        </TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
              </div>
            )}
            {(query.data?.count || 0) > 50 && (
              <div className="flex items-center justify-end gap-3 text-sm">
                <Button
                  size="sm"
                  variant="outline"
                  disabled={!page || query.isFetching}
                  onClick={() => setPage((p) => p - 1)}
                >
                  {t("collectionHub.previous")}
                </Button>
                <span>
                  {t("collectionHub.page")} {page + 1} /{" "}
                  {Math.ceil((query.data?.count || 0) / 50)}
                </span>
                <Button
                  size="sm"
                  variant="outline"
                  disabled={
                    (page + 1) * 50 >= (query.data?.count || 0) ||
                    query.isFetching
                  }
                  onClick={() => setPage((p) => p + 1)}
                >
                  {t("collectionHub.next")}
                </Button>
              </div>
            )}
          </section>
          <div className="grid gap-4 sm:grid-cols-2">
            <label className="space-y-2 text-sm font-medium">
              <span>{t("collectionHub.frequency")}</span>
              <select
                value={frequency}
                disabled={locked}
                onChange={(e) =>
                  setFrequency(
                    e.target.value as CollectionConnection["frequency"],
                  )
                }
                className="flex h-10 w-full rounded-md border bg-background px-3 text-sm font-normal"
              >
                {["manual", "daily", "weekly"].map((value) => (
                  <option
                    key={value}
                    value={value}
                    disabled={value !== "manual" && !schedulerReady}
                  >
                    {t(`collectionHub.${value}`)}
                  </option>
                ))}
              </select>
              {!schedulerReady && (
                <span className="block text-xs font-normal leading-relaxed text-muted-foreground">
                  {t("collectionHub.schedulerMissing")}
                </span>
              )}
            </label>
            {identity && (
              <div className="space-y-2">
                <p className="text-sm font-medium">
                  {t("collectionHub.system")}
                </p>
                <EntidadeSelect
                  entidade="sistema"
                  value={system}
                  onValueChange={setSystem}
                  disabled={locked}
                />
                <p className="text-xs leading-relaxed text-muted-foreground">
                  {t("collectionHub.systemHelp")}
                </p>
              </div>
            )}
            {connection.provider === "aws" && (
              <label className="space-y-2 text-sm font-medium">
                <span>{t("collectionHub.region")}</span>
                <Input
                  value={region}
                  disabled={locked}
                  onChange={(e) => setRegion(e.target.value)}
                  pattern="[a-z]{2}-[a-z]+-[0-9]"
                />
              </label>
            )}
          </div>
          <section className="space-y-3 border-t pt-5">
            <h4 className="font-semibold">{t("collectionHub.history")}</h4>
            <p className="text-xs leading-relaxed text-muted-foreground">
              {t("collectionHub.evidenceHelp")}
            </p>
            {!runs.length && (
              <p className="text-sm text-muted-foreground">
                {t("collectionHub.historyEmpty")}
              </p>
            )}
            <ul className="divide-y">
              {runs.map((run) => (
                <li
                  key={run.id}
                  className="flex flex-wrap items-center justify-between gap-3 py-3 text-sm"
                >
                  <div>
                    <p>
                      {t(`collectionHub.status.${run.status}`)} ·{" "}
                      {formatDateTime(run.created_at)}
                    </p>
                    <p className="mt-1 text-xs text-muted-foreground">
                      {run.resource_count} {t("collectionHub.resources")}
                      {!run.evidence_id &&
                      ["success", "partial"].includes(run.status)
                        ? ` · ${t("collectionHub.discoveryOnly")}`
                        : ""}
                    </p>
                    {run.error_code && (
                      <p className="mt-1 max-w-xl text-xs text-warning">
                        {t(integrationErrorKey(run.error_code))}
                      </p>
                    )}
                  </div>
                  {run.evidence_id && (
                    <Button
                      variant="outline"
                      size="sm"
                      disabled={busy}
                      onClick={() =>
                        void perform("download_evidence", { run_id: run.id })
                      }
                    >
                      {t("collectionHub.evidence")}
                    </Button>
                  )}
                </li>
              ))}
            </ul>
          </section>
          <div className="flex flex-wrap gap-2 border-t pt-4">
            <Button
              variant="outline"
              disabled={locked}
              onClick={() =>
                void perform(
                  connection.status === "paused" ? "resume" : "pause",
                )
              }
            >
              {t(
                connection.status === "paused"
                  ? "collectionHub.resume"
                  : "collectionHub.pause",
              )}
            </Button>
            <Button
              variant="outline"
              disabled={locked}
              onClick={() =>
                void perform("start", {
                  provider: connection.provider,
                  name: connection.name,
                  account_id: connection.settings.role_arn?.split(":")[4],
                })
              }
            >
              {t("collectionHub.reconnect")}
            </Button>
            <Button
              variant="ghost"
              className="text-destructive"
              disabled={locked}
              onClick={() => { setConfirmDisconnect(true); if (unified) void loadPurge(); }}
            >
              {t("collectionHub.disconnect")}
            </Button>
            {reconnectUrl && (
              <Button asChild>
                <a
                  href={reconnectUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                >
                  {t("collectionHub.authorizedLink")}
                </a>
              </Button>
            )}
          </div>
        </div>
      </DialogShell>
      <DialogShell
        open={confirmDisconnect}
        onOpenChange={setConfirmDisconnect}
        title={t("collectionHub.disconnectTitle")}
        description={t("collectionHub.disconnectHelp")}
        size="sm"
        onSubmit={() => void perform("disconnect")}
        submitLabel={t("collectionHub.disconnect")}
        isSubmitting={busy}
      >
        <p className="text-sm">{connection.name}</p>
        {unified && <PurgeSummary items={purge} />}
      </DialogShell>
      <DialogShell
        open={confirmModules}
        onOpenChange={setConfirmModules}
        title={t("collectionHub.microsoft.purgeTitle")}
        description={t("collectionHub.microsoft.purgeHelp")}
        size="sm"
        isSubmitting={busy}
        submitLabel={t("collectionHub.save")}
        onSubmit={() => {
          setConfirmModules(false);
          void perform("configure", {
            frequency, region, scope_ids: [...scope], scope_changed: scopeChanged, system_id: system || null, modules: [...modules],
          });
        }}
      >
        <PurgeSummary items={purge} />
      </DialogShell>
    </>
  );
}

/** Per-module warning (e.g. "cloud_permission_missing") → simple actionable message. */
function moduleStatusCode(raw: string): string {
  if (["incomplete_search", "members_partial", "members_list_limit"].includes(raw)) return raw;
  if (/limit|partial/.test(raw)) return "collection_limit";
  if (/permission|403/.test(raw)) return "provider_access_denied";
  if (/authorization/.test(raw)) return "authorization_expired";
  if (/429/.test(raw)) return "rate_limited";
  return raw;
}

function PurgeSummary({
  items,
}: {
  items: { module: string; removidos: number; arquivados: number; limpos: number }[] | null;
}) {
  const { t } = useLanguage();
  if (!items) return <AkurisPulse size={24} />;
  return (
    <ul className="mt-3 space-y-1.5 text-sm">
      {items.map((i) => (
        <li key={i.module} className="flex flex-col">
          <span className="font-medium">{t(`collectionHub.microsoft.module.${i.module}`)}</span>
          <span className="text-muted-foreground">
            {t("collectionHub.microsoft.purgeCounts", {
              removidos: String(i.removidos),
              arquivados: String(i.arquivados + i.limpos),
            })}
          </span>
        </li>
      ))}
    </ul>
  );
}

/** Teams notifications live inside the unified Microsoft card. */
function TeamsAvisosButton({ empresaId }: { empresaId: string }) {
  const { t } = useLanguage();
  const [open, setOpen] = useState(false);
  const config = useQuery({
    queryKey: ["teams-config", empresaId],
    queryFn: async () => {
      const { data, error } = await supabase
        .from("integracoes_config")
        .select("id,webhook_url,configuracoes,status")
        .eq("empresa_id", empresaId)
        .eq("tipo_integracao", "teams")
        .maybeSingle();
      if (error) throw error;
      return data;
    },
  });
  const ligado = config.data?.status === "conectado";
  return (
    <>
      <Button
        variant="ghost"
        size="sm"
        className="mb-2 self-start px-0 text-primary hover:bg-transparent"
        onClick={() => setOpen(true)}
      >
        {t("collectionHub.microsoft.teams")}
        {ligado ? ` · ${t("collectionHub.conectadas.conectado")}` : ""}
      </Button>
      {open && (
        <TeamsConfigDialog
          open
          onOpenChange={setOpen}
          empresaId={empresaId}
          existingConfig={(config.data as any) || undefined}
          onSaved={() => void config.refetch()}
        />
      )}
    </>
  );
}


/** Connected card actions: only Disconnect (or Reconnect on error); modules and scope are always complete. */
function ConnectionActions({ connection, state, reload, extra }: {
  connection: CollectionConnection; state: IntegrationState; reload: () => Promise<unknown> | void; extra?: ReactNode;
}) {
  const { t } = useLanguage();
  const [confirm, setConfirm] = useState(false);
  const [devices, setDevices] = useState(false);
  const [busy, setBusy] = useState(false);
  type Purge = { module: string; removidos: number; arquivados: number; limpos: number };
  const [purge, setPurge] = useState<Purge[] | null>(null);
  const unified = connection.provider === "microsoft" || connection.provider === "google_workspace";
  // Old Google connections lack the verified admin identity needed for computers: offer re-authorisation, keeping data.
  // Maintenance re-authorisation: offered whenever no validated admin identity exists, whatever the computers
  // capability says (e.g. "unavailable" while the platform key is missing); never forces error/disconnect/purge.
  const securityNeedsConsent = Object.values(((connection.settings as { security_status?: Record<string, string> }).security_status ?? {})).includes("permission_missing");
  const needsReauth = state !== "error" && (
    (connection.provider === "google_workspace" && (!connection.settings.admin_identity?.email || securityNeedsConsent)) ||
    (connection.provider === "microsoft" && securityNeedsConsent));
  async function openConfirm() {
    setConfirm(true);
    if (!unified) return;
    setPurge(null);
    try {
      const r = await integrationRequest<{ modules: Purge[] }>({ action: "purge_preview", connection_id: connection.id });
      setPurge(r.modules || []);
    } catch { setPurge([]); }
  }
  async function disconnect() {
    setBusy(true);
    try {
      await integrationRequest({ action: "disconnect", connection_id: connection.id });
      setConfirm(false);
      await reload();
    } catch (e) {
      toast.error(t(integrationErrorKey((e as Error).message)));
    } finally { setBusy(false); }
  }
  async function reconnect() {
    const popup = window.open("about:blank", "akuris-oauth", "popup,width=520,height=680");
    try {
      const r = await integrationRequest<{ authorize_url?: string }>({ action: "start", connection_id: connection.id, provider: connection.provider, name: connection.name, return_origin: window.location.origin });
      if (!r.authorize_url) { popup?.close(); return; }
      if (popup && !popup.closed) popup.location.href = r.authorize_url;
      else window.open(r.authorize_url, "_blank", "noopener");
    } catch (e) {
      popup?.close();
      toast.error(t(integrationErrorKey((e as Error).message)));
    }
  }
  return (
    <div className="flex flex-wrap items-center gap-2">
      {(state === "error" || needsReauth || connection.status === "pending") && connection.provider !== "aws" && connection.provider !== "github" && (
        <Button size="sm" onClick={() => void reconnect()}>
          {t(connection.status === "pending" ? "collectionHub.authorizedLink" : needsReauth ? "collectionHub.cloudIdentity.reauthorize" : "collectionHub.reconnect")}
        </Button>
      )}
      <Button size="sm" variant="outline" onClick={() => void openConfirm()}>{t("collectionHub.disconnect")}</Button>
      {extra}
      <DialogShell
        open={confirm}
        onOpenChange={setConfirm}
        title={t("collectionHub.disconnectTitle")}
        description={t("collectionHub.disconnectHelp")}
        size="sm"
        onSubmit={() => void disconnect()}
        submitLabel={t("collectionHub.disconnect")}
        isSubmitting={busy}
      >
        <p className="text-sm">{connection.name}</p>
        {unified && <PurgeSummary items={purge} />}
      </DialogShell>
      {devices && (
        <DialogShell open onOpenChange={setDevices} title={t("collectionHub.addComputers")} size="md">
          <GoogleCloudIdentityCredential connection={connection} onChange={() => void reload()} onReauthorize={() => { setDevices(false); void reconnect(); }} />
        </DialogShell>
      )}
    </div>
  );
}
