import { useEffect, useRef, type CSSProperties } from 'react';
import { startSnowfall, type SnowfallOptions } from '@/lib/snowfall';

const CANVAS_STYLE: CSSProperties = {
  position: 'fixed',
  inset: 0,
  width: '100%',
  height: '100%',
  zIndex: 50,
  pointerEvents: 'none',
  color: 'var(--snow, #fff)',
  contain: 'strict',
};

type SnowfallProps = Partial<SnowfallOptions>;

/**
 * Full-screen snowfall overlay as a React island. Renders once; every frame is
 * drawn by the engine in `lib/snowfall.ts`, so no React state changes per frame.
 * In Astro: `<Snowfall client:idle />`. Props override SNOWFALL_DEFAULTS.
 */
export default function Snowfall(props: SnowfallProps) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  // Restart only when an option value actually changes, not on every parent render.
  const optionsKey = JSON.stringify(props);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    return startSnowfall(canvas, JSON.parse(optionsKey) as SnowfallProps);
  }, [optionsKey]);

  return <canvas ref={canvasRef} style={CANVAS_STYLE} aria-hidden="true" />;
}
