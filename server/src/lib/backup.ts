/**
 * Backups: one project, or the whole instance, as a single gzip'd JSON file, and restoring one.
 *
 * The engine reads the schema from Postgres (tables, columns, foreign keys, unique columns) instead of
 * naming tables by hand, so a table added by a later migration is backed up and restored without
 * touching this file. The few rules that need a name are the constants below.
 *
 * - Instance backup: every table but schema_migrations, plus every file under UPLOAD_DIR.
 *   Restoring one REPLACES all the data (one transaction), keeping the ids.
 * - Project backup: the project row and every row that hangs from it through foreign keys
 *   (studies, responses, documents, tickets, files…), minus sharing and per-person rows, plus the
 *   uploaded files those rows mention. Restoring one never overwrites anything: it creates a new
 *   project owned by the person restoring it, with new ids everywhere.
 */
import { randomBytes, randomUUID } from "node:crypto";
import { mkdir, readdir, readFile, stat, unlink, writeFile } from "node:fs/promises";
import path from "node:path";
import { gunzipSync, gzipSync } from "node:zlib";
import type { PoolClient } from "pg";
import { pool } from "./db.js";
import { HttpError } from "./http.js";

export const BACKUP_FORMAT = "redekorate-backup";
export const BACKUP_VERSION = 1;
/** Largest backup file accepted for a restore, compressed. */
export const BACKUP_MAX_BYTES = Number(process.env.BACKUP_MAX_MB ?? 500) * 1024 * 1024;
/** Largest backup once decompressed: just under what one JavaScript string can hold. */
const MAX_JSON_BYTES = 500 * 1024 * 1024;

export type BackupKind = "project" | "instance";
/** A file under UPLOAD_DIR: its relative path and its bytes in base64. */
export interface BackupFile { path: string; data: string }
export interface Backup {
  format: typeof BACKUP_FORMAT;
  version: number;
  kind: BackupKind;
  created_at: string;
  /** The migrations applied where the backup was made: an instance restore refuses a newer schema. */
  migrations: string[];
  project?: { id: string; name: string };
  tables: Record<string, Record<string, unknown>[]>;
  files: BackupFile[];
}

/** Rows a project copy leaves behind: who it is shared with, per-person state, public links. */
export const PROJECT_SKIP = new Set([
  "project_members", "document_shares", "report_shares", "invites", "notifications",
  "study_opens", "ticket_watchers", "ticket_mention_access",
]);
/** Columns that name a file under UPLOAD_DIR: a project restore copies the file under a new name. */
const STORED_FILES: Record<string, { column: string; dir: string }> = { project_files: { column: "stored", dir: ".files" } };
/** A project restore always belongs to the person restoring it, outside any organization. */
const PROJECT_OVERRIDES: Record<string, (userId: string) => unknown> = { owner_id: (u) => u, organization_id: () => null };

// ---------------------------------------------------------------------------------------------
// Schema

interface Fk { table: string; column: string; ref: string; refColumn: string }
export interface Schema {
  /** Base tables in public, schema_migrations left out, in insert order (a table after those it references). */
  tables: string[];
  columns: Map<string, Map<string, { type: string; nullable: boolean }>>;
  /** Single-column foreign keys (the only kind the app uses). */
  fks: Fk[];
  /** Single-column primary keys of type uuid: the ids a project restore replaces. */
  uuidPk: Map<string, string>;
  /** Single-column unique, non-key text columns (public slugs, share tokens…). */
  uniqueText: Map<string, string[]>;
}

const q = (name: string) => `"${name.replace(/"/g, '""')}"`;

