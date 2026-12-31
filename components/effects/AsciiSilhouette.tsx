'use client';

import { useEffect, useRef } from 'react';
import { gsap } from '@/lib/gsap';
import { usePortfolio } from '@/components/layout/PortfolioProvider';
import styles from './AsciiSilhouette.module.css';

type AsciiVariant = 'hero' | 'morph' | 'drawer' | 'mini';

type AsciiSilhouetteProps = {
  alt: string;
  variant?: AsciiVariant;
  interactive?: boolean;
  className?: string;
};

type Cell = {
  bx: number;
  by: number;
  ox: number;
  oy: number;
  vx: number;
  vy: number;
  inside: boolean;
  edge: number; // 0..1 backlit contour strength
  shade: number; // 0..1 cylindrical interior luminance
  leftRim: number; // 0..1 stronger on left backlit edge
  seed: number;
  glyphIdx: number;
  flipRate: number;
  normY: number;
  diag: number;
  brightIdx: number;
};

const MASK_W = 96;
const MASK_H = 128;

const RIM_GLYPHS = ['#', '%', '+', '/', '=', '0', '1', 'X'];
const BODY_GLYPHS = ['0', '1', ':', ';', '+', '*', '/', '>', '░', '▒'];
const BG_GLYPHS = ['·', '.', ':', '·', '.', ' '];
const HOT_GLYPHS = ['#', '@', '+', '1', '0', '%', '/'];

const VERMILION_STEPS = 16;
const CHALK_STEPS = 16;
const MONO_BRIGHT_STEPS = 8;
const MONO_ALPHA_STEPS = 12;

const VERMILION_LUT = Array.from({ length: VERMILION_STEPS }, (_, i) => {
  const alpha = 0.08 + (i / (VERMILION_STEPS - 1)) * 0.92;
  return `rgba(255, 85, 0, ${alpha.toFixed(3)})`;
});

const CHALK_LUT = Array.from({ length: CHALK_STEPS }, (_, i) => {
  const alpha = 0.08 + (i / (CHALK_STEPS - 1)) * 0.92;
  return `rgba(243, 241, 236, ${alpha.toFixed(3)})`;
});

const MONO_LUT = Array.from({ length: MONO_BRIGHT_STEPS * MONO_ALPHA_STEPS }, (_, idx) => {
  const bIdx = Math.floor(idx / MONO_ALPHA_STEPS);
  const aIdx = idx % MONO_ALPHA_STEPS;
  const b = Math.round(152 + (bIdx / (MONO_BRIGHT_STEPS - 1)) * 96);
  const alpha = 0.22 + (aIdx / (MONO_ALPHA_STEPS - 1)) * 0.73;
  return `rgba(${b}, ${b - 2}, ${b - 7}, ${alpha.toFixed(3)})`;
});

function alphaIndex(alpha: number, min: number, max: number, steps: number): number {
  const t = (alpha - min) / (max - min);
  if (t <= 0) return 0;
  if (t >= 1) return steps - 1;
  return Math.round(t * (steps - 1));
}

let cachedMaskData: Uint8ClampedArray | null = null;

function getSilhouetteMask(): Uint8ClampedArray {
  if (cachedMaskData) return cachedMaskData;

  const off = document.createElement('canvas');
  off.width = MASK_W;
  off.height = MASK_H;
  const ctx = off.getContext('2d');
  if (!ctx) return new Uint8ClampedArray(MASK_W * MASK_H * 4);

  ctx.clearRect(0, 0, MASK_W, MASK_H);
  ctx.fillStyle = '#FFFFFF';
  ctx.beginPath();

  // Sculptural faceless anonymous upper-body silhouette (zero facial features, zero glasses)
  // Crown & smooth left-facing profile arc
  ctx.moveTo(49, 12);
  ctx.bezierCurveTo(38, 12, 31, 20, 30, 31);
  ctx.bezierCurveTo(29.5, 37, 28.5, 41, 30.5, 46);
  ctx.bezierCurveTo(32, 50, 35.5, 53.5, 41, 54.5);
  // Subtle clean throat-to-neck transition
  ctx.bezierCurveTo(42.5, 55, 42.5, 61, 39.5, 66);
  // Relaxed left shoulder & oversized tee torso
  ctx.bezierCurveTo(31, 69, 20, 74, 15, 86);
  ctx.bezierCurveTo(12, 95, 11, 112, 10, 128);
  // Base edge across lower torso
  ctx.lineTo(86, 128);
  // Right shoulder & sleeve contour
  ctx.bezierCurveTo(85, 112, 84, 95, 80, 84);
  ctx.bezierCurveTo(75, 73, 66, 68.5, 59, 66);
  // Back of neck
  ctx.bezierCurveTo(57.5, 61, 57.5, 54.5, 60.5, 50.5);
  // Back of cranium / clean rounded silhouette
  ctx.bezierCurveTo(64.5, 45.5, 66.5, 38, 66, 30);
  ctx.bezierCurveTo(65.5, 20, 59, 12, 49, 12);
  ctx.closePath();
  ctx.fill();

  cachedMaskData = ctx.getImageData(0, 0, MASK_W, MASK_H).data;
  return cachedMaskData;
}

