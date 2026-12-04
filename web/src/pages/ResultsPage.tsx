import { Suspense, lazy, useState } from "react";
import { Link, useParams, useSearchParams } from "react-router-dom";
import { ChevronDown, Download, Eye, EyeOff, ExternalLink, Link2, Lock, PenLine, Play, Plus, Square, Trash2, Video } from "lucide-react";
import { participantFields } from "../lib/participantFields";
import { api } from "../lib/api";
import { timeAgo, useLoad } from "../lib/hooks";
import { rememberStudy } from "../lib/recent";
import { useEffect } from "react";
import type { Answer, Insight, Session, Share, Study } from "../lib/types";
import type { Block, CardSortValue, ChoiceValue, FirstClickValue, PreferenceValue, TimedTaskValue, TreeTestValue } from "../blocks/types";
import { isSuccess } from "../blocks/logic";
import { outcomeLabel } from "../blocks/TimedTaskResults";
import { classify } from "../blocks/kano";
import type { StudySettings } from "../lib/settings";
import { isDirect, screenName, type PrototypeTaskValue } from "../blocks/prototype";
import { blockDef } from "../blocks/registry";
import { susScore, answeredBlocks } from "../lib/analytics";
import { BackLink, Button, Card, Empty, ErrorNote, Modal, PageSkeleton, Spinner, StatusBadge, Tabs, cx } from "../components/ui";
import { BlockResults, Overview, ResultsLayoutToggle, useResultsLayout } from "../components/ReportBody";
import { InsightsPanel } from "../components/InsightsPanel";
import { ReportPdfButton, StudyReportPdf } from "../components/ReportPdf";
import type { Project, ProjectRole } from "../lib/types";
import { ShareLink, studyUrl } from "./BuilderPage";
import { templateByKey } from "../templates/catalog";
import { canEdit as roleCanEdit } from "../lib/roles";
import { CommentsPanel } from "../components/CommentsPanel";

import { t } from "../lib/i18n";
import { AccessNotice } from "../components/AccessNotice";
import { usePageProject } from "../lib/pageProject";
import { CloseStudyModal } from "../components/CloseStudyModal";
interface Recording { session_id: string; events: number; bytes: number; duration_ms: number }
const RecordingPlayer = lazy(() => import("../components/RecordingPlayer"));
interface Results { study: Study; sessions: Session[]; answers: Answer[]; insights: Insight[]; recordings?: Recording[]; role?: ProjectRole; tickets?: { number: number; title: string }[] }
type TabId = "summary" | "responses" | "insights" | "comments" | "share";

