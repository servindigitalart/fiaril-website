// Scroll-led 3D stage (home › Tecnología). The visitor's reading position is the only clock: each step of
// the story owns one model, which turns and drifts as its step is read and hands over to the next one
// with a short scale-through. Nothing moves on its own (no autoplay, so no pause control is needed),
// the page scrolls natively (no hijacking, no snapping), and rendering stops as soon as the pose settles.
// Reduced motion: one still pose per step, swapped at the step boundary. No WebGL: resolves null and the
// page keeps its real photographs.
//
// Start-up is staged so no single main-thread task carries it (audit, docs/DECISIONS.md D-065): context →
// environment (three shader programs, then the bake) → first model's geometry → its shaders → first frame,
// each in its own idle slot. The canvas stays transparent (CSS: opacity 0 until [data-stage].is-live) while
// the current step's model is not ready, so a blank or half-built model is never on screen; the other models
// follow, the step being read first, each compiled before it can be shown.
import { Box3, Group, Vector3 } from 'three';
import { createStudio } from './studio';
import { materials, MODELS, type ModelName } from './models';

const smooth = (a: number, b: number, x: number) => { const t = Math.min(1, Math.max(0, (x - a) / (b - a))); return t * t * (3 - 2 * t); };
const idle = () => new Promise<void>((r) => ('requestIdleCallback' in window ? requestIdleCallback(() => r(), { timeout: 400 }) : setTimeout(r, 30)));
// a long, thin plate fills less of its bounding sphere than a stem or a nail: a small boost evens them out
const BOOST: Partial<Record<ModelName, number>> = { lcp: 1.22 };