function sampleMask(data: Uint8ClampedArray, u: number, v: number): number {
  if (u < 0 || u >= 1 || v < 0 || v >= 1) return 0;
  const x = Math.min(MASK_W - 1, Math.max(0, Math.floor(u * MASK_W)));
  const y = Math.min(MASK_H - 1, Math.max(0, Math.floor(v * MASK_H)));
  return data[(y * MASK_W + x) * 4 + 3] / 255;
}

function hashSeed(n: number): number {
  const s = Math.sin(n * 127.1 + 311.7) * 43758.5453;
  return s - Math.floor(s);
}

export function AsciiSilhouette({
  alt,
  variant = 'hero',
  interactive = variant !== 'mini',
  className,
}: AsciiSilhouetteProps) {
  const { subscribeScroll, reducedMotion } = usePortfolio();
  const rootRef = useRef<HTMLDivElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const scrollEnergyRef = useRef(0);

  useEffect(() => {
    const root = rootRef.current;
    const canvas = canvasRef.current;
    if (!root || !canvas) return;

    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const maskData = getSilhouetteMask();

    const isCoarse = window.matchMedia('(pointer: coarse)').matches;

    let width = 0;
    let height = 0;
    let dpr = 1;
    let cells: Cell[] = [];
    let fontSize = 10;
    let fontStr = '500 10px var(--font-mono), "JetBrains Mono", ui-monospace, monospace';
    let isVisible = true;
    let isPageActive = !document.hidden;
    let pointerActive = false;
    let pointerX = -9999;
    let pointerY = -9999;
    let elapsed = 0;
    let frameAccum = 0;
    let displacedLastFrame = false;

    const gridColsForVariant = (w: number, h: number) => {
      if (variant === 'mini') return { cols: 20, rows: 26 };
      if (variant === 'morph') {
        const cols = Math.max(48, Math.min(78, Math.round(w / 18.5)));
        const rows = Math.max(32, Math.min(48, Math.round(h / 18.5)));
        return { cols, rows };
      }
      const cols = Math.max(22, Math.min(46, Math.round(w / 11)));
      const rows = Math.max(28, Math.min(60, Math.round(h / 11.5)));
      return { cols, rows };
    };

    const renderFrame = (stepDt: number): boolean => {
      if (width === 0 || height === 0) return false;
      elapsed += stepDt;
      if (stepDt > 0) {
        scrollEnergyRef.current *= Math.pow(0.9, stepDt * 60);
      }
      const scrollEnergy = scrollEnergyRef.current;

      // Studio obsidian base + subtle breathing radial backlight behind silhouette
      ctx.fillStyle = variant === 'morph' ? '#08080B' : '#0B0B0F';
      ctx.fillRect(0, 0, width, height);

      const haloPulse = 0.92 + Math.sin(elapsed * 1.15) * 0.08;
      const grad = ctx.createRadialGradient(
        width * (0.46 + Math.sin(elapsed * 0.55) * 0.05),
        height * (0.42 + Math.cos(elapsed * 0.48) * 0.04),
        Math.min(width, height) * 0.05,
        width * 0.5,
        height * 0.48,
        Math.max(width, height) * 0.62 * haloPulse,
      );
      grad.addColorStop(0, variant === 'morph' ? 'rgba(42, 42, 52, 0.72)' : 'rgba(56, 56, 68, 0.78)');
      grad.addColorStop(0.55, 'rgba(20, 20, 26, 0.48)');
      grad.addColorStop(1, 'rgba(8, 8, 11, 0)');
      ctx.fillStyle = grad;
      ctx.fillRect(0, 0, width, height);

      ctx.font = fontStr;
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';

      const breathY = Math.sin(elapsed * 1.45) * (variant === 'mini' ? 1.2 : 3.4);
      const scanPos = ((elapsed * 0.22) % 1.45) - 0.22; // sweeps top-left -> bottom-right every ~5.5s
      const radius = variant === 'morph' ? 145 : 112;
      const rSq = radius * radius;
      const rimPulse = 0.5 + 0.5 * Math.sin(elapsed * 2.1);
      const damp = stepDt > 0 ? Math.pow(0.76, stepDt * 60) : 1;
      const morphBoost = variant === 'morph' ? 0.16 : 0;

      let anyDisplaced = false;
      let lastFill = '';

      for (let i = 0; i < cells.length; i++) {
        const cell = cells[i];

        // Only evaluate spring-damper physics when pointer active or cell is still moving/displaced
        let disp = 0;
        const moving =
          Math.abs(cell.ox) > 0.05 ||
          Math.abs(cell.oy) > 0.05 ||
          Math.abs(cell.vx) > 0.05 ||
          Math.abs(cell.vy) > 0.05;

        if (stepDt > 0 && (pointerActive || moving)) {
          if (interactive && pointerActive) {
            const dx = cell.bx + cell.ox - pointerX;
            const dy = cell.by + cell.oy - pointerY;
            const distSq = dx * dx + dy * dy;
            if (distSq < rSq && distSq > 0.01) {
              const dist = Math.sqrt(distSq);
              const force = (1 - dist / radius) * (cell.inside ? 22 : 13);
              const nx = dx / dist;
              const ny = dy / dist;
              // Repel + subtle swirl tangent
              cell.vx += (nx * force - ny * force * 0.28) * stepDt * 10;
              cell.vy += (ny * force + nx * force * 0.28) * stepDt * 10;
            }
          }

          // Elastic spring back to resting silhouette formation
          cell.vx += -cell.ox * 24 * stepDt;
          cell.vy += -cell.oy * 24 * stepDt;
          cell.vx *= damp;
          cell.vy *= damp;
          cell.ox += cell.vx * stepDt * 6;
          cell.oy += cell.vy * stepDt * 6;

          if (
            Math.abs(cell.ox) <= 0.05 &&
            Math.abs(cell.oy) <= 0.05 &&
            Math.abs(cell.vx) <= 0.05 &&
            Math.abs(cell.vy) <= 0.05
          ) {
            cell.ox = 0;
            cell.oy = 0;
            cell.vx = 0;
            cell.vy = 0;
          } else {
            anyDisplaced = true;
            disp = Math.min(1, Math.hypot(cell.ox, cell.oy) / 22);
          }
        } else if (moving) {
          anyDisplaced = true;
          disp = Math.min(1, Math.hypot(cell.ox, cell.oy) / 22);
        }

        const yWave = cell.inside ? breathY * (0.45 + (1 - cell.normY) * 0.55) : 0;
        const drawX = cell.bx + cell.ox;
        const drawY = cell.by + cell.oy + yWave;

        // Volumetric diagonal scan-beam wave
        const scanDist = Math.abs(cell.diag - scanPos);
        const scanHit = Math.max(0, 1 - scanDist / 0.085);

        // Occasional code-bit flicker
        const bitStep = Math.floor(elapsed * cell.flipRate + cell.seed * 20);
        const activeHot = disp > 0.16;

        let nextFill: string;
        let ch: string;

        if (!cell.inside && cell.edge === 0) {
          // Sparse ambient technical studio dots outside silhouette
          const alpha = 0.09 + scanHit * 0.26 + scrollEnergy * 0.14 + disp * 0.55;
          if (alpha < 0.1 && variant === 'mini') continue;
          ch = activeHot
            ? HOT_GLYPHS[(bitStep + cell.glyphIdx) % HOT_GLYPHS.length]
            : BG_GLYPHS[(cell.glyphIdx + (scanHit > 0.35 ? 2 : 0)) % BG_GLYPHS.length];
          if (ch === ' ') continue;

          if (disp > 0.24 || (scanHit > 0.65 && cell.seed > 0.72)) {
            nextFill = VERMILION_LUT[alphaIndex(alpha + 0.15, 0.08, 1, VERMILION_STEPS)];
          } else {
            nextFill = CHALK_LUT[alphaIndex(Math.min(0.45, alpha), 0.08, 1, CHALK_STEPS)];
          }
        } else if (cell.edge >= 0.25) {
          // Luminous backlit silhouette contour (Chalk #F3F1EC + Signal Vermilion #FF5500)
          ch = activeHot
            ? HOT_GLYPHS[(bitStep + cell.glyphIdx) % HOT_GLYPHS.length]
            : RIM_GLYPHS[(bitStep + cell.glyphIdx) % RIM_GLYPHS.length];
          const isVermilion =
            activeHot ||
            (cell.leftRim > 0.42 && Math.sin(elapsed * 2.6 + cell.normY * 9) > 0.35) ||
            (scrollEnergy > 0.35 && cell.seed > 0.48) ||
            scanHit > 0.52;
          const alpha =
            (cell.inside ? 0.78 : 0.34) + cell.edge * 0.32 + rimPulse * 0.14 + scanHit * 0.25 + scrollEnergy * 0.2;
          nextFill = isVermilion
            ? VERMILION_LUT[alphaIndex(alpha, 0.08, 1, VERMILION_STEPS)]
            : CHALK_LUT[alphaIndex(alpha, 0.08, 1, CHALK_STEPS)];
        } else {
          // Layered monochrome code-matrix silhouette interior
          ch = activeHot
            ? HOT_GLYPHS[(bitStep + cell.glyphIdx) % HOT_GLYPHS.length]
            : BODY_GLYPHS[(bitStep + cell.glyphIdx) % BODY_GLYPHS.length];
          const baseAlpha = 0.26 + morphBoost + cell.shade * 0.44 + scanHit * 0.3 + scrollEnergy * 0.24;
          if (activeHot || (scanHit > 0.7 && cell.seed > 0.68)) {
            nextFill = VERMILION_LUT[alphaIndex(baseAlpha + disp * 0.4, 0.08, 1, VERMILION_STEPS)];
          } else {
            const aIdx = alphaIndex(Math.min(0.92, baseAlpha), 0.22, 0.95, MONO_ALPHA_STEPS);
            nextFill = MONO_LUT[cell.brightIdx * MONO_ALPHA_STEPS + aIdx];
          }
        }

        if (nextFill !== lastFill) {
          ctx.fillStyle = nextFill;
          lastFill = nextFill;
        }
        ctx.fillText(ch, drawX, drawY);
      }

      return anyDisplaced;
    };

    const buildGrid = () => {
      // Use layout dimensions (clientWidth/clientHeight) so CSS transform: scale() never shrinks canvas!
      width = Math.max(1, Math.floor(root.clientWidth || root.getBoundingClientRect().width));
      height = Math.max(1, Math.floor(root.clientHeight || root.getBoundingClientRect().height));
      dpr = isCoarse ? 1 : Math.min(window.devicePixelRatio || 1, 1.5);

      canvas.width = Math.floor(width * dpr);
      canvas.height = Math.floor(height * dpr);
      canvas.style.width = `${width}px`;
      canvas.style.height = `${height}px`;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

      const { cols, rows } = gridColsForVariant(width, height);
      const cellW = width / cols;
      const cellH = height / rows;
      fontSize = Math.max(5.5, Math.min(cellW * 1.05, cellH * 0.9));
      fontStr = `500 ${fontSize.toFixed(1)}px var(--font-mono), "JetBrains Mono", ui-monospace, monospace`;

      // Fit 3:4 silhouette proportionally centered inside container
      const targetAspect = 0.75;
      let boxW = width;
      let boxH = height;
      if (width / height > targetAspect) {
        boxH = height * (variant === 'morph' ? 0.96 : 1);
        boxW = boxH * targetAspect;
      } else {
        boxW = width;
        boxH = boxW / targetAspect;
      }
      const offsetX = (width - boxW) * 0.5;
      const offsetY = (height - boxH) * (variant === 'morph' ? 0.5 : 0.58);

      const nextCells: Cell[] = [];
      for (let r = 0; r < rows; r++) {
        for (let c = 0; c < cols; c++) {
          const bx = (c + 0.5) * cellW;
          const by = (r + 0.5) * cellH;
          const u = (bx - offsetX) / boxW;
          const v = (by - offsetY) / boxH;

          const a = sampleMask(maskData, u, v);
          const inside = a > 0.45;
          const aL = sampleMask(maskData, u - 0.032, v);
          const aR = sampleMask(maskData, u + 0.032, v);
          const aU = sampleMask(maskData, u, v - 0.025);
          const aD = sampleMask(maskData, u, v + 0.025);
          const aL2 = sampleMask(maskData, u - 0.068, v);

          let edge = 0;
          if (inside) {
            const diff = (1 - aL) * 1.15 + (1 - aU) * 0.8 + (1 - aR) * 0.65 + (1 - aD) * 0.35;
            edge = Math.min(1, diff * 0.75);
          } else {
            const near = Math.max(aL, aR, aU, aD);
            edge = near > 0.45 ? 0.32 : 0;
          }

          const leftRim = inside ? Math.min(1, (1 - aL) * 0.9 + (1 - aL2) * 0.45) : 0;
          const shade = inside
            ? Math.max(0.12, Math.min(1, (1 - Math.abs(u - 0.32) * 1.65) * 0.85 + 0.15))
            : 0;
          const seed = hashSeed(r * 97 + c * 31 + 7);
          const normY = by / height;

          nextCells.push({
            bx,
            by,
            ox: 0,
            oy: 0,
            vx: 0,
            vy: 0,
            inside,
            edge,
            shade,
            leftRim,
            seed,
            glyphIdx: Math.floor(seed * 100),
            flipRate: 0.4 + seed * 2.2,
            normY,
            diag: (bx / width) * 0.45 + normY * 0.55,
            brightIdx: Math.max(0, Math.min(MONO_BRIGHT_STEPS - 1, Math.round(shade * (MONO_BRIGHT_STEPS - 1)))),
          });
        }
      }
      cells = nextCells;
      if (width > 0 && height > 0) {
        renderFrame(0);
      }
    };

    buildGrid();
    const ro = new ResizeObserver(buildGrid);
    ro.observe(root);

    const io = new IntersectionObserver(
      ([entry]) => {
        isVisible = Boolean(entry?.isIntersecting);
      },
      { threshold: 0.02 },
    );
    io.observe(root);

    const unsubScroll = subscribeScroll(({ velocity }) => {
      if (Math.abs(velocity) > 0.25) {
        scrollEnergyRef.current = Math.min(1, Math.max(scrollEnergyRef.current, Math.abs(velocity) / 28));
      }
    });

    const onPointerMove = (event: PointerEvent) => {
      if (!interactive) return;
      const rect = root.getBoundingClientRect();
      if (rect.width <= 0 || rect.height <= 0) return;
      const scaleX = width / rect.width;
      const scaleY = height / rect.height;
      const x = (event.clientX - rect.left) * scaleX;
      const y = (event.clientY - rect.top) * scaleY;
      const pad = 60;
      if (x >= -pad && x <= width + pad && y >= -pad && y <= height + pad) {
        pointerActive = true;
        pointerX = x;
        pointerY = y;
      } else {
        pointerActive = false;
      }
    };

    const onPointerLeave = () => {
      pointerActive = false;
    };

    const onVisibilityChange = () => {
      isPageActive = !document.hidden;
    };
    document.addEventListener('visibilitychange', onVisibilityChange);

    if (interactive) {
      window.addEventListener('pointermove', onPointerMove, { passive: true });
      document.addEventListener('mouseleave', onPointerLeave);
    }

    const tick = (_time: number, deltaTime: number) => {
      if (!isVisible || !isPageActive || width === 0 || height === 0) return;
      const targetInterval =
        pointerActive || displacedLastFrame || scrollEnergyRef.current > 0.05 ? 1 / 60 : 1 / 30;
      frameAccum += Math.min(0.05, deltaTime / 1000);
      if (frameAccum < targetInterval) return;
      const stepDt = Math.min(0.06, frameAccum);
      frameAccum = 0;

      displacedLastFrame = renderFrame(stepDt);
    };

    if (!reducedMotion) gsap.ticker.add(tick);

    return () => {
      gsap.ticker.remove(tick);
      unsubScroll();
      ro.disconnect();
      io.disconnect();
      document.removeEventListener('visibilitychange', onVisibilityChange);
      if (interactive) {
        window.removeEventListener('pointermove', onPointerMove);
        document.removeEventListener('mouseleave', onPointerLeave);
      }
    };
  }, [interactive, reducedMotion, subscribeScroll, variant]);

  const variantClass = styles[variant];
  const ariaProps = alt
    ? { role: 'img', 'aria-label': alt }
    : { 'aria-hidden': true as const };

  return (
    <div
      ref={rootRef}
      className={`${styles.root} ${variantClass}${className ? ` ${className}` : ''}`}
      {...ariaProps}
    >
      <canvas ref={canvasRef} className={styles.canvas} aria-hidden="true" />
    </div>
  );
}