export function ResultsPage() {
  const { id } = useParams();
  const [params] = useSearchParams();
  const [tab, setTab] = useState<TabId>(params.get("tab") === "insights" ? "insights" : "summary");
  const [layout, setLayout] = useResultsLayout();
  const [closeOpen, setCloseOpen] = useState(false);
  const { data, error, loading, reload } = useLoad(() => api.get<Results>(`/studies/${id}/results`), [id]);
  const st = data?.study;
  useEffect(() => { if (st) rememberStudy({ id: st.id, title: st.title, method: st.method, project_id: st.project_id, where: "results" }); }, [st]);
  // Only for the way back ("← Project · Studies"); until it loads the link just says "Project".
  const project = useLoad(() => (st ? api.get<{ project: Project }>(`/projects/${st.project_id}`) : Promise.resolve(null)), [st?.project_id]);
  // A study always belongs to a project: the header highlights Projects and shows it in the switcher, like the study editor's back link.
  usePageProject(st?.project_id);
  if (loading && !data) return <PageSkeleton />;
  if (error || !data) return <div className="p-10"><ErrorNote>{error}</ErrorNote></div>;
  const { study, sessions, answers, insights } = data;
  const canEdit = roleCanEdit(data.role);   // commenter and viewer: no editing, discarding or sharing

  return (
    <div className="page">
      <BackLink to={`/projects/${study.project_id}`} color={project.data?.project.color} label={project.data?.project.name ?? t("Proyecto")} section={t("Estudios")} />
      <div className="mt-3 flex flex-wrap items-start justify-between gap-4">
        <div>
          <p className="label">{templateByKey(study.method)?.name ?? study.method}</p>
          <div className="mt-1 flex items-center gap-3">
            <h1 className="page-title">{study.title}</h1>
            <StatusBadge status={study.status} />
          </div>
          {!!data.tickets?.length && (
            <p className="mt-2 flex flex-wrap items-center gap-x-3 gap-y-1 text-[13px] text-ink-3">{t("Vinculado a")}
              {data.tickets.map((x) => <Link key={x.number} to={`/projects/${study.project_id}/tickets/${x.number}`} className="focus-ring rounded font-semibold text-accent-ink hover:underline"><span className="tabular-nums">#{x.number}</span> {x.title}</Link>)}
            </p>
          )}
        </div>
        <div className="flex gap-2">
          {canEdit && <Link to={`/studies/${study.id}/edit`}><Button variant="ghost" icon={<PenLine size={15} />}>{t("Editar")}</Button></Link>}
          {canEdit && study.status === "live" && <Button variant="ghost" icon={<Square size={13} aria-hidden />} onClick={() => setCloseOpen(true)}>{t("Cerrar estudio")}</Button>}
          <Button icon={<Download size={15} />} onClick={() => exportCsv(study, sessions, answers)} disabled={!sessions.length}>{t("CSV")}</Button>
          <ReportPdfButton title={study.title} load={async () => {
            const { project } = await api.get<{ project: Project }>(`/projects/${study.project_id}`).catch(() => ({ project: null as Project | null }));
            return <StudyReportPdf r={{ study, sessions, answers, insights }} projectName={project?.name} projectColor={project?.color} />;
          }} />
          {canEdit && <Button variant="primary" icon={<Link2 size={15} />} onClick={() => setTab("share")}>{t("Compartir reporte")}</Button>}
        </div>
      </div>

      {canEdit && <CloseStudyModal study={study} open={closeOpen} onClose={() => setCloseOpen(false)} onClosed={reload} />}
      <AccessNotice role={data.role} className="mt-4 max-w-2xl" />

      {study.status === "live" && (
        <Card className="mt-6 flex flex-wrap items-center gap-3 p-4">
          <p className="text-sm font-medium">{t("Link para participantes")}</p>
          <div className="min-w-64 flex-1"><ShareLink url={studyUrl(study.public_slug)} /></div>
        </Card>
      )}

      <div className="mt-8"><Overview sessions={sessions} answers={answers} /></div>

      <div className="mt-8">
        <Tabs value={tab} onChange={setTab} items={[
          { id: "summary", label: t("Resultados") },
          { id: "responses", label: t("Participantes"), count: sessions.length },
          { id: "insights", label: t("Insights"), count: insights.length },
          { id: "comments", label: t("Comentarios") },
          ...(canEdit ? [{ id: "share" as const, label: t("Compartir") }] : []),
        ]} />
      </div>
      <div className="mt-6">
        {tab === "summary" && <BlockResults blocks={study.blocks} sessions={sessions} answers={answers} settings={study.settings as StudySettings}
          layout={layout} toolbar={<ResultsLayoutToggle layout={layout} onChange={setLayout} />} />}
        {tab === "responses" && <Responses study={study} sessions={sessions} answers={answers} recordings={data.recordings ?? []} onChange={reload} canEdit={canEdit} />}
        {tab === "insights" && <InsightsPanel projectId={study.project_id} studyId={study.id} insights={insights} onChange={reload} canEdit={canEdit} />}
        {tab === "comments" && <CommentsPanel projectId={study.project_id} studyId={study.id} role={data.role} />}
        {tab === "share" && canEdit && <SharePanel study={study} />}
      </div>
    </div>
  );
}

export function formatAnswer(block: Block, value: unknown, settings?: StudySettings): string {
  if (value === undefined || value === null) return "—";
  const lbl = (opts: { id: string; label: string }[], id: string) => opts.find((o) => o.id === id)?.label ?? id;
  switch (block.type) {
    case "choice": case "dropdown": {
      const v = value as ChoiceValue;
      return v.selected.map((id) => (id === "__other" ? t("Otro: {a}", { a: v.other ?? "" }) : lbl(block.options, id))).join(", ");
    }
    case "yes_no": return value === "yes" ? block.yesLabel : block.noLabel;
    case "sus": return `${susScore(value as number[]).toFixed(1)} (SUS)`;
    case "ranking": return (value as string[]).map((id, i) => `${i + 1}. ${lbl(block.items, id)}`).join("  ");
    case "matrix": return block.rows.map((r) => `${r.label}: ${lbl(block.columns, (value as Record<string, string>)[r.id] ?? "—")}`).join(" | ");
    case "card_sort": return (value as CardSortValue).groups.filter((g) => g.cardIds.length).map((g) => `[${g.name || t("sin nombre")}] ${g.cardIds.map((c) => lbl(block.cards, c)).join(", ")}`).join("  ");
    case "tree_test": {
      const v = value as TreeTestValue;
      return `${v.selected.replaceAll("/", " › ")} ${block.correct.length ? (block.correct.includes(v.selected) ? "✓" : "✗") : ""}${v.backtracks ? ` (${v.backtracks} retrocesos)` : ""}`;
    }
    case "preference": { const v = value as PreferenceValue; return `${lbl(block.options, v.choice)}${v.why ? ` — "${v.why}"` : ""}`; }
    case "five_second": return t("Vio la imagen");
    case "first_click": {
      const v = value as FirstClickValue; const ok = isSuccess(block, v);
      return `x ${Math.round(v.x * 100)}%, y ${Math.round(v.y * 100)}% · ${(v.ms / 1000).toFixed(1)} s${ok === null ? "" : ok ? " ✓" : " ✗"}`;
    }
    case "kano": {
      const v = value as Record<string, { f: number; d: number; imp?: number }>;
      return block.features.map((f) => v[f.id] ? `${f.label}: ${classify(v[f.id].f, v[f.id].d)}${v[f.id].imp ? ` (${v[f.id].imp}/10)` : ""}` : "").filter(Boolean).join(" | ");
    }
    case "timed_task": {
      const v = value as TimedTaskValue;
      return `${outcomeLabel(v.outcome)} · ${(v.ms / 1000).toFixed(1)} s${block.benchmarkSec && v.outcome === "success" ? (v.ms <= block.benchmarkSec * 1000 ? " ✓" : " ✗") : ""}`;
    }
    case "prototype_task": {
      const v = value as PrototypeTaskValue, p = settings?.prototypes?.find((x) => x.id === block.prototypeId);
      const res = v.outcome === "success" ? (isDirect(v, block.expectedPath) ? t("Éxito directo") : t("Éxito indirecto")) : t("No la completó");
      return t("{a} · {b} s · {c} clics fuera · ruta: {d}", { a: res, b: (v.ms / 1000).toFixed(1), c: v.clicks.filter((c) => !c.h).length, d: v.path.map((x) => screenName(p, x.s)).join(" → ") });
    }
    default: return String(value);
  }
}

function Responses({ study, sessions, answers, recordings, onChange, canEdit }: { study: Study; sessions: Session[]; answers: Answer[]; recordings: Recording[]; onChange: () => void; canEdit: boolean }) {
  const [open, setOpen] = useState<string | null>(null);
  const [revealed, setRevealed] = useState<Set<string>>(new Set());   // rows whose email/phone are shown in full
  const toggleReveal = (id: string) => setRevealed((r) => { const n = new Set(r); if (n.has(id)) n.delete(id); else n.add(id); return n; });
  const [replay, setReplay] = useState<{ id: string; number: number } | null>(null);
  const recorded = new Map(recordings.map((r) => [r.session_id, r]));
  const qs = answeredBlocks(study.blocks);
  const discard = async (id: string) => {
    if (!confirm(t("¿Eliminar esta respuesta? Úsalo para descartar pruebas o respuestas inválidas."))) return;
    await api.del(`/studies/${study.id}/sessions/${id}`); onChange();
  };
  if (!sessions.length) return <Empty icon={<Plus size={20} />} title={t("Aún no hay participantes")} text={t("Comparte el link del estudio para empezar a recibir respuestas.")} />;
  return (
    <div className="overflow-hidden rounded-xl border border-line bg-surface">
      {sessions.map((s, idx) => {
        const mine = answers.filter((a) => a.session_id === s.id);
        const dur = s.completed_at ? new Date(s.completed_at).getTime() - new Date(s.started_at).getTime() : 0;
        const fields = participantFields(s.participant as Record<string, string> | null);
        const shown = revealed.has(s.id);
        return (
          <div key={s.id} className={cx(idx > 0 && "border-t border-line")}>
            <div className="flex items-center hover:bg-paper/50">
            <button onClick={() => setOpen(open === s.id ? null : s.id)} aria-expanded={open === s.id} className={cx("flex min-w-0 flex-1 items-center gap-4 py-3.5 pl-5 text-left", canEdit ? "pr-2" : "pr-5")}>
              <span className="w-24 text-sm font-medium tabular-nums">#{sessions.length - idx}</span>
              <span className="flex-1 text-sm text-ink-2">{timeAgo(s.started_at)}{s.device && <span className="ml-2 text-xs text-ink-3">· {s.device === "mobile" ? t("Móvil") : s.device === "tablet" ? t("Tablet") : t("Escritorio")}</span>}
                {fields.length > 0 && (
                  <span className="mt-1 flex flex-wrap gap-1.5">
                    {fields.slice(0, 3).map((f) => (
                      <span key={f.key} className="inline-flex max-w-56 items-baseline gap-1 rounded-md bg-ink/5 px-1.5 py-0.5 text-xs">
                        <span className="shrink-0 text-ink-3">{f.label}</span><span className="truncate text-ink-2">{shown ? f.value : f.masked}</span>
                      </span>
                    ))}
                    {fields.length > 3 && <span className="text-xs text-ink-3">+{fields.length - 3}</span>}
                  </span>
                )}
              </span>
              {recorded.has(s.id) && <span className="hidden items-center gap-1 rounded-full bg-accent-soft px-2 py-0.5 text-xs font-medium text-accent-ink sm:inline-flex"><Video size={12} aria-hidden />{t("Grabación")}</span>}
              <span className="hidden text-sm tabular-nums text-ink-3 sm:block">{mine.length}/{qs.length} {t("respuestas")}</span>
              <span className="w-24 text-right text-sm tabular-nums text-ink-3">{dur ? `${Math.round(dur / 1000)} s` : ""}</span>
              <span className={cx("w-24 rounded-full px-2 py-0.5 text-center text-xs font-medium", s.completed_at ? "bg-good-soft text-good" : "bg-ink/5 text-ink-3")}>{s.completed_at ? t("Completa") : t("Incompleta")}</span>
              <ChevronDown size={16} className={cx("text-ink-3 transition", open === s.id && "rotate-180")} />
            </button>
            {canEdit && <button type="button" onClick={() => discard(s.id)} title={t("Eliminar respuesta")} aria-label={t("Eliminar respuesta #{n}", { n: sessions.length - idx })}
              className="focus-ring mr-3 flex h-9 w-9 shrink-0 items-center justify-center rounded-lg text-ink-3 hover:bg-bad-soft hover:text-bad"><Trash2 size={16} /></button>}
            </div>
            {open === s.id && (
              <div className="border-t border-line bg-paper/40 px-5 py-4">
                {fields.length > 0 && (
                  <div className="mb-4 rounded-lg border border-line bg-surface p-3">
                    <div className="mb-2 flex items-center justify-between gap-3">
                      <p className="flex items-center gap-1.5 text-xs font-medium text-ink-3"><Lock size={11} aria-hidden /> {t("Datos del participante · protegidos")}</p>
                      {fields.some((f) => f.sensitive) && (
                        <button type="button" onClick={() => toggleReveal(s.id)} aria-pressed={shown} className="focus-ring flex items-center gap-1 rounded-md px-1.5 py-0.5 text-xs font-medium text-accent hover:bg-accent-soft">
                          {shown ? <EyeOff size={12} aria-hidden /> : <Eye size={12} aria-hidden />} {shown ? t("Ocultar") : t("Mostrar")}
                        </button>
                      )}
                    </div>
                    <dl className="grid gap-x-6 gap-y-1.5 sm:grid-cols-2">
                      {fields.map((f) => (
                        <div key={f.key} className="flex min-w-0 items-baseline gap-2 text-sm">
                          <dt className="shrink-0 text-ink-3">{f.label}</dt>
                          <dd className="truncate">{shown ? f.value : f.masked}</dd>
                        </div>
                      ))}
                    </dl>
                  </div>
                )}
                <dl className="space-y-3">
                  {qs.map((b) => {
                    const a = mine.find((x) => x.block_id === b.id);
                    return (
                      <div key={b.id} className="grid gap-1 sm:grid-cols-[1fr_1.3fr] sm:gap-6">
                        <dt className="text-sm text-ink-3">{b.title}</dt>
                        <dd className="text-sm whitespace-pre-line">{formatAnswer(b, a?.value, study.settings as StudySettings)}</dd>
                      </div>
                    );
                  })}
                </dl>
                <div className="mt-4 flex flex-wrap items-center justify-end gap-2">
                  {recorded.has(s.id) && <>
                    <Button size="sm" icon={<Play size={14} />} onClick={() => setReplay({ id: s.id, number: sessions.length - idx })}>{t("Ver grabación")} · {Math.max(1, Math.round(recorded.get(s.id)!.duration_ms / 1000))} s</Button>
                    {canEdit && <Button size="sm" variant="ghost" icon={<Trash2 size={14} />} onClick={async () => {
                      if (!confirm(t("¿Eliminar la grabación de esta sesión? Las respuestas se conservan."))) return;
                      await api.del(`/studies/${study.id}/recordings/${s.id}`); onChange();
                    }}>{t("Eliminar grabación")}</Button>}
                  </>}
                  {canEdit && <Button size="sm" variant="ghost" className="text-bad hover:bg-bad-soft hover:text-bad" icon={<Trash2 size={14} />} onClick={() => discard(s.id)}>{t("Eliminar respuesta")}</Button>}
                </div>
              </div>
            )}
          </div>
        );
      })}
      {replay && (
        <Modal open title={t("Grabación del participante #{n}", { n: replay.number })} onClose={() => setReplay(null)} width={1040}>
          <p className="-mt-1 mb-3 text-sm text-ink-3">{t("Lo que se escribió aparece oculto.")}</p>
          <Suspense fallback={<Spinner />}><RecordingPlayer studyId={study.id} sessionId={replay.id} /></Suspense>
        </Modal>
      )}
    </div>
  );
}

function SharePanel({ study }: { study: Study }) {
  const { data, reload } = useLoad(() => api.get<{ shares: Share[] }>(`/studies/${study.id}/shares`), [study.id]);
  const shares = data?.shares ?? [];
  const url = (t: string) => `${window.location.origin}/r/${t}`;
  return (
    <div className="max-w-2xl space-y-5">
      <div>
        <h2 className="font-semibold">{t("Reporte público de solo lectura")}</h2>
        <p className="mt-1 text-sm text-ink-2">{t("Cualquier persona con el link verá los resultados agregados y los insights de este estudio, sin necesidad de cuenta. Los datos personales de los participantes nunca se muestran.")}</p>
      </div>
      {shares.map((s) => (
        <Card key={s.id} className="p-4">
          <ShareLink url={url(s.token)} />
          <div className="mt-3 flex items-center justify-between text-xs text-ink-3">
            <span>{t("Creado")} {timeAgo(s.created_at)}</span>
            <div className="flex gap-3">
              <a href={url(s.token)} target="_blank" rel="noreferrer" className="flex items-center gap-1 font-medium text-accent">{t("Abrir")} <ExternalLink size={12} /></a>
              <button className="font-medium text-bad" onClick={async () => { if (confirm(t("¿Revocar este link? Dejará de funcionar de inmediato."))) { await api.del(`/studies/${study.id}/shares/${s.id}`); reload(); } }}>{t("Revocar")}</button>
            </div>
          </div>
        </Card>
      ))}
      <Button variant={shares.length ? "secondary" : "primary"} icon={<Plus size={15} />} onClick={async () => { await api.post(`/studies/${study.id}/shares`); reload(); }}>
        {shares.length ? t("Crear otro link") : t("Crear link del reporte")}
      </Button>
    </div>
  );
}

function exportCsv(study: Study, sessions: Session[], answers: Answer[]) {
  const qs = answeredBlocks(study.blocks);
  const esc = (v: string) => `"${v.replace(/"/g, '""')}"`;
  const header = ["participante", "inicio", "completado", ...qs.map((b) => `${blockDef(b.type)?.label}: ${b.title}`)];
  const rows = sessions.map((s, i) => [
    String(sessions.length - i), s.started_at, s.completed_at ?? "",
    ...qs.map((b) => formatAnswer(b, answers.find((a) => a.session_id === s.id && a.block_id === b.id)?.value, study.settings as StudySettings)),
  ]);
  const csv = "﻿" + [header, ...rows].map((r) => r.map(esc).join(",")).join("\n");
  const a = document.createElement("a");
  a.href = URL.createObjectURL(new Blob([csv], { type: "text/csv;charset=utf-8" }));
  a.download = `${study.title.replace(/[^\w\- ]+/g, "").trim() || "estudio"}.csv`;
  a.click();
}