export async function readSchema(db: Pick<PoolClient, "query">): Promise<Schema> {
  const tables = (await db.query<{ t: string }>(
    `select table_name as t from information_schema.tables
     where table_schema = 'public' and table_type = 'BASE TABLE' and table_name <> 'schema_migrations'`)).rows.map((r) => r.t);
  const columns = new Map<string, Map<string, { type: string; nullable: boolean }>>(tables.map((t) => [t, new Map()]));
  for (const c of (await db.query<{ t: string; c: string; type: string; nullable: string }>(
    `select table_name as t, column_name as c, data_type as type, is_nullable as nullable
     from information_schema.columns where table_schema = 'public' order by ordinal_position`)).rows) {
    columns.get(c.t)?.set(c.c, { type: c.type, nullable: c.nullable === "YES" });
  }
  const fks = (await db.query<Fk>(
    `select c.conrelid::regclass::text as table, a.attname as column, c.confrelid::regclass::text as ref, ra.attname as "refColumn"
     from pg_constraint c
     join pg_attribute a on a.attrelid = c.conrelid and a.attnum = c.conkey[1]
     join pg_attribute ra on ra.attrelid = c.confrelid and ra.attnum = c.confkey[1]
     where c.contype = 'f' and c.connamespace = 'public'::regnamespace and cardinality(c.conkey) = 1`)).rows
    .filter((f) => columns.has(f.table) && columns.has(f.ref));
  const uuidPk = new Map<string, string>();
  const uniqueText = new Map<string, string[]>();
  for (const ix of (await db.query<{ t: string; primary: boolean; cols: string[] }>(
    `select i.indrelid::regclass::text as t, i.indisprimary as primary, array_agg(a.attname::text) as cols
     from pg_index i join pg_class c on c.oid = i.indrelid
     join pg_attribute a on a.attrelid = i.indrelid and a.attnum = any(i.indkey)
     where i.indisunique and c.relnamespace = 'public'::regnamespace
     group by i.indexrelid, i.indrelid, i.indisprimary having count(*) = 1 and bool_and(i.indnkeyatts = 1)`)).rows) {
    const col = ix.cols[0];
    const type = columns.get(ix.t)?.get(col)?.type;
    if (!type) continue;
    if (ix.primary && type === "uuid") uuidPk.set(ix.t, col);
    else if (!ix.primary && type === "text") uniqueText.set(ix.t, [...(uniqueText.get(ix.t) ?? []), col]);
  }
  return { tables: insertOrder(tables, fks), columns, fks, uuidPk, uniqueText };
}

/** Tables sorted so each comes after every table it references. Throws on a cycle, which restore cannot insert. */
export function insertOrder(tables: string[], fks: Pick<Fk, "table" | "ref">[]): string[] {
  const deps = new Map(tables.map((t) => [t, new Set<string>()]));
  for (const f of fks) if (f.table !== f.ref) deps.get(f.table)?.add(f.ref);
  const self = fks.find((f) => f.table === f.ref);
  if (self) throw new Error(`Backups cannot restore ${self.table}: it references itself`);
  const out: string[] = [];
  const left = new Set([...tables].sort());
  while (left.size) {
    const ready = [...left].filter((t) => [...deps.get(t)!].every((d) => !left.has(d)));
    if (!ready.length) throw new Error(`Backups cannot order these tables (a foreign-key cycle): ${[...left].join(", ")}`);
    for (const t of ready) { out.push(t); left.delete(t); }
  }
  return out;
}

/** The tables a project backup takes: every table that hangs from projects through foreign keys, minus PROJECT_SKIP. */
export function projectScope(schema: Pick<Schema, "fks">): Set<string> {
  const scope = new Set(["projects"]);
  for (let grew = true; grew;) {
    grew = false;
    for (const f of schema.fks) {
      if (scope.has(f.ref) && !scope.has(f.table) && !PROJECT_SKIP.has(f.table)) { scope.add(f.table); grew = true; }
    }
  }
  return scope;
}

// ---------------------------------------------------------------------------------------------
// The file

export function packBackup(b: Backup): Buffer {
  return gzipSync(Buffer.from(JSON.stringify(b)));
}

/** Reads an uploaded backup, refusing anything that is not one (or is of the other kind). */
export function unpackBackup(buf: Buffer, kind: BackupKind): Backup {
  let b: Backup;
  try {
    const raw = buf[0] === 0x1f && buf[1] === 0x8b ? gunzipSync(buf, { maxOutputLength: MAX_JSON_BYTES }) : buf;
    b = JSON.parse(raw.toString("utf8"));
  } catch {
    throw new HttpError(400, "El archivo no es una copia de seguridad de redekorate");
  }
  if (!b || typeof b !== "object" || b.format !== BACKUP_FORMAT || typeof b.tables !== "object" || !b.tables || Array.isArray(b.tables)) {
    throw new HttpError(400, "El archivo no es una copia de seguridad de redekorate");
  }
  if (typeof b.version !== "number" || b.version > BACKUP_VERSION) throw new HttpError(400, "La copia de seguridad es de una versión más nueva de redekorate");
  if (b.kind !== kind) {
    throw new HttpError(400, kind === "project" ? "Es una copia de toda la instancia: restáurala desde Usuarios" : "Es la copia de un proyecto: restáurala desde Proyectos");
  }
  if (!Array.isArray(b.migrations)) b.migrations = [];
  if (!Array.isArray(b.files)) b.files = [];
  for (const rows of Object.values(b.tables)) if (!Array.isArray(rows)) throw new HttpError(400, "El archivo no es una copia de seguridad de redekorate");
  return b;
}

