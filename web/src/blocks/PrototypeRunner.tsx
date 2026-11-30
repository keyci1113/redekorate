import { useEffect, useRef, useState } from "react";
import { CheckCircle2, ChevronDown, Flag, Loader2, Play, RotateCcw, Target, X } from "lucide-react";
import type { PrototypeTaskBlock } from "./types";
import type { Prototype, ProtoClick, ProtoStep, PrototypeTaskValue } from "./prototype";
import { HTML_SANDBOX, asTrackerMsg, gotoScreen, hasAnyGoal, htmlScreenId, isEmbedded, isHtml, isLink, newProgress, protoForTask, tapRoute, type RouteProgress, resolveTask, taskInstructions, taskRoutes } from "./prototype";
import { cx } from "../components/ui";

import { t } from "../lib/i18n";
export function PrototypeTaskView({ block, proto, value, onChange, onAdvance, preview }: {
  block: PrototypeTaskBlock; proto?: Prototype; value?: PrototypeTaskValue;
  onChange: (v: unknown) => void; onAdvance?: (v: unknown) => void; preview?: boolean;
}) {
  const task = resolveTask(block, proto);   // sin ajustes propios, la tarea sigue el flujo del prototipo
  const instructions = taskInstructions(block.description, protoForTask(block, proto));
  const flowOnly = taskInstructions("", protoForTask(block, proto));   // what the block header (its description) does not show
  const [phase, setPhase] = useState<"intro" | "running" | "done">(value ? "done" : "intro");
  const revisit = useRef(!!value);
  const attempts = useRef(value?.attempts ?? 1);   // runs of this task so far; "Try again" adds one   // opened with a result already: the participant came back to it, nothing advances on its own
  const [hist, setHist] = useState<string[]>([]);
  const [flash, setFlash] = useState(false);
  const [showTask, setShowTask] = useState(true);
  const start = useRef(0);
  const path = useRef<ProtoStep[]>([]);
  const clicks = useRef<ProtoClick[]>([]);
  const routes = taskRoutes(task);   // the main route first, then any alternative ones
  const stepsDone = useRef<RouteProgress[]>([]);   // per route: the required taps done in order, and the steps spent
  const startTries = useRef(0);   // intentos de llevar el prototipo a la pantalla de inicio
  // HTML con pantalla de inicio: el prototipo se carga tapado y se lleva hasta ahí; la tarea (y su reloj) empieza al llegar.
  const [starting, setStarting] = useState(false);
  const startingRef = useRef(false);
  const arrive = () => { startingRef.current = false; setStarting(false); start.current = performance.now(); clicks.current = []; stepsDone.current = routes.map(newProgress); };
  const scroller = useRef<HTMLDivElement>(null);
  const imgRef = useRef<HTMLImageElement>(null);
  const area = useRef<HTMLDivElement>(null);
  const frameRef = useRef<HTMLIFrameElement>(null);
  const [run, setRun] = useState(0);   // cambia en cada intento para recargar el HTML desde cero
  const html = isHtml(proto);
  const link = isLink(proto);
  const embedded = isEmbedded(proto);
  const [avail, setAvail] = useState({ w: 1200, h: 800 });
  useEffect(() => {
    if (!area.current) return;
    const ro = new ResizeObserver(([e]) => setAvail({ w: e.contentRect.width, h: e.contentRect.height }));
    ro.observe(area.current); return () => ro.disconnect();
  }, [phase]);

  // Precarga de todas las pantallas para que la navegación sea instantánea
  useEffect(() => { if (!embedded) proto?.screens.forEach((s) => { const i = new Image(); i.src = s.image; }); }, [proto, embedded]);

  // Prototipo HTML: el script inyectado nos avisa de cada pantalla y cada clic
  useEffect(() => {
    if (!html || phase !== "running") return;
    const onMsg = (e: MessageEvent) => {
      if (e.source !== frameRef.current?.contentWindow) return;
      const m = asTrackerMsg(e.data); if (!m) return;
      if (m.type === "ready") { if (startingRef.current && proto) { startTries.current++; gotoScreen(frameRef.current, proto, task.startScreen, task.startTap?.label); } return; }
      if (m.type === "goto") {
        if (!startingRef.current) return;
        if (!m.ok && startTries.current < 2) setRun((r) => r + 1);   // no llegó: se recarga el prototipo y se intenta una vez más desde cero
        else arrive();   // llegó (o no se pudo y empieza donde quedó); el prototipo anuncia enseguida su pantalla actual
        return;
      }
      if (m.type === "screen" && typeof m.name === "string" && m.name) {
        if (startingRef.current) return;   // de camino al inicio: esas pantallas no son del participante
        const id = htmlScreenId(m.name.slice(0, 80));
        const t = Math.round(performance.now() - start.current);
        if (path.current[path.current.length - 1]?.s === id) return;
        path.current.push({ s: id, t: path.current.length ? t : 0 });
        const r = routes.findIndex((x) => x.goalScreens.includes(id));
        if (r >= 0) finishRef.current("success", false, r);
      } else if (m.type === "click" && !startingRef.current && clicks.current.length < 2000) {
        const t = Math.round(performance.now() - start.current);
        const s = m.screen ? htmlScreenId(String(m.screen).slice(0, 80)) : path.current[path.current.length - 1]?.s ?? "";
        const n = (v: unknown) => (typeof v === "number" && isFinite(v) ? +Math.min(1, Math.max(0, v)).toFixed(4) : 0);
        const label = String(m.label ?? "").slice(0, 80);
        clicks.current.push({ s, x: n(m.x), y: n(m.y), t, h: m.hit ? "el" : null, l: label });
        const text = typeof m.text === "string" ? m.text.slice(0, 80) : undefined;
        // Every route counts the tap at once; reaching any route's goal ends the task (pending taps only affect "direct success").
        const reached = routes.map((r, k) => tapRoute(r, (stepsDone.current[k] ??= newProgress()), s, label, text, t));
        const r = reached.indexOf(true);
        if (r >= 0) finishRef.current("success", false, r);
      }
    };
    window.addEventListener("message", onMsg); return () => window.removeEventListener("message", onMsg);
  }, [html, phase, task.goalScreens, task.steps, task.goalClick, task.altRoutes, task.startScreen, task.startTap?.label, proto]);
  const finishRef = useRef<(o: PrototypeTaskValue["outcome"], claimed?: boolean, route?: number) => void>(() => {});
  // Si el prototipo nunca avisa (no cargó o no encontró la pantalla), no dejamos al participante esperando.
  useEffect(() => {
    if (!starting) return;
    const id = setTimeout(arrive, 15000);
    return () => clearTimeout(id);
  }, [starting, run]);

  if (!proto || (html ? !proto.html?.url : link ? !proto.link?.url : !proto.screens.length || !proto.screens.some((s) => s.id === task.startScreen))) {
    return <p className="rounded-xl bg-warn-soft p-4 text-sm text-warn">{preview ? t("Configura el prototipo y la pantalla inicial de esta tarea en el panel derecho.") : t("Esta tarea no está disponible.")}</p>;
  }
  const cur = proto.screens.find((s) => s.id === hist[hist.length - 1]);
  const mobile = proto.device === "mobile";
  // The frame fits the space available: the phone (390×844) always fits whole. On desktop an HTML or link prototype is a
  // live page, so it fills the whole area under the task bar; image screens keep 16:10 and longer ones scroll inside.
  const bare = mobile && avail.w < 440;   // on a real phone: full screen, no frame
  const frame = bare || (!mobile && embedded) ? { width: avail.w, height: avail.h } : mobile
    ? (() => { const w = Math.min(390, avail.w, (avail.h - 16) * 390 / 844); return { width: w, height: w * 844 / 390 }; })()
    : (() => { const w = Math.min(1280, avail.w, avail.h * 1.6); return { width: w, height: Math.min(avail.h, w / 1.6) }; })();

  const begin = () => {
    start.current = performance.now(); clicks.current = []; stepsDone.current = routes.map(newProgress); startTries.current = 0;
    path.current = embedded ? [] : [{ s: task.startScreen, t: 0 }];
    startingRef.current = html && !!(task.startScreen || task.startTap); setStarting(startingRef.current);
    setHist(embedded ? [] : [task.startScreen]); setRun((r) => r + 1); setPhase("running"); setShowTask(true);   // las instrucciones quedan a la vista al empezar
  };
  const hasGoal = hasAnyGoal(task);
  const finish = (outcome: PrototypeTaskValue["outcome"], claimed = false, reached?: number) => {
    // The route the answer is measured against: the one whose goal was reached, else the one the participant got furthest on.
    const k = reached ?? routes.reduce((best, _, i) => ((stepsDone.current[i]?.done.length ?? 0) > (stepsDone.current[best]?.done.length ?? 0) ? i : best), 0);
    const v: PrototypeTaskValue = { outcome, path: path.current, clicks: clicks.current, ms: Math.round(performance.now() - start.current), ...(routes[k]?.steps.length ? { steps: stepsDone.current[k]?.done ?? [] } : {}), ...(claimed ? { claimed: true } : {}), ...(routes.length > 1 ? { route: k } : {}), ...(attempts.current > 1 ? { attempts: attempts.current } : {}) };
    onChange(v); setPhase("done");
    // With retries allowed the participant chooses (Try again / Continue), so nothing advances on its own.
    if (!preview && !block.allowRetry) setTimeout(() => onAdvance?.(v), outcome === "success" ? 1100 : 300);
  };
  finishRef.current = finish;
  // En HTML sin pantalla meta, el participante indica cuándo terminó
  // "Terminé la tarea" siempre está disponible. Si hay meta y no se alcanzó, el éxito queda marcado como autodeclarado.
  const now = () => Math.round(performance.now() - start.current);
  const rel = (e: React.MouseEvent) => {
    const r = imgRef.current!.getBoundingClientRect();
    return { x: +((e.clientX - r.left) / r.width).toFixed(4), y: +((e.clientY - r.top) / r.height).toFixed(4) };
  };
  const go = (target: string) => {
    let next: string[];
    if (target === "back") { if (hist.length < 2) return; next = hist.slice(0, -1); }
    else next = [...hist, target];
    const s = next[next.length - 1];
    path.current.push({ s, t: now() });
    setHist(next); scroller.current?.scrollTo({ top: 0 });
    const r = routes.findIndex((x) => x.goalScreens.includes(s));
    if (r >= 0) finish("success", false, r);
  };

  if (phase === "intro") {
    return (
      <div className="rounded-2xl border border-line bg-surface p-6 text-center sm:p-8">
        <span className="mx-auto flex h-12 w-12 items-center justify-center rounded-xl bg-accent-soft text-accent"><Target size={22} /></span>
        {flowOnly && flowOnly !== block.description?.trim() && <p className="mx-auto mt-4 max-w-lg text-left text-[17px] leading-relaxed font-medium whitespace-pre-line text-ink">{flowOnly}</p>}
        <p className="mx-auto mt-4 max-w-lg text-base text-ink">{t("Lee la tarea con calma. Cuando estés listo/a, abre el prototipo y navégalo como si fuera la app real.")}</p>
        <ul className="mx-auto mt-4 max-w-md space-y-1.5 text-left text-[15px] leading-relaxed text-ink-2">
          <li>{t("• Toca los elementos como lo harías normalmente.")}</li>
          <li>{t("• Si la pantalla es larga, puedes desplazarte.")}</li>
          <li>{t("• Cuando creas que lo lograste, toca")} <b>{t("\"Terminé la tarea\"")}</b>.</li>
          {task.allowGiveUp && <li>{t("• Si no encuentras cómo hacerlo, usa")} <b>{t("\"No puedo completarla\"")}</b>{t(". También nos sirve.")}</li>}
        </ul>
        <button type="button" onClick={begin} className="focus-ring mt-6 inline-flex items-center gap-2 rounded-lg bg-accent px-5 py-2.5 text-[15px] font-medium text-on-accent">
          <Play size={16} /> {t("Empezar la tarea")}
        </button>
      </div>
    );
  }

  if (phase === "done") {
    const ok = value?.outcome === "success";
    return (
      <div className="rounded-2xl border border-line bg-surface p-8 text-center">
        {ok ? <CheckCircle2 size={40} className="mx-auto text-good" /> : <Flag size={36} className="mx-auto text-ink-3" />}
        <p className="mt-3 text-lg font-semibold">{ok ? t("¡Tarea completada!") : t("Gracias, registramos que no pudiste completarla.")}</p>
        <p className="mt-1 text-sm text-ink-2">{preview ? t("Vista previa: así terminará la tarea.") : block.allowRetry ? t("Puedes intentarlo de nuevo o continuar.") : revisit.current ? t("Ya hiciste esta tarea. Toca Siguiente para continuar.") : t("Continuamos en un momento…")}</p>
        {!preview && block.allowRetry && (
          <div className="mt-5 flex flex-wrap justify-center gap-2">
            <button type="button" onClick={() => { attempts.current += 1; onChange(undefined); begin(); }}
              className="focus-ring inline-flex items-center gap-1.5 rounded-lg border border-line px-4 py-2 text-[15px] font-medium text-ink hover:border-accent hover:text-accent-ink">
              <RotateCcw size={15} aria-hidden /> {t("Intentar de nuevo")}
            </button>
            {/* Back on a finished task the page shows its own Next, so Continue would be a second way forward. */}
            {!revisit.current && value && (
              <button type="button" onClick={() => onAdvance?.(value)} className="focus-ring inline-flex items-center gap-1.5 rounded-lg bg-accent px-4 py-2 text-[15px] font-medium text-on-accent">
                {t("Continuar")}
              </button>
            )}
          </div>
        )}
        {preview && <button onClick={() => { onChange(undefined); setPhase("intro"); }} className="mt-4 inline-flex items-center gap-1.5 text-sm font-medium text-accent"><RotateCcw size={14} /> {t("Repetir")}</button>}
      </div>
    );
  }

  return (
    <div className="fixed inset-0 z-40 flex flex-col bg-[#141518]">
      {/* Barra de la tarea */}
      <div className="flex shrink-0 items-center gap-3 bg-surface px-4 py-2.5 shadow">
        <div className="flex min-w-0 flex-1 items-center gap-2">
          <Target size={16} className="shrink-0 text-accent" />
          <span className={cx("min-w-0 text-[15px] font-semibold", !showTask && "truncate")}>{task.title}</span>
          {/* Hiding is done from the instructions panel itself; once hidden, this brings them back. */}
          {instructions && !showTask && (
            <button type="button" onClick={() => setShowTask(true)} aria-expanded={false} aria-controls="proto-task-instructions" aria-label={t("Mostrar instrucciones")}
              className="focus-ring inline-flex shrink-0 items-center gap-1.5 rounded-lg border border-accent/50 bg-accent-soft px-3.5 py-1.5 text-[15px] font-semibold text-accent-ink hover:border-accent">
              <span className="hidden sm:inline">{t("Mostrar instrucciones")}</span>
              <ChevronDown size={17} strokeWidth={2.25} aria-hidden />
            </button>
          )}
        </div>
        {preview && <button onClick={() => setPhase("intro")} className="shrink-0 rounded-lg px-2 py-1.5 text-xs font-medium text-ink-3 hover:text-ink">{t("Salir de la vista previa")}</button>}
        <button onClick={() => finish("success", hasGoal)} disabled={starting} className="focus-ring shrink-0 rounded-lg bg-accent px-3.5 py-2 text-sm font-semibold text-on-accent disabled:opacity-50 sm:px-5 sm:py-2.5 sm:text-[15px]">
          {t("Terminé la tarea")}
        </button>
        {task.allowGiveUp && (
          <button onClick={() => finish("gave_up")} disabled={starting} className="focus-ring shrink-0 rounded-lg border border-line px-3.5 py-2 text-sm font-medium text-ink-2 hover:border-bad hover:text-bad disabled:opacity-50 sm:px-5 sm:py-2.5 sm:text-[15px]">
            {t("No puedo completarla")}
          </button>
        )}
      </div>
      {showTask && instructions && (
        <div id="proto-task-instructions" className="max-h-[30vh] shrink-0 overflow-y-auto border-t border-l-4 border-line border-l-accent bg-surface px-4 py-2 text-base leading-snug text-ink">
          <div className="flex items-center justify-between gap-3">
            <p className="text-xs font-semibold tracking-wide text-accent-ink uppercase">{t("Instrucciones")}</p>
            <button type="button" onClick={() => setShowTask(false)} aria-expanded aria-controls="proto-task-instructions"
              className="focus-ring inline-flex shrink-0 items-center gap-1.5 rounded-lg border border-line-2 bg-surface px-3.5 py-1.5 text-[15px] font-semibold text-ink shadow-sm hover:border-accent hover:text-accent-ink">
              <X size={17} strokeWidth={2.25} aria-hidden /> {t("Ocultar instrucciones")}
            </button>
          </div>
          {/* A blank line between paragraphs becomes a small gap, not a whole empty line. */}
          {instructions.split(/\n\s*\n/).map((para, i) => <p key={i} className={cx("whitespace-pre-line", i > 0 && "mt-1.5")}>{para.trim()}</p>)}
        </div>
      )}

      {/* Prototipo */}
      <div ref={area} className={cx("flex min-h-0 flex-1 items-center justify-center", bare ? "p-0" : !mobile && embedded ? "p-2" : "p-3 sm:p-6")}>
        <div ref={scroller}
          className={cx("relative overscroll-contain bg-white shadow-2xl", embedded ? "overflow-hidden" : "overflow-y-auto", bare ? "" : mobile ? "rounded-[2rem] ring-8 ring-black" : "rounded-lg")}
          style={frame}>
          {html && proto.html && (
            <iframe key={run} ref={frameRef} src={proto.html.url} sandbox={HTML_SANDBOX} title={proto.name}
              className="block h-full w-full border-0 bg-white" referrerPolicy="no-referrer" />
          )}
          {starting && (
            <div role="status" className="absolute inset-0 z-10 flex flex-col items-center justify-center gap-3 bg-white text-sm text-neutral-600">
              <Loader2 size={22} className="animate-spin" /> {t("Cargando prototipo…")}
            </div>
          )}
          {link && proto.link && (
            <iframe key={run} src={proto.link.url} title={proto.name} className="block h-full w-full border-0 bg-white" referrerPolicy="no-referrer" />
          )}
          {!embedded && cur && (
            <div className="relative" onClick={(e) => {
              clicks.current.push({ s: cur.id, ...rel(e), t: now(), h: null });
              if (proto.showHints) { setFlash(true); setTimeout(() => setFlash(false), 650); }
            }}>
              <img ref={imgRef} src={cur.image} alt="" draggable={false} className="block w-full select-none" />
              {cur.hotspots.map((h) => (
                <button key={h.id} type="button" aria-label={t("Elemento interactivo")}
                  onClick={(e) => { e.stopPropagation(); clicks.current.push({ s: cur.id, ...rel(e), t: now(), h: h.id }); go(h.target); }}
                  className={cx("absolute cursor-pointer rounded-md transition-all duration-200", flash ? "bg-accent/30 ring-2 ring-accent" : "")}
                  style={{ left: `${h.x * 100}%`, top: `${h.y * 100}%`, width: `${h.w * 100}%`, height: `${h.h * 100}%` }} />
              ))}
            </div>
          )}
        </div>
      </div>
      {preview && <p className="pb-2 text-center text-xs text-white/80">{t("Vista previa · las interacciones no se guardan")}</p>}
    </div>
  );
}
