/**
 * Snowfall engine shared by the Astro component (`components/ui/Snowfall.astro`)
 * and the React island (`components/react/Snowfall.tsx`).
 *
 * Draws every flake onto one <canvas> per frame. A canvas beats CSS here because
 * it is a single compositor layer with one draw call per flake, while CSS needs a
 * DOM node (and usually a layer) per flake plus extra elements for the drift.
 *
 * Browser-only: call `startSnowfall` from a client script or a React effect.
 */

export interface SnowfallOptions {
  /** Flakes on screens wider than `smallScreenMaxWidth`. */
  count: number;
  /** Flakes on small screens. */
  smallScreenCount: number;
  /** Viewport width (CSS px) at or below which `smallScreenCount` is used. */
  smallScreenMaxWidth: number;
  /** Still flakes drawn once when the user prefers reduced motion (0 = none). */
  reducedMotionCount: number;
  /** Flake radius range in CSS px. */
  minRadius: number;
  maxRadius: number;
  /** Fall speed range in CSS px per second. Bigger flakes fall faster. */
  minSpeed: number;
  maxSpeed: number;
  /** Largest sideways sway in CSS px per second. */
  maxDrift: number;
  /** Opacity range for flakes. */
  minOpacity: number;
  maxOpacity: number;
  /** Any CSS color. Leave empty to use the canvas's computed CSS `color`. */
  color: string;
  /** Caps the backing-store resolution on very dense screens. */
  maxPixelRatio: number;
}

export const SNOWFALL_DEFAULTS: SnowfallOptions = {
  count: 70,
  smallScreenCount: 30,
  smallScreenMaxWidth: 640,
  reducedMotionCount: 12,
  minRadius: 1,
  maxRadius: 3.2,
  minSpeed: 22,
  maxSpeed: 70,
  maxDrift: 18,
  minOpacity: 0.35,
  maxOpacity: 0.85,
  color: '',
  maxPixelRatio: 2,
};

/** Longest frame step in seconds, so a stalled frame never teleports flakes. */
const MAX_FRAME_STEP = 0.05;
/** Size of the pre-rendered flake sprite in device px. */
const SPRITE_SIZE = 32;

interface Flake {
  x: number;
  y: number;
  radius: number;
  speed: number;
  opacity: number;
  drift: number;
  swayPhase: number;
  swaySpeed: number;
}

const randomBetween = (min: number, max: number) => min + Math.random() * (max - min);

/**
 * Starts the effect on `canvas` and returns a function that stops it and removes
 * every listener. The canvas should be styled as a fixed, full-viewport overlay.
 */
