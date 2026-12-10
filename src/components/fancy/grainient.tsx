//source: https://reactbits.dev/backgrounds/grainient
"use client";
import { useEffect, useRef } from "react";
import type { CSSProperties, HTMLAttributes } from "react";

import { cn } from "@/lib/utils";

type GrainientType = "linear" | "radial";

interface Settings {
  colors: string[];
  type: number;
  angle: number;
  bands: number;
  speed: number;
  flow: number;
  scale: number;
  softness: number;
  silk: number;
  grainAmount: number;
  grainSize: number;
  grainAnimated: boolean;
  contrast: number;
  saturation: number;
  variation: number;
  interactive: boolean;
  stir: number;
  clickSwirl: boolean;
  intro: boolean;
  lightMode: boolean;
  dpr?: number;
}

interface StirSample {
  x: number;
  y: number;
  velocityX: number;
  velocityY: number;
  age: number;
  grow: number;
  isDone: boolean;
}

interface Twirl {
  x: number;
  y: number;
  age: number;
  direction: number;
}

interface LinkedProgram {
  program: WebGLProgram;
  uniforms: Record<string, WebGLUniformLocation | null>;
}

const MAX_COLORS = 8;
const MAX_STIRS = 24;
const MAX_TWIRLS = 4;
const STIR_LIFE = 1.3;
const STIR_STEP = 0.06;
const TWIRL_LIFE = 2.6;
const INTRO_SECONDS = 1.6;
const DEFAULT_COLORS = ["#120f17", "#2a0f0a", "#9a3412", "#f97316", "#fed7aa"];
const TYPE_INDEXES = { linear: 0, radial: 1 } as const satisfies Record<
  GrainientType,
  number
>;
const LIFT = 0.2;
const WHITE_OKLAB = [1, 0, 0];

const VERTEX_SHADER_SOURCE = `#version 300 es
out vec2 vUv;
void main() {
  vec2 p = vec2(float((gl_VertexID << 1) & 2), float(gl_VertexID & 2));
  vUv = p;
  gl_Position = vec4(p * 2.0 - 1.0, 0.0, 1.0);
}`;

