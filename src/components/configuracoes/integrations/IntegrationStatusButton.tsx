import { Button } from "@/components/ui/button";
import { useLanguage } from "@/contexts/LanguageContext";
import { cn } from "@/lib/utils";

export type IntegrationState = "disconnected" | "pending" | "connected" | "attention" | "error" | "paused" | "unavailable";

const DOT: Record<string, string> = {
  connected: "bg-success",
  pending: "bg-warning",
  attention: "bg-warning",
  error: "bg-destructive",
  paused: "bg-muted-foreground/50",
};

/** The single place a card shows its connection status: label and dot follow the state. */
export function IntegrationStatusButton({
  state, name, onClick, title,
}: { state: IntegrationState; name: string; onClick?: () => void; title?: string }) {
  const { t } = useLanguage();
  const label = {
    disconnected: t("collectionHub.connect"),
    pending: t("collectionHub.status.pending"),
    connected: t("collectionHub.conectadas.conectado"),
    attention: t("collectionHub.btnReview"),
    error: t("collectionHub.btnFix"),
    paused: t("collectionHub.status.paused"),
    unavailable: t("collectionHub.comingSoon"),
  }[state];
  return (
    <Button
      variant={state === "unavailable" ? "secondary" : "outline"}
      size="sm"
      className={cn("self-start gap-2", state === "unavailable" && "disabled:opacity-100")}
      disabled={state === "unavailable"}
      onClick={onClick}
      title={title}
      aria-label={`${name}: ${label}`}
      data-state={state}
    >
      {DOT[state] && <span aria-hidden className={cn("h-2 w-2 rounded-full", DOT[state])} />}
      {label}
    </Button>
  );
}