export async function mountScrollStage(canvas: HTMLCanvasElement, steps: HTMLElement[], names: ModelName[]) {
  const live = canvas.closest('[data-stage]');
  let target = 0, k = 0, raf = 0, last = 0, visible = false, ready = false, lost = false;
  let studio: ReturnType<typeof createStudio>;
  // stage 1: the WebGL context
  try { studio = createStudio(canvas, { dpr: Math.min(devicePixelRatio || 1, innerWidth < 640 ? 1.5 : 2) }); }
  catch { return null; }
  const { renderer, scene, camera } = studio;
  canvas.addEventListener('webglcontextlost', (e) => { e.preventDefault(); lost = true; cancelAnimationFrame(raf); raf = 0; live?.classList.remove('is-live'); });
  const fail = () => { studio.dispose(); return null; };

  // stage 2: the room environment, one shader program per idle slot, then the bake
  for (const step of studio.environment()) {
    await idle();
    if (lost) return fail();
    try { step(); } catch { return fail(); }
  }

  const still = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const mats = materials();
  // every model is normalised to the same bounding radius so the hand-over never jumps in size
  const pieces: (Group | null)[] = names.map(() => null);
  const build = (i: number) => {
    const pivot = new Group(), model = MODELS[names[i]](mats), box = new Box3().setFromObject(model);
    const c = box.getCenter(new Vector3()), r = box.getSize(new Vector3()).length() / 2;
    model.position.sub(c); pivot.add(model); pivot.userData.r = r / (BOOST[names[i]] ?? 1); pivot.visible = false;
    return pivot;
  };
  // a built piece is compiled on its own (everything else hidden) and only then joins the stage, so a
  // hand-over never compiles a shader mid-scroll and never shows a model that is not ready
  const compile = (i: number, pivot: Group) => {
    const shown = pieces.map((x) => x?.visible);
    pieces.forEach((x) => x && (x.visible = false));
    scene.add(pivot); pivot.visible = true;
    renderer.compile(scene, camera);
    pivot.visible = false; pieces[i] = pivot;
    pieces.forEach((x, j) => x && x !== pivot && (x.visible = !!shown[j]));
  };

  const N = steps.length;

  const measure = () => {
    const vh = innerHeight;
    // each step contributes 0..1 as its box passes the reading line (55% of the viewport); the last one keeps
    // counting at the same rate for up to one more screen, while the story scrolls the object out of view, so
    // it never stops turning on screen (bounded: the value settles once the object is gone, and the loop stops)
    target = steps.reduce((sum, s, i) => {
      const r = s.getBoundingClientRect(), max = i === N - 1 ? 1 + vh / r.height : 1;
      return sum + Math.min(max, Math.max(0, (vh * 0.55 - r.top) / r.height));
    }, 0);
  };

  const pose = () => {
    // local runs 0..1 through a step; past 1 only on the last step, as it leaves (see measure)
    const idx = Math.min(N - 1, Math.floor(k)), local = idx === N - 1 ? k - idx : Math.min(1, k - idx);
    pieces.forEach((p, i) => p && (p.visible = i === idx));
    const p = pieces[idx], t = still ? 0.5 : local;
    // a step whose model is not ready yet shows its photograph alone: the canvas fades out until it is
    live?.classList.toggle('is-live', !!p);
    if (!p) return;
    const inS = idx === 0 ? smooth(0, 0.12, local) : smooth(0, 0.16, local);
    const outS = idx === N - 1 ? 1 : 1 - smooth(0.84, 1, local);
    const s = still ? (k > 0.02 ? 1 : 0) : inS * outS;
    // past the end of the last step only the turn continues; tilt, drift and swell hold their final values
    const tc = Math.min(1, t);
    p.scale.setScalar((s * (0.94 + 0.06 * Math.sin(tc * Math.PI))) / p.userData.r);
    p.rotation.set(0.22 - 0.3 * tc, -0.95 + 1.9 * t, 0.06 * Math.sin(tc * Math.PI));
    p.position.set((tc - 0.5) * 0.22, (0.5 - tc) * 0.12, 0);
  };

  const size = () => {
    const w = canvas.clientWidth, h = canvas.clientHeight;
    if (!w || !h) return false;
    renderer.setSize(w, h, false);
    camera.aspect = w / h;
    // wide layouts keep the copy on the left: the object lives in the right part of the frame
    const side = w >= 900 ? 0.2 : 0;
    camera.clearViewOffset();
    if (side) camera.setViewOffset(w, h, -w * side, 0, w, h);
    const fov = (camera.fov * Math.PI) / 180, fovH = 2 * Math.atan(Math.tan(fov / 2) * camera.aspect);
    // the bounding sphere fills most of the frame height (wide) or width (narrow)
    const fill = side ? 0.95 : 0.9;
    camera.position.set(0, 0, 1 / Math.sin(Math.min(fov, fovH * (side ? 0.6 : 1)) / 2) / fill);
    camera.lookAt(0, 0, 0);
    camera.updateProjectionMatrix();
    return true;
  };
  const draw = () => { if (ready && !lost) { pose(); renderer.render(scene, camera); } };
  const fit = () => { if (size()) draw(); };

  const loop = (now: number) => {
    const dt = Math.min((now - last) / 1000, 0.05); last = now;
    k += (target - k) * (still ? 1 : 1 - Math.exp(-dt * 7));
    draw();
    raf = Math.abs(target - k) > 0.0005 ? requestAnimationFrame(loop) : 0;
  };
  const kick = () => { measure(); if (ready && !raf && visible && !lost) { last = performance.now(); raf = requestAnimationFrame(loop); } };

  // stage 3: the geometry of the step being read
  await idle();
  if (lost) return fail();
  measure(); k = target;
  const first = Math.min(N - 1, Math.floor(k));
  const firstPiece = build(first);
  // stage 4: its shaders
  await idle();
  if (lost) return fail();
  size(); compile(first, firstPiece);
  // stage 5: the first frame; pose() turns the canvas on (CSS fade) once the current step's model exists
  await idle();
  if (lost) return fail();
  measure(); k = target; ready = true; fit();

  addEventListener('scroll', kick, { passive: true });
  addEventListener('resize', kick, { passive: true });
  new ResizeObserver(fit).observe(canvas);
  new IntersectionObserver(([e]) => { visible = e.isIntersecting; if (visible) kick(); else { cancelAnimationFrame(raf); raf = 0; } }).observe(canvas);

  // the other models, one build and one compile per idle slot, the step being read first
  (async () => {
    while (pieces.some((p) => !p)) {
      const cur = Math.min(N - 1, Math.floor(target)), i = pieces[cur] ? pieces.findIndex((p) => !p) : cur;
      await idle(); if (lost) return; const pivot = build(i);
      await idle(); if (lost) return; compile(i, pivot); draw();
    }
  })();
  return { refresh: kick, dispose: () => { cancelAnimationFrame(raf); removeEventListener('scroll', kick); removeEventListener('resize', kick); studio.dispose(); } };
}
