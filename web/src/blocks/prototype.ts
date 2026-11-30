import type { PrototypeTaskBlock } from "./types";
// Prototipos hechos con pantallas subidas (exportadas desde Figma, Sketch, XD…)
// y zonas clicables (hotspots) que conectan una pantalla con otra.

export interface Hotspot { id: string; x: number; y: number; w: number; h: number; target: string } // target: id de pantalla o "back"
export interface Screen { id: string; name: string; image: string; width?: number; height?: number; hotspots: Hotspot[]; route?: string; trail?: string[] }   // HTML: route = #hash al detectarla; trail = clics que llevaron a ella
export interface Prototype {
  id: string; name: string; device: "mobile" | "desktop"; showHints: boolean; screens: Screen[];
  // "html": un archivo HTML interactivo (p. ej. descargado de Claude). Sus pantallas se detectan
  // mientras se navega y no tienen imagen ni zonas; el id de cada una es htmlScreenId(nombre).
  kind?: "screens" | "html" | "link"; html?: { url: string; file: string };
  // "link": un prototipo publicado en otro sitio (Figma Make, un sitio desplegado…) que se muestra tal cual
  // en un iframe. Ahí no corre nada nuestro, así que solo se registran el tiempo y lo que el participante reporta.
  link?: { url: string; host: string };
  // Flujo esperado definido en el prototipo (HTML): dónde empieza, dónde termina, por qué pantallas pasa
  // y qué se le pide al participante. Las tareas lo toman como valores iniciales.
  flow?: ProtoFlow;
}
/** Una interacción requerida: tocar un elemento con ese texto, opcionalmente en una pantalla concreta. */
export interface FlowStep { screen?: string; label: string }
/** Un paso del flujo: una pantalla detectada o un toque sobre un elemento. */
export type FlowItem = { id: string; kind: "screen"; screen: string } | { id: string; kind: "tap"; label: string; screen?: string };
/** Another accepted way to finish the task: its own steps after the shared start, and its own goal. */
export interface AltRoute { id: string; items: FlowItem[]; goalId?: string }
/**
 * Flujo del prototipo: pasos en orden; el inicio y la meta son cualquiera de ellos (pantalla o toque).
 * `routes` adds alternative routes: same start, different steps and goal. Reaching any route's goal completes the task.
 */
export interface ProtoFlow { items: FlowItem[]; startId?: string; goalId?: string; instructions?: string; routes?: AltRoute[] }
/** Route `k` of a flow as an editable list (0 = the main route, which also holds the start). */
export function routeItems(f: ProtoFlow, k: number): { items: FlowItem[]; goalId?: string } {
  return k === 0 ? { items: f.items, goalId: f.goalId } : f.routes?.[k - 1] ?? { items: [] };
}
/** Changes route `k` of a flow; only the main route has a start, the others share it. */
export function setRouteItems(f: ProtoFlow, k: number, patch: { items?: FlowItem[]; goalId?: string; startId?: string }): ProtoFlow {
  if (k === 0) return { ...f, ...patch };
  const { startId: _ignored, ...rest } = patch;
  return { ...f, routes: (f.routes ?? []).map((r, i) => (i === k - 1 ? { ...r, ...rest } : r)) };
}
/** Letter shown for route `k`: A is the main route. */
export const routeLetter = (k: number) => String.fromCharCode(65 + k);
/** One route as the runner checks it: required taps in order, a goal (screen or tap), and the screens it expects. */
export interface TaskRoute { steps: FlowStep[]; goalScreens: string[]; goalClick?: FlowStep; expectedPath: string[] }

type LegacyFlow = { start?: string; goal?: string; goalClick?: FlowStep; path?: string[]; steps?: FlowStep[]; instructions?: string };
/** Acepta el flujo tal cual se guardó; convierte la forma anterior (start/goal/path/steps) a la lista de pasos. */
export function normalizeFlow(f: ProtoFlow | LegacyFlow | undefined): ProtoFlow {
  if (!f) return { items: [] };
  if ("items" in f) return f;
  const items: FlowItem[] = []; let startId: string | undefined, goalId: string | undefined;
  const nextId = () => `legacy-${items.length}`;
  const screen = (id: string) => { const item: FlowItem = { id: nextId(), kind: "screen", screen: id }; items.push(item); return item.id; };
  const tap = (st: FlowStep) => { const item: FlowItem = { id: nextId(), kind: "tap", label: st.label, ...(st.screen ? { screen: st.screen } : {}) }; items.push(item); return item.id; };
  if (f.start) startId = screen(f.start);
  for (const id of f.path ?? []) screen(id);
  for (const st of f.steps ?? []) tap(st);
  if (f.goalClick) goalId = tap(f.goalClick);
  else if (f.goal) goalId = screen(f.goal);
  return { items, startId, goalId, instructions: f.instructions };
}