const FIELD_SHADER_SOURCE = `#version 300 es
precision highp float;
precision highp int;
uniform float uAspect;
uniform float uTime;
uniform vec3 uRamp[8];
uniform int uCount;
uniform int uType;
uniform vec2 uDir;
uniform float uExtent;
uniform float uBands;
uniform float uSoftness;
uniform float uFlow;
uniform float uScale;
uniform float uSilk;
uniform vec4 uStir[24];
uniform float uStirWeight[24];
uniform vec4 uTwirl[4];
uniform vec2 uSeed;
uniform float uContrast;
uniform float uSaturation;
uniform float uSettle;
uniform float uReveal;
in vec2 vUv;
out vec4 outColor;

vec2 hash2(vec2 p) {
  vec3 q = fract(vec3(p.xyx) * vec3(0.1031, 0.103, 0.0973));
  q += dot(q, q.yzx + 33.33);
  return fract((q.xx + q.yz) * q.zy) * 2.0 - 1.0;
}

float noise(vec2 p) {
  vec2 i = floor(p);
  vec2 f = fract(p);
  vec2 u = f * f * f * (f * (f * 6.0 - 15.0) + 10.0);
  float a = dot(hash2(i), f);
  float b = dot(hash2(i + vec2(1.0, 0.0)), f - vec2(1.0, 0.0));
  float c = dot(hash2(i + vec2(0.0, 1.0)), f - vec2(0.0, 1.0));
  float d = dot(hash2(i + vec2(1.0, 1.0)), f - vec2(1.0, 1.0));
  return 0.5 + 0.5 * mix(mix(a, b, u.x), mix(c, d, u.x), u.y);
}

vec2 drift(vec2 p, float t) {
  vec2 w1 = vec2(
    noise(p * 0.85 + vec2(t * 0.11, t * 0.07)),
    noise(p * 0.85 + vec2(4.1, 1.7) - vec2(t * 0.08, t * 0.12))
  );
  vec2 w2 = vec2(
    noise(p * 1.55 + w1 * 1.8 + vec2(1.3, 7.1) + t * 0.05),
    noise(p * 1.55 + w1 * 1.8 + vec2(6.4, 2.2) - t * 0.06)
  );
  return (w1 - 0.5) * 1.1 + (w2 - 0.5) * 0.55;
}

vec2 warp(vec2 p) {
  vec2 q = p / uScale;
  if (uType == 1) {
    float turn = uTime * 0.35;
    q = mat2(cos(turn), sin(turn), -sin(turn), cos(turn)) * q;
  } else {
    q += vec2(-uDir.y, uDir.x) * uTime * 0.45;
  }
  return p + drift(q + uSeed, uTime) * uFlow * uScale * uSettle;
}

float coord(vec2 p) {
  vec2 w = warp(p);
  return uType == 1 ? 1.0 - length(w) * 1.1 : dot(w, uDir) / uExtent + 0.5;
}

vec3 labToRgb(vec3 lab) {
  float l = lab.x + 0.3963377774 * lab.y + 0.2158037573 * lab.z;
  float m = lab.x - 0.1055613458 * lab.y - 0.0638541728 * lab.z;
  float s = lab.x - 0.0894841775 * lab.y - 1.2914855480 * lab.z;
  l = l * l * l;
  m = m * m * m;
  s = s * s * s;
  return vec3(
    4.0767416621 * l - 3.3077115913 * m + 0.2309699292 * s,
    -1.2684380046 * l + 2.6097574011 * m - 0.3413193965 * s,
    -0.0041960863 * l - 0.7034186147 * m + 1.7076147010 * s
  );
}

vec3 encode(vec3 c) {
  c = clamp(c, 0.0, 1.0);
  return mix(c * 12.92, 1.055 * pow(c, vec3(1.0 / 2.4)) - 0.055, step(0.0031308, c));
}

void main() {
  vec2 p = (vUv - 0.5) * vec2(uAspect, 1.0);
  for (int i = 0; i < 24; i++) {
    float w = uStirWeight[i];
    if (w <= 0.0) continue;
    vec2 d = p - uStir[i].xy;
    p -= uStir[i].zw * w * exp(-dot(d, d) / 0.045);
  }
  for (int i = 0; i < 4; i++) {
    float angle = uTwirl[i].z;
    if (angle == 0.0) continue;
    vec2 d = p - uTwirl[i].xy;
    float a = angle * exp(-dot(d, d) / (uTwirl[i].w * uTwirl[i].w));
    float c = cos(a);
    float s = sin(a);
    p = uTwirl[i].xy + mat2(c, -s, s, c) * d;
  }
  float raw = coord(p);
  float s = raw;
  if (uBands > 1.0) {
    s *= uBands;
    float cycle = floor(s);
    s = fract(s);
    if (mod(cycle, 2.0) > 0.5) s = 1.0 - s;
  }
  s = clamp(s, 0.0, 1.0);
  float scaled = s * float(uCount - 1);
  int index = int(min(floor(scaled), float(uCount - 2)));
  float f = scaled - float(index);
  float edge = max(uSoftness * 0.5, fwidth(scaled) * 0.75);
  float shaped = smoothstep(0.5 - edge, 0.5 + edge, f);
  vec3 from = uRamp[0];
  vec3 to = uRamp[1];
  for (int i = 0; i < 7; i++) {
    if (i == index) {
      from = uRamp[i];
      to = uRamp[i + 1];
    }
  }
  vec3 lab = mix(from, to, shaped);
  if (uSilk > 0.0) {
    vec2 grad = vec2(coord(p + vec2(0.004, 0.0)) - raw, coord(p + vec2(0.0, 0.004)) - raw) / 0.004;
    vec2 slope = grad * sin(3.14159265 * clamp(raw, 0.0, 1.0) * uBands) * uSilk * 4.0;
    vec3 normal = normalize(vec3(-slope, 1.0));
    vec3 light = normalize(vec3(-uDir.y, uDir.x, 1.2));
    float diffuse = dot(normal, light) - light.z;
    lab = uRamp[0] + (lab - uRamp[0]) * (1.0 + (diffuse * 0.35 + max(diffuse, 0.0) * diffuse * 0.6) * uSilk);
  }
  lab = mix(uRamp[0], lab, smoothstep(0.0, 1.0, uReveal * 1.5 - length(vUv - 0.5) * 0.6));
  lab.x = (lab.x - 0.55) * uContrast + 0.55;
  lab.yz *= uSaturation;
  outColor = vec4(encode(labToRgb(lab)), 1.0);
}`;

