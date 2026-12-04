// Pan and zoom math for the full-screen image viewer (components/ImageZoom.tsx). Pure, so it is tested on its own.
// The image is first fitted to the screen (z = 1), then scaled by z and moved by (x, y) pixels from the center.

export interface View { z: number; x: number; y: number }
export interface Size { w: number; h: number }

export const ZOOM_MIN = 1;
export const ZOOM_MAX = 6;
export const ZOOM_STEP = 1.5;
export const FIT: View = { z: 1, x: 0, y: 0 };

export const clampZoom = (z: number) => Math.min(ZOOM_MAX, Math.max(ZOOM_MIN, Number.isFinite(z) ? z : ZOOM_MIN));

/** Keeps the image covering the screen: it can't be dragged past its own edges, and it stays centered while smaller than the screen. */
export function clampPan(v: View, fitted: Size, stage: Size): View {
  const z = clampZoom(v.z);
  const mx = Math.max(0, (fitted.w * z - stage.w) / 2);
  const my = Math.max(0, (fitted.h * z - stage.h) / 2);
  // "+ 0" turns -0 into 0.
  return { z, x: Math.min(mx, Math.max(-mx, v.x)) + 0, y: Math.min(my, Math.max(-my, v.y)) + 0 };
}

/** Zooms to z while the point p (pixels from the stage center) stays under the cursor or finger. */
export function zoomAt(v: View, z: number, p: { x: number; y: number }, fitted: Size, stage: Size): View {
  const nz = clampZoom(z);
  const k = nz / v.z;
  return clampPan({ z: nz, x: p.x - (p.x - v.x) * k, y: p.y - (p.y - v.y) * k }, fitted, stage);
}

/** The size of an image of natural size `img` fitted inside `stage` (never enlarged past its natural size). */
export function fitSize(img: Size, stage: Size): Size {
  if (!img.w || !img.h || !stage.w || !stage.h) return { w: 0, h: 0 };
  const s = Math.min(1, stage.w / img.w, stage.h / img.h);
  return { w: img.w * s, h: img.h * s };
}