const norm = (s: string) => s.toLowerCase().replace(/\s+/g, " ").trim();
/**
 * ¿Este clic cumple el paso? Se compara el texto del elemento (parcial en cualquier sentido: "Order Checklist" vale para
 * "Order Checklist (3)"). La pantalla del paso es informativa: los nombres detectados por <h1> cambian con los datos
 * (p. ej. el título de cada oportunidad), así que exigirla rompería flujos válidos.
 */
export function matchStep(step: FlowStep, _screen: string | null | undefined, label: string | null | undefined): boolean {
  const want = norm(step.label), got = norm(label ?? "");
  return !!want && !!got && (got === want || got.includes(want) || want.includes(got));
}
/** Does a tap meet the step? Either the element's label (aria-label, title…) or its visible text may carry the words. */
export const matchTap = (step: FlowStep, screen: string | null | undefined, label: string | null | undefined, text?: string | null) =>
  matchStep(step, screen, label) || (!!text && matchStep(step, screen, text));

/** One route's progress while a participant runs the task. */
export interface RouteProgress { done: { i: number; t: number }[]; used: Set<number> }
export const newProgress = (): RouteProgress => ({ done: [], used: new Set() });
/**
 * Counts one tap on a route and says whether it reaches the route's goal.
 * - `done` follows the required taps in order (only the next pending one can count): that is what "direct" success checks.
 * - `used` marks steps already spent, in any order. A tap that can still be one of the route's unused steps is spent as
 *   that step and does not finish the task, so a goal that repeats a step's label ("Send link" opens the form, "Send link"
 *   sends it; two "Save location") is reached on the last of those taps, not the first.
 */
export function tapRoute(route: TaskRoute, p: RouteProgress, screen: string, label: string, text: string | undefined, t: number): boolean {
  const next = route.steps[p.done.length];
  if (next && matchTap(next, screen, label, text)) p.done.push({ i: p.done.length, t });
  const spare = route.steps.findIndex((st, i) => !p.used.has(i) && matchTap(st, screen, label, text));
  if (spare >= 0) { p.used.add(spare); return false; }
  return !!route.goalClick && matchTap(route.goalClick, screen, label, text);
}

/** ¿El participante completó todas las interacciones requeridas, en orden? */
export const stepsComplete = (v: PrototypeTaskValue, steps: FlowStep[] | undefined) => !steps?.length || (v.steps?.length ?? 0) >= steps.length;

/** Every route a task accepts: the main one (the task's own fields) first, then the alternatives. */
export const taskRoutes = (t: PrototypeTaskBlock): TaskRoute[] =>
  [{ steps: t.steps ?? [], goalScreens: t.goalScreens, goalClick: t.goalClick, expectedPath: t.expectedPath }, ...(t.altRoutes ?? [])];
/** The route a participant's answer is measured against: the one they took (or got furthest on), else the main one. */
export const routeOf = (t: PrototypeTaskBlock, v: PrototypeTaskValue): TaskRoute => taskRoutes(t)[v.route ?? 0] ?? taskRoutes(t)[0];
/** Does the task have a goal on any route? Without one, success is only what the participant reports. */
export const hasAnyGoal = (t: PrototypeTaskBlock) => taskRoutes(t).some((r) => r.goalScreens.length > 0 || !!r.goalClick);

const stepOf = (i: FlowItem & { kind: "tap" }): FlowStep => ({ label: i.label, ...(i.screen ? { screen: i.screen } : {}) });
/** One route of a flow: the start (done by the prototype, never required), then its items up to its goal. */
function toRoute(items: FlowItem[], startId: string | undefined, goalId: string | undefined): TaskRoute {
  const goal = items.find((i) => i.id === goalId);
  const screens = items.flatMap((i) => (i.kind === "screen" ? [i.screen] : [])).filter((x, i, a) => a.indexOf(x) === i);
  return {
    steps: items.flatMap((i) => (i.kind === "tap" && i.id !== goalId && i.id !== startId ? [stepOf(i)] : [])),
    goalScreens: goal?.kind === "screen" ? [goal.screen] : [],
    goalClick: goal?.kind === "tap" ? stepOf(goal) : undefined,
    expectedPath: screens.length >= 2 ? screens : [],
  };
}

