'use client';

import { useEffect, useRef, useState } from 'react';
import { gsap } from '@/lib/gsap';
import { usePortfolio } from '@/components/layout/PortfolioProvider';
import styles from './SilkBackground.module.css';

type SilkVariant = 'hero' | 'stack' | 'case';

type SilkBackgroundProps = {
  variant?: SilkVariant;
  paused?: boolean;
  className?: string;
};

const VERT_SRC = `
attribute vec2 a_pos;
void main() {
  gl_Position = vec4(a_pos, 0.0, 1.0);
}
`;

// Asymmetrical diagonal velvet dark-silk ribbon field with slow domain-warped breathing.
// Obsidian folds (~60%) contrasted with diffused charcoal-to-warm-ivory silk highlights.
const FRAG_SRC = `
precision highp float;

uniform vec2 u_res;
uniform float u_time;
uniform vec2 u_mouse;
uniform float u_intensity;
uniform float u_seed;

float hash21(vec2 p) {
  p = fract(p * vec2(123.34, 456.21));
  p += dot(p, p + 45.32);
  return fract(p.x * p.y);
}

float noise(vec2 p) {
  vec2 i = floor(p);
  vec2 f = fract(p);
  f = f * f * (3.0 - 2.0 * f);
  float a = hash21(i);
  float b = hash21(i + vec2(1.0, 0.0));
  float c = hash21(i + vec2(0.0, 1.0));
  float d = hash21(i + vec2(1.0, 1.0));
  return mix(mix(a, b, f.x), mix(c, d, f.x), f.y);
}

float fbm(vec2 p) {
  float v = 0.0;
  float amp = 0.5;
  mat2 rot = mat2(0.80, 0.60, -0.60, 0.80);
  for (int i = 0; i < 4; i++) {
    v += amp * noise(p);
    p = rot * p * 1.92 + vec2(3.1, 1.7);
    amp *= 0.5;
  }
  return v;
}

void main() {
  vec2 uv = gl_FragCoord.xy / u_res.xy;
  float aspect = u_res.x / max(1.0, u_res.y);

  // Subtle damped pointer light shift
  vec2 p = vec2((uv.x - 0.5) * aspect, uv.y - 0.5) - u_mouse * 0.08;
  float t = u_time * 0.085 + u_seed;

  // Domain-warped fluid coordinate flow
  vec2 q = vec2(
    fbm(p * 1.15 + vec2(t * 0.42, -t * 0.25)),
    fbm(p * 1.15 + vec2(4.2 - t * 0.31, 2.7 + t * 0.38))
  );
  vec2 r = vec2(
    fbm(p * 1.05 + q * 1.35 + vec2(1.7 + t * 0.18, 9.2 - t * 0.14)),
    fbm(p * 1.05 + q * 1.35 + vec2(8.3 - t * 0.15, 2.8 + t * 0.22))
  );

  float warp = fbm(p * 0.9 + r * 0.72);

  // Diagonal ribbon axis (top-left/center -> upper-right/middle-right)
  float d1 = p.y - p.x * 0.46 + (warp - 0.5) * 0.56 - 0.18 + sin(t * 0.9) * 0.05;
  float mainRibbon = exp(-d1 * d1 * 6.8) * smoothstep(-0.85 * aspect, 0.55 * aspect, p.x + 0.12);

  // Broad upper-right warm ivory silk glow
  vec2 glowCenter = vec2(0.46 * aspect + sin(t * 0.7) * 0.08, 0.28 + cos(t * 0.55) * 0.06);
  float upperGlow = exp(-dot(p - glowCenter, p - glowCenter) * 2.15);

  // Secondary lower-left soft rising arc
  vec2 arcCenter = vec2(-0.52 * aspect + cos(t * 0.65) * 0.07, -0.38 + sin(t * 0.5) * 0.05);
  float lowerArc = exp(-dot(p - arcCenter, p - arcCenter) * 3.4);

  // Subtle misty lower-right fold highlight
  vec2 mistCenter = vec2(0.5 * aspect + sin(t * 0.45) * 0.06, -0.36 + cos(t * 0.6) * 0.05);
  float lowerMist = exp(-dot(p - mistCenter, p - mistCenter) * 4.2) * (0.45 + 0.55 * warp);

  // Deep diagonal obsidian channel cutting center -> bottom-right
  float ch = p.y + p.x * 0.62 + (q.x - 0.5) * 0.48 + 0.08;
  float darkChannel = 1.0 - 0.78 * exp(-ch * ch * 9.5);

  // Velvet dark fold along middle-left
  vec2 foldCenter = vec2(-0.46 * aspect, 0.04 + sin(t * 0.5) * 0.05);
  float leftFold = 1.0 - 0.68 * exp(-dot(p - foldCenter, p - foldCenter) * 3.8);

  // Compose smooth luminance field
  float lum = (mainRibbon * 0.78 + upperGlow * 0.52 + lowerArc * 0.46 + lowerMist * 0.28 + (warp - 0.38) * 0.18);
  lum *= darkChannel * leftFold;
  lum = clamp(lum, 0.0, 1.0);
  lum = smoothstep(0.03, 0.96, lum);

  // Calm monochrome palette: Obsidian -> cool slate charcoal -> warm stone-ivory
  vec3 colObsidian = vec3(0.028, 0.028, 0.035);
  vec3 colSlate    = vec3(0.165, 0.168, 0.188);
  vec3 colIvory    = vec3(0.845, 0.822, 0.778);

  vec3 col = mix(colObsidian, colSlate, smoothstep(0.0, 0.52, lum));
  col = mix(col, colIvory, pow(smoothstep(0.26, 1.0, lum), 1.45));

  // Scale by section intensity (keep dark sections readable & restrained)
  col = mix(vec3(0.031, 0.031, 0.039), col, u_intensity);

  // Soft top vignette so top utility links always stay crisp & accessible
  float topVignette = mix(0.58, 1.0, smoothstep(1.0, 0.72, uv.y));
  col *= topVignette;

  // Ordered micro-dither to prevent 8-bit gradient banding
  float dither = (hash21(gl_FragCoord.xy + fract(u_time) * 13.7) - 0.5) * (1.2 / 255.0);
  col += dither;

  gl_FragColor = vec4(clamp(col, 0.0, 1.0), 1.0);
}
`;

