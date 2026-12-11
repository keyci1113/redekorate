// Backups: download a project (owner) or the whole instance (admins) as one file, and restore one.
import { useRef, useState } from "react";
import { useNavigate } from "react-router-dom";
import { ArchiveRestore, DatabaseBackup, Download, Upload } from "lucide-react";
import { api } from "../lib/api";
import { Button, Card, ErrorNote } from "./ui";
import { t } from "../lib/i18n";

const ACCEPT = ".gz,.json,application/gzip,application/json";

/** A hidden file input behind a button: picks one backup file and hands it over. */
function PickFile({ onFile, children, ...button }: { onFile: (f: File) => void; children: React.ReactNode } & Omit<React.ComponentProps<typeof Button>, "onClick" | "onChange">) {
  const input = useRef<HTMLInputElement>(null);
  return <>
    <input ref={input} type="file" accept={ACCEPT} className="sr-only" tabIndex={-1} aria-hidden
      onChange={(e) => { const f = e.target.files?.[0]; e.target.value = ""; if (f) onFile(f); }} />
    <Button {...button} onClick={() => input.current?.click()}>{children}</Button>
  </>;
}

/** Owner only: the project, its studies, responses, documents, tickets and files in one file. */
export function ProjectBackupButton({ projectId }: { projectId: string }) {
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const run = async () => {
    setBusy(true); setError(null);
    try { await api.download(`/backups/projects/${projectId}`); } catch (e) { setError((e as Error).message); } finally { setBusy(false); }
  };
  return <>
    <Button variant="ghost" icon={<Download size={15} />} disabled={busy} onClick={() => void run()}
      title={t("Descarga el proyecto con sus estudios, respuestas, documentos, tickets y archivos")}>
      {busy ? t("Preparando…") : t("Copia de seguridad")}
    </Button>
    {error && <div className="basis-full"><ErrorNote>{error}</ErrorNote></div>}
  </>;
}

/** Turns a project backup into a new project of yours and opens it. */
export function RestoreProjectButton() {
  const nav = useNavigate();
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const restore = async (file: File) => {
    setBusy(true); setError(null);
    try {
      const r = await api.sendFile<{ project: { id: string } }>("/backups/projects", file);
      nav(`/projects/${r.project.id}`);
    } catch (e) { setError((e as Error).message); setBusy(false); }
  };
  return <>
    <PickFile variant="ghost" icon={<ArchiveRestore size={16} />} disabled={busy} onFile={(f) => void restore(f)}
      title={t("Crea un proyecto nuevo a partir de una copia de seguridad. No cambia ningún proyecto existente.")}>
      {busy ? t("Restaurando…") : t("Restaurar copia")}
    </PickFile>
    {error && <div className="basis-full"><ErrorNote>{error}</ErrorNote></div>}
  </>;
}

interface Restored { tables: number; rows: number; files: number; skipped: string[] }

/** Admins (Users page): the whole instance in one file, and putting one back. */
export function InstanceBackupCard() {
  const [busy, setBusy] = useState<"down" | "up" | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [done, setDone] = useState<Restored | null>(null);

  const download = async () => {
    setBusy("down"); setError(null);
    try { await api.download("/backups/instance"); } catch (e) { setError((e as Error).message); } finally { setBusy(null); }
  };
  const restore = async (file: File) => {
    if (!confirm(t("Restaurar «{a}» reemplaza TODOS los datos de esta instancia (personas, proyectos, estudios, respuestas, tickets) por los de la copia. Lo que se haya creado después de la copia se pierde. ¿Continuar?", { a: file.name }))) return;
    setBusy("up"); setError(null); setDone(null);
    try { setDone((await api.sendFile<{ restored: Restored }>("/backups/instance", file)).restored); }
    catch (e) { setError((e as Error).message); } finally { setBusy(null); }
  };

  return (
    <div id="backups" className="scroll-mt-6"><Card className="p-6">
      <p className="flex items-center gap-2 font-semibold"><DatabaseBackup size={16} /> {t("Copias de seguridad")}</p>
      <p className="mt-1 text-sm text-ink-3">{t("Un solo archivo con toda la instancia: personas, organizaciones, proyectos, respuestas y archivos subidos. Guárdalo en un lugar seguro: incluye datos de participantes. Para un solo proyecto, usa «Copia de seguridad» en el proyecto.")}</p>
      {error && <div className="mt-3"><ErrorNote>{error}</ErrorNote></div>}
      {done && <p className="mt-3 text-sm font-medium" role="status">{t("Instancia restaurada: {a} filas en {b} tablas y {c} archivos. Vuelve a iniciar sesión si la app te lo pide.", { a: done.rows, b: done.tables, c: done.files })}</p>}
      <div className="mt-4 flex flex-wrap gap-2">
        <Button icon={<Download size={15} />} disabled={!!busy} onClick={() => void download()}>{busy === "down" ? t("Preparando…") : t("Descargar copia")}</Button>
        <PickFile variant="danger" icon={<Upload size={15} />} disabled={!!busy} onFile={(f) => void restore(f)}>{busy === "up" ? t("Restaurando…") : t("Restaurar copia…")}</PickFile>
      </div>
    </Card></div>
  );
}