/** Convierte el flujo en campos de tarea: meta (pantalla o toque), ruta esperada (pantallas en orden), toques requeridos y descripción. */
export function flowToTask(p: Prototype | undefined): (TaskRoute & { startScreen: string; startTap?: FlowStep; altRoutes: TaskRoute[]; description?: string }) | null {
  const f = normalizeFlow(p?.flow);
  if (!f.items.length) return null;
  const start = f.items.find((i) => i.id === f.startId);
  // The start tap is made by the prototype on load (the task begins with it done), so it is never required of the participant.
  // Alternative routes share that start: it heads their item list so their expected screens begin where the task does.
  const alts = (f.routes ?? []).filter((r) => r.items.length).map((r) => toRoute(start ? [start, ...r.items] : r.items, f.startId, r.goalId));
  return {
    startScreen: start?.screen ?? "",   // si el inicio es un toque, se empieza en la pantalla donde ocurre…
    ...(start?.kind === "tap" ? { startTap: stepOf(start) } : {}),   // …y con ese toque ya hecho
    ...toRoute(f.items, f.startId, f.goalId),
    altRoutes: alts,
    description: f.instructions?.trim() || undefined,
  };
}

export interface ProtoClick { s: string; x: number; y: number; t: number; h: string | null; l?: string }   // h = hotspot tocado (null = misclick); l = texto del elemento (HTML)
export interface ProtoStep { s: string; t: number }                                          // pantalla visitada y ms desde el inicio
export interface PrototypeTaskValue { outcome: "success" | "gave_up"; path: ProtoStep[]; clicks: ProtoClick[]; ms: number; steps?: { i: number; t: number }[]; claimed?: boolean; route?: number; attempts?: number }   // steps = interacciones cumplidas (de `route`); claimed = dijo "Terminé" sin llegar a la meta; route = la ruta seguida (0 = principal), solo con rutas alternativas; attempts = how many times it was run, when retried

export const findProto = (protos: Prototype[] | undefined, id: string) => protos?.find((p) => p.id === id);
export const isHtml = (p: Prototype | undefined) => p?.kind === "html";
export const isLink = (p: Prototype | undefined) => p?.kind === "link";
/** HTML o link: se muestra en un iframe, sin pantallas con imagen ni zonas. */
export const isEmbedded = (p: Prototype | undefined) => isHtml(p) || isLink(p);
export const htmlScreenId = (name: string) => `h:${name}`;
export const screenName = (p: Prototype | undefined, id: string) =>
  p?.screens.find((s) => s.id === id)?.name ?? (id.startsWith("h:") ? id.slice(2) : "(pantalla eliminada)");

/** Mensajes que envía el script de seguimiento inyectado en los prototipos HTML. */
export type TrackerMsg =
  | { rk: 1; type: "ready" }
  | { rk: 1; type: "screen"; name: string; route?: string | null; trail?: string[] }
  | { rk: 1; type: "goto"; name: string; ok: boolean }   // terminó de ir a la pantalla pedida (ok = llegó)
  | { rk: 1; type: "click"; screen: string | null; x: number; y: number; hit: boolean; label: string; text?: string };   // text = the element's visible words, when short
export const asTrackerMsg = (d: unknown): TrackerMsg | null =>
  d && typeof d === "object" && (d as { rk?: unknown }).rk === 1 && typeof (d as { type?: unknown }).type === "string" ? (d as TrackerMsg) : null;