export const backupFilename = (label: string, date = new Date()) =>
  `redekorate-${label.normalize("NFKD").replace(/[^\w-]+/g, "-").replace(/^-+|-+$/g, "").toLowerCase().slice(0, 60) || "backup"}-${date.toISOString().slice(0, 10)}.json.gz`;

/** A file path from a backup, as a safe path under UPLOAD_DIR, or null. Hidden folders only for `.files/`. */
export function safeFilePath(p: unknown, allowFilesDir: boolean): string | null {
  if (typeof p !== "string" || p.length > 300) return null;
  const parts = p.split("/");
  if (parts.length > 2 || parts.some((s) => !/^[A-Za-z0-9._-]+$/.test(s) || s === "." || s === "..")) return null;
  if (parts.length === 2 && !(allowFilesDir && parts[0] === ".files")) return null;
  if (parts.length === 1 && parts[0].startsWith(".")) return null;
  return parts.join("/");
}

// ---------------------------------------------------------------------------------------------
// Export

async function tableRows(db: PoolClient, table: string, where = "", params: unknown[] = []) {
  // json_agg keeps every value in Postgres' own JSON form (timestamps as text, bytea as hex), which
  // json_populate_recordset reads back exactly on restore.
  const r = await db.query<{ rows: Record<string, unknown>[] }>(`select coalesce(json_agg(x), '[]'::json) as rows from ${q(table)} x ${where}`, params);
  return r.rows[0].rows;
}

const migrationsOf = async (db: PoolClient) =>
  (await db.query<{ name: string }>("select name from schema_migrations order by name")).rows.map((r) => r.name);

async function walk(dir: string, rel = ""): Promise<string[]> {
  const out: string[] = [];
  let entries;
  try { entries = await readdir(path.join(dir, rel), { withFileTypes: true }); } catch { return out; }
  for (const e of entries) {
    const r = rel ? `${rel}/${e.name}` : e.name;
    if (e.isDirectory()) out.push(...await walk(dir, r));
    else if (e.isFile()) out.push(r);
  }
  return out;
}

async function readFiles(uploadDir: string, rels: Iterable<string>): Promise<BackupFile[]> {
  const out: BackupFile[] = [];
  for (const rel of rels) {
    try { out.push({ path: rel, data: (await readFile(path.join(uploadDir, rel))).toString("base64") }); } catch { /* gone: skip */ }
  }
  return out;
}

async function readOnly<T>(fn: (db: PoolClient) => Promise<T>): Promise<T> {
  const db = await pool.connect();
  try {
    await db.query("begin isolation level repeatable read read only");
    const out = await fn(db);
    await db.query("commit");
    return out;
  } catch (e) {
    await db.query("rollback").catch(() => {});
    throw e;
  } finally { db.release(); }
}

export function exportInstance(uploadDir: string): Promise<Backup> {
  return readOnly(async (db) => {
    const schema = await readSchema(db);
    const tables: Backup["tables"] = {};
    for (const t of schema.tables) tables[t] = await tableRows(db, t);
    const files = await readFiles(uploadDir, (await walk(uploadDir)).filter((p) => safeFilePath(p, true)));
    return { format: BACKUP_FORMAT, version: BACKUP_VERSION, kind: "instance", created_at: new Date().toISOString(), migrations: await migrationsOf(db), tables, files };
  });
}

const UPLOAD_URL = /\/uploads\/([A-Za-z0-9_-][A-Za-z0-9._-]*)/g;

