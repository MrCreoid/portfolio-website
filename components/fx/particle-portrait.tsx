"use client";

import { useEffect, useRef } from "react";
import * as THREE from "three";
import { GPUComputationRenderer } from "three/examples/jsm/misc/GPUComputationRenderer.js";
import { asset } from "@/lib/utils";

/**
 * The portrait, in light-dust, with real physics.
 *
 * The cut-out (a transparent PNG) is read once in the browser: its alpha is
 * the subject, so nothing of the background survives, and brightness decides
 * how dense the dust is and how far forward it sits.
 *
 * Every particle then lives in a GPU simulation (two float textures: each
 * particle's offset from home, and its velocity). Each frame:
 *   · a damped spring pulls it home, under-damped so there is travel and a
 *     settle; a sideways orbit and a slow current bend the way back, so a
 *     particle comes home along a curve, never back down the path it flew
 *   · the pointer's path this frame pushes the particles near it along the
 *     direction of travel, in proportion to how fast the pointer moved, with
 *     a little swirl in the wake
 * so a slow pass parts the dust gently, a fast flick throws it, and either
 * way it drifts back with its own momentum. Nothing teleports.
 *
 * Dims with the stage light, re-measures whenever its box changes (the view
 * is display:none while away), pauses off home or when the tab is hidden,
 * and renders a still frame under reduced motion.
 */

const CUTOUT = "/assets/portrait.webp";
const PHOTO = "/assets/photo.jpeg";
const PHOTO_CROP = { x: 160, y: 22, w: 440, h: 470 };

/* ------------------------------------------------------------------ physics */

/* The lamp: until it comes on, every particle's resting place is somewhere
   inside the can, just above its lens. `uSummon` (0 to 1) lets them out a few at
   a time, each at its own moment, so the dust falls out as a stream. */
const LAMP_GLSL = /* glsl */ `
  uniform vec3 uLamp;
  uniform float uLampW;
  uniform float uSummon;
  float summonOf(float r) {
    return smoothstep(r * 0.55, r * 0.55 + 0.45, uSummon);
  }
  vec3 parkOf(vec3 home, float r) {
    return uLamp + vec3((fract(r * 13.7) - 0.5) * uLampW, uLampW * (0.15 + fract(r * 7.31) * 0.5), 0.0) - home;
  }
`;

// offset += velocity · dt
const POS_SHADER = /* glsl */ `
  uniform float uDt;
  void main() {
    vec2 uv = gl_FragCoord.xy / resolution.xy;
    vec3 off = texture2D(texturePosition, uv).xyz;
    vec3 vel = texture2D(textureVelocity, uv).xyz;
    gl_FragColor = vec4(off + vel * uDt, 1.0);
  }
`;