const DECORATIVE_INTENSITY = 0.72;
const LABEL_CONTRAST_SAFE_INTENSITY = { stack: 0.38, case: 0.15 };

const VARIANT_CONFIG: Record<SilkVariant, { intensity: number; seed: number }> = {
  hero: { intensity: DECORATIVE_INTENSITY, seed: 0.0 },
  stack: { intensity: LABEL_CONTRAST_SAFE_INTENSITY.stack, seed: 4.3 },
  case: { intensity: LABEL_CONTRAST_SAFE_INTENSITY.case, seed: 9.1 },
};

function compileShader(gl: WebGLRenderingContext, type: number, src: string): WebGLShader | null {
  const shader = gl.createShader(type);
  if (!shader) return null;
  gl.shaderSource(shader, src);
  gl.compileShader(shader);
  if (!gl.getShaderParameter(shader, gl.COMPILE_STATUS)) {
    gl.deleteShader(shader);
    return null;
  }
  return shader;
}

export function SilkBackground({ variant = 'hero', paused = false, className }: SilkBackgroundProps) {
  const { reducedMotion } = usePortfolio();
  const rootRef = useRef<HTMLDivElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const pausedRef = useRef(paused);
  const [useFallback, setUseFallback] = useState(false);

  useEffect(() => {
    pausedRef.current = paused || reducedMotion;
  }, [paused, reducedMotion]);

  useEffect(() => {
    const root = rootRef.current;
    const canvas = canvasRef.current;
    if (!root || !canvas) return;

    const gl = canvas.getContext('webgl', {
      alpha: false,
      antialias: false,
      depth: false,
      stencil: false,
      powerPreference: 'low-power',
      preserveDrawingBuffer: false,
    });

    if (!gl) {
      setUseFallback(true);
      return;
    }

    const vert = compileShader(gl, gl.VERTEX_SHADER, VERT_SRC);
    const frag = compileShader(gl, gl.FRAGMENT_SHADER, FRAG_SRC);
    if (!vert || !frag) {
      if (vert) gl.deleteShader(vert);
      if (frag) gl.deleteShader(frag);
      setUseFallback(true);
      return;
    }

    const program = gl.createProgram();
    if (!program) {
      gl.deleteShader(vert);
      gl.deleteShader(frag);
      setUseFallback(true);
      return;
    }

    gl.attachShader(program, vert);
    gl.attachShader(program, frag);
    gl.linkProgram(program);

    if (!gl.getProgramParameter(program, gl.LINK_STATUS)) {
      gl.deleteProgram(program);
      gl.deleteShader(vert);
      gl.deleteShader(frag);
      setUseFallback(true);
      return;
    }

    gl.useProgram(program);

    const buf = gl.createBuffer();
    gl.bindBuffer(gl.ARRAY_BUFFER, buf);
    gl.bufferData(
      gl.ARRAY_BUFFER,
      new Float32Array([-1, -1, 1, -1, -1, 1, -1, 1, 1, -1, 1, 1]),
      gl.STATIC_DRAW,
    );

    const posLoc = gl.getAttribLocation(program, 'a_pos');
    gl.enableVertexAttribArray(posLoc);
    gl.vertexAttribPointer(posLoc, 2, gl.FLOAT, false, 0, 0);

    const uRes = gl.getUniformLocation(program, 'u_res');
    const uTime = gl.getUniformLocation(program, 'u_time');
    const uMouse = gl.getUniformLocation(program, 'u_mouse');
    const uIntensity = gl.getUniformLocation(program, 'u_intensity');
    const uSeed = gl.getUniformLocation(program, 'u_seed');

    const cfg = VARIANT_CONFIG[variant];
    gl.uniform1f(uIntensity, cfg.intensity);
    gl.uniform1f(uSeed, cfg.seed);

    const fine = window.matchMedia('(hover: hover) and (pointer: fine)').matches;

    let width = 1;
    let height = 1;
    let adaptiveMul = 1;
    let downscaled = false;
    let slowFrames = 0;
    let warmupElapsed = 0;
    let frameAccum = 0;
    const FRAME_INTERVAL = 1 / 36;
    let isVisible = true;
    let isPageActive = !document.hidden;
    let contextLost = false;
    let elapsed = 0;
    const mouseTarget = { x: 0, y: 0 };
    const mouseCurrent = { x: 0, y: 0 };

    const onContextLost = (event: Event) => {
      event.preventDefault();
      contextLost = true;
      setUseFallback(true);
    };

    const onContextRestored = () => {
      contextLost = false;
      setUseFallback(false);
    };

    const onVisibilityChange = () => {
      isPageActive = !document.hidden;
      if (isPageActive) {
        warmupElapsed = 0;
        slowFrames = 0;
      }
    };

    canvas.addEventListener('webglcontextlost', onContextLost);
    canvas.addEventListener('webglcontextrestored', onContextRestored);
    document.addEventListener('visibilitychange', onVisibilityChange);

    const resize = () => {
      const rw = Math.max(1, Math.floor(root.clientWidth || window.innerWidth));
      const rh = Math.max(1, Math.floor(root.clientHeight || window.innerHeight));
      const baseScale = fine
        ? Math.min(window.devicePixelRatio || 1, 1.5) * 0.75
        : 0.55;
      const scale = baseScale * adaptiveMul;
      width = Math.max(1, Math.floor(rw * scale));
      height = Math.max(1, Math.floor(rh * scale));
      canvas.width = width;
      canvas.height = height;
      gl.viewport(0, 0, width, height);
      gl.uniform2f(uRes, width, height);
    };

    resize();
    const ro = new ResizeObserver(() => {
      resize();
      renderFrame(); // resizing clears the canvas, and a paused shader never redraws it
    });
    ro.observe(root);

    const io = new IntersectionObserver(
      ([entry]) => {
        isVisible = Boolean(entry?.isIntersecting);
      },
      { threshold: 0.01 },
    );
    io.observe(root);

    const onPointerMove = (event: PointerEvent) => {
      mouseTarget.x = (event.clientX / window.innerWidth) * 2 - 1;
      mouseTarget.y = -((event.clientY / window.innerHeight) * 2 - 1);
    };

    if (fine) {
      window.addEventListener('pointermove', onPointerMove, { passive: true });
    }

    const renderFrame = () => {
      if (contextLost) return;
      gl.uniform1f(uTime, elapsed);
      gl.uniform2f(uMouse, mouseCurrent.x, mouseCurrent.y);
      gl.drawArrays(gl.TRIANGLES, 0, 6);
    };

    renderFrame();

    const tick = (_time: number, deltaTime: number) => {
      if (!isVisible || !isPageActive || contextLost || pausedRef.current) {
        slowFrames = 0;
        return;
      }

      warmupElapsed += deltaTime / 1000;
      if (warmupElapsed > 1.5 && !downscaled) {
        if (deltaTime > 38) {
          slowFrames += 1;
          if (slowFrames >= 12) {
            downscaled = true;
            adaptiveMul = 0.62;
            slowFrames = 0;
            resize();
          }
        } else {
          slowFrames = Math.max(0, slowFrames - 1);
        }
      }

      frameAccum += Math.min(0.05, deltaTime / 1000);
      if (frameAccum < FRAME_INTERVAL) return;
      const stepDt = Math.min(0.08, frameAccum);
      frameAccum = 0;

      elapsed += stepDt;
      mouseCurrent.x += (mouseTarget.x - mouseCurrent.x) * Math.min(1, stepDt * 1.8);
      mouseCurrent.y += (mouseTarget.y - mouseCurrent.y) * Math.min(1, stepDt * 1.8);
      renderFrame();
    };

    gsap.ticker.add(tick);

    return () => {
      gsap.ticker.remove(tick);
      ro.disconnect();
      io.disconnect();
      canvas.removeEventListener('webglcontextlost', onContextLost);
      canvas.removeEventListener('webglcontextrestored', onContextRestored);
      document.removeEventListener('visibilitychange', onVisibilityChange);
      if (fine) window.removeEventListener('pointermove', onPointerMove);
      if (buf) gl.deleteBuffer(buf);
      gl.deleteProgram(program);
      gl.deleteShader(vert);
      gl.deleteShader(frag);
    };
  }, [variant]);

  const fallbackVariantClass =
    variant === 'stack' ? styles.stackFallback : variant === 'case' ? styles.caseFallback : '';

  return (
    <div
      ref={rootRef}
      className={`${styles.root}${className ? ` ${className}` : ''}`}
      data-silk-paused={paused ? 'true' : 'false'}
      aria-hidden="true"
    >
      {useFallback ? (
        <div className={`${styles.fallback} ${fallbackVariantClass}`} />
      ) : (
        <canvas ref={canvasRef} className={styles.canvas} />
      )}
    </div>
  );
}
