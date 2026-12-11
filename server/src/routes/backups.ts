// Backups: /api/backups. The logic lives in services/backups.ts; this file is the web app's HTTP surface.
import express, { Router, type Response } from "express";
import { requireAuth } from "../lib/auth.js";
import { BACKUP_MAX_BYTES } from "../lib/backup.js";
import * as svc from "../services/backups.js";
import { UPLOAD_DIR } from "./uploads.js";

export const backups = Router();
backups.use(requireAuth);

// The file is the whole body (the browser sends it as is), so no multipart parsing.
const file = express.raw({ type: () => true, limit: BACKUP_MAX_BYTES });
const send = (res: Response, d: svc.BackupDownload) =>
  res.set({ "Content-Type": "application/gzip", "Content-Disposition": `attachment; filename="${d.filename}"` }).send(d.body);

backups.get("/projects/:id", async (req, res) => { send(res, await svc.projectBackup(req.user!, req.params.id as string, UPLOAD_DIR)); });
backups.post("/projects", file, async (req, res) => { res.status(201).json(await svc.restoreProjectBackup(req.user!, req.body as Buffer, UPLOAD_DIR)); });
backups.get("/instance", async (req, res) => { send(res, await svc.instanceBackup(req.user!, UPLOAD_DIR)); });
backups.post("/instance", file, async (req, res) => { res.json(await svc.restoreInstanceBackup(req.user!, req.body as Buffer, UPLOAD_DIR)); });