const COMPOSITE_SHADER_SOURCE = `#version 300 es
precision highp float;
uniform sampler2D uField;
uniform float uGrain;
uniform float uGrainSize;
uniform float uFrame;
in vec2 vUv;
out vec4 outColor;

float hash(vec2 p) {
  vec3 q = fract(vec3(p.xyx) * 0.1031);
  q += dot(q, q.yzx + 33.33);
  return fract((q.x + q.y) * q.z);
}

float clump(vec2 p) {
  vec2 i = floor(p);
  vec2 f = fract(p);
  vec2 u = f * f * (3.0 - 2.0 * f);
  return mix(mix(hash(i), hash(i + vec2(1.0, 0.0)), u.x), mix(hash(i + vec2(0.0, 1.0)), hash(i + vec2(1.0, 1.0)), u.x), u.y);
}

void main() {
  vec3 color = texture(uField, vUv).rgb;
  vec2 pixel = gl_FragCoord.xy + uFrame * vec2(17.0, 59.0);
  float fine = hash(pixel) + hash(pixel + 7.13) - 1.0;
  float coarse = (clump(pixel / max(uGrainSize, 1.0)) - 0.5) * 2.0;
  float grain = mix(fine, coarse, clamp(uGrainSize - 1.0, 0.0, 1.0) * 0.8);
  float luma = dot(color, vec3(0.2126, 0.7152, 0.0722));
  color += grain * uGrain * (0.45 + 2.2 * luma * (1.0 - luma));
  outColor = vec4(clamp(color, 0.0, 1.0), 1.0);
}`;

function clampValue(value: number, min: number, max: number) {
  return Math.min(max, Math.max(min, value));
}

function getLinearChannel(value: number) {
  return value <= 0.040_45 ? value / 12.92 : ((value + 0.055) / 1.055) ** 2.4;
}

function getOklab([red, green, blue]: number[]): number[] {
  const linearRed = getLinearChannel(red);
  const linearGreen = getLinearChannel(green);
  const linearBlue = getLinearChannel(blue);
  const long = Math.cbrt(
    0.412_221_470_8 * linearRed +
      0.536_332_536_3 * linearGreen +
      0.051_445_992_9 * linearBlue,
  );
  const medium = Math.cbrt(
    0.211_903_498_2 * linearRed +
      0.680_699_545_1 * linearGreen +
      0.107_396_956_6 * linearBlue,
  );
  const short = Math.cbrt(
    0.088_302_461_9 * linearRed +
      0.281_718_837_6 * linearGreen +
      0.629_978_700_5 * linearBlue,
  );
  return [
    0.210_454_255_3 * long + 0.793_617_785 * medium - 0.004_072_046_8 * short,
    1.977_998_495_1 * long - 2.428_592_205 * medium + 0.450_593_709_9 * short,
    0.025_904_037_1 * long + 0.782_771_766_2 * medium - 0.808_675_766 * short,
  ];
}

function compileShader(
  gl: WebGL2RenderingContext,
  type: number,
  source: string,
) {
  const shader = gl.createShader(type);
  if (shader === null) {
    return null;
  }
  gl.shaderSource(shader, source);
  gl.compileShader(shader);
  if (gl.getShaderParameter(shader, gl.COMPILE_STATUS) === true) {
    return shader;
  }
  gl.deleteShader(shader);
  return null;
}