export function exportProject(projectId: string, uploadDir: string): Promise<Backup> {
  return readOnly(async (db) => {
    const schema = await readSchema(db);
    const scope = projectScope(schema);
    const rows = new Map<string, Map<string, Record<string, unknown>>>();
    const keyOf = (t: string, r: Record<string, unknown>) => { const pk = schema.uuidPk.get(t); return pk ? String(r[pk]) : JSON.stringify(r); };
    const add = (t: string, list: Record<string, unknown>[]) => {
      const m = rows.get(t) ?? new Map();
      rows.set(t, m);
      let added = 0;
      for (const r of list) { const k = keyOf(t, r); if (!m.has(k)) { m.set(k, r); added++; } }
      return added;
    };
    const project = await tableRows(db, "projects", "where id = $1", [projectId]);
    if (!project.length) throw new HttpError(404, "Proyecto no encontrado");
    add("projects", project);
    // Follow the foreign keys down from the project until nothing new turns up (a comment, say, hangs from
    // the project and from a ticket).
    for (let grew = true; grew;) {
      grew = false;
      for (const f of schema.fks) {
        if (!scope.has(f.table) || f.table === "projects") continue;
        const parents = [...(rows.get(f.ref)?.values() ?? [])].map((r) => r[f.refColumn]).filter((v) => v != null).map(String);
        if (!parents.length) continue;
        const found = await tableRows(db, f.table, `where ${q(f.column)}::text = any($1::text[])`, [parents]);
        if (add(f.table, found)) grew = true;
      }
    }
    const tables: Backup["tables"] = {};
    for (const t of schema.tables) if (rows.get(t)?.size) tables[t] = [...rows.get(t)!.values()];

    // Uploaded images and HTML prototypes the rows point at, and the project's own stored files.
    const uploads = new Set<string>();
    JSON.stringify(tables, (_k, v) => {
      if (typeof v === "string") for (const m of v.matchAll(UPLOAD_URL)) uploads.add(m[1]);
      return v;
    });
    const rels = [...uploads];
    for (const [t, s] of Object.entries(STORED_FILES)) for (const r of tables[t] ?? []) rels.push(`${s.dir}/${r[s.column]}`);
    if (uploads.size && schema.columns.has("uploads")) {
      tables.uploads = await tableRows(db, "uploads", "where filename = any($1::text[])", [[...uploads]]);
    }
    return {
      format: BACKUP_FORMAT, version: BACKUP_VERSION, kind: "project", created_at: new Date().toISOString(),
      migrations: await migrationsOf(db), project: { id: projectId, name: String(project[0].name) },
      tables, files: await readFiles(uploadDir, rels.filter((p) => safeFilePath(p, true))),
    };
  });
}

// ---------------------------------------------------------------------------------------------
// Restore

/** Inserts rows with only the columns both the backup and this database have; the rest take their defaults. */
async function insertRows(db: PoolClient, schema: Schema, table: string, rows: Record<string, unknown>[], onConflict = "") {
  if (!rows.length) return;
  const known = schema.columns.get(table)!;
  const cols = [...new Set(rows.flatMap((r) => Object.keys(r)))].filter((c) => known.has(c));
  if (!cols.length) return;
  const list = cols.map(q).join(", ");
  for (let i = 0; i < rows.length; i += 200) {
    const chunk = rows.slice(i, i + 200).map((r) => Object.fromEntries(cols.map((c) => [c, r[c] ?? null])));
    await db.query(`insert into ${q(table)} (${list}) select ${list} from json_populate_recordset(null::${q(table)}, $1::json) ${onConflict}`, [JSON.stringify(chunk)]);
  }
}

async function resetSequences(db: PoolClient) {
  const seqs = (await db.query<{ t: string; c: string; seq: string }>(
    `select table_name as t, column_name as c, pg_get_serial_sequence(quote_ident(table_name), column_name) as seq
     from information_schema.columns where table_schema = 'public' and column_default like 'nextval(%'`)).rows;
  for (const s of seqs) {
    if (s.seq) await db.query(`select setval($1, coalesce((select max(${q(s.c)}) from ${q(s.t)}), 0) + 1, false)`, [s.seq]);
  }
}

async function transaction<T>(fn: (db: PoolClient) => Promise<T>): Promise<T> {
  const db = await pool.connect();
  try {
    await db.query("begin");
    const out = await fn(db);
    await db.query("commit");
    return out;
  } catch (e) {
    await db.query("rollback").catch(() => {});
    throw e;
  } finally { db.release(); }
}