/** Sandbox del iframe: scripts sí, mismo origen no (el HTML no puede tocar la sesión ni la API). */
/** Pide al prototipo HTML que muestre una pantalla (al empezar una tarea). Mejor esfuerzo: por ruta o tocando el elemento con ese nombre. */
/** Lleva el prototipo HTML al punto de inicio: una pantalla (por ruta, por nombre o repitiendo los clics que llevaron a ella) y, si el inicio es un toque, ese toque. */
export function gotoScreen(frame: HTMLIFrameElement | null, proto: Prototype, screenId: string, tap?: string) {
  if (!frame?.contentWindow || (!screenId && !tap)) return;
  const s = proto.screens.find((x) => x.id === screenId);
  const name = s?.name ?? (screenId.startsWith("h:") ? screenId.slice(2) : "");
  frame.contentWindow.postMessage({ rk: 1, type: "goto", name, route: s?.route ?? null, trail: s?.trail ?? [], ...(tap ? { tap } : {}) }, "*");
}
/** Instrucciones para el participante escritas en el flujo del prototipo (HTML). */
export const flowInstructions = (p: Prototype | undefined) => (isHtml(p) ? normalizeFlow(p?.flow).instructions?.trim() ?? "" : "");
/** Lo que lee el participante: la descripción de la tarea y, si dicen otra cosa, las instrucciones del prototipo. */
export function taskInstructions(description: string | undefined, p: Prototype | undefined): string {
  const own = description?.trim() ?? "", flow = flowInstructions(p);
  return [own, flow && flow !== own ? flow : ""].filter(Boolean).join("\n\n");
}

export const HTML_SANDBOX = "allow-scripts allow-forms allow-modals allow-popups";

/** "Directo" = llegó siguiendo exactamente la ruta esperada (o sin desvíos si no hay ruta definida). */
export function isDirect(v: PrototypeTaskValue, expected: string[]) {
  if (v.outcome !== "success" || v.claimed) return false;   // un éxito autodeclarado nunca cuenta como directo
  const ids = v.path.map((p) => p.s);
  if (expected.length >= 2) return ids.length === expected.length && ids.every((s, i) => s === expected[i]);
  return new Set(ids).size === ids.length; // sin volver a pantallas ya vistas
}

/** Orden natural por nombre de archivo: "02 Login" antes de "10 Home" */
export const naturalSort = (a: string, b: string) => a.localeCompare(b, "es", { numeric: true, sensitivity: "base" });

/** Does the task have its own flow (or its own goal, path, start or taps)? If not, it follows the prototype's shared flow. */
export const hasOwnFlow = (b: PrototypeTaskBlock) => !!(b.flow || b.goalScreens.length || b.goalClick || b.steps?.length || b.expectedPath.length || b.startScreen);

/**
 * The prototype as one task sees it: the task's own flow replaces the shared one. Several tasks can use the same
 * prototype, and the flow edited from one question only applies to that question.
 */
export function protoForTask<P extends Prototype | undefined>(block: Pick<PrototypeTaskBlock, "flow">, proto: P): P {
  return proto && block.flow ? { ...proto, flow: block.flow } : proto;
}

/**
 * Every question owns its flow: a small state machine of screens (states) and taps (transitions) with a start and a goal.
 * Studies made before that kept one flow on the prototype that every question without its own inherited, so editing one
 * question's steps showed up in the others. This copies that shared flow into each question that relied on it (what those
 * questions already ran, so participants see no change) and removes it from the prototype. Pure; `changed` says whether to save.
 */
export function adoptSharedFlows<B extends { id: string; type: string }>(blocks: B[], prototypes: Prototype[] | undefined): { blocks: B[]; prototypes: Prototype[] | undefined; changed: boolean } {
  const shared = new Map((prototypes ?? []).filter((p) => isHtml(p) && p.flow).map((p) => [p.id, normalizeFlow(p.flow)]));
  if (!shared.size) return { blocks, prototypes, changed: false };
  const out = blocks.map((b) => {
    if (b.type !== "prototype_task") return b;
    const t = b as unknown as PrototypeTaskBlock, f = shared.get(t.prototypeId);
    if (!f || hasOwnFlow(t)) return b;
    return { ...b, flow: structuredClone(f) };
  });
  return { blocks: out, prototypes: prototypes!.map((p) => (shared.has(p.id) ? { ...p, flow: undefined } : p)), changed: true };
}

/** La tarea tal como se ejecuta: su flujo propio, sus valores propios o, si no tiene, el flujo compartido del prototipo (solo HTML). */
export function resolveTask(block: PrototypeTaskBlock, proto: Prototype | undefined): PrototypeTaskBlock {
  if (!isHtml(proto) || (!block.flow && hasOwnFlow(block))) return block;
  const f = flowToTask(protoForTask(block, proto));
  if (!f) return block;
  return { ...block, startScreen: f.startScreen, startTap: f.startTap, goalScreens: f.goalScreens, expectedPath: f.expectedPath, steps: f.steps, goalClick: f.goalClick, ...(f.altRoutes.length ? { altRoutes: f.altRoutes } : {}), description: block.description || f.description || "" };
}