function linkProgram(
  gl: WebGL2RenderingContext,
  fragmentSource: string,
): LinkedProgram | null {
  const vertexShader = compileShader(
    gl,
    gl.VERTEX_SHADER,
    VERTEX_SHADER_SOURCE,
  );
  const fragmentShader = compileShader(gl, gl.FRAGMENT_SHADER, fragmentSource);
  const program = gl.createProgram();
  if (vertexShader === null || fragmentShader === null) {
    return null;
  }
  gl.attachShader(program, vertexShader);
  gl.attachShader(program, fragmentShader);
  gl.linkProgram(program);
  gl.deleteShader(vertexShader);
  gl.deleteShader(fragmentShader);
  if (gl.getProgramParameter(program, gl.LINK_STATUS) !== true) {
    gl.deleteProgram(program);
    return null;
  }
  const uniforms: Record<string, WebGLUniformLocation | null> = {};
  const uniformCount = gl.getProgramParameter(
    program,
    gl.ACTIVE_UNIFORMS,
  ) as number;
  for (let index = 0; index < uniformCount; index++) {
    const info = gl.getActiveUniform(program, index);
    if (info === null) {
      continue;
    }
    const name = info.name.replace(/\[0\]$/, "");
    uniforms[name] = gl.getUniformLocation(program, name);
  }
  return { program, uniforms };
}

