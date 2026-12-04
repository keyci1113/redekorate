// Full-screen image viewer for participants: zoom with the buttons, the wheel, a double click/tap or a pinch, and drag to move.
// ZoomableImage is the inline image that opens it.
import { useEffect, useRef, useState, type CSSProperties, type PointerEvent as ReactPointerEvent } from "react";
import { Minus, Plus, X, ZoomIn } from "lucide-react";
import { cx } from "./ui";
import { clampPan, fitSize, FIT, zoomAt, ZOOM_MAX, ZOOM_MIN, ZOOM_STEP, type Size, type View } from "../lib/zoomView";
import { t } from "../lib/i18n";

const roomFor = (stage: Size): Size => ({ w: Math.max(0, stage.w - 32), h: Math.max(0, stage.h - 144) });

export function ImageZoom({ src, alt, onClose }: { src: string; alt: string; onClose: () => void }) {
  const stageRef = useRef<HTMLDivElement>(null);
  const closeRef = useRef<HTMLButtonElement>(null);
  const [natural, setNatural] = useState<Size>({ w: 0, h: 0 });
  const [stage, setStage] = useState<Size>({ w: 0, h: 0 });
  const [view, setView] = useState<View>(FIT);
  const pointers = useRef(new Map<number, { x: number; y: number }>());
  const gesture = useRef<{ view: View; dist: number; mid: { x: number; y: number } } | null>(null);
  const moved = useRef(false);
  // Room around the image for the close button and the zoom controls.
  const fitted = fitSize(natural, roomFor(stage));

  // Escape closes; focus moves into the viewer and goes back to what opened it.
  useEffect(() => {
    const before = document.activeElement as HTMLElement | null;
    closeRef.current?.focus();
    const key = (e: KeyboardEvent) => {
      if (e.key === "Escape") { e.stopPropagation(); onClose(); }
      if (e.key === "+" || e.key === "=") step(ZOOM_STEP);
      if (e.key === "-") step(1 / ZOOM_STEP);
      if (e.key === "0") setView(FIT);
    };
    window.addEventListener("keydown", key);
    const overflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => { window.removeEventListener("keydown", key); document.body.style.overflow = overflow; if (before?.isConnected) before.focus(); };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  useEffect(() => {
    const el = stageRef.current;
    if (!el) return;
    const measure = () => setStage({ w: el.clientWidth, h: el.clientHeight });
    measure();
    const ro = new ResizeObserver(measure);
    ro.observe(el);
    return () => ro.disconnect();
  }, []);

  /** A point on screen as pixels from the stage center. */
  const local = (x: number, y: number) => {
    const r = stageRef.current!.getBoundingClientRect();
    return { x: x - r.left - r.width / 2, y: y - r.top - r.height / 2 };
  };
  const step = (k: number) => setView((v) => zoomAt(v, v.z * k, { x: 0, y: 0 }, fittedNow(), stageNow()));
  // The keyboard handler is bound once, so it reads the sizes from the DOM instead of a stale closure.
  const stageNow = (): Size => ({ w: stageRef.current?.clientWidth ?? 0, h: stageRef.current?.clientHeight ?? 0 });
  const imgRef = useRef<HTMLImageElement>(null);
  const fittedNow = (): Size => fitSize({ w: imgRef.current?.naturalWidth ?? 0, h: imgRef.current?.naturalHeight ?? 0 }, roomFor(stageNow()));

  // A native, non-passive listener: a trackpad pinch arrives as ctrl + wheel and would otherwise zoom the whole page.
  useEffect(() => {
    const el = stageRef.current;
    if (!el) return;
    const wheel = (e: WheelEvent) => {
      e.preventDefault();
      const k = Math.exp(-e.deltaY * (e.ctrlKey ? 0.01 : 0.002));
      const p = local(e.clientX, e.clientY);
      setView((v) => zoomAt(v, v.z * k, p, fittedNow(), stageNow()));
    };
    el.addEventListener("wheel", wheel, { passive: false });
    return () => el.removeEventListener("wheel", wheel);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  /** Whether a screen point falls on the image as it is shown now. */
  const onImage = (x: number, y: number) => {
    const p = local(x, y);
    return Math.abs(p.x - view.x) <= (fitted.w * view.z) / 2 && Math.abs(p.y - view.y) <= (fitted.h * view.z) / 2;
  };

  const onPointerDown = (e: ReactPointerEvent) => {
    if (e.button !== 0) return;
    (e.currentTarget as HTMLElement).setPointerCapture(e.pointerId);
    pointers.current.set(e.pointerId, { x: e.clientX, y: e.clientY });
    moved.current = false;
    startGesture();
  };
  const startGesture = () => {
    const ps = [...pointers.current.values()];
    if (!ps.length) { gesture.current = null; return; }
    const mid = { x: ps.reduce((s, p) => s + p.x, 0) / ps.length, y: ps.reduce((s, p) => s + p.y, 0) / ps.length };
    const dist = ps.length > 1 ? Math.hypot(ps[0].x - ps[1].x, ps[0].y - ps[1].y) : 0;
    gesture.current = { view, dist, mid };
  };
  const onPointerMove = (e: ReactPointerEvent) => {
    if (!pointers.current.has(e.pointerId) || !gesture.current) return;
    pointers.current.set(e.pointerId, { x: e.clientX, y: e.clientY });
    const ps = [...pointers.current.values()];
    const g = gesture.current;
    const mid = { x: ps.reduce((s, p) => s + p.x, 0) / ps.length, y: ps.reduce((s, p) => s + p.y, 0) / ps.length };
    if (Math.hypot(mid.x - g.mid.x, mid.y - g.mid.y) > 3) moved.current = true;
    let v: View = { ...g.view, x: g.view.x + mid.x - g.mid.x, y: g.view.y + mid.y - g.mid.y };
    if (ps.length > 1 && g.dist > 0) {
      moved.current = true;
      const dist = Math.hypot(ps[0].x - ps[1].x, ps[0].y - ps[1].y);
      v = zoomAt(v, g.view.z * (dist / g.dist), local(mid.x, mid.y), fitted, stage);
    }
    setView(clampPan(v, fitted, stage));
  };
  const onPointerUp = (e: ReactPointerEvent) => {
    pointers.current.delete(e.pointerId);
    startGesture();
  };

  const toggle = (x: number, y: number) => setView((v) => (v.z > ZOOM_MIN ? FIT : zoomAt(v, 2.5, local(x, y), fitted, stage)));

  const zoomed = view.z > ZOOM_MIN;
  // Centered with negative margins (half the fitted size) so the transform is only the pan and zoom.
  const imgStyle: CSSProperties = {
    width: fitted.w || undefined, height: fitted.h || undefined,
    marginLeft: -fitted.w / 2, marginTop: -fitted.h / 2,
    visibility: fitted.w ? "visible" : "hidden",
    transform: `translate(${view.x}px, ${view.y}px) scale(${view.z})`,
    transition: pointers.current.size ? "none" : "transform 150ms ease-out",
  };
  const btn = "focus-ring flex h-10 w-10 items-center justify-center rounded-full bg-white/90 text-[#16191F] shadow hover:bg-white disabled:opacity-40";

  return (
    <div role="dialog" aria-modal="true" aria-label={alt || t("Imagen ampliada")} className="fixed inset-0 z-50 flex flex-col bg-black/90">
      <div ref={stageRef}
        className={cx("relative flex-1 touch-none overflow-hidden select-none", zoomed ? "cursor-grab active:cursor-grabbing" : "cursor-zoom-in")}
        onPointerDown={onPointerDown} onPointerMove={onPointerMove} onPointerUp={onPointerUp} onPointerCancel={onPointerUp}
        onDoubleClick={(e) => toggle(e.clientX, e.clientY)}
        onClick={(e) => { if (!moved.current && !onImage(e.clientX, e.clientY)) onClose(); }}>
        <img ref={imgRef} src={src} alt={alt} draggable={false} style={imgStyle}
          onLoad={(e) => setNatural({ w: e.currentTarget.naturalWidth, h: e.currentTarget.naturalHeight })}
          className="pointer-events-none absolute top-1/2 left-1/2 max-w-none rounded-lg bg-white object-contain" />
      </div>
      <div className="pointer-events-none absolute inset-x-0 top-0 flex justify-end p-4">
        <button ref={closeRef} type="button" onClick={onClose} className={cx(btn, "pointer-events-auto")} aria-label={t("Cerrar")}><X size={18} /></button>
      </div>
      <div className="pointer-events-none absolute inset-x-0 bottom-0 flex items-center justify-center gap-2 p-4">
        <div className="pointer-events-auto flex items-center gap-2">
          <button type="button" onClick={() => step(1 / ZOOM_STEP)} disabled={view.z <= ZOOM_MIN} className={btn} aria-label={t("Alejar")}><Minus size={18} /></button>
          <button type="button" onClick={() => setView(FIT)} className="focus-ring h-10 min-w-16 rounded-full bg-white/90 px-3 text-sm font-medium text-[#16191F] tabular-nums shadow hover:bg-white" aria-label={t("Ajustar a la pantalla")}>
            {Math.round(view.z * 100)}%
          </button>
          <button type="button" onClick={() => step(ZOOM_STEP)} disabled={view.z >= ZOOM_MAX} className={btn} aria-label={t("Acercar")}><Plus size={18} /></button>
        </div>
      </div>
    </div>
  );
}

/** An inline image that opens the full-screen viewer when clicked or tapped. */
export function ZoomableImage({ src, alt, className, style }: { src: string; alt: string; className?: string; style?: CSSProperties }) {
  const [open, setOpen] = useState(false);
  return (
    <>
      <button type="button" onClick={() => setOpen(true)} style={style}
        className={cx("focus-ring group relative mx-auto block w-fit max-w-full cursor-zoom-in overflow-hidden rounded-xl", className)} aria-label={alt ? t("Ampliar imagen: {a}", { a: alt }) : t("Ampliar imagen")}>
        <img src={src} alt={alt} className={cx("block h-auto max-h-[inherit] max-w-full object-contain", style?.width !== undefined && "w-full")} />
        <span className="absolute right-2 bottom-2 flex h-8 w-8 items-center justify-center rounded-full bg-black/60 text-white opacity-80 shadow transition group-hover:opacity-100">
          <ZoomIn size={16} />
        </span>
      </button>
      {open && <ImageZoom src={src} alt={alt} onClose={() => setOpen(false)} />}
    </>
  );
}