// velocity += (spring home − damping + the pointer's push) · dt
const VEL_SHADER = /* glsl */ `
  uniform float uDt;
  uniform float uTime;
  uniform sampler2D tHome;
  uniform mat4 uViewProj;
  uniform vec2 uM0;
  uniform vec2 uM1;
  uniform vec2 uMVel;
  uniform vec2 uHalf;
  uniform float uAspect;
  ${LAMP_GLSL}

  void main() {
    vec2 uv = gl_FragCoord.xy / resolution.xy;
    vec4 home = texture2D(tHome, uv);
    vec3 off = texture2D(texturePosition, uv).xyz;
    vec3 vel = texture2D(textureVelocity, uv).xyz;

    // where the particle is on screen now
    vec4 clip = uViewProj * vec4(home.xyz + off, 1.0);
    vec2 ndc = clip.xy / clip.w;

    // its distance to the pointer's path this frame (a segment, so a fast
    // flick sweeps everything it crossed, not just where it ended)
    vec2 pa = ndc - uM0;
    vec2 ba = uM1 - uM0;
    pa.x *= uAspect;
    ba.x *= uAspect;
    float h = clamp(dot(pa, ba) / max(dot(ba, ba), 1e-6), 0.0, 1.0);

    // an area, not a line: a soft gaussian falloff around the nearest point
    // of the pointer's path, reaching well beyond the cursor itself
    vec2 rel = pa - ba * h;
    float d = length(rel);
    float fall = exp(-(d * d) / (0.15 * 0.15));

    // outward, away from the pointer, in world units
    vec2 rdir = d > 1e-4 ? rel / d : vec2(0.0);
    rdir.x /= uAspect;
    vec2 radial = rdir * uHalf;
    float rl = length(radial);
    radial = rl > 1e-5 ? radial / rl : vec2(0.0);

    // plus a wake along the pointer's own motion, thrown off at a random
    // angle so it scatters instead of moving as one block
    vec2 mw = uMVel * uHalf;
    float speed = length(mw);
    float r = home.w;
    float ang = (r - 0.5) * 2.2;
    vec2 wake = vec2(cos(ang) * mw.x - sin(ang) * mw.y, sin(ang) * mw.x + cos(ang) * mw.y);

    // a resting cursor parts a soft hollow; a moving one throws the dust
    vec3 push = vec3(
      radial * (0.09 + speed * 0.085) + wake * 0.15,
      (r - 0.35) * (0.1 + speed * 0.1)
    ) * fall * (0.55 + r * 0.9);

    // where it is meant to be: home, or in the lamp
    float s = summonOf(r);
    vec3 e = off - parkOf(home.xyz, r) * (1.0 - s);
    push *= s;

    // the way home is a curve: a sideways pull that makes each particle
    // orbit in as the spring draws it back (half turn one way, half the
    // other), and a slow current that bends the path while it is out
    float away = length(e);
    float spin = r > 0.5 ? 1.0 : -1.0;
    vec3 orbit = vec3(-e.y, e.x, 0.0) * spin * 3.2;
    vec3 p = home.xyz + off;
    vec3 current = vec3(
      sin(p.y * 2.3 + uTime * 0.8 + r * 6.2831),
      cos(p.x * 2.1 + uTime * 0.7 + r * 4.0),
      sin(p.x * 1.7 + p.y * 1.3 + uTime * 0.6)
    ) * min(away, 1.0) * 1.6;

    // the spring home: stiffness 9, damping 3.9 (under critical, so there
    // is travel and a settle, but the dust is home within a few seconds)
    vec3 acc = -9.0 * e - 3.9 * vel + orbit + current;
    vel += acc * uDt + push * min(uDt * 18.0, 0.5);

    // the bottom of the page is a floor: dust thrown down into it bounces
    // back up (losing some energy) instead of leaving the page. Only dust
    // whose home is above the floor, so the base of the bust is left alone
    vec4 hc = uViewProj * vec4(home.xyz, 1.0);
    float homeY = hc.y / hc.w;
    if (s > 0.99 && ndc.y < -0.96 && homeY > -0.96 && vel.y < 0.0) {
      vel.y = -vel.y * 0.6;
      vel.xz *= 0.85;
    }

    float v = length(vel);
    if (v > 4.5) vel *= 4.5 / v;
    gl_FragColor = vec4(vel, 1.0);
  }
`;

/* ------------------------------------------------------------------ drawing */

const VERT = /* glsl */ `
  uniform sampler2D tOff;
  uniform sampler2D tVel;
  uniform float uSize;
  uniform float uPixelRatio;
  uniform float uTime;
  uniform float uCull;
  attribute vec2 aRef;
  attribute float aLum;
  attribute float aRand;
  varying float vLum;
  varying float vFade;
  varying float vGlow;
  varying float vSpeed;
  varying float vMouth;
  ${LAMP_GLSL}

  void main() {
    vec3 off = texture2D(tOff, aRef).xyz;
    float sm = summonOf(aRand);
    float away = length(off - parkOf(position, aRand) * (1.0 - sm));
    // dust still in the lamp is not drawn at all, and dust leaving it only
    // shows once it is clear of the lens
    vMouth = sm > 0.0 ? smoothstep(0.02, 0.3, length((position + off).xy - uLamp.xy)) : 0.0;
    vec3 vel = texture2D(tVel, aRef).xyz;
    vec3 p = position + off;
    // a slow current through the dust, even at rest
    float t = uTime * 0.45;
    p.x += 0.005 * sin(t + position.y * 3.1 + aRand * 6.2831);
    p.y += 0.005 * cos(t * 0.9 + position.x * 2.7 + aRand * 4.0);

    vec4 mv = modelViewMatrix * vec4(p, 1.0);
    gl_Position = projectionMatrix * mv;
    gl_PointSize = uSize * uPixelRatio * (0.7 + aRand * 0.6) / -mv.z;
    vLum = aLum;
    // dust that has been thrown fades a little in flight
    vFade = 1.0 - min(away * 0.3, 0.4);
    // and glows while it is out of place and on its way home
    vGlow = smoothstep(0.04, 0.5, away);
    vSpeed = length(vel);
    // the trail pass only wants dust in motion: clip the rest
    if (uCull > 0.5 && vSpeed < 0.35) gl_Position = vec4(2.0, 2.0, 2.0, 1.0);
  }
`;

