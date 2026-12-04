import { useState } from "react";
import { Square } from "lucide-react";
import { api } from "../lib/api";
import type { Study } from "../lib/types";
import { Button, ErrorNote, Modal } from "./ui";
import { t } from "../lib/i18n";

/**
 * The one confirmation for closing a live study, shared by the builder, the project's study list and the results page.
 * Closing stops new responses and keeps the ones already received; the study can be reopened from the builder.
 */
export function CloseStudyModal({ study, open, onClose, onClosed }: {
  study: Pick<Study, "id" | "title">;
  open: boolean;
  onClose: () => void;
  onClosed: (study: Study) => void;
}) {
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function confirmClose() {
    setBusy(true); setError(null);
    try {
      const { study: closed } = await api.post<{ study: Study }>(`/studies/${study.id}/status`, { status: "closed" });
      onClosed(closed);
      onClose();
    } catch (e) {
      setError(e instanceof Error ? e.message : String(e));
    } finally {
      setBusy(false);
    }
  }

  return (
    <Modal open={open} onClose={onClose} title={t("¿Cerrar el estudio?")}>
      <p className="text-sm text-ink-2">{t("Los participantes ya no podrán responder. Las respuestas que ya tienes se conservan, y puedes reabrirlo cuando quieras.")}</p>
      {error && <div className="mt-3"><ErrorNote>{error}</ErrorNote></div>}
      <div className="mt-5 flex justify-end gap-2">
        <Button variant="ghost" onClick={onClose}>{t("Cancelar")}</Button>
        <Button variant="danger" icon={<Square size={13} aria-hidden />} disabled={busy} onClick={confirmClose}>{t("Cerrar estudio")}</Button>
      </div>
    </Modal>
  );
}
