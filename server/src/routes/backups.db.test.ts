// Project and instance backups against a real PostgreSQL (see tickets.db.test.ts for the database it needs).
import { after, before, test } from "node:test";
import assert from "node:assert/strict";
import { mkdir, mkdtemp, readFile, rm, writeFile } from "node:fs/promises";
import { tmpdir } from "node:os";
import path from "node:path";
import { gunzipSync } from "node:zlib";
import type { AddressInfo } from "node:net";
import type { Server } from "node:http";
import type { Pool } from "pg";

const url = process.env.TEST_DATABASE_URL;
const skip = !url ? "set TEST_DATABASE_URL to run" : !/_test(\?|$)/.test(url) ? "TEST_DATABASE_URL must point to a database whose name ends in _test" : false;

type Who = "owner" | "admin" | "outsider";
let server: Server, base = "", dir = "", pool: Pool;
let project = "", study = "", doc = "";
const cookie = {} as Record<Who, string>, ids = {} as Record<Who, string>;

const get = async (as: Who, p: string) => {
  const res = await fetch(`${base}${p}`, { headers: { cookie: cookie[as] } });
  return { status: res.status, type: res.headers.get("content-type") ?? "", disposition: res.headers.get("content-disposition") ?? "", body: Buffer.from(await res.arrayBuffer()) };
};
const post = async (as: Who, p: string, body: Buffer) => {
  const res = await fetch(`${base}${p}`, { method: "POST", body: new Uint8Array(body), headers: { cookie: cookie[as], "content-type": "application/gzip" } });
  return { status: res.status, body: (await res.json().catch(() => ({}))) as any };
};
const count = async (sql: string, params: unknown[]) => Number((await pool.query(sql, params)).rows[0].n);

before(async () => {
  if (skip) return;
  process.env.DATABASE_URL = url;
  dir = await mkdtemp(path.join(tmpdir(), "rk-backups-"));
  process.env.UPLOAD_DIR = dir;
  const [{ default: express }, { default: cookieParser }, db, { migrate }, auth, { backups }, { errorHandler }] = await Promise.all([
    import("express"), import("cookie-parser"), import("../lib/db.js"), import("../migrate.js"), import("../lib/auth.js"), import("./backups.js"), import("../lib/http.js"),
  ]);
  pool = db.pool;
  await migrate();
  await pool.query("truncate users cascade");
  for (const who of ["owner", "admin", "outsider"] as Who[]) {
    const role = who === "admin" ? "admin" : "member";
    const { rows: [u] } = await pool.query("insert into users(email, name, password_hash, role, onboarded_at) values ($1,$2,'x',$3, now()) returning id, email, name", [`${who}@test.local`, who, role]);
    ids[who] = u.id;
    auth.signSession({ cookie: (n: string, v: string) => { cookie[who] = `${n}=${v}`; } } as any, { ...u, role, avatar: null, onboarded_at: null }, 0);
  }
  project = (await pool.query("insert into projects(owner_id, name, roadmap_token) values ($1,'Alpha','rm-token-1') returning id", [ids.owner])).rows[0].id;
  // The blocks point at an uploaded image; the insight's evidence points at the study by id inside JSON.
  study = (await pool.query(
    `insert into studies(project_id, owner_id, title, method, public_slug, blocks) values ($1,$2,'Survey','survey','slug-alpha',$3) returning id`,
    [project, ids.owner, JSON.stringify([{ id: "b1", type: "image", url: "/uploads/pic.png" }])])).rows[0].id;
  const session = (await pool.query("insert into sessions(study_id) values ($1) returning id", [study])).rows[0].id;
  await pool.query(`insert into answers(session_id, study_id, block_id, value) values ($1,$2,'b1','"yes"')`, [session, study]);
  await pool.query(`insert into insights(project_id, study_id, created_by, title, evidence) values ($1,$2,$3,'Insight',$4)`, [project, study, ids.owner, JSON.stringify([{ study_id: study }])]);
  doc = (await pool.query("insert into documents(project_id, owner_id, kind, title, share_token) values ($1,$2,'persona','Persona','share-1') returning id", [project, ids.owner])).rows[0].id;
  await pool.query("insert into comments(project_id, document_id, user_id, body) values ($1,$2,$3,'Nice')", [project, doc, ids.outsider]);
  await pool.query("insert into report_shares(project_id, token) values ($1,'report-token-1')", [project]);
  await pool.query("insert into project_members(project_id, user_id, role) values ($1,$2,'viewer')", [project, ids.outsider]);
  await pool.query("insert into project_files(project_id, name, mime, size, stored, uploaded_by) values ($1,'brief.pdf','application/pdf',8,'stored1.pdf',$2)", [project, ids.owner]);
  await pool.query("insert into uploads(owner_id, filename, mime, size) values ($1,'pic.png','image/png',3)", [ids.owner]);
  await mkdir(path.join(dir, ".files"), { recursive: true });
  await writeFile(path.join(dir, ".files", "stored1.pdf"), "%PDF-1.4");
  await writeFile(path.join(dir, "pic.png"), "png");

  const app = express();
  app.use(express.json(), cookieParser());
  app.use("/api/backups", backups);
  app.use(errorHandler);
  server = app.listen(0);
  base = `http://127.0.0.1:${(server.address() as AddressInfo).port}`;
});
after(async () => { server?.close(); await pool?.end(); if (dir) await rm(dir, { recursive: true, force: true }); });