export interface InstanceRestore { tables: number; rows: number; files: number; skipped: string[] }

/** Replaces every row of this instance with the backup's, and writes its files. Admins only. */
export async function restoreInstance(b: Backup, uploadDir: string): Promise<InstanceRestore> {
  const result = await transaction(async (db) => {
    const applied = new Set(await migrationsOf(db));
    if (b.migrations.some((m) => !applied.has(m))) throw new HttpError(409, "La copia de seguridad es de una versión más nueva de redekorate: actualiza esta instancia antes de restaurarla");
    const schema = await readSchema(db);
    // Nobody writes while the data is swapped; the lock ends with the transaction.
    await db.query(`truncate table ${schema.tables.map(q).join(", ")}`);
    let rows = 0, tables = 0;
    for (const t of schema.tables) {
      const list = b.tables[t] ?? [];
      await insertRows(db, schema, t, list);
      rows += list.length;
      if (list.length) tables++;
    }
    await resetSequences(db);
    return { tables, rows, files: 0, skipped: Object.keys(b.tables).filter((t) => !schema.columns.has(t)) };
  });
  for (const f of b.files) {
    const rel = safeFilePath(f.path, true);
    if (!rel || typeof f.data !== "string") continue;
    await mkdir(path.dirname(path.join(uploadDir, rel)), { recursive: true });
    await writeFile(path.join(uploadDir, rel), Buffer.from(f.data, "base64"), { mode: 0o640 });
    result.files++;
  }
  return result;
}

const UUID = /[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}/gi;

/** Every string in a value with each mapped id replaced: foreign keys, ids inside JSON, ids kept as text. */
export function remapIds<T>(value: T, ids: Map<string, string>): T {
  if (typeof value === "string") return value.replace(UUID, (m) => ids.get(m.toLowerCase()) ?? m) as T;
  if (Array.isArray(value)) return value.map((v) => remapIds(v, ids)) as T;
  if (value && typeof value === "object") return Object.fromEntries(Object.entries(value).map(([k, v]) => [remapIds(k, ids), remapIds(v, ids)])) as T;
  return value;
}

const token = (like: string) => randomBytes(Math.ceil(Math.max(like.length, 8) * 0.75) + 2).toString("base64url").slice(0, Math.max(like.length, 8));

/**
 * Restores a project backup as a NEW project owned by `userId`: new ids for everything, public links
 * and shares dropped, people the backup mentions kept only if they have an account here.
 */