export function Grainient({
  colors = DEFAULT_COLORS,
  type = "linear",
  angle = 55,
  bands = 1,
  speed = 1,
  flow = 0.8,
  scale = 1,
  softness = 1,
  silk = 0.35,
  grainAmount = 0.08,
  grainSize = 1.2,
  grainAnimated = true,
  contrast = 1,
  saturation = 1,
  variation = 0,
  interactive = true,
  stir = 1,
  clickSwirl = true,
  intro = true,
  lightMode = false,
  dpr,
  className,
  style,
  ...props
}: Omit<HTMLAttributes<HTMLDivElement>, "style"> & {
  colors?: string[];
  type?: GrainientType;
  angle?: number;
  bands?: number;
  speed?: number;
  flow?: number;
  scale?: number;
  softness?: number;
  silk?: number;
  grainAmount?: number;
  grainSize?: number;
  grainAnimated?: boolean;
  contrast?: number;
  saturation?: number;
  variation?: number;
  interactive?: boolean;
  stir?: number;
  clickSwirl?: boolean;
  intro?: boolean;
  lightMode?: boolean;
  dpr?: number;
  style?: CSSProperties;
}) {
  const containerRef = useRef<HTMLDivElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const wakeRef = useRef<(() => void) | null>(null);
  const palette = (colors.length > 0 ? colors : DEFAULT_COLORS).slice(
    0,
    MAX_COLORS,
  );
  const settings: Settings = {
    colors: palette.length > 1 ? palette : [palette[0], palette[0]],
    type: TYPE_INDEXES[type],
    angle,
    bands: clampValue(bands, 1, 8),
    speed: Math.max(0, speed),
    flow: clampValue(flow, 0, 3),
    scale: clampValue(scale, 0.25, 3),
    softness: clampValue(softness, 0, 1),
    silk: clampValue(silk, 0, 1),
    grainAmount: clampValue(grainAmount, 0, 0.5),
    grainSize: clampValue(grainSize, 0.5, 4),
    grainAnimated,
    contrast: clampValue(contrast, 0.2, 2),
    saturation: clampValue(saturation, 0, 2),
    variation: Math.max(0, variation),
    interactive,
    stir: clampValue(stir, 0, 2),
    clickSwirl,
    intro,
    lightMode,
    dpr,
  };
  const settingsRef = useRef(settings);

  useEffect(() => {
    settingsRef.current = settings;
    wakeRef.current?.();
  });

  useEffect(() => {
    const container = containerRef.current;
    const canvas = canvasRef.current;
    const gl = canvas?.getContext("webgl2", {
      alpha: false,
      antialias: false,
      depth: false,
      stencil: false,
    });
    if (
      container === null ||
      canvas === null ||
      gl === null ||
      gl === undefined
    ) {
      return;
    }

    const fieldProgram = linkProgram(gl, FIELD_SHADER_SOURCE);
    const compositeProgram = linkProgram(gl, COMPOSITE_SHADER_SOURCE);
    if (fieldProgram === null || compositeProgram === null) {
      return;
    }
    const fieldUniforms = fieldProgram.uniforms;
    const compositeUniforms = compositeProgram.uniforms;
    const vertexArray = gl.createVertexArray();
    const fieldTexture = gl.createTexture();
    gl.bindTexture(gl.TEXTURE_2D, fieldTexture);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
    const fieldFramebuffer = gl.createFramebuffer();
    const fieldSize = { width: 0, height: 0 };

    const colorProbe = document
      .createElement("canvas")
      .getContext("2d", { willReadFrequently: true });
    const rgbCache = new Map<string, number[]>();
    const getRgb = (color: string): number[] => {
      const cachedRgb = rgbCache.get(color);
      if (cachedRgb !== undefined) {
        return cachedRgb;
      }
      let rgb = [0, 0, 0];
      if (colorProbe !== null) {
        colorProbe.clearRect(0, 0, 1, 1);
        colorProbe.fillStyle = "#000000";
        colorProbe.fillStyle = color;
        colorProbe.fillRect(0, 0, 1, 1);
        const [red, green, blue] = colorProbe.getImageData(0, 0, 1, 1).data;
        rgb = [red / 255, green / 255, blue / 255];
      }
      rgbCache.set(color, rgb);
      return rgb;
    };

    const isReducedMotion = window.matchMedia(
      "(prefers-reduced-motion: reduce)",
    ).matches;
    const view = { width: 1, height: 1, ratio: 1 };
    const ramp = new Float32Array(MAX_COLORS * 3);
    const stirs = new Float32Array(MAX_STIRS * 4);
    const stirWeights = new Float32Array(MAX_STIRS);
    const twirls = new Float32Array(MAX_TWIRLS * 4);
    const trail: StirSample[] = [];
    const spins: Twirl[] = [];
    const pointer = {
      x: 0.5,
      y: 0.5,
      smoothX: 0.5,
      smoothY: 0.5,
      velocityX: 0,
      isInside: false,
      isFresh: true,
    };
    let paletteKey = "";
    let time = 0;
    let introClock = settingsRef.current.intro && !isReducedMotion ? 0 : 1;
    let frameSeed = 0;
    let grainClock = 0;
    let animationFrameId = 0;
    let lastFrameTime = 0;
    let isVisible = true;

    const syncPalette = () => {
      const { colors: currentColors, lightMode: isLightMode } =
        settingsRef.current;
      const key = `${currentColors.join(",")}|${String(isLightMode)}`;
      if (key === paletteKey) {
        return;
      }
      paletteKey = key;
      const labs = currentColors.map((color) => getOklab(getRgb(color)));
      if (!isLightMode) {
        for (const [index, lab] of labs.entries()) {
          ramp.set(lab, index * 3);
        }
        return;
      }
      const baseLightness = labs[0][0];
      const isBlank = labs.map(
        ([lightness]) => Math.abs(lightness - baseLightness) < 0.1,
      );
      const tints = labs.filter((_, index) => !isBlank[index]).toReversed();
      for (const [index] of labs.entries()) {
        const [lightness, greenRed, blueYellow] = isBlank[index]
          ? WHITE_OKLAB
          : (tints.shift() ?? WHITE_OKLAB);
        ramp.set(
          [
            lightness + (1 - lightness) * LIFT,
            greenRed * (1 - LIFT),
            blueYellow * (1 - LIFT),
          ],
          index * 3,
        );
      }
    };

    const draw = () => {
      const currentSettings = settingsRef.current;
      const aspect = view.width / view.height;
      syncPalette();
      gl.bindVertexArray(vertexArray);
      gl.disable(gl.BLEND);
      gl.bindFramebuffer(gl.FRAMEBUFFER, fieldFramebuffer);
      gl.viewport(0, 0, fieldSize.width, fieldSize.height);
      gl.useProgram(fieldProgram.program);
      gl.uniform1f(fieldUniforms.uAspect, aspect);
      gl.uniform1f(fieldUniforms.uTime, time);
      gl.uniform3fv(fieldUniforms.uRamp, ramp);
      gl.uniform1i(fieldUniforms.uCount, currentSettings.colors.length);
      const radians = (currentSettings.angle * Math.PI) / 180;
      gl.uniform1i(fieldUniforms.uType, currentSettings.type);
      gl.uniform2f(fieldUniforms.uDir, Math.sin(radians), Math.cos(radians));
      gl.uniform1f(
        fieldUniforms.uExtent,
        aspect * Math.abs(Math.sin(radians)) + Math.abs(Math.cos(radians)),
      );
      gl.uniform1f(fieldUniforms.uBands, currentSettings.bands);
      gl.uniform1f(fieldUniforms.uSoftness, currentSettings.softness);
      gl.uniform1f(fieldUniforms.uFlow, currentSettings.flow);
      gl.uniform1f(fieldUniforms.uScale, currentSettings.scale);
      gl.uniform1f(fieldUniforms.uSilk, currentSettings.silk);
      gl.uniform4fv(fieldUniforms.uStir, stirs);
      gl.uniform1fv(fieldUniforms.uStirWeight, stirWeights);
      gl.uniform4fv(fieldUniforms.uTwirl, twirls);
      gl.uniform2f(
        fieldUniforms.uSeed,
        currentSettings.variation * 3.17,
        currentSettings.variation * 1.91,
      );
      gl.uniform1f(fieldUniforms.uContrast, currentSettings.contrast);
      gl.uniform1f(fieldUniforms.uSaturation, currentSettings.saturation);
      gl.uniform1f(
        fieldUniforms.uSettle,
        introClock * introClock * (3 - 2 * introClock),
      );
      gl.uniform1f(fieldUniforms.uReveal, introClock);
      gl.drawArrays(gl.TRIANGLES, 0, 3);
      gl.bindFramebuffer(gl.FRAMEBUFFER, null);
      gl.viewport(0, 0, canvas.width, canvas.height);
      gl.useProgram(compositeProgram.program);
      gl.activeTexture(gl.TEXTURE0);
      gl.bindTexture(gl.TEXTURE_2D, fieldTexture);
      gl.uniform1i(compositeUniforms.uField, 0);
      gl.uniform1f(compositeUniforms.uGrain, currentSettings.grainAmount);
      gl.uniform1f(
        compositeUniforms.uGrainSize,
        currentSettings.grainSize * view.ratio,
      );
      gl.uniform1f(compositeUniforms.uFrame, frameSeed);
      gl.drawArrays(gl.TRIANGLES, 0, 3);
    };

    const updateTouches = (deltaSeconds: number, aspect: number) => {
      const currentSettings = settingsRef.current;
      const follow = 1 - Math.exp(-deltaSeconds / 0.06);
      const previousX = pointer.smoothX;
      const previousY = pointer.smoothY;
      pointer.smoothX += (pointer.x - pointer.smoothX) * follow;
      pointer.smoothY += (pointer.y - pointer.smoothY) * follow;
      const velocityX = ((pointer.smoothX - previousX) / deltaSeconds) * aspect;
      const velocityY = (pointer.smoothY - previousY) / deltaSeconds;
      pointer.velocityX = velocityX;
      const head = trail.at(0);
      for (const sample of trail) {
        if (sample.isDone) {
          sample.age += deltaSeconds;
        }
      }
      if (
        currentSettings.interactive &&
        pointer.isInside &&
        Math.hypot(velocityX, velocityY) > 0.02 &&
        !isReducedMotion
      ) {
        if (head === undefined || head.isDone) {
          trail.unshift({
            x: 0,
            y: 0,
            velocityX: 0,
            velocityY: 0,
            age: 0,
            grow: 0,
            isDone: false,
          });
          if (trail.length > MAX_STIRS) {
            trail.pop();
          }
        }
        const liveSample = trail[0];
        liveSample.x = (pointer.smoothX - 0.5) * aspect;
        liveSample.y = pointer.smoothY - 0.5;
        liveSample.velocityX = velocityX;
        liveSample.velocityY = velocityY;
        liveSample.grow = Math.min(
          1,
          liveSample.grow + deltaSeconds / STIR_STEP,
        );
        liveSample.isDone = liveSample.grow >= 1;
      } else if (head !== undefined) {
        head.isDone = true;
      }
      while ((trail.at(-1)?.age ?? 0) > STIR_LIFE) {
        trail.pop();
      }
      for (let index = 0; index < MAX_STIRS; index++) {
        const sample = trail.at(index);
        if (sample === undefined) {
          stirWeights[index] = 0;
          continue;
        }
        const fade = 1 - sample.age / STIR_LIFE;
        const cap = Math.min(
          1,
          2.2 / Math.max(Math.hypot(sample.velocityX, sample.velocityY), 0.001),
        );
        stirs.set(
          [sample.x, sample.y, sample.velocityX * cap, sample.velocityY * cap],
          index * 4,
        );
        stirWeights[index] =
          fade * fade * sample.grow * currentSettings.stir * 0.05;
      }
      for (const spin of spins) {
        spin.age += deltaSeconds;
      }
      while ((spins.at(-1)?.age ?? 0) > TWIRL_LIFE) {
        spins.pop();
      }
      for (let index = 0; index < MAX_TWIRLS; index++) {
        const spin = spins.at(index);
        if (spin === undefined) {
          twirls[index * 4 + 2] = 0;
          continue;
        }
        const progress = spin.age / TWIRL_LIFE;
        const envelope =
          Math.min(1, spin.age / 0.18) * (1 - progress) * (1 - progress);
        twirls.set(
          [
            spin.x,
            spin.y,
            spin.direction * 2.4 * envelope,
            0.16 + 0.1 * Math.min(1, spin.age / 0.5),
          ],
          index * 4,
        );
      }
    };

    const renderFrame = (now: number) => {
      animationFrameId = 0;
      if (!isVisible || document.hidden) {
        return;
      }
      const currentSettings = settingsRef.current;
      const deltaSeconds =
        lastFrameTime === 0
          ? 1 / 60
          : clampValue((now - lastFrameTime) / 1000, 0.001, 0.05);
      lastFrameTime = now;
      if (!isReducedMotion) {
        time += deltaSeconds * currentSettings.speed * 0.16;
      }
      if (introClock < 1) {
        introClock = Math.min(1, introClock + deltaSeconds / INTRO_SECONDS);
      }
      grainClock += deltaSeconds;
      if (
        currentSettings.grainAnimated &&
        !isReducedMotion &&
        grainClock > 1 / 24
      ) {
        grainClock = 0;
        frameSeed = (frameSeed + 1) % 97;
      }
      updateTouches(deltaSeconds, view.width / view.height);
      draw();
      const isBusy =
        (!isReducedMotion &&
          (currentSettings.speed > 0 || currentSettings.grainAnimated)) ||
        introClock < 1 ||
        trail.length > 0 ||
        spins.length > 0;
      if (isBusy) {
        animationFrameId = requestAnimationFrame(renderFrame);
      } else {
        lastFrameTime = 0;
      }
    };

    const wake = () => {
      if (animationFrameId === 0 && isVisible && !document.hidden) {
        animationFrameId = requestAnimationFrame(renderFrame);
      }
    };

    const resize = () => {
      const currentSettings = settingsRef.current;
      view.width = Math.max(1, container.clientWidth);
      view.height = Math.max(1, container.clientHeight);
      view.ratio = Math.min(currentSettings.dpr ?? window.devicePixelRatio, 2);
      canvas.width = Math.max(1, Math.round(view.width * view.ratio));
      canvas.height = Math.max(1, Math.round(view.height * view.ratio));
      const width = Math.max(1, Math.round(canvas.width / 2));
      const height = Math.max(1, Math.round(canvas.height / 2));
      if (width !== fieldSize.width || height !== fieldSize.height) {
        fieldSize.width = width;
        fieldSize.height = height;
        gl.bindTexture(gl.TEXTURE_2D, fieldTexture);
        gl.texImage2D(
          gl.TEXTURE_2D,
          0,
          gl.RGBA8,
          width,
          height,
          0,
          gl.RGBA,
          gl.UNSIGNED_BYTE,
          null,
        );
        gl.bindFramebuffer(gl.FRAMEBUFFER, fieldFramebuffer);
        gl.framebufferTexture2D(
          gl.FRAMEBUFFER,
          gl.COLOR_ATTACHMENT0,
          gl.TEXTURE_2D,
          fieldTexture,
          0,
        );
        gl.bindFramebuffer(gl.FRAMEBUFFER, null);
      }
      draw();
      wake();
    };

    const locatePointer = (event: PointerEvent) => {
      const rect = container.getBoundingClientRect();
      const x = (event.clientX - rect.left) / Math.max(1, rect.width);
      const y = 1 - (event.clientY - rect.top) / Math.max(1, rect.height);
      pointer.isInside = x >= 0 && x <= 1 && y >= 0 && y <= 1;
      pointer.x = x;
      pointer.y = y;
      if (pointer.isFresh || !pointer.isInside) {
        pointer.smoothX = x;
        pointer.smoothY = y;
        pointer.isFresh = false;
      }
    };

    const handlePointerMove = (event: PointerEvent) => {
      locatePointer(event);
      if (pointer.isInside || trail.length > 0) {
        wake();
      }
    };

    const handlePointerDown = (event: PointerEvent) => {
      locatePointer(event);
      if (
        !pointer.isInside ||
        !settingsRef.current.clickSwirl ||
        isReducedMotion
      ) {
        return;
      }
      spins.unshift({
        x: (pointer.x - 0.5) * (view.width / view.height),
        y: pointer.y - 0.5,
        age: 0,
        direction: pointer.velocityX < 0 ? 1 : -1,
      });
      if (spins.length > MAX_TWIRLS) {
        spins.pop();
      }
      wake();
    };

    const handlePointerLeave = () => {
      pointer.isInside = false;
    };

    const handleVisibilityChange = () => {
      lastFrameTime = 0;
      wake();
    };

    const resizeObserver = new ResizeObserver(resize);
    resizeObserver.observe(container);
    const intersectionObserver = new IntersectionObserver((entries) => {
      isVisible = entries.some((entry) => entry.isIntersecting);
      if (isVisible) {
        lastFrameTime = 0;
        wake();
      }
    });
    intersectionObserver.observe(container);
    window.addEventListener("pointermove", handlePointerMove, {
      passive: true,
    });
    window.addEventListener("pointerdown", handlePointerDown, {
      passive: true,
    });
    document.documentElement.addEventListener(
      "pointerleave",
      handlePointerLeave,
    );
    document.addEventListener("visibilitychange", handleVisibilityChange);
    resize();
    wakeRef.current = wake;

    return () => {
      cancelAnimationFrame(animationFrameId);
      wakeRef.current = null;
      resizeObserver.disconnect();
      intersectionObserver.disconnect();
      window.removeEventListener("pointermove", handlePointerMove);
      window.removeEventListener("pointerdown", handlePointerDown);
      document.documentElement.removeEventListener(
        "pointerleave",
        handlePointerLeave,
      );
      document.removeEventListener("visibilitychange", handleVisibilityChange);
      gl.deleteTexture(fieldTexture);
      gl.deleteFramebuffer(fieldFramebuffer);
      gl.deleteVertexArray(vertexArray);
      gl.deleteProgram(fieldProgram.program);
      gl.deleteProgram(compositeProgram.program);
      if (!canvas.isConnected) {
        gl.getExtension("WEBGL_lose_context")?.loseContext();
      }
    };
  }, []);

  return (
    <div
      ref={containerRef}
      className={cn("relative size-full overflow-hidden", className)}
      style={style}
      {...props}
    >
      <canvas
        ref={canvasRef}
        className="absolute inset-0 block size-full"
        aria-hidden="true"
      />
    </div>
  );
}