test("only the project's owner can download its backup", { skip }, async () => {
  assert.equal((await get("outsider", `/api/backups/projects/${project}`)).status, 403, "a viewer cannot");
  assert.equal((await get("admin", `/api/backups/projects/${project}`)).status, 404, "nor can someone outside it");
  const r = await get("owner", `/api/backups/projects/${project}`);
  assert.equal(r.status, 200);
  assert.match(r.type, /gzip/);
  assert.match(r.disposition, /redekorate-alpha-\d{4}-\d{2}-\d{2}\.json\.gz/);
  const b = JSON.parse(gunzipSync(r.body).toString());
  assert.equal(b.kind, "project");
  assert.equal(b.tables.studies.length, 1);
  assert.equal(b.tables.answers.length, 1);
  assert.equal(b.tables.project_members, undefined, "who it is shared with stays out");
  assert.equal(b.tables.report_shares, undefined);
  assert.deepEqual(b.files.map((f: { path: string }) => f.path).sort(), [".files/stored1.pdf", "pic.png"]);
});

test("restoring a project backup makes a new, unshared copy for the person restoring it", { skip }, async () => {
  const file = (await get("owner", `/api/backups/projects/${project}`)).body;
  const r = await post("outsider", "/api/backups/projects", file);
  assert.equal(r.status, 201, JSON.stringify(r.body));
  const copy = r.body.project.id as string;
  assert.notEqual(copy, project);
  const p = (await pool.query("select owner_id, organization_id, roadmap_token, name from projects where id = $1", [copy])).rows[0];
  assert.deepEqual(p, { owner_id: ids.outsider, organization_id: null, roadmap_token: null, name: "Alpha" });

  const s = (await pool.query("select id, public_slug, blocks from studies where project_id = $1", [copy])).rows[0];
  assert.notEqual(s.id, study);
  assert.notEqual(s.public_slug, "slug-alpha", "a public link is never shared with the original");
  assert.equal(s.blocks[0].url, "/uploads/pic.png");
  assert.equal(await count("select count(*) as n from answers where study_id = $1", [s.id]), 1);
  const insight = (await pool.query("select study_id, evidence from insights where project_id = $1", [copy])).rows[0];
  assert.equal(insight.study_id, s.id);
  assert.equal(insight.evidence[0].study_id, s.id, "ids inside JSON follow the copy");
  assert.equal((await pool.query("select share_token from documents where project_id = $1", [copy])).rows[0].share_token, null);
  assert.equal((await pool.query("select user_id from comments where project_id = $1", [copy])).rows[0].user_id, ids.outsider);
  assert.equal(await count("select count(*) as n from project_members where project_id = $1", [copy]), 0);
  assert.equal(await count("select count(*) as n from report_shares where project_id = $1", [copy]), 0);

  const f = (await pool.query("select stored from project_files where project_id = $1", [copy])).rows[0];
  assert.notEqual(f.stored, "stored1.pdf");
  assert.equal(await readFile(path.join(dir, ".files", f.stored), "utf8"), "%PDF-1.4");
  // The original is untouched.
  assert.equal(await count("select count(*) as n from studies where project_id = $1", [project]), 1);
  assert.equal((await pool.query("select public_slug from studies where id = $1", [study])).rows[0].public_slug, "slug-alpha");
});

test("a project restore cannot reach into someone else's project", { skip }, async () => {
  const b = JSON.parse(gunzipSync((await get("owner", `/api/backups/projects/${project}`)).body).toString());
  const other = (await pool.query("insert into projects(owner_id, name) values ($1,'Other') returning id", [ids.admin])).rows[0].id;
  b.tables.insights.push({ ...b.tables.insights[0], id: "11111111-1111-1111-1111-111111111111", project_id: other, title: "Planted" });
  const r = await post("outsider", "/api/backups/projects", Buffer.from(JSON.stringify(b)));
  assert.equal(r.status, 201);
  assert.equal(await count("select count(*) as n from insights where project_id = $1", [other]), 0);
  assert.equal(await count("select count(*) as n from insights where title = 'Planted'", []), 0);
});

test("restore refuses a file that is not a backup, or the other kind", { skip }, async () => {
  assert.equal((await post("owner", "/api/backups/projects", Buffer.from("hello"))).status, 400);
  const file = (await get("owner", `/api/backups/projects/${project}`)).body;
  assert.equal((await post("admin", "/api/backups/instance", file)).status, 400);
});

test("only admins back up and restore the instance, which brings the data back as it was", { skip }, async () => {
  assert.equal((await get("owner", "/api/backups/instance")).status, 403);
  const r = await get("admin", "/api/backups/instance");
  assert.equal(r.status, 200);
  const before = await count("select count(*) as n from projects", []);
  assert.equal((await post("owner", "/api/backups/instance", r.body)).status, 403);

  await pool.query("delete from projects where id = $1", [project]);
  await rm(path.join(dir, "pic.png"));
  const restored = await post("admin", "/api/backups/instance", r.body);
  assert.equal(restored.status, 200, JSON.stringify(restored.body));
  assert.equal(await count("select count(*) as n from projects", []), before);
  assert.equal((await pool.query("select public_slug from studies where id = $1", [study])).rows[0].public_slug, "slug-alpha");
  assert.equal(await count("select count(*) as n from project_members where project_id = $1", [project]), 1);
  assert.equal(await readFile(path.join(dir, "pic.png"), "utf8"), "png");
});

test("an instance restore refuses a backup from a newer schema", { skip }, async () => {
  const b = JSON.parse(gunzipSync((await get("admin", "/api/backups/instance")).body).toString());
  b.migrations.push("999_future.sql");
  const r = await post("admin", "/api/backups/instance", Buffer.from(JSON.stringify(b)));
  assert.equal(r.status, 409);
  assert.equal(await count("select count(*) as n from projects where id = $1", [project]), 1, "nothing was replaced");
});