export async function restoreProject(b: Backup, userId: string, uploadDir: string): Promise<{ id: string; name: string }> {
  const written: string[] = [];
  try {
    return await transaction(async (db) => {
      const schema = await readSchema(db);
      const scope = projectScope(schema);
      const original = b.project?.id;
      const projectRows = (b.tables.projects ?? []).filter((r) => r && r.id === original);
      if (!original || projectRows.length !== 1) throw new HttpError(400, "El archivo no es una copia de seguridad de redekorate");

      // 1. New ids for every row the backup holds, then the same swap everywhere an id appears.
      const ids = new Map<string, string>();
      const data = new Map<string, Record<string, unknown>[]>();
      for (const t of schema.tables) {
        if (!scope.has(t)) continue;
        const list = (t === "projects" ? projectRows : b.tables[t] ?? []).filter((r) => r && typeof r === "object" && !Array.isArray(r));
        if (!list.length) continue;
        const pk = schema.uuidPk.get(t);
        if (pk) for (const r of list) if (typeof r[pk] === "string") ids.set((r[pk] as string).toLowerCase(), randomUUID());
        data.set(t, list);
      }
      for (const [t, list] of data) data.set(t, list.map((r) => remapIds(r, ids)));
      const newIds = new Set(ids.values());
      const projectId = ids.get(original.toLowerCase())!;
      data.get("projects")![0] = { ...data.get("projects")![0], ...Object.fromEntries(Object.entries(PROJECT_OVERRIDES).map(([c, f]) => [c, f(userId)])) };

      // 2. References that leave the project (people, organizations) stay only if they exist here.
      const outside = new Map<string, Set<string>>();
      for (const f of schema.fks) {
        if (!data.has(f.table) || scope.has(f.ref)) continue;
        for (const r of data.get(f.table)!) if (r[f.column] != null) {
          const s = outside.get(f.ref) ?? new Set(); s.add(String(r[f.column])); outside.set(f.ref, s);
        }
      }
      const exists = new Map<string, Set<string>>();
      for (const [ref, values] of outside) {
        const col = schema.fks.find((f) => f.ref === ref)!.refColumn;
        exists.set(ref, new Set((await db.query(`select ${q(col)}::text as v from ${q(ref)} where ${q(col)}::text = any($1::text[])`, [[...values]])).rows.map((r) => r.v)));
      }
      // A row that would point at something missing loses that reference, or is dropped if it cannot
      // (and so is everything hanging from it).
      for (let dropped = true; dropped;) {
        dropped = false;
        const present = new Map<string, Set<string>>();
        const has = (t: string, c: string, v: string) => {
          const k = `${t}.${c}`;
          if (!present.has(k)) present.set(k, new Set((data.get(t) ?? []).map((p) => String(p[c]))));
          return present.get(k)!.has(v);
        };
        for (const [t, list] of data) {
          const cols = schema.columns.get(t)!;
          const keep = list.filter((r) => {
            for (const f of schema.fks) {
              if (f.table !== t || r[f.column] == null) continue;
              const v = String(r[f.column]);
              const ok = scope.has(f.ref)
                ? newIds.has(v) && has(f.ref, f.refColumn, v)
                : exists.get(f.ref)?.has(v) ?? false;
              if (ok) continue;
              if (cols.get(f.column)?.nullable) r[f.column] = null;
              else if (f.ref === "users") r[f.column] = userId;
              else return false;
            }
            return true;
          });
          if (keep.length !== list.length) { data.set(t, keep); dropped = true; }
        }
      }
      if (!data.get("projects")?.length) throw new HttpError(400, "El archivo no es una copia de seguridad de redekorate");

      // 3. Public links and tokens are not copied: a nullable one is cleared, a required one is made anew.
      for (const [t, list] of data) {
        for (const c of schema.uniqueText.get(t) ?? []) {
          if (STORED_FILES[t]?.column === c) continue;
          const nullable = schema.columns.get(t)!.get(c)!.nullable;
          for (const r of list) if (r[c] != null) r[c] = nullable ? null : token(String(r[c]));
        }
      }

      // 4. The project's stored files get new names on disk.
      const files = new Map(b.files.map((f) => [f.path, f.data]));
      for (const [t, s] of Object.entries(STORED_FILES)) {
        for (const r of data.get(t) ?? []) {
          const from = safeFilePath(`${s.dir}/${r[s.column]}`, true);
          const bytes = from ? files.get(from) : undefined;
          const ext = path.extname(String(r[s.column])).replace(/[^.\w]/g, "");
          r[s.column] = `${randomBytes(16).toString("hex")}${ext}`;
          if (typeof bytes !== "string") continue;
          await mkdir(path.join(uploadDir, s.dir), { recursive: true });
          const to = path.join(uploadDir, s.dir, String(r[s.column]));
          await writeFile(to, Buffer.from(bytes, "base64"), { mode: 0o640 });
          written.push(to);
        }
      }

      for (const t of schema.tables) if (data.has(t)) await insertRows(db, schema, t, data.get(t)!);

      // 5. Uploaded images and prototypes keep their names (random, so shared with the original if it is here).
      for (const f of b.files) {
        const rel = safeFilePath(f.path, false);
        if (!rel || typeof f.data !== "string") continue;
        const to = path.join(uploadDir, rel);
        if (await stat(to).then(() => true, () => false)) continue;
        await mkdir(uploadDir, { recursive: true });
        await writeFile(to, Buffer.from(f.data, "base64"), { mode: 0o640 });
        written.push(to);
      }
      if (schema.columns.has("uploads") && Array.isArray(b.tables.uploads)) {
        const names = new Set(b.files.map((f) => safeFilePath(f.path, false)).filter(Boolean));
        const rows = b.tables.uploads.filter((r) => names.has(String(r?.filename))).map((r) => ({ ...r, id: randomUUID(), owner_id: userId }));
        await insertRows(db, schema, "uploads", rows, "on conflict do nothing");
      }
      return { id: projectId, name: String(data.get("projects")![0].name) };
    });
  } catch (e) {
    await Promise.all(written.map((f) => unlink(f).catch(() => {})));
    throw e;
  }
}