const FRAG = /* glsl */ `
  uniform float uLight;
  uniform float uGain;
  varying float vMouth;
  varying float vLum;
  varying float vFade;
  varying float vGlow;
  void main() {
    float r = length(gl_PointCoord - 0.5);
    if (r > 0.5) discard;
    float a = smoothstep(0.5, 0.1, r);
    vec3 brass = vec3(0.78, 0.6, 0.34);
    vec3 ivory = vec3(0.97, 0.93, 0.86);
    vec3 col = mix(brass, ivory, smoothstep(0.2, 0.85, vLum));
    // the returning dust burns warmer and brighter until it is home
    col = mix(col, vec3(1.0, 0.95, 0.85), vGlow * 0.45);
    float alpha = a * (0.1 + vLum * 0.32) * vFade + a * vGlow * 0.12;
    gl_FragColor = vec4(col, alpha * uLight * uGain * vMouth);
  }
`;

/* The swoosh: only particles in motion are drawn into a buffer that fades a
   little each frame, so each moving mote leaves a short white streak behind
   it. Resting dust never enters it, so the face itself does not smear. */
const TRAIL_FRAG = /* glsl */ `
  uniform float uLight;
  varying float vSpeed;
  varying float vMouth;
  void main() {
    float r = length(gl_PointCoord - 0.5);
    if (r > 0.5) discard;
    float a = smoothstep(0.5, 0.0, r) * smoothstep(0.35, 2.5, vSpeed);
    gl_FragColor = vec4(vec3(1.0, 0.97, 0.92), a * 0.05 * uLight * vMouth);
  }
`;
const FADE_VERT = /* glsl */ `
  varying vec2 vUv;
  void main() {
    vUv = uv;
    gl_Position = vec4(position.xy, 0.0, 1.0);
  }
`;
const FADE_FRAG = /* glsl */ `
  uniform sampler2D tPrev;
  uniform float uDecay;
  varying vec2 vUv;
  void main() {
    gl_FragColor = texture2D(tPrev, vUv) * uDecay;
  }
`;
const SHOW_FRAG = /* glsl */ `
  uniform sampler2D tTrail;
  varying vec2 vUv;
  void main() {
    gl_FragColor = texture2D(tTrail, vUv);
  }
`;

/* ----------------------------------------------------------------- sampling */

const load = async (src: string) => {
  const img = new Image();
  img.src = asset(src);
  await img.decode();
  return img;
};

const smooth = (a: number, b: number, x: number) => {
  const t = Math.min(1, Math.max(0, (x - a) / (b - a)));
  return t * t * (3 - 2 * t);
};

/** The cut-out's framing: from the top of the hair down to the chest. */
function cutoutCrop(img: HTMLImageElement) {
  const c = document.createElement("canvas");
  c.width = img.naturalWidth;
  c.height = img.naturalHeight;
  const ctx = c.getContext("2d", { willReadFrequently: true });
  if (!ctx) return null;
  ctx.drawImage(img, 0, 0);
  const a = ctx.getImageData(0, 0, c.width, c.height).data;
  let x0 = c.width;
  let x1 = 0;
  let y0 = c.height;
  for (let y = 0; y < c.height; y += 2) {
    for (let x = 0; x < c.width; x += 2) {
      if (a[(y * c.width + x) * 4 + 3] > 40) {
        if (x < x0) x0 = x;
        if (x > x1) x1 = x;
        if (y < y0) y0 = y;
      }
    }
  }
  if (x1 <= x0) return null;
  const w = x1 - x0;
  return { x: x0, y: y0, w, h: Math.min(c.height - y0, Math.round(w * 0.95)) };
}

