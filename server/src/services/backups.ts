/**
 * Backups of one project (its owner) and of the whole instance (admins). The engine is lib/backup.ts.
 * Never part of the public API or MCP: a backup holds participant records and share tokens.
 */
import { requireProject } from "../lib/access.js";
import { backupFilename, exportInstance, exportProject, packBackup, restoreInstance, restoreProject, unpackBackup } from "../lib/backup.js";
import { HttpError } from "../lib/http.js";
import type { AuthUser } from "../lib/auth.js";

/** Who asks: backups need the instance role, which the services' Actor does not carry. */
type Who = Pick<AuthUser, "id" | "role">;

export interface BackupDownload { filename: string; body: Buffer }

/** The project as one file: only its owner, since it carries every response and the participants. */
export async function projectBackup(actor: Who, projectId: string, uploadDir: string): Promise<BackupDownload> {
  await requireProject(projectId, actor.id, "owner");
  const b = await exportProject(projectId, uploadDir);
  return { filename: backupFilename(b.project!.name), body: packBackup(b) };
}

/** A project backup becomes a new project of the person restoring it. */
export async function restoreProjectBackup(actor: Who, file: Buffer, uploadDir: string) {
  if (!file?.length) throw new HttpError(400, "Elige un archivo de copia de seguridad");
  return { project: await restoreProject(unpackBackup(file, "project"), actor.id, uploadDir) };
}

const requireAdmin = (actor: Who) => { if (actor.role !== "admin") throw new HttpError(403, "Solo para administradores"); };

export async function instanceBackup(actor: Who, uploadDir: string): Promise<BackupDownload> {
  requireAdmin(actor);
  return { filename: backupFilename("instance"), body: packBackup(await exportInstance(uploadDir)) };
}

/** Replaces all the data of this instance with the backup's. */
export async function restoreInstanceBackup(actor: Who, file: Buffer, uploadDir: string) {
  requireAdmin(actor);
  if (!file?.length) throw new HttpError(400, "Elige un archivo de copia de seguridad");
  return { restored: await restoreInstance(unpackBackup(file, "instance"), uploadDir) };
}
