import { test } from "node:test";
import assert from "node:assert/strict";
import { backupFilename, insertOrder, packBackup, remapIds, safeFilePath, unpackBackup, type Backup } from "./backup.js";

test("insertOrder puts referenced tables first and refuses cycles", () => {
  assert.deepEqual(insertOrder(["answers", "studies", "projects"], [{ table: "answers", ref: "studies" }, { table: "studies", ref: "projects" }]), ["projects", "studies", "answers"]);
  assert.throws(() => insertOrder(["a", "b"], [{ table: "a", ref: "b" }, { table: "b", ref: "a" }]), /cycle/);
  assert.throws(() => insertOrder(["a"], [{ table: "a", ref: "a" }]), /references itself/);
});

test("remapIds swaps ids in strings, JSON values and keys, and leaves others alone", () => {
  const a = "0b6a1f9e-2c4d-4e1a-9b8c-1234567890ab", b = "11111111-2222-4333-8444-555555555555", other = "99999999-2222-4333-8444-555555555555";
  const ids = new Map([[a, b]]);
  assert.deepEqual(remapIds({ x: a, y: [`/projects/${a}`], [a]: 1, z: other, n: 3 }, ids), { x: b, y: [`/projects/${b}`], [b]: 1, z: other, n: 3 });
  assert.equal(remapIds(a.toUpperCase(), ids), b);
});

test("safeFilePath only allows plain names under UPLOAD_DIR", () => {
  assert.equal(safeFilePath("pic.png", false), "pic.png");
  assert.equal(safeFilePath(".files/a.pdf", true), ".files/a.pdf");
  assert.equal(safeFilePath(".files/a.pdf", false), null);
  for (const bad of ["../etc/passwd", "/abs", "a/b/c", ".env", "x/y.png", "a b.png", 3]) assert.equal(safeFilePath(bad, true), null, String(bad));
});

test("a backup survives pack and unpack, and the wrong kind is refused", () => {
  const b: Backup = { format: "redekorate-backup", version: 1, kind: "project", created_at: "", migrations: [], project: { id: "p", name: "P" }, tables: { projects: [{ id: "p" }] }, files: [] };
  assert.deepEqual(unpackBackup(packBackup(b), "project"), b);
  assert.throws(() => unpackBackup(packBackup(b), "instance"), /proyecto/);
  assert.throws(() => unpackBackup(Buffer.from("{}"), "project"));
  assert.throws(() => unpackBackup(packBackup({ ...b, version: 99 }), "project"), /más nueva/);
});

test("backupFilename is a safe dated name", () => {
  assert.equal(backupFilename("Café Study / Q4!", new Date("2026-12-11T10:00:00Z")), "redekorate-cafe-study-q4-2026-12-11.json.gz");
});