/** Reads the cut-out (or, without one, the photo) into particle homes. */
async function sample(count: number) {
  let img: HTMLImageElement;
  let crop = PHOTO_CROP;
  let cut = false;
  try {
    img = await load(CUTOUT);
    const c = cutoutCrop(img);
    if (!c) throw new Error("empty cut-out");
    crop = c;
    cut = true;
  } catch {
    img = await load(PHOTO);
  }
  const W = 460;
  const H = Math.round((W * crop.h) / crop.w);
  const c = document.createElement("canvas");
  c.width = W;
  c.height = H;
  const ctx = c.getContext("2d", { willReadFrequently: true });
  if (!ctx) throw new Error("no 2d context");
  ctx.drawImage(img, crop.x, crop.y, crop.w, crop.h, 0, 0, W, H);
  const px = ctx.getImageData(0, 0, W, H).data;

  const weight = new Float32Array(W * H);
  const lum = new Float32Array(W * H);
  let total = 0;
  for (let y = 0; y < H; y++) {
    for (let x = 0; x < W; x++) {
      const i = (y * W + x) * 4;
      const r = px[i] / 255;
      const g = px[i + 1] / 255;
      const b = px[i + 2] / 255;
      const l = 0.3 * r + 0.59 * g + 0.11 * b;
      const v = y / H;
      // the subject is the cut-out's alpha; without one, the un-red pixels
      const subject = cut
        ? smooth(0.2, 0.7, px[i + 3] / 255)
        : 1 - Math.min(1, Math.max(0, (r - Math.max(g, b) * 1.45) / Math.max(r, 0.05)));
      // the bust fades out at its base rather than ending on a cut
      const base = 1 - smooth(0.82, 1, v);
      const tone = Math.pow(Math.max(0, l * 1.3 - 0.06), 1.3);
      // a floor of dust in the dark (hair, sweater) keeps the silhouette whole
      const w = (tone + 0.06) * subject * base;
      weight[y * W + x] = w;
      lum[y * W + x] = l;
      total += w;
    }
  }

  const home = new Float32Array(count * 3);
  const aLum = new Float32Array(count);
  const aRand = new Float32Array(count);
  const scale = 4.5 / H;
  let n = 0;
  for (let k = 0; k < W * H && n < count; k++) {
    const want = (weight[k] / total) * count;
    let m = Math.floor(want) + (Math.random() < want % 1 ? 1 : 0);
    while (m-- > 0 && n < count) {
      const x = (k % W) + Math.random();
      const y = Math.floor(k / W) + Math.random();
      const l = lum[k];
      home[n * 3] = (x - W / 2) * scale * 0.94;
      home[n * 3 + 1] = -(y - H / 2) * scale - 0.55;
      home[n * 3 + 2] = (l - 0.35) * 0.45 + (Math.random() - 0.5) * 0.04;
      aLum[n] = l;
      aRand[n] = Math.random();
      n++;
    }
  }
  return { home, aLum, aRand, n };
}

/* --------------------------------------------------------------- component */

