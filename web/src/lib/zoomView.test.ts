import { describe, expect, it } from "vitest";
import { clampPan, clampZoom, fitSize, FIT, zoomAt, ZOOM_MAX, ZOOM_MIN } from "./zoomView";

const stage = { w: 1000, h: 800 };

describe("clampZoom", () => {
  it("keeps the zoom between the limits", () => {
    expect(clampZoom(0.2)).toBe(ZOOM_MIN);
    expect(clampZoom(99)).toBe(ZOOM_MAX);
    expect(clampZoom(2.5)).toBe(2.5);
    expect(clampZoom(Number.NaN)).toBe(ZOOM_MIN);
  });
});

describe("fitSize", () => {
  it("shrinks a big image to fit and never enlarges a small one", () => {
    expect(fitSize({ w: 2000, h: 1000 }, stage)).toEqual({ w: 1000, h: 500 });
    expect(fitSize({ w: 400, h: 300 }, stage)).toEqual({ w: 400, h: 300 });
    expect(fitSize({ w: 0, h: 0 }, stage)).toEqual({ w: 0, h: 0 });
  });
});

describe("clampPan", () => {
  const fitted = { w: 1000, h: 500 };
  it("centers the image when it is not zoomed", () => {
    expect(clampPan({ z: 1, x: 300, y: -200 }, fitted, stage)).toEqual(FIT);
  });
  it("stops the drag at the image's edges", () => {
    // At 2x the image is 2000 x 1000: 500 px to spare on each side horizontally, 100 vertically.
    expect(clampPan({ z: 2, x: 900, y: -900 }, fitted, stage)).toEqual({ z: 2, x: 500, y: -100 });
  });
});

describe("zoomAt", () => {
  const fitted = { w: 1000, h: 500 };
  it("zooms around the center without moving", () => {
    expect(zoomAt(FIT, 2, { x: 0, y: 0 }, fitted, stage)).toEqual({ z: 2, x: 0, y: 0 });
  });
  it("keeps the point under the cursor in place", () => {
    const v = zoomAt(FIT, 2, { x: 200, y: 0 }, fitted, stage);
    // The image point that was at +200 px is now at x + 200 * 2 = 200.
    expect(v.x + 200 * v.z).toBe(200);
  });
  it("snaps back to the center when zooming all the way out", () => {
    expect(zoomAt({ z: 3, x: 400, y: 50 }, 1, { x: 100, y: 100 }, fitted, stage)).toEqual(FIT);
  });
});