export function startSnowfall(canvas: HTMLCanvasElement, overrides: Partial<SnowfallOptions> = {}): () => void {
  const options: SnowfallOptions = { ...SNOWFALL_DEFAULTS, ...overrides };
  const maybeContext = canvas.getContext('2d');
  if (!maybeContext) return () => {};
  const context: CanvasRenderingContext2D = maybeContext;

  const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)');
  const darkScheme = window.matchMedia('(prefers-color-scheme: dark)');
  // One soft round sprite, redrawn only when the color changes, stamped per flake.
  // Cheaper than arc() + fill() for every flake and gives a soft edge without blur.
  const sprite = document.createElement('canvas');
  sprite.width = sprite.height = SPRITE_SIZE;

  const flakes: Flake[] = [];
  let width = 0;
  let height = 0;
  let frameId = 0;
  let lastTime = 0;
  let resizePending = false;

  function paintSprite() {
    const spriteContext = sprite.getContext('2d');
    if (!spriteContext) return;
    const color = options.color || getComputedStyle(canvas).color || '#fff';
    const half = SPRITE_SIZE / 2;
    // Draw a soft alpha mask first, then tint it, so the fade never picks up a
    // dark fringe from interpolating towards transparent black.
    const mask = spriteContext.createRadialGradient(half, half, 0, half, half, half);
    mask.addColorStop(0, 'rgb(255 255 255 / 1)');
    mask.addColorStop(0.55, 'rgb(255 255 255 / 1)');
    mask.addColorStop(1, 'rgb(255 255 255 / 0)');
    spriteContext.globalCompositeOperation = 'source-over';
    spriteContext.clearRect(0, 0, SPRITE_SIZE, SPRITE_SIZE);
    spriteContext.fillStyle = mask;
    spriteContext.fillRect(0, 0, SPRITE_SIZE, SPRITE_SIZE);
    spriteContext.globalCompositeOperation = 'source-in';
    spriteContext.fillStyle = color;
    spriteContext.fillRect(0, 0, SPRITE_SIZE, SPRITE_SIZE);
  }

  function makeFlake(anywhere: boolean): Flake {
    // Depth: one random value sets size, speed and opacity together, so small
    // flakes read as far away (slow, faint) and big ones as close.
    const depth = Math.random();
    const radius = options.minRadius + depth * (options.maxRadius - options.minRadius);
    return {
      x: Math.random() * width,
      y: anywhere ? Math.random() * height : -radius * 2,
      radius,
      speed: (options.minSpeed + depth * (options.maxSpeed - options.minSpeed)) * randomBetween(0.85, 1.15),
      opacity: options.minOpacity + depth * (options.maxOpacity - options.minOpacity),
      drift: randomBetween(0.3, 1) * options.maxDrift,
      swayPhase: Math.random() * Math.PI * 2,
      swaySpeed: randomBetween(0.4, 1.2),
    };
  }

  function targetCount() {
    if (reducedMotion.matches) return options.reducedMotionCount;
    return width <= options.smallScreenMaxWidth ? options.smallScreenCount : options.count;
  }

  /** Matches the backing store to the viewport and trims or tops up the flakes. */
  function resize() {
    resizePending = false;
    width = window.innerWidth;
    height = window.innerHeight;
    const pixelRatio = Math.min(window.devicePixelRatio || 1, options.maxPixelRatio);
    canvas.width = Math.round(width * pixelRatio);
    canvas.height = Math.round(height * pixelRatio);
    context.setTransform(pixelRatio, 0, 0, pixelRatio, 0, 0);

    const count = targetCount();
    if (flakes.length > count) flakes.length = count;
    while (flakes.length < count) flakes.push(makeFlake(true));
    for (const flake of flakes) {
      if (flake.x > width) flake.x = Math.random() * width;
      if (flake.y > height) flake.y = Math.random() * height;
    }
  }

  function draw() {
    context.clearRect(0, 0, width, height);
    for (const flake of flakes) {
      const size = flake.radius * 2;
      context.globalAlpha = flake.opacity;
      context.drawImage(sprite, flake.x - flake.radius, flake.y - flake.radius, size, size);
    }
    context.globalAlpha = 1;
  }

  function step(seconds: number) {
    for (const flake of flakes) {
      flake.swayPhase += flake.swaySpeed * seconds;
      flake.y += flake.speed * seconds;
      flake.x += Math.sin(flake.swayPhase) * flake.drift * seconds;

      if (flake.y - flake.radius > height) {
        Object.assign(flake, makeFlake(false));
      } else if (flake.x < -flake.radius) {
        flake.x = width + flake.radius;
      } else if (flake.x > width + flake.radius) {
        flake.x = -flake.radius;
      }
    }
  }

  function frame(time: number) {
    if (resizePending) resize();
    const seconds = lastTime ? Math.min((time - lastTime) / 1000, MAX_FRAME_STEP) : 0;
    lastTime = time;
    step(seconds);
    draw();
    frameId = requestAnimationFrame(frame);
  }

  function stopLoop() {
    cancelAnimationFrame(frameId);
    frameId = 0;
    lastTime = 0;
  }

  /** Runs the loop when motion is allowed and the tab is visible, else draws a still frame. */
  function sync() {
    stopLoop();
    resize();
    if (reducedMotion.matches) {
      draw();
    } else if (!document.hidden) {
      frameId = requestAnimationFrame(frame);
    }
  }

  function onResize() {
    // Coalesce resize bursts into one resize on the next frame.
    if (frameId) resizePending = true;
    else if (reducedMotion.matches) sync();
  }

  function onVisibilityChange() {
    if (document.hidden) stopLoop();
    else sync();
  }

  function onColorChange() {
    paintSprite();
    if (!frameId) draw();
  }

  // The site theme toggle flips <html data-theme>; repaint the sprite when it does.
  const themeObserver = new MutationObserver(onColorChange);
  themeObserver.observe(document.documentElement, { attributes: true, attributeFilter: ['data-theme'] });

  window.addEventListener('resize', onResize, { passive: true });
  document.addEventListener('visibilitychange', onVisibilityChange);
  reducedMotion.addEventListener('change', sync);
  darkScheme.addEventListener('change', onColorChange);

  paintSprite();
  sync();

  return () => {
    stopLoop();
    themeObserver.disconnect();
    window.removeEventListener('resize', onResize);
    document.removeEventListener('visibilitychange', onVisibilityChange);
    reducedMotion.removeEventListener('change', sync);
    darkScheme.removeEventListener('change', onColorChange);
    flakes.length = 0;
    context.clearRect(0, 0, canvas.width, canvas.height);
  };
}