export function ParticlePortrait({ open }: { open: boolean }) {
  const hostRef = useRef<HTMLDivElement | null>(null);
  const openRef = useRef(open);
  useEffect(() => {
    openRef.current = open;
  }, [open]);

  useEffect(() => {
    const host = hostRef.current;
    if (!host) return;
    let still = matchMedia("(prefers-reduced-motion: reduce)").matches;
    const small = innerWidth < 768;
    // SIDE² particle slots: ~310k on desktop. Fewer, larger motes look the
    // same and cost a fraction (the old 810k ran laptop fans flat out)
    // a modest machine gets the phone's count, in slightly larger motes
    const { hardwareConcurrency: cores = 8, deviceMemory: memory = 8 } =
      navigator as Navigator & { deviceMemory?: number };
    const modest = !small && (cores <= 4 || memory <= 4);
    const SIDE = small || modest ? 360 : 560;
    let alive = true;
    let cleanup = () => {};

    let renderer: THREE.WebGLRenderer;
    try {
      renderer = new THREE.WebGLRenderer({
        alpha: true,
        antialias: false,
        powerPreference: "high-performance",
      });
    } catch {
      return;
    }
    // No usable GPU: the browser would run all of this on the processor. Draw
    // the portrait once, leave it standing, and quiet the page around it.
    // (failIfMajorPerformanceCaveat is not enough: Chrome's own software
    // renderer passes it.)
    const ctx = renderer.getContext();
    const info = ctx.getExtension("WEBGL_debug_renderer_info");
    const gpu = String(ctx.getParameter(info ? info.UNMASKED_RENDERER_WEBGL : ctx.RENDERER));
    if (/swiftshader|llvmpipe|softpipe|software|basic render/i.test(gpu)) {
      still = true;
      document.documentElement.classList.add("is-lite");
    }
    let dpr = Math.min(devicePixelRatio, 1.5);
    renderer.setPixelRatio(dpr);
    host.appendChild(renderer.domElement);

    // set-up is split across frames so no single step blocks the page
    const nextFrame = () => new Promise((r) => requestAnimationFrame(() => setTimeout(r, 0)));
    void sample(SIDE * SIDE).then(async ({ home, aLum, aRand, n }) => {
      await nextFrame();
      if (!alive) return;
      const scene = new THREE.Scene();
      const camera = new THREE.PerspectiveCamera(35, 1, 0.1, 100);
      camera.position.set(0, 0, 9);
      camera.updateMatrixWorld();
      const viewProj = new THREE.Matrix4();
      const halfExt = new THREE.Vector2(1, 1);
      const baseSize = small ? 22 : modest ? 30 : 20;
      let aspect = 1;
      let frameH = 1;
      // the portrait is framed in the top `--frame` of the canvas (all of it
      // on a desktop; on a phone the canvas runs on below, for thrown dust)
      const aim = (w: number, h: number) => {
        const frame = parseFloat(getComputedStyle(host).getPropertyValue("--frame")) || 1;
        const vh = h * frame;
        frameH = vh;
        camera.aspect = w / vh;
        if (frame !== 1) camera.setViewOffset(w, vh, 0, 0, w, h);
        else camera.clearViewOffset();
        camera.updateProjectionMatrix();
        viewProj.multiplyMatrices(camera.projectionMatrix, camera.matrixWorldInverse);
        const half = Math.tan(THREE.MathUtils.degToRad(camera.fov / 2)) * camera.position.z;
        halfExt.set(half * camera.aspect, half / frame);
        aspect = w / h;
      };
      aim(host.clientWidth || 1, host.clientHeight || 1);

      // the lamp's lens, in world space on the portrait's plane
      const lamp = new THREE.Vector3(0, -3, 0);
      const lampW = { value: 1 };
      const ray = new THREE.Vector3();
      const toWorld = (cx: number, cy: number, out: THREE.Vector3) => {
        const r = host.getBoundingClientRect();
        ray
          .set(((cx - r.left) / r.width) * 2 - 1, -(((cy - r.top) / r.height) * 2 - 1), 0.5)
          .unproject(camera)
          .sub(camera.position)
          .normalize();
        return out.copy(camera.position).addScaledVector(ray, -camera.position.z / ray.z);
      };
      const edge = new THREE.Vector3();
      const placeLamp = () => {
        const b = document.querySelector(".hero-lens")?.getBoundingClientRect();
        if (!b || !b.width) return;
        toWorld(b.left + b.width / 2, b.top + 1, lamp);
        lampW.value = (lamp.x - toWorld(b.left, b.top, edge).x) * 1.4;
      };
      placeLamp();

      // where each particle lives in the simulation textures
      const aRef = new Float32Array(n * 2);
      const homeTex = new Float32Array(SIDE * SIDE * 4);
      for (let i = 0; i < n; i++) {
        aRef[i * 2] = ((i % SIDE) + 0.5) / SIDE;
        aRef[i * 2 + 1] = (Math.floor(i / SIDE) + 0.5) / SIDE;
        homeTex[i * 4] = home[i * 3];
        homeTex[i * 4 + 1] = home[i * 3 + 1];
        homeTex[i * 4 + 2] = home[i * 3 + 2];
        homeTex[i * 4 + 3] = aRand[i];
      }
      const tHome = new THREE.DataTexture(homeTex, SIDE, SIDE, THREE.RGBAFormat, THREE.FloatType);
      tHome.needsUpdate = true;

      const gpu = new GPUComputationRenderer(SIDE, SIDE, renderer);
      // everything starts in the lamp (with reduced motion, at home: the
      // portrait is then simply shown)
      const start = gpu.createTexture();
      if (!still) {
        const d = start.image.data as Float32Array;
        for (let i = 0; i < n; i++) {
          const r = aRand[i];
          d[i * 4] = lamp.x + ((r * 13.7) % 1 - 0.5) * lampW.value - home[i * 3];
          d[i * 4 + 1] = lamp.y + lampW.value * (0.15 + ((r * 7.31) % 1) * 0.5) - home[i * 3 + 1];
          d[i * 4 + 2] = -home[i * 3 + 2];
        }
      }
      const posVar = gpu.addVariable("texturePosition", POS_SHADER, start);
      const velVar = gpu.addVariable("textureVelocity", VEL_SHADER, gpu.createTexture());
      gpu.setVariableDependencies(posVar, [posVar, velVar]);
      gpu.setVariableDependencies(velVar, [posVar, velVar]);
      const sim = {
        uDt: { value: 0 },
        uTime: { value: 0 },
        tHome: { value: tHome },
        uViewProj: { value: viewProj },
        uM0: { value: new THREE.Vector2(9, 9) },
        uM1: { value: new THREE.Vector2(9, 9) },
        uMVel: { value: new THREE.Vector2(0, 0) },
        uHalf: { value: halfExt },
        uAspect: { value: aspect },
        uLamp: { value: lamp },
        uLampW: lampW,
        uSummon: { value: still ? 1 : 0 },
      };
      Object.assign(velVar.material.uniforms, sim);
      posVar.material.uniforms.uDt = sim.uDt;
      await nextFrame();
      if (!alive) return;
      if (gpu.init() !== null) return; // no float render targets: no portrait
      await nextFrame();
      if (!alive) return;

      const geo = new THREE.BufferGeometry();
      geo.setAttribute("position", new THREE.BufferAttribute(home.subarray(0, n * 3), 3));
      geo.setAttribute("aRef", new THREE.BufferAttribute(aRef, 2));
      geo.setAttribute("aLum", new THREE.BufferAttribute(aLum.subarray(0, n), 1));
      geo.setAttribute("aRand", new THREE.BufferAttribute(aRand.subarray(0, n), 1));

      const uniforms = {
        tOff: { value: gpu.getCurrentRenderTarget(posVar).texture },
        tVel: { value: gpu.getCurrentRenderTarget(velVar).texture },
        uSize: { value: baseSize },
        uPixelRatio: { value: dpr },
        uGain: { value: 1 },
        uTime: { value: 0 },
        uLight: { value: 1 },
        uCull: { value: 0 },
        uLamp: sim.uLamp,
        uLampW: sim.uLampW,
        uSummon: sim.uSummon,
      };
      const mat = new THREE.ShaderMaterial({
        vertexShader: VERT,
        fragmentShader: FRAG,
        uniforms,
        transparent: true,
        depthWrite: false,
        blending: THREE.AdditiveBlending,
      });
      const points = new THREE.Points(geo, mat);
      points.frustumCulled = false;
      scene.add(points);

      // the trail: the moving dust only, drawn into a buffer that fades
      const trailMat = new THREE.ShaderMaterial({
        vertexShader: VERT,
        fragmentShader: TRAIL_FRAG,
        uniforms: { ...uniforms, uCull: { value: 1 } },
        transparent: true,
        depthWrite: false,
        blending: THREE.AdditiveBlending,
      });
      const movers = new THREE.Points(geo, trailMat);
      movers.frustumCulled = false;
      const trailScene = new THREE.Scene();
      trailScene.add(movers);
      const rtOpts = { type: THREE.HalfFloatType, depthBuffer: false };
      let trailA = new THREE.WebGLRenderTarget(2, 2, rtOpts);
      let trailB = new THREE.WebGLRenderTarget(2, 2, rtOpts);
      const quad = new THREE.PlaneGeometry(2, 2);
      const fadeMat = new THREE.ShaderMaterial({
        vertexShader: FADE_VERT,
        fragmentShader: FADE_FRAG,
        uniforms: { tPrev: { value: trailA.texture }, uDecay: { value: 0.8 } },
        depthWrite: false,
        depthTest: false,
      });
      const showMat = new THREE.ShaderMaterial({
        vertexShader: FADE_VERT,
        fragmentShader: SHOW_FRAG,
        uniforms: { tTrail: { value: trailB.texture } },
        transparent: true,
        depthWrite: false,
        depthTest: false,
        blending: THREE.AdditiveBlending,
      });
      const fadeScene = new THREE.Scene();
      fadeScene.add(new THREE.Mesh(quad, fadeMat));
      const show = new THREE.Mesh(quad, showMat);
      show.frustumCulled = false;
      show.renderOrder = -1;
      scene.add(show);
      renderer.autoClear = false;

      let bw = 0;
      let bh = 0;
      const fit = (force = false) => {
        const w = host.clientWidth;
        const h = host.clientHeight;
        if (!w || !h || (!force && w === bw && h === bh)) return;
        bw = w;
        bh = h;
        renderer.setSize(w, h, false);
        // the trail at half resolution: it is a soft streak, not detail
        trailA.setSize(Math.ceil((w * dpr) / 2), Math.ceil((h * dpr) / 2));
        trailB.setSize(Math.ceil((w * dpr) / 2), Math.ceil((h * dpr) / 2));
        aim(w, h);
        sim.uAspect.value = aspect;
        // The portrait scales with the window's height and its motes add up as
        // light, so at a fixed size they pile up and burn out on a short
        // window. Scale them with it; below about a pixel and a half they
        // cannot shrink cleanly, so what is left is taken out of the light
        const k = frameH / (small ? 380 : 900);
        const size = Math.min(Math.max(k, 0.7), 1.35);
        uniforms.uSize.value = baseSize * size;
        uniforms.uGain.value = Math.min(1, (k / size) ** 2);
      };
      fit();
      // compile every shader in parallel and upload the big texture ahead of
      // time, instead of all of it landing on the first frame
      const simScene = new THREE.Scene();
      simScene.add(new THREE.Mesh(quad, velVar.material), new THREE.Mesh(quad, posVar.material));
      await Promise.all(
        [scene, trailScene, fadeScene, simScene].map((sc) => renderer.compileAsync(sc, camera).catch(() => {})),
      );
      if (!alive) return;
      renderer.initTexture(tHome);
      await nextFrame();
      if (!alive) return;

      // the pointer in NDC and its velocity this frame
      const cur = new THREE.Vector2(9, 9);
      const prev = new THREE.Vector2(9, 9);
      const vel = new THREE.Vector2(0, 0);
      let inside = false;
      const move = (e: PointerEvent) => {
        const r = host.getBoundingClientRect();
        const x = ((e.clientX - r.left) / r.width) * 2 - 1;
        const y = -(((e.clientY - r.top) / r.height) * 2 - 1);
        if (!inside) prev.set(x, y);
        cur.set(x, y);
        inside = true;
      };
      const leave = () => {
        inside = false;
      };
      // a finger lifted is a pointer gone: no hollow left where it rested
      const lift = (e: PointerEvent) => {
        if (e.pointerType !== "mouse") leave();
      };
      addEventListener("pointermove", move);
      addEventListener("pointerdown", move);
      addEventListener("pointerup", lift);
      addEventListener("pointercancel", leave);
      document.addEventListener("pointerleave", leave);

      // pacing: at most 60fps while the dust is moving, 30 once it has
      // settled (the resting drift is slow enough not to show the difference)
      let lastDraw = 0;
      let lastActive = -1e9;
      let trailLive = true;
      // if frames still come slow after the first seconds, drop resolution
      let slowFrames = 0;
      let sampled = 0;
      // and if they are slow even then, stop drawing whenever nothing moves
      let frugal = false;
      let settling = 240;
      const main = document.getElementById("main");
      const clock = new THREE.Clock();
      let raf = 0;
      let summon = 0;
      let openedAt = -1;
      const frame = () => {
        raf = requestAnimationFrame(frame);
        if (!document.querySelector("#view-home.is-active") || document.hidden) {
          clock.getDelta();
          // away from home the pointer keeps moving: forget where it was, or
          // the first frame back reads one huge jump and throws all the dust
          inside = false;
          prev.copy(cur);
          vel.set(0, 0);
          return;
        }
        // while the page cross-fades (scale + blur on #main) the dust holds
        // its last frame: drawing it under the blur is what made it stutter
        if (main?.getAnimations().length) {
          clock.getDelta();
          return;
        }
        const now = performance.now();
        // before the lamp is on there is nothing to simulate or draw
        if (!openRef.current) {
          clock.getDelta();
          return;
        }
        if (openedAt < 0) openedAt = now;
        if (now - openedAt < 4000) lastActive = now;
        const idle = now - lastActive > 2500;
        if (idle && frugal && settling === 0) {
          clock.getDelta();
          return;
        }
        if (now - lastDraw < (idle ? 32 : 15)) return;
        if (lastDraw && sampled < 120) {
          sampled++;
          if (now - lastDraw > (idle ? 48 : 28)) slowFrames++;
          if (sampled === 120 && slowFrames > 40 && dpr <= 1) frugal = true;
          if (sampled === 120 && slowFrames > 40 && dpr > 1) {
            sampled = slowFrames = 0;
            dpr = 1;
            renderer.setPixelRatio(dpr);
            uniforms.uPixelRatio.value = dpr;
            fit(true);
          }
        }
        lastDraw = now;
        fit();
        const dt = Math.min(clock.getDelta(), 1 / 30);
        uniforms.uTime.value += dt;
        sim.uTime.value = uniforms.uTime.value;
        sim.uDt.value = dt;
        // the dust falls once the lamp has caught
        if (now - openedAt > 1150) summon = Math.min(1, summon + dt / 1.6);
        sim.uSummon.value = summon;
        placeLamp();

        if (inside) {
          vel.copy(cur).sub(prev).divideScalar(Math.max(dt, 1e-3));
          // a pointer that jumped (a tab switch, a page change) is not a throw
          if (vel.length() > 40) vel.set(0, 0);
          // the pointer over the portrait (or moving) wakes the full rate
          if (vel.lengthSq() > 1e-4 || (Math.abs(cur.x) < 0.6 && Math.abs(cur.y) < 1)) lastActive = now;
          sim.uM0.value.copy(prev);
          sim.uM1.value.copy(cur);
        } else {
          vel.multiplyScalar(0.8);
          sim.uM0.value.set(9, 9);
          sim.uM1.value.set(9, 9);
        }
        sim.uMVel.value.copy(vel);
        prev.copy(cur);

        // settled dust has nothing to work out; its drift is in the drawing.
        // Counted in steps, not seconds: a slow machine needs longer to settle
        if (!idle) settling = 240;
        if (settling > 0) {
          settling--;
          gpu.compute();
          uniforms.tOff.value = gpu.getCurrentRenderTarget(posVar).texture;
          uniforms.tVel.value = gpu.getCurrentRenderTarget(velVar).texture;
        }

        // the trail: fade last frame's into B, add the moving dust, swap.
        // Once everything has settled there is nothing to trail: clear it
        // once and skip the pass (and its second draw of every particle)
        if (!idle) {
          fadeMat.uniforms.tPrev.value = trailA.texture;
          renderer.setRenderTarget(trailB);
          renderer.clear();
          renderer.render(fadeScene, camera);
          renderer.render(trailScene, camera);
          renderer.setRenderTarget(null);
          showMat.uniforms.tTrail.value = trailB.texture;
          [trailA, trailB] = [trailB, trailA];
          trailLive = true;
        } else if (trailLive) {
          renderer.setRenderTarget(trailA);
          renderer.clear();
          renderer.setRenderTarget(trailB);
          renderer.clear();
          renderer.setRenderTarget(null);
          trailLive = false;
        }

        renderer.clear();
        renderer.render(scene, camera);
      };
      if (still) {
        host.classList.add("is-still");
        const draw = () => {
          fit();
          renderer.clear();
          renderer.render(scene, camera);
        };
        draw();
        addEventListener("resize", draw);
        cleanup = () => removeEventListener("resize", draw);
        return;
      }
      raf = requestAnimationFrame(frame);

      cleanup = () => {
        cancelAnimationFrame(raf);
        removeEventListener("pointermove", move);
        removeEventListener("pointerdown", move);
        removeEventListener("pointerup", lift);
        removeEventListener("pointercancel", leave);
        document.removeEventListener("pointerleave", leave);
        geo.dispose();
        mat.dispose();
        trailMat.dispose();
        fadeMat.dispose();
        showMat.dispose();
        quad.dispose();
        trailA.dispose();
        trailB.dispose();
        tHome.dispose();
        gpu.dispose();
      };
    });

    return () => {
      alive = false;
      cleanup();
      renderer.dispose();
      renderer.domElement.remove();
    };
  }, []);

  return <div className="hero-sculpture" ref={hostRef} aria-hidden="true" />;
}
