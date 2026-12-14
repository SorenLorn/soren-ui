/*! Three.js and Great Vibes license notices:
The MIT License

Copyright © 2010-2026 three.js authors

Permission is hereby granted, free of charge, to any person obtaining a copy
of this software and associated documentation files (the "Software"), to deal
in the Software without restriction, including without limitation the rights
to use, copy, modify, merge, publish, distribute, sublicense, and/or sell
copies of the Software, and to permit persons to whom the Software is
furnished to do so, subject to the following conditions:

The above copyright notice and this permission notice shall be included in
all copies or substantial portions of the Software.

THE SOFTWARE IS PROVIDED "AS IS", WITHOUT WARRANTY OF ANY KIND, EXPRESS OR
IMPLIED, INCLUDING BUT NOT LIMITED TO THE WARRANTIES OF MERCHANTABILITY,
FITNESS FOR A PARTICULAR PURPOSE AND NONINFRINGEMENT. IN NO EVENT SHALL THE
AUTHORS OR COPYRIGHT HOLDERS BE LIABLE FOR ANY CLAIM, DAMAGES OR OTHER
LIABILITY, WHETHER IN AN ACTION OF CONTRACT, TORT OR OTHERWISE, ARISING FROM,
OUT OF OR IN CONNECTION WITH THE SOFTWARE OR THE USE OR OTHER DEALINGS IN
THE SOFTWARE.

Copyright 2010 The Great Vibes Pro Project Authors (https://github.com/googlefonts/great-vibes)

This Font Software is licensed under the SIL Open Font License, Version 1.1.
This license is copied below, and is also available with a FAQ at:
http://scripts.sil.org/OFL


-----------------------------------------------------------
SIL OPEN FONT LICENSE Version 1.1 - 26 February 2007
-----------------------------------------------------------

PREAMBLE
The goals of the Open Font License (OFL) are to stimulate worldwide
development of collaborative font projects, to support the font creation
efforts of academic and linguistic communities, and to provide a free and
open framework in which fonts may be shared and improved in partnership
with others.

The OFL allows the licensed fonts to be used, studied, modified and
redistributed freely as long as they are not sold by themselves. The
fonts, including any derivative works, can be bundled, embedded,
redistributed and/or sold with any software provided that any reserved
names are not used by derivative works. The fonts and derivatives,
however, cannot be released under any other type of license. The
requirement for fonts to remain under this license does not apply
to any document created using the fonts or their derivatives.

DEFINITIONS
"Font Software" refers to the set of files released by the Copyright
Holder(s) under this license and clearly marked as such. This may
include source files, build scripts and documentation.

"Reserved Font Name" refers to any names specified as such after the
copyright statement(s).

"Original Version" refers to the collection of Font Software components as
distributed by the Copyright Holder(s).

"Modified Version" refers to any derivative made by adding to, deleting,
or substituting -- in part or in whole -- any of the components of the
Original Version, by changing formats or by porting the Font Software to a
new environment.

"Author" refers to any designer, engineer, programmer, technical
writer or other person who contributed to the Font Software.

PERMISSION & CONDITIONS
Permission is hereby granted, free of charge, to any person obtaining
a copy of the Font Software, to use, study, copy, merge, embed, modify,
redistribute, and sell modified and unmodified copies of the Font
Software, subject to the following conditions:

1) Neither the Font Software nor any of its individual components,
in Original or Modified Versions, may be sold by itself.

2) Original or Modified Versions of the Font Software may be bundled,
redistributed and/or sold with any software, provided that each copy
contains the above copyright notice and this license. These can be
included either as stand-alone text files, human-readable headers or
in the appropriate machine-readable metadata fields within text or
binary files as long as those fields can be easily viewed by the user.

3) No Modified Version of the Font Software may use the Reserved Font
Name(s) unless explicit written permission is granted by the corresponding
Copyright Holder. This restriction only applies to the primary font name as
presented to the users.

4) The name(s) of the Copyright Holder(s) or the Author(s) of the Font
Software shall not be used to promote, endorse or advertise any
Modified Version, except to acknowledge the contribution(s) of the
Copyright Holder(s) and the Author(s) or with their explicit written
permission.

5) The Font Software, modified or unmodified, in part or in whole,
must be distributed entirely under this license, and must not be
distributed under any other license. The requirement for fonts to
remain under this license does not apply to any document created
using the Font Software.

TERMINATION
This license becomes null and void if any of the above conditions are
not met.

DISCLAIMER
THE FONT SOFTWARE IS PROVIDED "AS IS", WITHOUT WARRANTY OF ANY KIND,
EXPRESS OR IMPLIED, INCLUDING BUT NOT LIMITED TO ANY WARRANTIES OF
MERCHANTABILITY, FITNESS FOR A PARTICULAR PURPOSE AND NONINFRINGEMENT
OF COPYRIGHT, PATENT, TRADEMARK, OR OTHER RIGHT. IN NO EVENT SHALL THE
COPYRIGHT HOLDER BE LIABLE FOR ANY CLAIM, DAMAGES OR OTHER LIABILITY,
INCLUDING ANY GENERAL, SPECIAL, INDIRECT, INCIDENTAL, OR CONSEQUENTIAL
DAMAGES, WHETHER IN AN ACTION OF CONTRACT, TORT OR OTHERWISE, ARISING
FROM, OUT OF THE USE OR INABILITY TO USE THE FONT SOFTWARE OR FROM
OTHER DEALINGS IN THE FONT SOFTWARE.

*/

import { createSurface } from '../../_shared/motion-runtime';

import * as THREE from 'three';
import { OrbitControls } from 'three/addons/controls/OrbitControls.js';
import { EffectComposer } from 'three/addons/postprocessing/EffectComposer.js';
import { RenderPass } from 'three/addons/postprocessing/RenderPass.js';
import { UnrealBloomPass } from 'three/addons/postprocessing/UnrealBloomPass.js';
import { ShaderPass } from 'three/addons/postprocessing/ShaderPass.js';
import { OutputPass } from 'three/addons/postprocessing/OutputPass.js';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js';


export function mountAuroraChristmasTree(host, options={}){
  const scope=createSurface(host,{"markup":"\r\n<canvas id=\"c\" tabindex=\"0\" role=\"img\" aria-label=\"冬夜极光粒子圣诞树，拖动旋转，滚轮缩放\"></canvas>\r\n\r\n<div id=\"code\"><div class=\"bar\"><i></i><i></i><i></i></div><div class=\"tab\">aurora-tree.glsl.js — WebGL2</div><pre id=\"codePre\"></pre></div>\r\n\r\n<svg id=\"sig\" xmlns=\"http://www.w3.org/2000/svg\" viewBox=\"0 -110 720 160\">\r\n  <defs>\r\n    <radialGradient id=\"nibGrad\">\r\n      <stop offset=\"0\" stop-color=\"#ffffff\" stop-opacity=\"1\"/>\r\n      <stop offset=\".35\" stop-color=\"#cfe6ff\" stop-opacity=\".75\"/>\r\n      <stop offset=\"1\" stop-color=\"#6fa8ff\" stop-opacity=\"0\"/>\r\n    </radialGradient>\r\n  </defs>\r\n  <g id=\"sigStroke\"></g>\r\n  <g id=\"sigFill\"></g>\r\n  <g id=\"nib\" style=\"opacity:0\"><circle r=\"13\" fill=\"url(#nibGrad)\"/><circle r=\"2.6\" fill=\"#fff\"/></g>\r\n</svg>\r\n\r\n<div id=\"hudZone\">\r\n  <div id=\"hud\">\r\n    <button id=\"bReplay\" title=\"重播开场\">↻ 重播</button>\r\n    <button id=\"bPause\" title=\"暂停 / 继续\">❚❚ 暂停</button>\r\n    <button id=\"bQuality\" title=\"画质切换\">画质 · 标准 15万</button>\r\n    <button id=\"bCode\" title=\"代码氛围层\">代码层 · 关</button>\r\n  </div>\r\n</div>\r\n<div id=\"err\" role=\"status\" aria-live=\"polite\"></div>\r\n\r\n","css":"\r\n  html,body{margin:0;height:100%;background:#02040b;overflow:hidden;}\r\n  body{font-family:-apple-system,BlinkMacSystemFont,\"Segoe UI\",\"PingFang SC\",\"Microsoft YaHei\",sans-serif;}\r\n  #c{position:fixed;inset:0;width:100cqw;height:100cqh;display:block;outline:none;}\r\n\r\n  /* ---------- code ambience layer ---------- */\r\n  #code{position:fixed;left:0;top:0;bottom:0;width:50cqw;z-index:2;pointer-events:none;\r\n    background:linear-gradient(90deg,rgba(4,7,16,.80) 0%,rgba(4,7,16,.55) 45%,rgba(4,7,16,0) 100%);\r\n    -webkit-mask-image:linear-gradient(90deg,#000 0%,#000 50%,transparent 100%);\r\n            mask-image:linear-gradient(90deg,#000 0%,#000 50%,transparent 100%);\r\n    opacity:0;transition:opacity .8s ease;overflow:hidden;}\r\n  #code.on{opacity:.92;}\r\n  #code .bar{display:flex;gap:7px;padding:16px 22px 6px;}\r\n  #code .bar i{width:10px;height:10px;border-radius:50%;display:block;opacity:.75}\r\n  #code .bar i:nth-child(1){background:#ff5f57}#code .bar i:nth-child(2){background:#febc2e}#code .bar i:nth-child(3){background:#28c840}\r\n  #code .tab{font:11px/1 Menlo,Consolas,monospace;color:#7f93b5;padding:4px 22px 10px;letter-spacing:.04em}\r\n  #codePre{margin:0;padding:0 22px 40px;font:12.5px/1.6 \"JetBrains Mono\",\"Fira Code\",Menlo,Consolas,monospace;\r\n    color:#9fb3d6;white-space:pre;height:calc(100% - 70px);overflow:hidden;}\r\n  #codePre .k{color:#c792ea}#codePre .s{color:#c3e88d}#codePre .n{color:#f78c6c}\r\n  #codePre .c{color:#56688a;font-style:italic}#codePre .f{color:#82aaff}#codePre .t{color:#ffcb6b}\r\n  #codePre .cur{display:inline-block;width:7px;height:14px;background:#9fd2ff;vertical-align:-2px;animation:blink 1s steps(1) infinite}\r\n  @keyframes blink{50%{opacity:0}}\r\n\r\n  /* ---------- signature ---------- */\r\n  #sig{position:fixed;left:50%;bottom:1.6cqh;transform:translateX(-50%);width:min(28cqw,560px);height:auto;\r\n    z-index:3;pointer-events:none;overflow:visible;\r\n    filter:drop-shadow(0 0 3px rgba(205,228,255,.95)) drop-shadow(0 0 12px rgba(120,170,255,.55));}\r\n  #sig .st{fill:none;stroke:#eef6ff;stroke-width:1.15;stroke-linecap:round;stroke-linejoin:round;}\r\n  #sig .fl{fill:#f2f8ff;fill-opacity:0;stroke:none;}\r\n\r\n  /* ---------- control capsule ---------- */\r\n  #hudZone{position:fixed;right:0;bottom:0;width:470px;max-width:100cqw;height:130px;z-index:10;}\r\n  #hud{position:absolute;right:22px;bottom:22px;display:flex;gap:2px;padding:5px;border-radius:999px;\r\n    background:rgba(12,20,40,.42);border:1px solid rgba(170,205,255,.16);\r\n    -webkit-backdrop-filter:blur(14px) saturate(1.3);backdrop-filter:blur(14px) saturate(1.3);\r\n    box-shadow:0 8px 30px rgba(0,0,0,.35);opacity:0;transform:translateY(8px);\r\n    transition:opacity .35s ease,transform .35s ease;}\r\n  #hudZone:hover #hud,#hud:focus-within{opacity:1;transform:none;}\r\n  #hud button{appearance:none;border:0;background:transparent;color:#dbe7ff;font-size:12px;letter-spacing:.02em;\r\n    padding:8px 14px;border-radius:999px;cursor:pointer;white-space:nowrap;transition:background .2s,color .2s;}\r\n  #hud button:hover{background:rgba(255,255,255,.09);}\r\n  #hud button.on{color:#ffd796;}\r\n  #err{position:fixed;left:12px;top:12px;z-index:20;color:#ff9b9b;font:12px/1.4 monospace;white-space:pre-wrap;max-width:80cqw;pointer-events:none}\r\n\n    .motion-frame{container-type:size;height:var(--motion-height)!important}\n    .motion-body{height:100%;background:#02040b}\n    #c{width:100%;height:100%;touch-action:none}\n    #hud{right:12px;bottom:12px;max-width:calc(100cqw - 24px);flex-wrap:wrap;justify-content:center}\n    #hud button{min-height:40px;padding:8px 12px}\n    #hud button:focus-visible{outline:2px solid #dbe7ff;outline-offset:1px}\n    @media(hover:none){#hud{opacity:1;transform:none}}\n    @container(max-width:500px){#sig{width:64cqw;bottom:85px}#code{width:90cqw}#hudZone{height:90px}}\n  ","width":1200,"height":750,"responsive":true},options);
  const {document,window,requestAnimationFrame,cancelAnimationFrame,setTimeout,clearTimeout,ResizeObserver}=scope;
  let innerWidth=scope.frame.clientWidth,innerHeight=options.height??750;
  let environmentTarget,painted=false,visible=true;
  const errBox = document.getElementById('err');


/* =====================================================================
   0. CONSTANTS & HELPERS
   ===================================================================== */
const H = 10.6, R = 4.2, TIERS = 9;
const QUALITY = { std: 150000, ultra: 300000 };
const T_ORB = 0.6, T_ARRIVE = 2.85, T_BURST = 3.2, T_BURST_END = 3.55, T_CLOUD = 4.8, T_TREE = 5.85, T_STAR = 8.4, T_WRITE = 8.95, WRITE_DUR = 2.8;

function mulberry32(a) {
  return function () {
    a |= 0; a = (a + 0x6D2B79F5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}
const clamp = (x, a, b) => Math.min(b, Math.max(a, x));
const smooth = (a, b, x) => { const t = clamp((x - a) / (b - a), 0, 1); return t * t * (3 - 2 * t); };
const easeInOutQuad = k => k < 0.5 ? 2 * k * k : 1 - Math.pow(-2 * k + 2, 2) / 2;
const easeInOutCubic = k => k < 0.5 ? 4 * k * k * k : 1 - Math.pow(-2 * k + 2, 3) / 2;

/* conical surface radius of the tree at height y */
function surfR(y) { const f = clamp((y - 0.3) / (H - 0.3), 0, 1); return R * (1 - f) * 0.97 + 0.1; }
/* 4.5-turn conical helix: y 0.4 → 10.6, floating +0.35..+0.6 outside the needles */
function ribbonPoint(u, out = new THREE.Vector3()) {
  const y = 0.4 + u * 10.2;
  const r = surfR(y) * 1.2 + 0.45 + 0.15 * (0.5 + 0.5 * Math.sin(u * Math.PI * 14));
  const th = u * 4.5 * Math.PI * 2 + 0.4;
  return out.set(Math.cos(th) * r, y, Math.sin(th) * r);
}
const ORB_CENTER = new THREE.Vector3(0, 6.0, 0);
function cometPos(k, out = new THREE.Vector3()) {
  const u = easeInOutQuad(clamp(k, 0, 1));
  ribbonPoint(u, out);
  return out.lerpVectors(ORB_CENTER, out.clone(), smooth(0, 0.12, k));
}

/* =====================================================================
   1. RENDERER / CAMERA / CONTROLS / POST
   ===================================================================== */
const canvas = document.getElementById('c');
const renderer = new THREE.WebGLRenderer({ canvas, antialias: false, powerPreference: 'high-performance' });

const PR = Math.min(window.devicePixelRatio || 1, 2);
renderer.setPixelRatio(PR);
renderer.setSize(innerWidth, innerHeight);
renderer.toneMapping = THREE.ACESFilmicToneMapping;
renderer.toneMappingExposure = 1.0;
renderer.outputColorSpace = THREE.SRGBColorSpace;
renderer.setClearColor(0x02040b, 1);

const scene = new THREE.Scene();
scene.fog = new THREE.FogExp2(0x142446, 0.021);

const camera = new THREE.PerspectiveCamera(38, innerWidth / innerHeight, 0.05, 1200);
const target = new THREE.Vector3(0, 5.6, 0);
function fitDistance(aspect) {
  const tanH = Math.tan(THREE.MathUtils.degToRad(38 / 2));
  const needV = Math.max(15.0, 12.8 / aspect);     // tree ≈ 78% of frame height, never clipped sideways
  return needV / (2 * tanH);
}
let fitD = fitDistance(innerWidth / innerHeight);
{ // place camera at fitD from target on a low, slightly up-looking line
  const dir = new THREE.Vector3(0, -0.062, 1).normalize();
  camera.position.copy(target).addScaledVector(dir, fitD);
}
camera.lookAt(target);

const controls = new OrbitControls(camera, canvas);
controls.target.copy(target);
controls.enableDamping = true;
controls.dampingFactor = 0.05;
controls.enablePan = false;
controls.minDistance = 7;
controls.maxDistance = 48;
controls.maxPolarAngle = Math.PI * 0.56;
controls.minPolarAngle = Math.PI * 0.18;
controls.rotateSpeed = 0.55;
controls.zoomSpeed = 0.7;
controls.update();

const composer = new EffectComposer(renderer);
composer.setPixelRatio(PR);
composer.setSize(innerWidth, innerHeight);
composer.addPass(new RenderPass(scene, camera));
const bloom = new UnrealBloomPass(new THREE.Vector2(innerWidth, innerHeight), 0.62, 0.5, 0.42);
composer.addPass(bloom);

const GradeShader = {
  uniforms: { tDiffuse: { value: null }, uFlash: { value: 0 }, uFlashY: { value: 0.6 }, uT: { value: 0 }, uVig: { value: 0.95 } },
  vertexShader: `varying vec2 vUv; void main(){ vUv = uv; gl_Position = projectionMatrix*modelViewMatrix*vec4(position,1.0); }`,
  fragmentShader: `
    uniform sampler2D tDiffuse; uniform float uFlash, uFlashY, uT, uVig; varying vec2 vUv;
    float h12(vec2 p){ vec3 p3 = fract(vec3(p.xyx)*0.1031); p3 += dot(p3, p3.yzx+33.33); return fract((p3.x+p3.y)*p3.z); }
    void main(){
      vec3 c = texture2D(tDiffuse, vUv).rgb;
      float band = exp(-pow((vUv.y - uFlashY)*7.5, 2.0));
      float thin = exp(-pow((vUv.y - uFlashY)*60.0, 2.0));
      c += uFlash * vec3(0.42, 0.66, 1.0) * (0.22 + 0.85*band + 1.6*thin);
      vec2 q = (vUv - 0.5)*vec2(1.0, 1.18);
      c *= clamp(1.0 - dot(q,q)*uVig, 0.0, 1.0);
      gl_FragColor = vec4(max(c, 0.0), 1.0);
    }`
};
const gradePass = new ShaderPass(GradeShader);
composer.addPass(gradePass);
composer.addPass(new OutputPass());

/* shared uniforms */
const U = {
  uT: { value: 0 },
  uPx: { value: 1 },
  uWaveY: { value: -10 },
  uAspect: { value: innerWidth / innerHeight },
  uPR: { value: PR },
  uFade: { value: 0 },
  uAur: { value: 0.3 },
};
function updatePx() {
  const v = new THREE.Vector2(); renderer.getDrawingBufferSize(v);
  U.uPx.value = v.y * 0.5 / Math.tan(THREE.MathUtils.degToRad(camera.fov / 2));
}
updatePx();

/* =====================================================================
   2. GLSL CHUNKS
   ===================================================================== */
const NOISE = `
float hash12(vec2 p){ vec3 p3 = fract(vec3(p.xyx)*0.1031); p3 += dot(p3, p3.yzx+33.33); return fract((p3.x+p3.y)*p3.z); }
float hash13(vec3 p3){ p3 = fract(p3*0.1031); p3 += dot(p3, p3.zyx+31.32); return fract((p3.x+p3.y)*p3.z); }
float vnoise(vec2 p){ vec2 i = floor(p), f = fract(p); vec2 u = f*f*(3.0-2.0*f);
  return mix(mix(hash12(i), hash12(i+vec2(1.0,0.0)), u.x), mix(hash12(i+vec2(0.0,1.0)), hash12(i+vec2(1.0,1.0)), u.x), u.y); }
float fbm(vec2 p){ float v = 0.0, a = 0.5; mat2 m = mat2(1.6, 1.2, -1.2, 1.6);
  for(int i=0;i<4;i++){ v += a*vnoise(p); p = m*p; a *= 0.5; } return v; }
`;
const AURORA = (steps) => `
float auroraR(float phi, float t, float base, float sd){
  vec2 cs = vec2(cos(phi), sin(phi));
  return base + 0.30*sin(2.0*phi + t*0.045 + sd) + 0.16*sin(5.0*phi - t*0.032 + 1.3 + sd) + 0.07*sin(11.0*phi + t*0.08 + sd)
              + (vnoise(cs*2.2 + vec2(t*0.02, sd*3.0)) - 0.5)*0.45;
}
vec2 cs2(float a){ return vec2(cos(a), sin(a)); }
vec3 aurora(vec3 dir, float t){
  vec3 acc = vec3(0.0);
  if(dir.y < 0.0) return acc;
  float phi = atan(dir.x, -dir.z);
  // vertical ray striations, seamless all the way round (noise sampled on circles)
  float r1 = vnoise(cs2(phi + t*0.0090)*36.0  + vec2(0.0, t*0.05));
  float r2 = vnoise(cs2(phi - t*0.0060)*92.0  + vec2(3.1, t*0.09));
  float r3 = vnoise(cs2(phi + t*0.0043)*210.0 + vec2(7.7, 0.0));
  float rays = 0.5*r1 + 0.32*r2 + 0.18*r3;
  float pulse = 0.62 + 0.38*sin(phi*5.0 - t*0.5) * sin(phi*2.0 + t*0.21);
  float gap2 = smoothstep(-0.4, 0.6, sin(phi*2.0 + 0.6 + t*0.01));
  float dither = fract(52.9829189*fract(dot(gl_FragCoord.xy, vec2(0.06711056, 0.00583715))));
  float rA = auroraR(phi, t, 1.72, 0.0), rB = auroraR(phi + 1.0, t*0.8, 2.5, 3.0);
  float hz = length(dir.xz)/(dir.y + 0.35);
  for(int i=0;i<${steps};i++){
    float k = (float(i) + dither)/float(${steps});
    float L = hz*(1.0 + k);
    float s1 = L - rA, s2 = L - rB;
    float line = exp(-s1*s1/0.009) + 0.5*exp(-s2*s2/0.006)*gap2;
    float band = line*(0.42 + 0.8*rays);
    float b = smoothstep(0.55, 0.95, band) + band*0.2;
    vec3 c = mix(vec3(0.10,0.85,0.62), vec3(0.45,0.35,0.95), smoothstep(0.06, 0.8, k));
    c += vec3(0.55, 0.12, 0.35)*exp(-k*40.0)*0.5;           // thin magenta fringe on the lower hem
    acc += c*b*pow(1.0 - k, 1.5);
  }
  acc /= float(${steps});
  acc *= pulse;
  float hm = smoothstep(0.0, 0.12, dir.y);
  return acc*hm*3.0*uAur;
}
vec3 skyBase(vec3 d){
  float h = d.y;
  vec3 top = vec3(0.0016, 0.0034, 0.0105);
  vec3 hor = vec3(0.0070, 0.0180, 0.0580);
  vec3 col = mix(hor, top, smoothstep(0.0, 0.6, h));
  col = mix(col, hor*0.55, smoothstep(0.0, -0.25, h));
  col += vec3(0.006, 0.016, 0.045)*exp(-abs(h)*12.0);
  col += vec3(0.010, 0.020, 0.018)*exp(-max(h, 0.0)*7.0)*0.6;   // faint green airglow
  return col;
}`;
const SOFT_POINT_FS = `
varying vec3 vCol; varying float vA;
void main(){
  vec2 q = gl_PointCoord*2.0 - 1.0; float d2 = dot(q,q);
  if(d2 > 1.0) discard;
  float g = exp(-d2*6.0); float core = exp(-d2*22.0);
  gl_FragColor = vec4(vCol*(g*0.6 + core*0.85), vA);
}`;
const MIRROR_CHUNK = `
#ifdef MIRROR
  wp.y = -wp.y;
  wp.x += sin(wp.y*2.3 + uT*1.3)*0.03;
  a *= 0.55*exp(wp.y*0.10);
#endif`;

function pointsMaterial(vs, fs, uniforms, mirror) {
  return new THREE.ShaderMaterial({
    uniforms, vertexShader: vs, fragmentShader: fs,
    defines: mirror ? { MIRROR: 1 } : {},
    transparent: true, depthWrite: false, depthTest: true,
    blending: THREE.AdditiveBlending,
  });
}
function addPoints(parent, geo, vs, fs, uniforms, order, withMirror) {
  const p = new THREE.Points(geo, pointsMaterial(vs, fs, uniforms, false));
  p.frustumCulled = false; p.renderOrder = order; parent.add(p);
  let m = null;
  if (withMirror) {
    m = new THREE.Points(geo, pointsMaterial(vs, fs, uniforms, true));
    m.frustumCulled = false; m.renderOrder = 1; parent.add(m);
  }
  return { main: p, mirror: m };
}

/* =====================================================================
   3. SKY DOME — stars + 22-step FBM aurora curtains
   ===================================================================== */
const sky = new THREE.Mesh(
  new THREE.SphereGeometry(500, 64, 32),
  new THREE.ShaderMaterial({
    uniforms: { uT: U.uT, uFade: U.uFade, uAur: U.uAur },
    vertexShader: `varying vec3 vDir; void main(){ vDir = position; gl_Position = projectionMatrix*modelViewMatrix*vec4(position,1.0); }`,
    fragmentShader: `
      uniform float uT, uFade, uAur; varying vec3 vDir;
      ${NOISE}
      ${AURORA(22)}
      void main(){
        vec3 d = normalize(vDir); float h = d.y;
        vec3 col = skyBase(d);
        float phi = atan(d.x, -d.z), el = asin(clamp(h, -1.0, 1.0));
        float above = smoothstep(0.0, 0.08, h);
        // Milky Way: dusty band along a tilted great circle with dark lanes
        vec3 mwN = normalize(vec3(0.55, 0.32, 0.77));
        float mwd = dot(d, mwN);
        float mw = exp(-mwd*mwd/0.02);
        float dust = fbm(d.xy*5.0 + d.z*3.0);
        float lanes = smoothstep(0.5, 0.72, fbm(d.zx*11.0 + d.y*4.0));
        col += vec3(0.016, 0.018, 0.040)*mw*(0.35 + dust)*(1.0 - 0.7*lanes*mw)*above;
        // stars: fine field + bright stars with a tiny cross, colour temperature, twinkle
        float starA = 0.0; vec3 starC = vec3(0.0);
        {
          vec3 q = d*230.0; vec3 id = floor(q); float r = hash13(id);
          float th = 0.9965 - mw*0.004;
          if(r > th){ vec3 f = fract(q) - 0.5; float s = smoothstep(0.42, 0.0, length(f))*0.8;
            float tw = 0.75 + 0.25*sin(uT*(0.6 + r*6.0) + r*77.0);
            starC += mix(vec3(1.0, 0.85, 0.7), vec3(0.7, 0.82, 1.0), hash13(id + 3.1))*s*tw*0.55; }
        }
        {
          vec3 q = d*120.0; vec3 id = floor(q); float r = hash13(id);
          if(r > 0.9965){ vec3 f = fract(q) - 0.5; float l = length(f);
            float s = smoothstep(0.22, 0.0, l) + 0.35*smoothstep(0.03, 0.0, min(abs(f.x), abs(f.y)))*smoothstep(0.45, 0.0, l);
            float tw = 0.75 + 0.25*sin(uT*(0.5 + r*5.0) + r*53.0);
            starC += mix(vec3(1.0, 0.9, 0.78), vec3(0.75, 0.86, 1.0), hash13(id + 9.7))*s*tw*1.6; }
        }
        col += starC*above*smoothstep(0.01, 0.2, h);
        // shooting star every ~6.5 s once the celebration starts
        {
          float ms = floor(uT/6.5), mt = uT - ms*6.5 - 1.2;
          if(uT > 9.0 && mt > 0.0 && mt < 0.85){
            float a1 = hash12(vec2(ms, 1.7)), a2 = hash12(vec2(ms, 4.3));
            vec2 st = vec2(-0.55 + 1.1*a1, 0.36 + 0.2*a2);
            vec2 v = vec2(a1 < 0.5 ? 0.55 : -0.55, -0.2);
            vec2 head = st + v*mt, tail = head - v*0.3;
            vec2 qq = vec2(phi, el), pa = qq - tail, ba = head - tail;
            float hh = clamp(dot(pa, ba)/dot(ba, ba), 0.0, 1.0);
            float dd = length(pa - ba*hh);
            col += vec3(0.8, 0.9, 1.0)*exp(-dd*dd/0.0000028)*hh*hh*sin(3.14159*mt/0.85)*2.4;
          }
        }
        vec3 aur = aurora(d, uT);
        col += aur;
        // low drifting cloud wisps near the horizon, faintly lit by the aurora
        vec2 cp = d.xz/(h + 0.09);
        float cl = fbm(cp*0.55 + vec2(uT*0.012, uT*0.004));
        float cm = smoothstep(0.52, 0.78, cl)*smoothstep(0.01, 0.06, h)*(1.0 - smoothstep(0.14, 0.3, h));
        vec3 cloudC = vec3(0.008, 0.016, 0.040) + vec3(0.03, 0.12, 0.1)*uAur*0.35;
        col = mix(col, cloudC, cm*0.7);
        gl_FragColor = vec4(col*uFade, 1.0);
      }`,
    side: THREE.BackSide, depthWrite: false, depthTest: false, fog: false,
  })
);
sky.renderOrder = -10; sky.frustumCulled = false;
scene.add(sky);

/* =====================================================================
   4. FOREST SILHOUETTES (+ mirrored copy under the ice)
   ===================================================================== */
function buildForest() {
  const rand = mulberry32(7741);
  const geos = [];
  const spots = [];
  for (let i = 0; i < 16; i++) spots.push([(-1 + 2 * (i + rand() * 0.8) / 16) * 60, -30 - rand() * 30]);
  for (let i = 0; i < 6; i++) { const s = i % 2 ? 1 : -1; spots.push([s * (20 + rand() * 18), -20 - rand() * 10]); }
  // the rest of the ring: sides and behind the default camera, so every angle has a treeline
  for (let i = 0; i < 70; i++) { const az = (62 + (i + rand() * 0.85) / 70 * 236) * Math.PI / 180, r = 31 + rand() * 32;
    spots.push([Math.sin(az) * r, -Math.cos(az) * r]); }
  for (const [x, z] of spots) {
    const h = 5 + rand() * 7 + (Math.hypot(x, z) > 45 ? 3 : 0);
    const layers = 4 + Math.floor(rand() * 3);
    const trunk = new THREE.CylinderGeometry(0.12 * h / 10, 0.18 * h / 10, h * 0.25, 6).translate(x, h * 0.125, z);
    geos.push(trunk);
    for (let l = 0; l < layers; l++) {
      const f = l / layers;
      const rr = h * 0.30 * (1 - f * 0.78);
      const ch = h * 0.36 * (1 - f * 0.25);
      const y = h * 0.12 + f * h * 0.62;
      geos.push(new THREE.ConeGeometry(rr, ch, 8, 1).translate(x, y + ch / 2, z));
    }
  }
  geos.forEach(g => { g.deleteAttribute('uv'); });
  return mergeGeometries(geos);
}
const forestGeo = buildForest();
const forest = new THREE.Mesh(forestGeo, new THREE.MeshBasicMaterial({ color: 0x060c1c, fog: true }));
scene.add(forest);
const forestMirror = new THREE.Mesh(forestGeo, new THREE.MeshBasicMaterial({ color: 0x050a18, fog: true, side: THREE.DoubleSide }));
forestMirror.scale.y = -1; scene.add(forestMirror);

/* =====================================================================
   5. ICE LAKE — aurora reflection ripples, fresnel, vignette
   ===================================================================== */
const iceUniforms = { uT: U.uT, uFade: U.uFade, uAur: U.uAur, uGlow: { value: 0 } };
const ice = new THREE.Mesh(
  new THREE.PlaneGeometry(800, 800, 1, 1).rotateX(-Math.PI / 2),
  new THREE.ShaderMaterial({
    uniforms: iceUniforms,
    vertexShader: `varying vec3 vW; void main(){ vec4 w = modelMatrix*vec4(position,1.0); vW = w.xyz; gl_Position = projectionMatrix*viewMatrix*w; }`,
    fragmentShader: `
      uniform float uT, uFade, uGlow, uAur; varying vec3 vW;
      ${NOISE}
      ${AURORA(12)}
      float waves(vec2 p, float t){
        float h = 0.0;
        h += sin(dot(p, vec2(0.8, 0.6))*1.3 + t*0.9)*0.5;
        h += sin(dot(p, vec2(-0.5, 0.85))*2.1 + t*1.3)*0.25;
        h += sin(dot(p, vec2(0.95, -0.3))*3.7 - t*1.7)*0.12;
        h += sin(dot(p, vec2(-0.2, -1.0))*6.3 + t*2.2)*0.06;
        h += (fbm(p*0.9 + vec2(t*0.08, -t*0.05)) - 0.5)*0.55;
        float r = length(p);
        h += sin(r*2.4 - t*1.4)*0.22*exp(-r*0.06)*smoothstep(1.5, 4.5, r);   // rings spreading from the tree
        return h;
      }
      void main(){
        vec2 uv = vW.xz; float t = uT;
        float dist = length(vW - cameraPosition);
        float e = 0.08 + dist*0.01;
        float h0 = waves(uv, t), hx = waves(uv + vec2(e, 0.0), t), hz = waves(uv + vec2(0.0, e), t);
        float amp = 0.07*mix(1.0, 0.12, smoothstep(10.0, 45.0, dist));
        vec3 N = normalize(vec3(-(hx - h0)/e*amp, 1.0, -(hz - h0)/e*amp));
        vec3 V = normalize(vW - cameraPosition);
        vec3 Rf = reflect(V, N); Rf.y = max(Rf.y, 0.002);
        vec3 skyR = skyBase(Rf) + aurora(Rf, t)*2.2;
        float fres = 0.02 + 0.98*pow(1.0 - max(dot(-V, N), 0.0), 5.0);
        float d = length(uv);
        vec3 deep = vec3(0.0015, 0.0055, 0.011) + vec3(0.0, 0.03, 0.026)*(0.3 + uAur)*smoothstep(40.0, 5.0, dist)*(0.5 + 0.5*h0);
        vec3 col = mix(deep, skyR, clamp(fres*1.2 + 0.16, 0.0, 1.0));
        // light column + glints: the lit tree mirrored in the ripples
        vec3 L = normalize(vec3(0.0, 5.5, 0.0) - vW);
        float g = max(dot(Rf, L), 0.0);
        col += (vec3(0.55, 0.72, 1.0)*pow(g, 60.0)*0.5 + vec3(1.0, 0.78, 0.45)*pow(g, 900.0)*3.0)*uGlow;
        col += vec3(0.25, 0.42, 0.85)*exp(-d*d*0.04)*0.04*uGlow;
        // star / aurora sparkle glints riding on wave crests
        float crest = smoothstep(0.55, 0.9, h0*0.5 + 0.5);
        col += aurora(vec3(Rf.x, Rf.y + 0.05, Rf.z), t)*crest*0.6*smoothstep(45.0, 12.0, dist);
        // soft aurora caustic lines in the foreground
        float near = smoothstep(30.0, 7.0, dist);
        vec2 cw = uv*0.55 + vec2(fbm(uv*0.3 + t*0.05), fbm(uv*0.3 - t*0.04 + 7.3))*2.4;
        float ca = abs(sin(cw.x*2.0 + t*0.55)*sin(cw.y*2.3 - t*0.45));
        col += vec3(0.06, 0.62, 0.50)*pow(1.0 - ca, 5.0)*0.04*near*(0.4 + uAur);
        col = mix(col, vec3(0.0070, 0.0180, 0.0580)*0.8, 1.0 - exp(-dist*0.009));
        float alpha = mix(0.55, 0.95, smoothstep(8.0, 55.0, d));
        gl_FragColor = vec4(col*uFade, alpha);
      }`,
    transparent: true, depthWrite: false, fog: false,
  })
);
ice.renderOrder = 2;
scene.add(ice);

/* =====================================================================
   6. THE TREE — skeletal drooping pine-branch particle field
   ===================================================================== */
const treeGroup = new THREE.Group();
scene.add(treeGroup);

function buildTreeGeometry(N) {
  const rand = mulberry32(1225);
  const gauss = () => { let u = 0; while (u === 0) u = rand(); const v = rand(); return Math.sqrt(-2 * Math.log(u)) * Math.cos(2 * Math.PI * v); };

  /* --- 9 tiers × (7 + 2·tier) branches, 12-segment drooping spines --- */
  const branches = []; let wsum = 0;
  for (let t = 0; t < TIERS; t++) {
    const f = t / (TIERS - 1);
    const baseY = 0.7 + f * (H - 2.0);
    const reach = R * Math.pow(1 - f * 0.92, 1.08);
    const n = 7 + t * 2;
    for (let b = 0; b < n; b++) {
      const ang = (b / n) * Math.PI * 2 + (rand() - 0.5) * 0.55 + t * 0.61;
      const y0 = baseY + (rand() - 0.5) * 0.42 * (1 - f * 0.4);
      const rch = reach * (0.8 + rand() * 0.32);
      const lift = 0.2 + rand() * 0.1;
      const curl = (rand() - 0.5) * 0.35;
      const spine = [];
      for (let i = 0; i <= 12; i++) {
        const s = i / 12, a = ang + curl * s * s, rr = s * rch;
        const droop = -0.28 * s * s * rch;
        spine.push([Math.cos(a) * rr, y0 + lift * s * rch + droop, Math.sin(a) * rr, a]);
      }
      wsum += rch;
      branches.push({ spine, rch, cum: wsum });
    }
  }
  const pickBranch = (q) => { let lo = 0, hi = branches.length - 1; while (lo < hi) { const m = (lo + hi) >> 1; if (branches[m].cum < q) lo = m + 1; else hi = m; } return branches[lo]; };

  const home = new Float32Array(N * 3), burst = new Float32Array(N * 3), cloud = new Float32Array(N * 3);
  const color = new Float32Array(N * 3), rnd = new Float32Array(N * 4);
  const cInner = [0.10, 0.20, 0.48], cMid = [0.62, 0.78, 1.00], cTip = [0.92, 0.97, 1.00];

  for (let i = 0; i < N; i++) {
    let x, y, z, depth;
    const pr = rand();
    if (pr < 0.035) {                         // trunk core
      y = rand() * H * 0.93; const r = 0.16 * Math.sqrt(rand()) + 0.002, a = rand() * 6.2832;
      x = Math.cos(a) * r; z = Math.sin(a) * r; depth = 0.0;
    } else if (pr < 0.06) {                   // apex spire
      const s = rand(); y = H - 0.95 + s * 0.95; const r = (1 - s) * 0.32 * Math.sqrt(rand()) + 0.002, a = rand() * 6.2832;
      x = Math.cos(a) * r; z = Math.sin(a) * r; depth = 0.6 + 0.4 * s;
    } else if (pr < 0.085) {                  // luminous skirt hugging the ground
      const a = rand() * 6.2832, r = R * (0.55 + 0.5 * Math.sqrt(rand()));
      x = Math.cos(a) * r; z = Math.sin(a) * r; y = 0.06 + Math.pow(rand(), 2) * 0.45; depth = 0.75 + rand() * 0.25;
    } else {                                  // needles along branch spines
      const B = pickBranch(rand() * wsum);
      const s = Math.sqrt(rand());
      const fi = s * 12, i0 = Math.min(11, Math.floor(fi)), fr = fi - i0;
      const p0 = B.spine[i0], p1 = B.spine[i0 + 1];
      const sx = p0[0] + (p1[0] - p0[0]) * fr, sy = p0[1] + (p1[1] - p0[1]) * fr, sz = p0[2] + (p1[2] - p0[2]) * fr;
      const a = p0[3] + (p1[3] - p0[3]) * fr;
      const tx = Math.cos(a), tz = Math.sin(a);
      const w = (0.10 + 0.36 * Math.sin(Math.PI * Math.min(1, s * 0.95 + 0.05))) * (0.45 + 0.55 * B.rch / R);
      if (rand() < 0.62) {                    // fishbone twigs on both sides
        const sign = rand() < 0.5 ? -1 : 1, l = w * 1.5 * Math.pow(rand(), 0.75);
        x = sx - tz * sign * l + tx * l * 0.55 + gauss() * 0.02;
        z = sz + tx * sign * l + tz * l * 0.55 + gauss() * 0.02;
        y = sy - l * 0.32 + gauss() * 0.03;
      } else {                                // fuzz hugging the spine
        x = sx + gauss() * w * 0.35; y = sy + gauss() * w * 0.22; z = sz + gauss() * w * 0.35;
      }
      depth = s;
    }
    home[i * 3] = x; home[i * 3 + 1] = Math.max(0.05, y); home[i * 3 + 2] = z;

    // colour: dark deep blue near trunk → ice-blue → ice white at tips
    let c;
    if (depth < 0.6) { const k = depth / 0.6; c = [cInner[0] + (cMid[0] - cInner[0]) * k, cInner[1] + (cMid[1] - cInner[1]) * k, cInner[2] + (cMid[2] - cInner[2]) * k]; }
    else { const k = (depth - 0.6) / 0.4; c = [cMid[0] + (cTip[0] - cMid[0]) * k, cMid[1] + (cTip[1] - cMid[1]) * k, cMid[2] + (cTip[2] - cMid[2]) * k]; }
    let bk = (0.32 + 0.68 * Math.pow(depth, 1.2)) * (0.85 + rand() * 0.3);
    let size = 0.6 + rand() * 0.8;
    if (depth > 0.8 && rand() < 0.03) { bk *= 1.6; size *= 2.2; }
    color[i * 3] = c[0] * bk; color[i * 3 + 1] = c[1] * bk; color[i * 3 + 2] = c[2] * bk;

    // burst / cloud layouts
    const g = rand();
    let grp, bx, by, bz;
    if (g < 0.18) {                           // high horizontal stardust ring
      grp = 2; const a = rand() * 6.2832, r = 7.6 + gauss() * 0.35 + Math.pow(rand(), 2) * 1.2;
      bx = Math.cos(a) * r; by = 9.8 + gauss() * 0.14; bz = Math.sin(a) * r;
    } else if (g < 0.25) {                    // central transition column
      grp = 1; const a = rand() * 6.2832, r = 0.15 + 0.6 * Math.sqrt(rand());
      bx = Math.cos(a) * r; by = 1.4 + rand() * 9.4; bz = Math.sin(a) * r;
    } else {                                  // two-arm logarithmic spiral galaxy disc
      grp = 0; const arm = rand() < 0.5 ? 0 : Math.PI, rr = 0.35 + Math.pow(rand(), 0.85) * 9.6;
      let th = arm + Math.log(rr / 0.35) / 0.33 + gauss() * 0.28 * (0.5 + rr / 9);
      if (rand() < 0.18) th = rand() * 6.2832;
      bx = Math.cos(th) * rr; bz = Math.sin(th) * rr; by = 0.9 + gauss() * 0.10 * (1.2 - rr / 10);
    }
    burst[i * 3] = bx; burst[i * 3 + 1] = by; burst[i * 3 + 2] = bz;
    { const rr = 5.6 * Math.pow(rand(), 0.9) + 0.01, th = rand() * 6.2832 + rr * 0.6;
      cloud[i * 3] = Math.cos(th) * rr; cloud[i * 3 + 1] = 1.6 + gauss() * 0.22 * (1.15 - rr / 5.6); cloud[i * 3 + 2] = Math.sin(th) * rr * 0.55; }

    rnd[i * 4] = size; rnd[i * 4 + 1] = rand() * 6.2832; rnd[i * 4 + 2] = 0.8 + rand() * 2.6; rnd[i * 4 + 3] = grp;
  }
  const geo = new THREE.BufferGeometry();
  const homeAttr = new THREE.BufferAttribute(home, 3);
  geo.setAttribute('position', homeAttr);
  geo.setAttribute('aHomePos', homeAttr);
  geo.setAttribute('aBurstPos', new THREE.BufferAttribute(burst, 3));
  geo.setAttribute('aCloudPos', new THREE.BufferAttribute(cloud, 3));
  geo.setAttribute('aColor', new THREE.BufferAttribute(color, 3));
  geo.setAttribute('aRnd', new THREE.BufferAttribute(rnd, 4));
  return geo;
}

const TREE_VS = `
uniform float uT, uPx, uWaveY, uGain, uSize;
attribute vec3 aHomePos, aBurstPos, aCloudPos, aColor;
attribute vec4 aRnd;
varying vec3 vCol; varying float vA;
const float H = 10.6;
vec3 rotY(vec3 p, float a){ float c = cos(a), s = sin(a); return vec3(c*p.x - s*p.z, p.y, s*p.x + c*p.z); }
float eio(float x){ return x < 0.5 ? 4.0*x*x*x : 1.0 - pow(-2.0*x + 2.0, 3.0)*0.5; }
float eo4(float x){ return 1.0 - pow(1.0 - x, 4.0); }
void main(){
  float T = uT;
  float grp = aRnd.w;
  vec3 home = aHomePos;
  vec3 apex = vec3(0.0, H, 0.0);
  float tb = max(T - 3.2, 0.0);
  float rb = length(aBurstPos.xz);
  float spinB = grp < 0.5 ? tb*(1.9/(0.7 + rb*0.22)) : (grp > 1.5 ? tb*0.35 : tb*0.8);
  vec3 burstR = rotY(aBurstPos, spinB);
  vec3 cloudR = rotY(aCloudPos, tb*1.6/(0.6 + length(aCloudPos.xz)*0.3));
  vec3 p = home; float a = 1.0; float br = 1.0;
  float hN = clamp(home.y/H, 0.0, 1.0);

  if(T < 3.2){
    p = apex; a = 0.0;
  } else if(T < 4.3){                                    // bloom: a staggered, swirling unfurl from the star
    float delay = (grp < 0.5 ? clamp(rb/9.6, 0.0, 1.0)*0.18 : (grp > 1.5 ? 0.03 : 0.07)) + fract(aRnd.y*7.13)*0.06;
    float k = clamp((T - 3.2 - delay)/0.8, 0.0, 1.0);
    float e = (1.0 - exp2(-9.0*k))/(1.0 - exp2(-9.0));  // ease-out expo: fast release, long soft settle
    vec3 dv = burstR - apex;
    vec3 src = apex + normalize(dv + vec3(1e-4))*0.12;
    vec3 q = mix(src, burstR, e) - apex;
    p = apex + rotY(q, (1.0 - e)*(grp < 0.5 ? 1.5 : 0.6));
    a = smoothstep(0.0, 0.12, k);
    br = mix(1.8, 0.75, smoothstep(0.0, 1.0, k));
    if(grp > 1.5){                                       // halo ring keeps drifting up and out, then melts away
      float kR = clamp((T - 3.85)/0.8, 0.0, 1.0);
      p.xz *= 1.0 + kR*0.35; p.y += kR*1.2; a *= 1.0 - smoothstep(0.0, 0.85, kR);
    }
  } else if(T < 4.95){                                   // galaxy gathers into a nebula
    float k = clamp((T - 4.3)/0.65, 0.0, 1.0); float e = eio(k);
    if(grp > 1.5){ p = burstR*vec3(1.35, 1.0, 1.35) + vec3(0.0, 1.2, 0.0); a = 0.0; }
    else { p = mix(burstR, cloudR, e); br = mix(0.75, 0.3, e); }
  } else {                                               // spiral rise into the 9-tier skeleton
    float k = clamp((T - 4.95 - hN*0.42)/0.63, 0.0, 1.0);
    float e = eio(k);
    vec3 s = cloudR;
    float ths = atan(s.z, s.x + 1e-5), thh = atan(home.z, home.x + 1e-5);
    float d = mod(thh - ths + 3.14159265, 6.28318531) - 3.14159265;
    float th = ths + (d + 6.28318531)*e;
    float r = mix(length(s.xz), length(home.xz), e) + sin(e*3.14159265)*0.6*(1.0 - hN*0.5);
    float y = mix(s.y, home.y, e);
    p = vec3(cos(th)*r, y, sin(th)*r);
    if(k >= 1.0) p = home;
    if(grp > 1.5) a = smoothstep(0.0, 0.7, k);
    br = mix(0.3, 0.5, e);
    // bottom-up lighting wave
    float lit = clamp((uWaveY - home.y)/0.9, 0.0, 1.0);
    float front = exp(-pow((home.y - uWaveY)/0.45, 2.0));
    br = mix(br, 1.0, lit) + front*0.9;
    if(T > 5.9){ float sw = hN; p.x += sin(T*0.9 + home.y*0.8 + aRnd.y)*0.012*sw; p.z += cos(T*0.7 + home.y*0.6)*0.012*sw; }
  }

  float tw = 0.78 + 0.22*sin(T*aRnd.z + aRnd.y);
  float lit2 = clamp((uWaveY - home.y)/0.9, 0.0, 1.0);
  float spark = pow(max(0.0, sin(T*aRnd.z*0.31 + aRnd.y*7.0)), 30.0)*step(0.9, length(aColor))*lit2;

  vec4 wp = modelMatrix*vec4(p, 1.0);
  ${MIRROR_CHUNK}
  vec4 mv = viewMatrix*wp;
  gl_Position = projectionMatrix*mv;
  float boost = grp > 0.5 ? 1.0 + 1.3*(1.0 - smoothstep(4.4, 5.5, T))*step(3.2, T) : 1.0;
  float ps = uSize*aRnd.x*boost*uPx/max(-mv.z, 0.1);
  float fa = 1.0;
  if(ps < 1.8){ fa = ps*ps/3.24; ps = 1.8; }
  gl_PointSize = min(ps, 64.0);
  float burstK = step(3.2, T)*(1.0 - smoothstep(4.4, 5.5, T));
  vCol = aColor*(br*tw + spark*2.2)*uGain*(1.0 + burstK*(grp > 1.5 ? 0.9 : (grp > 0.5 ? 0.1 : 1.1)));
  vA = a*fa;
}`;

const treeUniforms = { uT: U.uT, uPx: U.uPx, uWaveY: U.uWaveY, uGain: { value: 0.55 }, uSize: { value: 0.04 } };
let quality = 'std';
let treeGeo = buildTreeGeometry(QUALITY[quality]);
const treePts = addPoints(treeGroup, treeGeo, TREE_VS, SOFT_POINT_FS, treeUniforms, 5, true);
function setGain(N) { treeUniforms.uGain.value = 0.2 * Math.pow(QUALITY.std / N, 0.8); }
setGain(QUALITY[quality]);

/* =====================================================================
   7. FAIRY LIGHTS — 7 wavy champagne-gold strands × 180 beads
   ===================================================================== */
{
  const rand = mulberry32(2024);
  const S = 7, B = 220, n = S * B;
  const pos = new Float32Array(n * 3), info = new Float32Array(n * 4);
  for (let s = 0; s < S; s++) {
    const ph = (s / S) * Math.PI * 2, turns = 2.7 + (s % 3) * 0.25;
    for (let j = 0; j < B; j++) {
      const u = j / (B - 1), i = s * B + j;
      const y = 0.55 + u * 9.45 - 0.18 * Math.pow(Math.sin(u * Math.PI * 9), 2);
      const r = surfR(y) * 0.99 + 0.06;
      const th = ph + u * turns * Math.PI * 2;
      pos[i * 3] = Math.cos(th) * r; pos[i * 3 + 1] = y; pos[i * 3 + 2] = Math.sin(th) * r;
      info[i * 4] = rand() * 6.2832; info[i * 4 + 1] = 1.2 + rand() * 2.8; info[i * 4 + 2] = s; info[i * 4 + 3] = 0.75 + rand() * 0.5;
    }
  }
  const geo = new THREE.BufferGeometry();
  geo.setAttribute('position', new THREE.BufferAttribute(pos, 3));
  geo.setAttribute('aInfo', new THREE.BufferAttribute(info, 4));
  const vs = `
    uniform float uT, uPx, uWaveY; attribute vec4 aInfo;
    varying vec3 vCol; varying float vA;
    void main(){
      vec3 p = position;
      float lit = clamp((uWaveY - p.y)/0.5, 0.0, 1.0);
      float breath = 0.6 + 0.4*sin(uT*aInfo.y + aInfo.x);
      float front = exp(-pow((p.y - uWaveY)/0.4, 2.0));
      float a = lit;
      vec4 wp = modelMatrix*vec4(p, 1.0);
      ${MIRROR_CHUNK}
      vec4 mv = viewMatrix*wp;
      gl_Position = projectionMatrix*mv;
      gl_PointSize = clamp(0.085*aInfo.w*(0.85 + 0.3*breath)*uPx/max(-mv.z, 0.1), 1.3, 40.0);
      vCol = vec3(1.0, 0.74, 0.38)*(1.5*breath + 0.35)*(1.0 + 2.0*front);
      vA = a;
    }`;
  addPoints(treeGroup, geo, vs, SOFT_POINT_FS, { uT: U.uT, uPx: U.uPx, uWaveY: U.uWaveY }, 6, true);
}

/* =====================================================================
   8. GLOWING SPIRAL RIBBON — 4.5 turns
   ===================================================================== */
const ribbonU = { uT: U.uT, uPx: U.uPx, uRev1: { value: 0 }, uA1: { value: 0 }, uRev2: { value: -1 } };
{
  const n = 14000; const pos = new Float32Array(n * 3), au = new Float32Array(n); const v = new THREE.Vector3();
  for (let i = 0; i < n; i++) { const u = i / (n - 1); ribbonPoint(u, v); pos[i * 3] = v.x; pos[i * 3 + 1] = v.y; pos[i * 3 + 2] = v.z; au[i] = u; }
  const geo = new THREE.BufferGeometry();
  geo.setAttribute('position', new THREE.BufferAttribute(pos, 3));
  geo.setAttribute('aU', new THREE.BufferAttribute(au, 1));
  const vs = `
    uniform float uT, uPx, uRev1, uA1, uRev2; attribute float aU;
    varying vec3 vCol; varying float vA;
    void main(){
      float v1 = step(aU, uRev1)*uA1;
      float head1 = exp(-max(uRev1 - aU, 0.0)*60.0)*v1;
      float v2 = smoothstep(aU - 0.004, aU, uRev2);
      float head2 = exp(-abs(uRev2 - aU)*50.0)*v2;
      float a = max(v1, v2);
      vec4 wp = modelMatrix*vec4(position, 1.0);
      ${MIRROR_CHUNK}
      vec4 mv = viewMatrix*wp;
      gl_Position = projectionMatrix*mv;
      gl_PointSize = clamp(0.032*uPx/max(-mv.z, 0.1)*(1.0 + head1*2.0 + head2), 1.3, 40.0);
      vCol = vec3(0.86, 0.93, 1.0)*(0.36 + head1*3.0 + head2*2.4)*(0.85 + 0.15*sin(uT*3.0 + aU*80.0));
      vA = a;
    }`;
  addPoints(treeGroup, geo, vs, SOFT_POINT_FS, ribbonU, 6, true);
}

/* =====================================================================
   9. COMET STARDUST TRAIL — sinking, drifting sparkle wake
   ===================================================================== */
{
  const rand = mulberry32(31);
  const n = 16000; const pos = new Float32Array(n * 3), vel = new Float32Array(n * 3), info = new Float32Array(n * 4);
  const v = new THREE.Vector3();
  const g = () => (rand() + rand() + rand() - 1.5) * 0.8;
  for (let i = 0; i < n; i++) {
    const clustered = rand() < 0.65;
    const k = clustered ? (Math.floor(rand() * 70) + 0.5) / 70 : rand(); cometPos(k, v);
    const sp = clustered ? 0.22 : 0.08;
    pos[i * 3] = v.x + g() * sp; pos[i * 3 + 1] = v.y + g() * sp; pos[i * 3 + 2] = v.z + g() * sp;
    vel[i * 3] = g() * (clustered ? 0.18 : 0.35); vel[i * 3 + 1] = g() * 0.12 - 0.12; vel[i * 3 + 2] = g() * (clustered ? 0.18 : 0.35);
    info[i * 4] = T_ORB + k * (T_ARRIVE - T_ORB); info[i * 4 + 1] = 0.5 + rand() * 0.9; info[i * 4 + 2] = rand() < 0.22 ? 1 : 0; info[i * 4 + 3] = rand();
  }
  const geo = new THREE.BufferGeometry();
  geo.setAttribute('position', new THREE.BufferAttribute(pos, 3));
  geo.setAttribute('aVel', new THREE.BufferAttribute(vel, 3));
  geo.setAttribute('aInfo', new THREE.BufferAttribute(info, 4));
  const vs = `
    uniform float uT, uPx; attribute vec3 aVel; attribute vec4 aInfo;
    varying vec3 vCol; varying float vA;
    void main(){
      float age = uT - aInfo.x;
      vec3 p = position; float a = 0.0;
      if(age > 0.0){
        p = position + aVel*(1.0 - exp(-age*0.8))*1.2 + vec3(0.0, -0.10*age - 0.02*age*age, 0.0);
        a = smoothstep(0.0, 0.03, age)*exp(-age*0.45)*(1.0 - smoothstep(3.6, 6.6, uT));
      }
      vec4 wp = modelMatrix*vec4(p, 1.0);
      vec4 mv = viewMatrix*wp;
      gl_Position = projectionMatrix*mv;
      gl_PointSize = clamp(0.05*aInfo.y*uPx/max(-mv.z, 0.1), 1.5, 30.0);
      vCol = mix(vec3(0.8, 0.9, 1.0), vec3(1.0, 0.82, 0.55), aInfo.z)*(0.7 + 1.8*exp(-max(age, 0.0)*4.0))*(0.75 + 0.25*sin(uT*9.0 + aInfo.w*40.0));
      vA = a;
    }`;
  addPoints(treeGroup, geo, vs, SOFT_POINT_FS, { uT: U.uT, uPx: U.uPx }, 6, false);
}

/* =====================================================================
   10. CRYSTAL & METAL BAUBLES — instanced, refraction + dispersion,
       thin-film iridescence, ball-lens caustic, inner glitter
   ===================================================================== */
const baubleU = { uT: U.uT, uWaveY: U.uWaveY };
const baubleData = [];          // {pos, size, y} for caps
{
  const PAL = [
    ['#e0b54a', '#4a3208', '#fff8d8'], ['#c9d2df', '#3a4254', '#ffffff'], ['#5fb4d6', '#0b2a3d', '#e0f6ff'],
    ['#2a7f9e', '#06202c', '#a8e6ff'], ['#d8b98a', '#3b2a14', '#fff3e0'],
  ].map(p => p.map(h => new THREE.Color(h)));
  const GLASS = [0, 1, 1, 1, 0];                    // gold & champagne = polished metal, the rest = crystal
  const rand = mulberry32(2512);
  const n = 54;
  const geo = new THREE.SphereGeometry(1, 48, 32);
  const aBase = new Float32Array(n * 3), aDark = new Float32Array(n * 3), aHi = new Float32Array(n * 3), aInf = new Float32Array(n * 4);
  const mats = [];
  const m4 = new THREE.Matrix4(), q = new THREE.Quaternion(), sc = new THREE.Vector3(), ps = new THREE.Vector3();
  for (let i = 0; i < n; i++) {
    const y = 0.9 + Math.pow(rand(), 0.85) * 8.4;
    const size = THREE.MathUtils.lerp(0.21, 0.1, y / H) * (0.75 + rand() * 0.5);
    const th = i * 2.39996 + rand() * 0.4;
    const r = surfR(y) * 0.86;
    ps.set(Math.cos(th) * r, y - 0.05, Math.sin(th) * r); sc.setScalar(size);
    m4.compose(ps, q, sc); mats.push(m4.clone());
    baubleData.push({ pos: ps.clone(), size, y });
    const pi = Math.floor(rand() * PAL.length), p = PAL[pi];
    p[0].toArray(aBase, i * 3); p[1].toArray(aDark, i * 3); p[2].toArray(aHi, i * 3);
    aInf[i * 4] = y; aInf[i * 4 + 1] = rand(); aInf[i * 4 + 2] = GLASS[pi]; aInf[i * 4 + 3] = rand();
  }
  geo.setAttribute('aBase', new THREE.InstancedBufferAttribute(aBase, 3));
  geo.setAttribute('aDark', new THREE.InstancedBufferAttribute(aDark, 3));
  geo.setAttribute('aHi', new THREE.InstancedBufferAttribute(aHi, 3));
  geo.setAttribute('aInf', new THREE.InstancedBufferAttribute(aInf, 4));
  const vs = `
    uniform float uT, uWaveY;
    attribute vec3 aBase, aDark, aHi; attribute vec4 aInf;
    varying vec3 vN, vV, vB, vD, vH, vWP, vON; varying float vY, vG, vPh, vSat;
    void main(){
      float rev = clamp((uWaveY - aInf.x)/0.6, 0.0, 1.0);
      float pop = rev < 1.0 ? rev*(1.0 + 0.35*sin(rev*3.14159)) : 1.0;
      vec3 pos = position*pop;
      vec4 wp = modelMatrix*instanceMatrix*vec4(pos, 1.0);
      vec3 n = mat3(modelMatrix)*mat3(instanceMatrix)*normal;
      #ifdef MIRROR
        wp.y = -wp.y; n.y = -n.y;
      #endif
      vN = normalize(n); vV = normalize(cameraPosition - wp.xyz); vWP = wp.xyz; vON = normal;
      vB = aBase; vD = aDark; vH = aHi; vY = wp.y; vG = aInf.z; vPh = aInf.y; vSat = aInf.w;
      gl_Position = projectionMatrix*viewMatrix*wp;
    }`;
  const fs = `
    uniform float uT;
    varying vec3 vN, vV, vB, vD, vH, vWP, vON; varying float vY, vG, vPh, vSat;
    float h31(vec3 p){ return fract(sin(dot(p, vec3(12.9898, 78.233, 37.719)))*43758.5453); }
    vec3 envNight(vec3 r, vec3 wp){
      float h = r.y;
      vec3 col = mix(vec3(0.014, 0.030, 0.080), vec3(0.004, 0.008, 0.020), smoothstep(0.0, 0.75, h));
      col = mix(col, vec3(0.006, 0.012, 0.030), smoothstep(0.0, -0.5, h));
      col += vec3(0.10, 0.85, 0.62)*exp(-pow((h - 0.42)/0.07, 2.0))*0.5;
      col += vec3(0.45, 0.35, 0.95)*exp(-pow((h - 0.58)/0.09, 2.0))*0.2;
      col += vec3(0.30, 0.50, 0.95)*exp(-abs(h)*9.0)*0.12;
      vec3 toTree = normalize(vec3(-wp.x, 0.12, -wp.z) + 1e-4);
      float tt = max(dot(r, toTree), 0.0);
      col += vec3(0.55, 0.72, 1.0)*pow(tt, 3.0)*0.65 + vec3(1.0, 0.74, 0.38)*pow(tt, 9.0)*0.45;
      vec3 q = r*22.0; vec3 id = floor(q); float hh = h31(id);
      float sp = smoothstep(0.42, 0.0, length(fract(q) - 0.5))*step(0.9, hh);
      col += mix(vec3(1.0, 0.74, 0.38), vec3(0.85, 0.93, 1.0), step(0.965, hh))*sp*(2.2 + 1.5*sin(uT*3.0 + hh*60.0));
      return col;
    }
    void main(){
      vec3 N = normalize(vN), V = normalize(vV);
      float NdV = max(dot(N, V), 0.0);
      vec3 L1 = normalize(vec3(0.4, 0.8, 0.6)), L2 = normalize(vec3(-0.6, 0.3, 0.7));
      vec3 Rr = reflect(-V, N);
      vec3 refl = envNight(Rr, vWP);
      float k1 = max(dot(Rr, L1), 0.0), k2 = max(dot(Rr, L2), 0.0);
      float spec = pow(k1, 380.0)*6.0 + pow(k1, 40.0)*0.3 + pow(k2, 600.0)*4.0;
      vec3 col; float alpha = 1.0;
      if(vG > 0.5){
        // ---- crystal: Fresnel-weighted reflection over a dispersive refraction
        float F = 0.04 + 0.96*pow(1.0 - NdV, 5.0);
        vec3 refrR = envNight(refract(-V, N, 1.0/1.50), vWP);
        vec3 refrG = envNight(refract(-V, N, 1.0/1.53), vWP);
        vec3 refrB = envNight(refract(-V, N, 1.0/1.57), vWP);
        vec3 refr = vec3(refrR.r, refrG.g, refrB.b);
        vec3 tint = mix(vec3(1.0), vB*1.5, 0.6);
        vec3 irid = 0.5 + 0.5*cos(6.28318*(vec3(0.0, 0.33, 0.67) + (1.0 - NdV)*1.8 + vPh*6.0));
        float caus = pow(max(dot(N, -L1)*0.5 + 0.5, 0.0), 12.0);                 // ball-lens focus
        vec3 gq = vON*9.0 + vPh*13.0; float g = h31(floor(gq));
        float glit = step(0.84, g)*smoothstep(0.5, 0.08, length(fract(gq) - 0.5))*(0.45 + 0.55*sin(uT*4.0 + g*80.0));
        float core = pow(NdV, 6.0);                                               // faint inner glow
        col = refr*tint*1.5*(1.0 - F) + refl*F*1.7 + irid*F*0.5
            + vH*spec + vH*caus*0.8 + vH*glit*1.8 + vB*core*0.12
            + vec3(0.75, 0.88, 1.0)*pow(1.0 - NdV, 2.5)*0.28;
        alpha = clamp(0.32 + F*0.9 + spec*0.5 + glit*0.5 + caus*0.35, 0.0, 1.0);
      } else {
        // ---- polished metal, half of them with a frosted glitter equator band
        vec3 F = vB + (1.0 - vB)*pow(1.0 - NdV, 5.0);
        vec3 fill = mix(vD, vB, 0.5 + 0.5*dot(N, L1))*0.16 + vB*0.05;
        col = refl*F*2.6 + fill + vH*spec*1.2;
        float bandOn = step(0.5, vSat);
        float band = bandOn*smoothstep(0.2, 0.14, abs(vON.y));
        float flake = step(0.82, h31(floor(vON*46.0)))*(0.5 + 0.5*sin(uT*5.0 + vPh*40.0 + vON.x*30.0));
        col = mix(col, vB*0.35 + vH*0.12, band*0.85) + vH*band*flake*1.6;
        float rib = bandOn*(1.0 - band)*smoothstep(0.035, 0.0, abs(fract(atan(vON.z, vON.x)*1.2732) - 0.5) - 0.46);
        col += vH*rib*0.15;
      }
      #ifdef MIRROR
        col *= 0.32*exp(vY*0.12);
      #endif
      gl_FragColor = vec4(col, alpha);
    }`;
  for (const mirror of [false, true]) {
    const mat = new THREE.ShaderMaterial({ uniforms: baubleU, vertexShader: vs, fragmentShader: fs, defines: mirror ? { MIRROR: 1 } : {},
      side: mirror ? THREE.DoubleSide : THREE.FrontSide, transparent: true, depthWrite: true });
    const im = new THREE.InstancedMesh(geo, mat, n);
    mats.forEach((m, i) => im.setMatrixAt(i, m));
    im.instanceMatrix.needsUpdate = true; im.frustumCulled = false; im.renderOrder = mirror ? 1 : 4;
    treeGroup.add(im);
  }
}

/* =====================================================================
   10b. GIFTS, FLOWERS & TEDDY BEARS — physically-shaded Three.js props
   ===================================================================== */
{
  const pmrem = new THREE.PMREMGenerator(renderer);
  const room = new RoomEnvironment();
  environmentTarget = pmrem.fromScene(room, 0.04); scene.environment = environmentTarget.texture;
  room.dispose(); pmrem.dispose();
}
const hemiL = new THREE.HemisphereLight(0x9cc0ff, 0x0b1530, 0.0); scene.add(hemiL);
const keyL = new THREE.DirectionalLight(0xd6e4ff, 0.0); keyL.position.set(4, 9, 12); scene.add(keyL);
const warmL = new THREE.PointLight(0xffb065, 0.0, 16, 2); warmL.position.set(0, 2.4, 0); scene.add(warmL);
const rimL = new THREE.PointLight(0x7fb2ff, 0.0, 30, 2); rimL.position.set(-3, 6.5, -6); scene.add(rimL);

function canvasTex(draw) {
  const c = document.createElement('canvas'); c.width = c.height = 256;
  const g = c.getContext('2d'); draw(g);
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8;
  t.wrapS = t.wrapT = THREE.RepeatWrapping; return t;
}
function star5(g, x, y, r) { g.beginPath(); for (let i = 0; i < 10; i++) { const a = -Math.PI / 2 + i * Math.PI / 5, rr = i % 2 ? r * 0.45 : r; g.lineTo(x + Math.cos(a) * rr, y + Math.sin(a) * rr); } g.closePath(); g.fill(); }
const WRAPS = [
  canvasTex(g => { g.fillStyle = '#8c1420'; g.fillRect(0, 0, 256, 256); g.strokeStyle = '#e8c56b'; g.lineWidth = 9;
    for (let i = -256; i < 512; i += 46) { g.beginPath(); g.moveTo(i, 0); g.lineTo(i + 256, 256); g.stroke(); }
    g.strokeStyle = 'rgba(255,240,200,.35)'; g.lineWidth = 2; for (let i = -240; i < 512; i += 46) { g.beginPath(); g.moveTo(i, 0); g.lineTo(i + 256, 256); g.stroke(); } }),
  canvasTex(g => { g.fillStyle = '#245f8f'; g.fillRect(0, 0, 256, 256); g.fillStyle = '#eaf4ff';
    for (let y = 0; y < 8; y++) for (let x = 0; x < 8; x++) { g.beginPath(); g.arc(x * 32 + (y % 2) * 16 + 8, y * 32 + 16, 5, 0, 7); g.fill(); } }),
  canvasTex(g => { g.fillStyle = '#c3cbd8'; g.fillRect(0, 0, 256, 256); g.fillStyle = '#6f8db5';
    for (let y = 0; y < 5; y++) for (let x = 0; x < 5; x++) star5(g, x * 52 + (y % 2) * 26 + 14, y * 52 + 26, 11); }),
  canvasTex(g => { g.fillStyle = '#0f5544'; g.fillRect(0, 0, 256, 256); g.fillStyle = '#e3c066';
    for (let y = 0; y < 6; y++) for (let x = 0; x < 6; x++) { g.beginPath(); g.arc(x * 43 + (y % 2) * 21 + 10, y * 43 + 21, 4, 0, 7); g.fill(); } }),
  canvasTex(g => { g.fillStyle = '#d4b98c'; g.fillRect(0, 0, 256, 256);
    g.fillStyle = 'rgba(120,70,30,.28)'; for (let i = 0; i < 256; i += 64) { g.fillRect(i, 0, 18, 256); g.fillRect(0, i, 256, 18); }
    g.fillStyle = 'rgba(255,255,255,.35)'; for (let i = 26; i < 256; i += 64) { g.fillRect(i, 0, 4, 256); g.fillRect(0, i, 256, 4); } }),
];
const wrapMats = WRAPS.map(t => new THREE.MeshPhysicalMaterial({ map: t, roughness: 0.42, clearcoat: 0.8, clearcoatRoughness: 0.22, envMapIntensity: 0.35 }));
const ribbonMat = (c) => new THREE.MeshPhysicalMaterial({ color: c, metalness: 0.3, roughness: 0.28, sheen: 1, sheenColor: new THREE.Color(0xffffff), sheenRoughness: 0.3, clearcoat: 0.6, envMapIntensity: 0.6 });
const RIBBONS = [ribbonMat(0xe6c15c), ribbonMat(0xf4f6fb), ribbonMat(0xb01e2e), ribbonMat(0xc9d6ea)];

const geoCache = {};
const G = (key, make) => geoCache[key] || (geoCache[key] = make());

function makeGift(w, h, d, wrap, rib) {
  const g = new THREE.Group();
  const s = Math.min(w, d);
  const box = new THREE.Mesh(new THREE.BoxGeometry(w, h * 0.86, d), wrapMats[wrap]); box.position.y = h * 0.43; g.add(box);
  const lid = new THREE.Mesh(new THREE.BoxGeometry(w * 1.05, h * 0.16, d * 1.05), wrapMats[wrap]); lid.position.y = h * 0.92; g.add(lid);
  const rm = RIBBONS[rib];
  const b1 = new THREE.Mesh(new THREE.BoxGeometry(w * 0.15, h * 1.006, d * 1.07), rm); b1.position.y = h * 0.5 + 0.002; g.add(b1);
  const b2 = new THREE.Mesh(new THREE.BoxGeometry(w * 1.07, h * 1.006, d * 0.15), rm); b2.position.y = h * 0.5 + 0.002; g.add(b2);
  const loopGeo = G('loop', () => new THREE.TorusGeometry(1, 0.26, 12, 32));
  for (const sx of [-1, 1]) {
    const loop = new THREE.Mesh(loopGeo, rm);
    loop.scale.set(s * 0.17, s * 0.12, s * 0.07);
    loop.position.set(sx * s * 0.16, h + s * 0.1, 0);
    loop.rotation.set(0, sx * 0.35, sx * 0.55);
    g.add(loop);
    const tail = new THREE.Mesh(G('tail', () => new THREE.BoxGeometry(1, 1, 1)), rm);
    tail.scale.set(s * 0.06, s * 0.012, s * 0.28); tail.position.set(sx * s * 0.07, h + 0.01, s * 0.14); tail.rotation.y = sx * 0.45;
    g.add(tail);
  }
  const knot = new THREE.Mesh(G('knot', () => new THREE.SphereGeometry(1, 16, 12)), rm); knot.scale.set(s * 0.075, s * 0.06, s * 0.075); knot.position.y = h + s * 0.04; g.add(knot);
  return g;
}

const furMat = new THREE.MeshPhysicalMaterial({ color: 0xa06a3a, roughness: 0.95, sheen: 1, sheenColor: new THREE.Color(0xffd9a8), sheenRoughness: 0.55, envMapIntensity: 0.25 });
const furLight = new THREE.MeshPhysicalMaterial({ color: 0xefd7b4, roughness: 0.95, sheen: 1, sheenColor: new THREE.Color(0xffffff), sheenRoughness: 0.6, envMapIntensity: 0.25 });
const furWhite = new THREE.MeshPhysicalMaterial({ color: 0xf2efe9, roughness: 0.95, sheen: 1, sheenColor: new THREE.Color(0xcfe4ff), sheenRoughness: 0.5, envMapIntensity: 0.25 });
const glossDark = new THREE.MeshPhysicalMaterial({ color: 0x120a07, roughness: 0.12, clearcoat: 1, envMapIntensity: 0.9 });
const scarfMat = [new THREE.MeshPhysicalMaterial({ color: 0xa3182a, roughness: 0.8, sheen: 1, sheenColor: new THREE.Color(0xff8a8a) }),
                  new THREE.MeshPhysicalMaterial({ color: 0x2d6f9a, roughness: 0.8, sheen: 1, sheenColor: new THREE.Color(0xa8dcff) })];

function makeBear(white, scarf) {
  const g = new THREE.Group();
  const sph = G('sph', () => new THREE.SphereGeometry(1, 28, 20));
  const fur = white ? furWhite : furMat, pale = white ? furLight : furLight;
  const add = (mat, sx, sy, sz, x, y, z, rx = 0, ry = 0, rz = 0) => { const m = new THREE.Mesh(sph, mat); m.scale.set(sx, sy, sz); m.position.set(x, y, z); m.rotation.set(rx, ry, rz); g.add(m); return m; };
  add(fur, 0.3, 0.34, 0.27, 0, 0.36, 0);                 // body
  add(pale, 0.17, 0.2, 0.06, 0, 0.36, 0.22);              // belly
  add(fur, 0.25, 0.23, 0.23, 0, 0.84, 0.01);              // head
  for (const sx of [-1, 1]) {
    add(fur, 0.085, 0.085, 0.05, sx * 0.17, 1.03, -0.02);   // ear
    add(pale, 0.05, 0.05, 0.03, sx * 0.17, 1.03, 0.02);     // inner ear
    add(fur, 0.09, 0.2, 0.09, sx * 0.3, 0.46, 0.07, 0.3, 0, sx * 0.55);   // arm
    add(fur, 0.11, 0.1, 0.17, sx * 0.17, 0.09, 0.15);        // leg
    add(pale, 0.07, 0.07, 0.02, sx * 0.17, 0.09, 0.31);      // paw pad
    add(glossDark, 0.028, 0.032, 0.02, sx * 0.085, 0.89, 0.205); // eye
  }
  add(pale, 0.115, 0.085, 0.1, 0, 0.78, 0.18);            // muzzle
  add(glossDark, 0.04, 0.03, 0.03, 0, 0.82, 0.275);       // nose
  const sc = new THREE.Mesh(G('scarf', () => new THREE.TorusGeometry(0.2, 0.055, 12, 32)), scarfMat[scarf]);
  sc.rotation.x = Math.PI / 2; sc.position.y = 0.63; sc.scale.set(1, 1, 0.8); g.add(sc);
  const tail = new THREE.Mesh(G('tail', () => new THREE.BoxGeometry(1, 1, 1)), scarfMat[scarf]);
  tail.scale.set(0.08, 0.22, 0.03); tail.position.set(0.1, 0.5, 0.21); tail.rotation.z = 0.25; g.add(tail);
  return g;
}

const petalMats = {
  red: new THREE.MeshPhysicalMaterial({ color: 0xb0101e, roughness: 0.55, sheen: 1, sheenColor: new THREE.Color(0xff6a78), sheenRoughness: 0.35, side: THREE.DoubleSide, envMapIntensity: 0.3 }),
  white: new THREE.MeshPhysicalMaterial({ color: 0xf1eee7, roughness: 0.55, sheen: 1, sheenColor: new THREE.Color(0xbfe0ff), sheenRoughness: 0.35, side: THREE.DoubleSide, envMapIntensity: 0.3 }),
};
const leafMat = new THREE.MeshPhysicalMaterial({ color: 0x1b5a3c, roughness: 0.5, clearcoat: 0.4, side: THREE.DoubleSide, envMapIntensity: 0.3 });
const goldMat = new THREE.MeshStandardMaterial({ color: 0xe8be55, metalness: 1, roughness: 0.22, envMapIntensity: 1.2 });
function petalGeometry() {             // pointed poinsettia bract with a centre vein crease
  const shape = new THREE.Shape();
  shape.moveTo(0, 0); shape.bezierCurveTo(0.18, 0.12, 0.42, 0.14, 1.0, 0); shape.bezierCurveTo(0.42, -0.14, 0.18, -0.12, 0, 0);
  const geo = new THREE.ShapeGeometry(shape, 16);
  const p = geo.attributes.position;
  for (let i = 0; i < p.count; i++) { const x = p.getX(i), y = p.getY(i); p.setZ(i, Math.abs(y) * 0.35 + x * x * 0.18); }
  geo.rotateX(-Math.PI / 2); geo.computeVertexNormals(); return geo;
}
function makeFlower(kind) {
  const g = new THREE.Group();
  const pg = G('petal', petalGeometry);
  for (let i = 0; i < 6; i++) { const l = new THREE.Mesh(pg, leafMat); l.scale.setScalar(0.62); l.rotation.set(0, i / 6 * Math.PI * 2 + 0.26, 0); l.position.y = -0.01; l.rotateZ(0.12); g.add(l); }
  for (let i = 0; i < 8; i++) { const m = new THREE.Mesh(pg, petalMats[kind]); m.scale.setScalar(0.5); m.rotation.set(0, i / 8 * Math.PI * 2, 0); m.rotateZ(0.2); g.add(m); }
  for (let i = 0; i < 6; i++) { const m = new THREE.Mesh(pg, petalMats[kind]); m.scale.setScalar(0.32); m.position.y = 0.02; m.rotation.set(0, i / 6 * Math.PI * 2 + 0.4, 0); m.rotateZ(0.42); g.add(m); }
  const bead = G('bead', () => new THREE.SphereGeometry(1, 12, 10));
  for (let i = 0; i < 7; i++) { const a = i / 7 * 6.283, r = i ? 0.045 : 0; const m = new THREE.Mesh(bead, i % 2 ? goldMat : leafMat); m.scale.setScalar(0.028); m.position.set(Math.cos(a) * r, 0.045, Math.sin(a) * r); g.add(m); }
  return g;
}

/* placement --------------------------------------------------------- */
const decoGroup = new THREE.Group(); treeGroup.add(decoGroup);
const decoMirror = new THREE.Group(); decoMirror.scale.y = -1; treeGroup.add(decoMirror);
const decoItems = [];
const _mirrorMats = new Map();
function mirrorMat(mat) {            // dimmer, semi-transparent copy for the ice reflection
  if (!_mirrorMats.has(mat)) {
    const c = mat.clone(); c.transparent = true; c.opacity = 0.42; c.depthWrite = false;
    c.envMapIntensity = (mat.envMapIntensity ?? 1) * 0.4; if (c.color) c.color.multiplyScalar(0.6);
    _mirrorMats.set(mat, c);
  }
  return _mirrorMats.get(mat);
}
function placeDeco(obj, x, y, z, revealY, scale, quat) {
  obj.position.set(x, y, z); if (quat) obj.quaternion.copy(quat);
  obj.scale.setScalar(0.0001); obj.visible = false;
  decoGroup.add(obj);
  const m = obj.clone(); decoMirror.add(m);
  m.traverse(o => { if (o.isMesh) o.material = mirrorMat(o.material); });
  decoItems.push({ obj, m, revealY, scale });
}
{
  const rand = mulberry32(1224);
  // presents & bears under the tree, peeking out from the lowest branches
  const BASE = [
    [0.25, 3.9, 0.95, 0.75, 0.8, 0, 0], [1.05, 4.3, 0.6, 0.5, 0.6, 1, 1], [1.55, 3.6, 0.8, 1.0, 0.7, 3, 0],
    [2.2, 4.2, 0.7, 0.55, 0.9, 2, 3], [2.9, 3.8, 1.0, 0.65, 0.75, 4, 2], [3.6, 4.4, 0.55, 0.7, 0.55, 0, 1],
    [4.25, 3.7, 0.85, 0.8, 0.85, 1, 0], [5.0, 4.1, 0.65, 0.45, 0.65, 3, 1], [5.7, 3.9, 0.75, 0.9, 0.7, 2, 2],
  ];
  for (const [a, r, w, h, d, wrap, rib] of BASE) {
    const gft = makeGift(w, h, d, wrap, rib);
    gft.rotation.y = rand() * 6.28;
    placeDeco(gft, Math.cos(a) * r, 0, Math.sin(a) * r, -0.3, 1, null);
    if (rand() < 0.45) {        // a small present stacked on top
      const s = 0.45 + rand() * 0.15, top = makeGift(w * s, h * s * 1.1, d * s, Math.floor(rand() * 5), Math.floor(rand() * 4));
      top.rotation.y = rand() * 6.28;
      placeDeco(top, Math.cos(a) * r + (rand() - 0.5) * 0.1, h * 1.0 + 0.02, Math.sin(a) * r, 0.2, 1, null);
    }
  }
  for (const [a, r, white, scarf, s] of [[0.65, 4.55, false, 0, 0.78], [3.25, 4.6, true, 1, 0.72]]) {
    const b = makeBear(white, scarf); b.rotation.y = Math.PI / 2 - a + (rand() - 0.5) * 0.4;
    placeDeco(b, Math.cos(a) * r, 0, Math.sin(a) * r, 0.1, s, null);
  }
  // small ornaments hung on the branches
  const up = new THREE.Vector3(0, 1, 0), nrm = new THREE.Vector3(), qt = new THREE.Quaternion();
  const onTree = (i, total, yMin, yMax, offset) => {
    const y = yMin + (i + rand() * 0.8) / total * (yMax - yMin);
    const th = i * 2.39996 + offset + rand() * 0.5;
    const r = surfR(y) * 0.93 + 0.05;
    return { y, th, x: Math.cos(th) * r, z: Math.sin(th) * r };
  };
  for (let i = 0; i < 12; i++) {                 // poinsettias facing outwards
    const p = onTree(i, 12, 1.1, 8.8, 1.3);
    const f = makeFlower(i % 3 === 2 ? 'white' : 'red');
    nrm.set(Math.cos(p.th), 0.55, Math.sin(p.th)).normalize(); qt.setFromUnitVectors(up, nrm);
    placeDeco(f, p.x, p.y, p.z, p.y, THREE.MathUtils.lerp(0.6, 0.4, p.y / H), qt);
  }
  for (let i = 0; i < 9; i++) {                  // mini presents
    const p = onTree(i, 9, 1.4, 8.0, 2.4);
    const s = THREE.MathUtils.lerp(0.3, 0.2, p.y / H);
    const gft = makeGift(1, 0.9, 1, Math.floor(rand() * 5), Math.floor(rand() * 4));
    gft.rotation.y = rand() * 6.28;
    placeDeco(gft, p.x, p.y - s * 0.6, p.z, p.y, s, null);
  }
  for (let i = 0; i < 4; i++) {                  // tiny bears sitting on the boughs
    const p = onTree(i, 4, 2.0, 7.4, 0.6);
    const b = makeBear(i % 2 === 1, i % 2);
    b.rotation.y = Math.PI / 2 - p.th;
    placeDeco(b, p.x, p.y - 0.12, p.z, p.y, THREE.MathUtils.lerp(0.36, 0.27, p.y / H), null);
  }
}
// golden caps on the baubles
const capMesh = new THREE.InstancedMesh(new THREE.CylinderGeometry(1, 1, 1, 18), goldMat, baubleData.length);
capMesh.frustumCulled = false; treeGroup.add(capMesh);
const _m4 = new THREE.Matrix4(), _q = new THREE.Quaternion(), _s = new THREE.Vector3(), _p = new THREE.Vector3();
function popEase(r) { return r <= 0 ? 0 : r >= 1 ? 1 : r * (1 + 0.35 * Math.sin(r * Math.PI)); }
function updateDecor(waveY, T) {
  const lit = smooth(T_TREE, T_STAR, T);
  hemiL.intensity = 0.35 * lit; keyL.intensity = 1.1 * lit; warmL.intensity = 10 * lit * (0.92 + 0.08 * Math.sin(T * 2.1)); rimL.intensity = 18 * lit;
  for (const d of decoItems) {
    const s = popEase(clamp((waveY - d.revealY) / 0.6, 0, 1)) * d.scale;
    const vis = s > 0.0005;
    d.obj.visible = d.m.visible = vis;
    if (vis) { d.obj.scale.setScalar(s); d.m.scale.setScalar(s); }
  }
  baubleData.forEach((b, i) => {
    const s = popEase(clamp((waveY - b.y) / 0.6, 0, 1));
    _p.copy(b.pos); _p.y += b.size * 0.97 * s;
    _s.set(b.size * 0.24 * s + 1e-5, b.size * 0.22 * s + 1e-5, b.size * 0.24 * s + 1e-5);
    capMesh.setMatrixAt(i, _m4.compose(_p, _q, _s));
  });
  capMesh.instanceMatrix.needsUpdate = true;
}

/* =====================================================================
   11. ANAMORPHIC FLARE BILLBOARDS (orb / burst / star / firework)
   ===================================================================== */
const FLARE_VS = `
uniform vec3 uPos; uniform vec2 uSize; uniform float uMirror;
varying vec2 vQ;
void main(){
  vQ = position.xy*2.0;
  vec3 wp = uPos; if(uMirror > 0.5) wp.y = -wp.y;
  vec4 c = projectionMatrix*viewMatrix*vec4(wp, 1.0);
  if(c.w <= 0.0){ gl_Position = vec4(0.0, 0.0, 2.0, 1.0); return; }
  gl_Position = vec4(c.xy/c.w + position.xy*2.0*uSize, 0.0, 1.0);
}`;
const FLARE_FS = `
uniform vec3 uColor; uniform vec2 uSize; uniform float uInt, uCore, uStreak, uRays, uRayLen, uAspect, uRot;
varying vec2 vQ;
void main(){
  vec2 hq = vec2(vQ.x*uSize.x*uAspect, vQ.y*uSize.y);
  float r = length(hq);
  float core = exp(-r*r/(uCore*uCore));
  float halo = exp(-r/(uCore*3.5))*0.45 + exp(-r/(uCore*12.0))*0.08;
  float sx = abs(hq.x), sy = abs(hq.y);
  float streak = exp(-sy/(0.0035 + 0.0025*uStreak))*exp(-sx/(0.35*uStreak + 0.001));
  float streakW = exp(-sy/0.025)*exp(-sx/(0.18*uStreak + 0.001))*0.35;
  float rays = 0.0;
  if(uRays > 0.0){
    float cr = cos(uRot), sr = sin(uRot);
    vec2 rq = vec2(cr*hq.x - sr*hq.y, sr*hq.x + cr*hq.y);
    float sx = abs(rq.x), sy = abs(rq.y);
    vec2 hq = rq;
    float rv = exp(-sx/0.0026)*exp(-sy/uRayLen);
    float rh = exp(-sy/0.0026)*exp(-sx/uRayLen);
    vec2 dq = vec2(hq.x + hq.y, hq.x - hq.y)*0.70710678;
    float d1 = exp(-abs(dq.x)/0.0019)*exp(-abs(dq.y)/(uRayLen*0.55));
    float d2 = exp(-abs(dq.y)/0.0019)*exp(-abs(dq.x)/(uRayLen*0.55));
    rays = ((rv + rh) + (d1 + d2)*0.6)*uRays;
  }
  float edge = (1.0 - smoothstep(0.75, 1.0, abs(vQ.x)))*(1.0 - smoothstep(0.75, 1.0, abs(vQ.y)));
  vec3 iceC = vec3(0.45, 0.70, 1.0);
  vec3 col = uColor*(core*2.2 + halo) + iceC*(streak*1.6 + streakW) + mix(uColor, vec3(1.0), 0.4)*rays;
  gl_FragColor = vec4(col*uInt*edge, 1.0);
}`;
class Flare {
  constructor({ color = [1, 0.97, 0.9], mirror = false, sizeY = 0.5 } = {}) {
    this.u = {
      uPos: { value: new THREE.Vector3() }, uSize: { value: new THREE.Vector2(1.6, sizeY) },
      uColor: { value: new THREE.Color(...color) }, uInt: { value: 0 }, uCore: { value: 0.02 },
      uStreak: { value: 1 }, uRays: { value: 0 }, uRayLen: { value: 0.12 }, uRot: { value: 0 }, uAspect: U.uAspect, uMirror: { value: 0 },
    };
    const mk = (u, order) => {
      const m = new THREE.Mesh(new THREE.PlaneGeometry(1, 1), new THREE.ShaderMaterial({
        uniforms: u, vertexShader: FLARE_VS, fragmentShader: FLARE_FS,
        transparent: true, depthTest: false, depthWrite: false, blending: THREE.AdditiveBlending,
      }));
      m.frustumCulled = false; m.renderOrder = order; m.visible = false; scene.add(m); return m;
    };
    this.mesh = mk(this.u, 20);
    if (mirror) { this.mu = { ...this.u, uMirror: { value: 1 }, uInt: { value: 0 } }; this.mmesh = mk(this.mu, 1); }
  }
  set(pos, intensity, o = {}) {
    this.u.uPos.value.copy(pos); this.u.uInt.value = intensity;
    if (o.core !== undefined) this.u.uCore.value = o.core;
    if (o.streak !== undefined) this.u.uStreak.value = o.streak;
    if (o.rays !== undefined) this.u.uRays.value = o.rays;
    if (o.rayLen !== undefined) this.u.uRayLen.value = o.rayLen;
    if (o.color) this.u.uColor.value.copy(o.color);
    if (o.rot !== undefined) this.u.uRot.value = o.rot;
    this.mesh.visible = intensity > 0.002;
    if (this.mmesh) { this.mu.uInt.value = intensity * 0.3; this.mmesh.visible = intensity > 0.002; }
  }
}
const orbFlare = new Flare({ mirror: true });
const burstFlare = new Flare({ mirror: true, color: [0.85, 0.93, 1.0] });
const starFlare = new Flare({ mirror: true });
const fwFlares = Array.from({ length: 5 }, () => new Flare({ sizeY: 0.35 }));

/* =====================================================================
   11b. FACETED FIVE-POINT STAR — embossed relief, pearly iridescent crystal
        (comet head 0–3.2 s, then crowns the tree from 8.4 s)
   ===================================================================== */
function makeStarGeo(Ro, Ri, depth) {
  const O = [], B = [];
  for (let i = 0; i < 10; i++) {
    const a = Math.PI / 2 + i * Math.PI / 5, r = i % 2 ? Ri : Ro;
    O.push([Math.cos(a) * r, Math.sin(a) * r]);
    const rb = i % 2 ? r * 0.8 : r * 0.84;                 // bevel shoulder
    B.push([Math.cos(a) * rb, Math.sin(a) * rb]);
  }
  const pos = [], bar = [], kind = [];
  const bev = depth * 0.24;
  const tri = (a, b, c, k) => { pos.push(...a, ...b, ...c); bar.push(1, 0, 0, 0, 1, 0, 0, 0, 1); kind.push(k, k, k); };
  for (const sg of [1, -1]) {
    const C = [0, 0, sg * depth];
    for (let i = 0; i < 10; i++) {
      const j = (i + 1) % 10;
      const o0 = [O[i][0], O[i][1], 0], o1 = [O[j][0], O[j][1], 0];
      const b0 = [B[i][0], B[i][1], sg * bev], b1 = [B[j][0], B[j][1], sg * bev];
      if (sg > 0) { tri(o0, o1, b1, 0); tri(o0, b1, b0, 0); tri(C, b0, b1, 1); }
      else { tri(o0, b1, o1, 0); tri(o0, b0, b1, 0); tri(C, b1, b0, 1); }
    }
  }
  const g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
  g.setAttribute('aBary', new THREE.Float32BufferAttribute(bar, 3));
  g.setAttribute('aKind', new THREE.Float32BufferAttribute(kind, 1));
  g.computeVertexNormals();
  return g;
}
const STAR_VS = `
attribute vec3 aBary; attribute float aKind;
varying vec3 vN, vV, vL, vBary; varying float vKind;
void main(){
  vL = position; vBary = aBary; vKind = aKind;
  vec4 mv = modelViewMatrix*vec4(position, 1.0);
  vV = mv.xyz; vN = normalize(normalMatrix*normal);
  gl_Position = projectionMatrix*mv;
}`;
const STAR_FS = `
uniform float uT, uOp, uGlow, uR;
varying vec3 vN, vV, vL, vBary; varying float vKind;
float h13(vec3 p){ p = fract(p*0.1031); p += dot(p, p.zyx + 31.32); return fract((p.x + p.y)*p.z); }
void main(){
  vec3 N = normalize(vN); if(!gl_FrontFacing) N = -N;
  vec3 V = normalize(-vV);
  float ndv = clamp(dot(N, V), 0.0, 1.0);
  float fres = pow(1.0 - ndv, 3.0);
  // pearly thin-film tint: champagne, rose, lilac, ice blue drifting over the facets
  float ph = ndv*1.7 + (vL.x - vL.y)/uR*0.35 + uT*0.06 + vKind*0.18;
  vec3 film = 0.5 + 0.5*cos(6.28318*(vec3(0.0, 0.33, 0.67) + ph));
  vec3 base = mix(vec3(1.0, 0.9, 0.72), film, 0.55);
  // lights (view space)
  vec3 L1 = normalize(vec3(0.45, 0.75, 0.55)), L2 = normalize(vec3(-0.7, -0.1, 0.4));
  float d1 = max(dot(N, L1), 0.0), d2 = max(dot(N, L2), 0.0);
  float sp1 = pow(max(dot(reflect(-L1, N), V), 0.0), 70.0);
  float sp2 = pow(max(dot(reflect(-L2, N), V), 0.0), 40.0);
  vec3 Rv = reflect(-V, N);
  vec3 env = mix(vec3(0.04, 0.08, 0.22), vec3(0.55, 0.75, 1.0), smoothstep(-0.3, 0.9, Rv.y))
           + vec3(0.10, 0.75, 0.55)*exp(-pow((Rv.y - 0.35)*4.0, 2.0))*0.5
           + vec3(1.0, 0.72, 0.4)*exp(-pow((Rv.x + 0.4)*3.0, 2.0))*0.35*smoothstep(0.4, -0.4, Rv.y);
  // embossed relief: bevel rim reads darker & metallic, facets glow from within; bright ridge lines
  float e = min(min(vBary.x, vBary.y), vBary.z);
  float ridge = smoothstep(0.045, 0.0, e);
  float inner = mix(0.45, 1.0, vKind)*(0.55 + 0.45*d1) + 0.25*d2;
  vec3 emiss = vec3(1.0, 0.86, 0.6)*inner*(0.6 + 0.4*ndv);
  float gl = floor(h13(floor(vL*36.0/uR) + 3.0)*1.0 + 0.04);           // sparse inner glitter
  float tw = 0.6 + 0.4*sin(uT*2.2 + h13(floor(vL*36.0/uR))*40.0);
  vec3 col = base*emiss*0.62*uGlow
           + env*fres*1.1*mix(1.3, 0.8, vKind)
           + vec3(1.0, 0.97, 0.92)*(sp1*2.2 + sp2*0.9*film.b)
           + vec3(1.0, 0.95, 0.85)*ridge*(0.9 + 0.5*vKind)*uGlow
           + film*gl*tw*0.9;
  gl_FragColor = vec4(col, uOp);
}`;
function makeStar(Ro) {
  const geo = makeStarGeo(Ro, Ro * 0.43, Ro * 0.36);
  const mk = (mirror) => {
    const u = { uT: U.uT, uOp: { value: mirror ? 0.35 : 1 }, uGlow: { value: 1 }, uR: { value: Ro } };
    const m = new THREE.Mesh(geo, new THREE.ShaderMaterial({ uniforms: u, vertexShader: STAR_VS, fragmentShader: STAR_FS,
      transparent: true, depthWrite: !mirror, depthTest: true, side: mirror ? THREE.DoubleSide : THREE.FrontSide, fog: false }));
    m.renderOrder = mirror ? 1 : 22; m.frustumCulled = false; m.visible = false; scene.add(m); m.u = u; return m;
  };
  return { main: mk(false), mirror: mk(true) };
}
const cometStar = makeStar(0.58), topStar = makeStar(0.7);
const TOP_STAR_POS = new THREE.Vector3(0, H + 0.5, 0);
const easeOutBack = (x) => { const c1 = 1.9, c3 = c1 + 1; return 1 + c3 * Math.pow(x - 1, 3) + c1 * Math.pow(x - 1, 2); };
const _sq = new THREE.Quaternion(), _se = new THREE.Euler(), _flipY = new THREE.Matrix4().makeScale(1, -1, 1);
function placeStar(st, pos, scale, upright, roll, yaw, op, glow) {
  const m = st.main, mm = st.mirror;
  const vis = scale > 0.001 && op > 0.001;
  m.visible = mm.visible = vis; if (!vis) return;
  m.position.copy(pos);
  if (upright) m.lookAt(camera.position.x, pos.y, camera.position.z); else m.lookAt(camera.position);
  _sq.setFromEuler(_se.set(0, yaw, roll)); m.quaternion.multiply(_sq);
  m.scale.setScalar(scale);
  m.u.uOp.value = op; m.u.uGlow.value = glow;
  mm.u.uOp.value = op * 0.35; mm.u.uGlow.value = glow;
  m.updateMatrixWorld(); 
  // mirror: reflect orientation across the ice plane
  mm.matrixAutoUpdate = false;
  mm.matrix.copy(m.matrix).premultiply(_flipY);
  mm.matrixWorldNeedsUpdate = true;
}


/* =====================================================================
   12. DOUBLE SHOCKWAVE RINGS (8.4s)
   ===================================================================== */
const STAR_POS = new THREE.Vector3(0, H + 0.22, 0);
{
  const rand = mulberry32(84);
  const n = 6000; const pos = new Float32Array(n * 3), info = new Float32Array(n * 4);
  for (let i = 0; i < n; i++) {
    info[i * 4] = i < n / 2 ? 0 : 1; info[i * 4 + 1] = rand() * 6.2832; info[i * 4 + 2] = rand(); info[i * 4 + 3] = (rand() + rand() + rand() - 1.5) * 1.2;
  }
  const geo = new THREE.BufferGeometry();
  geo.setAttribute('position', new THREE.BufferAttribute(pos, 3));
  geo.setAttribute('aInfo', new THREE.BufferAttribute(info, 4));
  const vs = `
    uniform float uT, uPx; uniform vec3 uCenter; attribute vec4 aInfo;
    varying vec3 vCol; varying float vA;
    void main(){
      float k = (uT - 8.4)/1.7;
      float a = 0.0; vec3 p = uCenter;
      if(k > 0.0 && k < 1.0){
        float e = 1.0 - pow(1.0 - k, 3.0);
        float R0 = aInfo.x < 0.5 ? 20.0 : 32.0;
        float r = 0.3 + e*R0*(0.96 + aInfo.z*0.08) + aInfo.w*(0.12 + k*2.2);
        p = uCenter + vec3(cos(aInfo.y)*r, aInfo.w*(0.04 + k*0.5), sin(aInfo.y)*r);
        a = pow(1.0 - k, 1.7);
      }
      vec4 mv = modelViewMatrix*vec4(p, 1.0);
      gl_Position = projectionMatrix*mv;
      gl_PointSize = clamp(0.13*(1.0 + k)*uPx/max(-mv.z, 0.1), 1.5, 40.0);
      vCol = (aInfo.x < 0.5 ? vec3(1.0, 0.78, 0.42) : vec3(0.72, 0.86, 1.0))*1.5;
      vA = a;
    }`;
  addPoints(scene, geo, vs, SOFT_POINT_FS, { uT: U.uT, uPx: U.uPx, uCenter: { value: STAR_POS } }, 7, false);
}

/* =====================================================================
   13. SNOWFALL — DOF bokeh flakes with side wind
   ===================================================================== */
const snowU = { uT: U.uT, uPx: U.uPx, uPR: U.uPR, uFocus: { value: 20 }, uDensity: { value: 0 }, uFade: { value: 0 }, uWind: { value: new THREE.Vector3(0.15, 0, 0.05) } };
{
  const rand = mulberry32(1212);
  const n = 11000; const pos = new Float32Array(n * 3), rr = new Float32Array(n * 4);
  for (let i = 0; i < n; i++) {
    pos[i * 3] = -45 + rand() * 90; pos[i * 3 + 1] = rand() * 32; pos[i * 3 + 2] = -50 + rand() * 80;
    rr[i * 4] = rand(); rr[i * 4 + 1] = rand() * 6.2832; rr[i * 4 + 2] = rand(); rr[i * 4 + 3] = rand();
  }
  const geo = new THREE.BufferGeometry();
  geo.setAttribute('position', new THREE.BufferAttribute(pos, 3));
  geo.setAttribute('aRnd', new THREE.BufferAttribute(rr, 4));
  const vs = `
    uniform float uT, uPx, uPR, uFocus, uDensity, uFade; uniform vec3 uWind; attribute vec4 aRnd;
    varying float vA, vBlur;
    void main(){
      vec3 p = position; float sp = 0.55 + aRnd.x*0.9; float t = uT;
      p.y = mod(p.y - t*sp*0.85, 32.0) - 1.0;
      p.x = mod(p.x + uWind.x*t*sp*3.5 + sin(t*0.6 + aRnd.y)*0.35 + 45.0, 90.0) - 45.0;
      p.z = mod(p.z + uWind.z*t*sp*3.5 + cos(t*0.45 + aRnd.y*1.7)*0.35 + 50.0, 80.0) - 50.0;
      vec4 mv = modelViewMatrix*vec4(p, 1.0);
      float dist = max(-mv.z, 0.05);
      float base = (0.035 + aRnd.z*0.05)*uPx/dist;
      float coc = abs(dist - uFocus)/dist;
      float blurPx = clamp(coc*4.5*uPR, 0.0, 56.0*uPR);
      if(dist > uFocus) blurPx *= 0.15;
      float ps = base + blurPx;
      float a = step(aRnd.w, uDensity)*uFade*smoothstep(-0.5, 0.6, p.y);
      float energy = (base*base + 1.0)/(ps*ps + 1.0);
      vA = a*clamp(energy*1.6, 0.05, 1.0)*min(dist, 1.0);
      vBlur = clamp(blurPx/(ps + 0.001), 0.0, 1.0);
      gl_PointSize = clamp(ps, 1.2, 90.0);
      gl_Position = projectionMatrix*mv;
    }`;
  const fs = `
    varying float vA, vBlur;
    void main(){
      float d = length(gl_PointCoord*2.0 - 1.0); if(d > 1.0) discard;
      float sharp = exp(-d*d*6.0);
      float bokeh = (1.0 - smoothstep(0.82, 1.0, d))*(0.55 + 0.45*d*d);
      gl_FragColor = vec4(vec3(0.85, 0.92, 1.0)*mix(sharp, bokeh, vBlur)*0.9, vA);
    }`;
  const m = new THREE.Points(geo, new THREE.ShaderMaterial({ uniforms: snowU, vertexShader: vs, fragmentShader: fs, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending }));
  m.frustumCulled = false; m.renderOrder = 8; scene.add(m);
}

/* =====================================================================
   14. FIREWORKS — 12-slot GPU pool, trailing sparks, gravity
   ===================================================================== */
const FW_SLOTS = 12, FW_SPARKS = 600, FW_TRAIL = 11, FW_ROCKET = 30;
const fwU = {
  uT: U.uT, uPx: U.uPx,
  uFW: { value: Array.from({ length: FW_SLOTS }, () => new THREE.Vector4(0, -50, 0, -1e4)) },
  uFWA: { value: Array.from({ length: FW_SLOTS }, () => new THREE.Vector3(1, 1, 1)) },
  uFWB: { value: Array.from({ length: FW_SLOTS }, () => new THREE.Vector3(1, 1, 1)) },
  uFWS: { value: new Array(FW_SLOTS).fill(1) },
  uFWT: { value: new Array(FW_SLOTS).fill(0) },
};
{
  const rand = mulberry32(4242);
  const per = FW_SPARKS * FW_TRAIL + FW_ROCKET, n = per * FW_SLOTS;
  const pos = new Float32Array(n * 3), dir = new Float32Array(n * 4), info = new Float32Array(n * 4);
  let i = 0;
  for (let s = 0; s < FW_SLOTS; s++) {
    for (let k = 0; k < FW_SPARKS; k++) {
      const u = rand() * 2 - 1, a = rand() * 6.2832, q = Math.sqrt(1 - u * u);
      const dx = Math.cos(a) * q, dy = u, dz = Math.sin(a) * q;
      const v = rand() < 0.85 ? 4.6 * (0.86 + rand() * 0.14) : 4.6 * (0.3 + rand() * 0.5);
      const rr = rand();
      for (let t = 0; t < FW_TRAIL; t++, i++) {
        dir[i * 4] = dx; dir[i * 4 + 1] = dy; dir[i * 4 + 2] = dz; dir[i * 4 + 3] = v;
        info[i * 4] = s; info[i * 4 + 1] = t / FW_TRAIL; info[i * 4 + 2] = 0; info[i * 4 + 3] = rr;
      }
    }
    for (let k = 0; k < FW_ROCKET; k++, i++) { info[i * 4] = s; info[i * 4 + 1] = k / FW_ROCKET; info[i * 4 + 2] = 1; info[i * 4 + 3] = rand(); }
  }
  const geo = new THREE.BufferGeometry();
  geo.setAttribute('position', new THREE.BufferAttribute(pos, 3));
  geo.setAttribute('aDir', new THREE.BufferAttribute(dir, 4));
  geo.setAttribute('aInfo', new THREE.BufferAttribute(info, 4));
  const vs = `
    uniform float uT, uPx;
    uniform vec4 uFW[${FW_SLOTS}]; uniform vec3 uFWA[${FW_SLOTS}]; uniform vec3 uFWB[${FW_SLOTS}]; uniform float uFWS[${FW_SLOTS}]; uniform float uFWT[${FW_SLOTS}];
    attribute vec4 aDir; attribute vec4 aInfo;
    varying vec3 vCol; varying float vA;
    void main(){
      int s = int(aInfo.x + 0.5);
      vec4 fw = uFW[s];
      float t = uT - fw.w;
      vec3 c = fw.xyz;
      vec3 p = c; float a = 0.0; vec3 col = vec3(1.0); float sizeK = 1.0;
      if(aInfo.z > 0.5){
        float lt = t + 1.1 - aInfo.y*0.22;
        if(t < 0.0 && lt > 0.0){
          float k = clamp(lt/1.1, 0.0, 1.0);
          float e = 1.0 - (1.0 - k)*(1.0 - k);
          p = mix(vec3(c.x*0.95, 0.2, c.z), c, e);
          p.x += sin(k*18.0 + aInfo.w*6.0)*0.04*(1.0 - k);
          a = (1.0 - aInfo.y)*0.85;
          col = vec3(1.0, 0.82, 0.58)*1.6;
          sizeK = 1.4 - aInfo.y;
        }
      } else {
        float willow = uFWT[s];
        float life = mix(2.3, 3.7, willow) + aInfo.w*0.9;
        float ts = t - aInfo.y*mix(0.3, 0.75, willow);
        if(ts > 0.0 && t < life){
          float drag = mix(1.35, 0.75, willow);
          float v = aDir.w*uFWS[s]*mix(1.0, 0.72, willow);
          p = c + aDir.xyz*v*(1.0 - exp(-drag*ts))/drag;
          p.y -= mix(0.55, 1.05, willow)*ts*ts;
          float k = t/life;
          a = pow(1.0 - k, 1.6)*(1.0 - aInfo.y*0.9)*mix(1.0, 0.7, willow);
          a *= mix(1.0, 0.7 + 0.3*sin(uT*14.0 + aInfo.w*90.0), smoothstep(0.45, 0.8, k));
          col = mix(uFWA[s], uFWB[s], smoothstep(0.05, 0.85, k))*(1.2 + 2.5*exp(-t*7.0));
          sizeK = 1.0 - aInfo.y*0.6;
        }
      }
      vec4 wp = modelMatrix*vec4(p, 1.0);
      #ifdef MIRROR
        wp.y = -wp.y; a *= 0.22;
      #endif
      vec4 mv = viewMatrix*wp;
      gl_Position = projectionMatrix*mv;
      gl_PointSize = clamp(0.07*sizeK*uPx/max(-mv.z, 0.1), 1.1, 22.0);
      vCol = col; vA = a;
    }`;
  addPoints(scene, geo, vs, SOFT_POINT_FS, fwU, 4, true);
}
const FW_PAL = [
  [[1.0, 0.80, 0.45], [1.0, 0.55, 0.22]],      // champagne gold
  [[0.92, 0.96, 1.0], [0.55, 0.68, 1.0]],      // silver white
  [[0.10, 0.85, 0.62], [0.45, 0.35, 0.95]],    // aurora green → violet
  [[0.62, 0.68, 1.0], [0.78, 0.50, 1.0]],      // pale blue-violet
];
let fwRand, fwNext, fwSide, fwCount, fwSlot, fwFlareIdx; const fwFlareJobs = [];
function resetFireworks() {
  fwRand = mulberry32(909); fwNext = 8.85; fwSide = 1; fwCount = 0; fwSlot = 0; fwFlareIdx = 0;
  fwU.uFW.value.forEach(v => v.set(0, -50, 0, -1e4));
  fwFlareJobs.length = 0; fwFlares.forEach(f => f.set(f.u.uPos.value, 0));
}
function launchFirework(tExp, side) {
  const lx = side * (7 + fwRand() * 11), y = 12.5 + fwRand() * 7.5, lz = -10 - fwRand() * 16;
  const az = Math.atan2(camera.position.x - controls.target.x, camera.position.z - controls.target.z), ca = Math.cos(az), sa = Math.sin(az);
  const x = lx * ca + lz * sa, z = -lx * sa + lz * ca;      // keep the show behind the tree from wherever you look
  const s = fwSlot++ % FW_SLOTS;
  fwU.uFW.value[s].set(x, y, z, tExp);
  const pal = FW_PAL[(fwCount + Math.floor(fwRand() * 2)) % FW_PAL.length];
  fwU.uFWA.value[s].set(...pal[0]); fwU.uFWB.value[s].set(...pal[1]);
  fwU.uFWS.value[s] = 0.8 + fwRand() * 0.5;
  fwU.uFWT.value[s] = (pal === FW_PAL[0] && fwRand() < 0.6) ? 1 : 0;
  fwFlareJobs[fwFlareIdx++ % fwFlares.length] = { t: tExp, pos: new THREE.Vector3(x, y, z), col: new THREE.Color(...pal[0]) };
}
function scheduleFireworks(T) {
  while (T >= fwNext - 1.1) {
    const salvo = (fwCount % 7 === 6) ? 3 : 1;
    for (let j = 0; j < salvo; j++) { launchFirework(fwNext + j * 0.14, fwSide); fwSide *= -1; }
    fwCount++; fwNext += 0.55 + fwRand() * 0.85;
  }
}
resetFireworks();

/* =====================================================================
   15. "Merry Christmas" — glowing-nib handwriting (SVG)
   ===================================================================== */
const sigSvg = document.getElementById('sig');
const sigStroke = document.getElementById('sigStroke'), sigFill = document.getElementById('sigFill'), nib = document.getElementById('nib');
const NS = 'http://www.w3.org/2000/svg';
const sig = { ready: false, segs: [], glyphs: [], total: 0, fallback: null, lastState: '' };

function buildSignature(){
  sigSvg.setAttribute('viewBox',"-21.84 -121.92 754.1866666665674 184.2");
  let acc=0;
  for(const d of ["M163.80 13.80L163.80 13.80Q162 13.56 158.88 12.90Q155.76 12.24 152.52 10.32Q149.28 8.40 147 4.50Q144.72 0.60 144.72-5.88L144.72-5.88Q144.72-13.32 147.78-22.26Q150.84-31.20 155.28-40.92Q159.72-50.64 163.80-60.12L163.80-60.12Q167.04-67.68 167.04-71.64L167.04-71.64Q167.04-75.60 164.04-75.60L164.04-75.60Q160.68-75.60 154.02-70.26Q147.36-64.92 138.60-54.12L138.60-54.12Q136.32-51.24 132.72-46.14Q129.12-41.04 125.04-34.86Q120.96-28.68 117.06-22.38Q113.16-16.08 110.22-10.80Q107.28-5.52 105.96-2.40L105.96-2.40Q104.40 1.32 102.36 2.70Q100.32 4.08 98.52 4.08L98.52 4.08Q96.96 4.08 95.82 3.24Q94.68 2.40 94.68 1.20L94.68 1.20Q94.68 0.48 95.04 0L95.04 0Q95.76-1.44 98.88-6.96Q102-12.48 105.96-21.66Q109.92-30.84 113.58-43.02Q117.24-55.20 119.04-69.96L119.04-69.96Q119.28-71.64 119.28-73.56L119.28-73.56Q119.28-77.76 117.84-79.74Q116.40-81.72 114-81.72L114-81.72Q111.36-81.72 108-79.44Q104.64-77.16 101.16-72.84L101.16-72.84Q95.16-65.28 90.60-58.86Q86.04-52.44 82.26-46.08Q78.48-39.72 74.82-32.52Q71.16-25.32 67.08-16.38Q63-7.44 57.72 4.32L57.72 4.32Q56.88 6.24 54.90 7.08Q52.92 7.92 51.24 7.92L51.24 7.92Q49.56 7.92 48.48 7.20Q47.40 6.48 47.76 5.16L47.76 5.16Q50.88 0.36 54.48-6.96Q58.08-14.28 61.74-22.98Q65.40-31.68 68.58-40.62Q71.76-49.56 74.04-57.54Q76.32-65.52 77.16-71.40L77.16-71.40Q77.40-73.32 77.52-75Q77.64-76.68 77.64-78.24L77.64-78.24Q77.64-87.48 73.74-91.44Q69.84-95.40 63.72-95.40L63.72-95.40Q58.56-95.40 52.50-93.06Q46.44-90.72 40.26-86.64Q34.08-82.56 28.44-77.22Q22.80-71.88 18.48-65.82Q14.16-59.76 11.88-53.52L11.88-53.52Q10.32-49.08 9.54-45.06Q8.76-41.04 8.76-37.56L8.76-37.56Q8.76-30.84 11.22-26.16Q13.68-21.48 17.82-19.08Q21.96-16.68 26.76-16.68L26.76-16.68Q28.44-16.68 30.54-17.10Q32.64-17.52 34.08-18L34.08-18Q37.56-19.32 40.80-22.14Q44.04-24.96 46.56-28.68Q49.08-32.40 50.52-36.24Q51.96-40.08 51.96-43.44L51.96-43.44Q51.96-46.92 50.04-49.20Q48.12-51.48 43.92-51.48L43.92-51.48Q43.44-51.48 42.90-51.42Q42.36-51.36 41.76-51.36L41.76-51.36L41.40-51.36Q40.56-51.36 39.84-51.66Q39.12-51.96 39.12-52.44L39.12-52.44Q39.12-52.92 40.38-53.52Q41.64-54.12 45-54.12L45-54.12Q50.40-54.12 53.10-50.94Q55.80-47.76 55.80-42.84L55.80-42.84Q55.80-38.40 53.40-33.24Q51-28.08 46.20-23.40Q41.40-18.72 34.08-15.72L34.08-15.72Q29.76-14.04 25.68-14.04L25.68-14.04Q19.68-14.04 14.28-17.10Q8.88-20.16 5.52-25.86Q2.16-31.56 2.16-39.36L2.16-39.36Q2.16-42.84 2.94-46.74Q3.72-50.64 5.52-54.84L5.52-54.84Q9.48-64.08 16.26-71.94Q23.04-79.80 31.32-85.62Q39.60-91.44 48.12-94.68Q56.64-97.92 63.96-97.92L63.96-97.92Q72.84-97.92 78.66-92.64Q84.48-87.36 84.48-75.60L84.48-75.60Q84.48-74.76 84.42-73.38Q84.36-72 84.24-71.28L84.24-71.28Q83.52-65.16 81.78-59.04Q80.04-52.92 78-47.28L78-47.28Q77.64-46.32 77.46-45.30Q77.28-44.28 77.28-43.92L77.28-43.92Q77.28-43.32 77.52-43.32L77.52-43.32Q78-43.32 79.44-45.84L79.44-45.84Q82.20-50.88 84.42-54.66Q86.64-58.44 88.80-61.56Q90.96-64.68 93.48-67.92Q96-71.16 99.24-75.12L99.24-75.12Q102.96-79.56 107.76-82.20Q112.56-84.84 117-84.84L117-84.84Q120.96-84.84 123.72-82.20Q126.48-79.56 126.48-73.20L126.48-73.20Q126.48-72.48 126.48-72Q126.48-71.52 126.36-70.56L126.36-70.56Q125.28-59.04 121.80-47.94Q118.32-36.84 114.60-25.56L114.60-25.56Q118.32-31.32 124.68-40.20Q131.04-49.08 138.60-58.56L138.60-58.56Q147.84-70.08 155.76-75.84Q163.68-81.60 168.84-81.60L168.84-81.60Q175.32-81.60 175.32-73.68L175.32-73.68Q175.32-70.68 174.18-66.48Q173.04-62.28 170.64-57.60L170.64-57.60Q168-52.32 164.82-45.42Q161.64-38.52 158.76-30.96Q155.88-23.40 154.02-16.14Q152.16-8.88 152.16-2.76L152.16-2.76Q152.16 3.84 155.22 7.98Q158.28 12.12 165.84 11.88L165.84 11.88L166.56 11.88Q168.36 11.88 168.36 12.60L168.36 12.60Q168.36 13.08 167.16 13.56Q165.96 14.04 163.80 13.80Z","M175.56 0.48L175.56 0.48Q171.12 0.48 167.58-2.40Q164.04-5.28 164.04-11.16L164.04-11.16Q164.04-16.56 166.68-22.74Q169.32-28.92 173.40-33.60L173.40-33.60Q176.88-37.68 181.20-40.32Q185.52-42.96 189.36-42.96L189.36-42.96Q192-42.96 193.92-41.52L193.92-41.52Q195.96-39.96 195.96-37.08L195.96-37.08Q195.96-34.08 193.68-30.48Q191.40-26.88 187.20-23.76L187.20-23.76Q185.40-22.44 182.64-21.24Q179.88-20.04 177.12-19.26Q174.36-18.48 172.56-18.48L172.56-18.48Q171.96-17.04 171.42-14.64Q170.88-12.24 170.88-9.72L170.88-9.72Q170.88-6.72 172.08-4.32Q173.28-1.92 176.52-1.92L176.52-1.92Q180.48-1.92 183.72-4.20Q186.96-6.48 189.48-9.90Q192-13.32 193.74-16.80Q195.48-20.28 196.56-22.68L196.56-22.68Q197.28-24.36 198.48-24.36L198.48-24.36Q199.08-24.36 199.08-23.76L199.08-23.76Q199.08-23.28 198.72-22.56L198.72-22.56Q197.04-18.96 195.12-14.94Q193.20-10.92 190.56-7.38Q187.92-3.84 184.26-1.68Q180.60 0.48 175.56 0.48ZM173.40-20.64L173.40-20.64Q175.08-20.64 179.04-21.90Q183-23.16 186.24-25.92L186.24-25.92Q189.36-28.68 191.04-31.98Q192.72-35.28 192.72-37.56L192.72-37.56Q192.72-40.20 190.80-40.20L190.80-40.20Q189.36-40.20 186.84-38.28Q184.32-36.36 180.60-31.80L180.60-31.80Q178.32-28.92 176.28-25.56Q174.24-22.20 173.40-20.64Z","M211.08 0.12L211.08 0.12Q208.80 0.12 206.52-1.74Q204.24-3.60 204.24-7.80L204.24-7.80Q204.24-11.04 205.80-15.24L205.80-15.24Q207.24-19.32 209.70-23.16Q212.16-27 213.24-29.40L213.24-29.40Q213.60-30.36 213.60-31.08L213.60-31.08Q213.60-33.24 210.90-34.20Q208.20-35.16 203.88-35.28L203.88-35.28L202.44-31.32Q201.12-27.48 198.78-22.32Q196.44-17.16 193.62-12.36Q190.80-7.56 187.80-4.68L187.80-4.68Q187.56-4.44 187.20-4.44L187.20-4.44Q186.72-4.44 186.54-5.04Q186.36-5.64 187.08-6.48L187.08-6.48Q191.76-12.72 195.48-20.34Q199.20-27.96 201.78-35.88Q204.36-43.80 205.56-50.52L205.56-50.52Q205.92-52.44 206.88-53.34Q207.84-54.24 208.92-54.24L208.92-54.24Q210.48-54.24 211.80-52.74Q213.12-51.24 213.12-48.48L213.12-48.48Q213.12-48 213.06-47.40Q213.00-46.80 212.88-46.20L212.88-46.20Q212.40-43.68 210.06-41.46Q207.72-39.24 206.28-38.16L206.28-38.16Q207.48-38.04 208.80-37.98Q210.12-37.92 211.68-37.92L211.68-37.92Q217.32-37.92 222.84-38.64L222.84-38.64Q223.08-37.92 223.08-37.56L223.08-37.56Q223.08-36 222.18-33.60Q221.28-31.20 220.32-29.28L220.32-29.28Q219.84-28.20 218.40-25.38Q216.96-22.56 215.28-19.02Q213.60-15.48 212.46-12.06Q211.32-8.64 211.32-6.24L211.32-6.24Q211.32-3.12 213.72-3.12L213.72-3.12Q215.52-3.12 217.68-5.46Q219.84-7.80 221.94-11.22Q224.04-14.64 225.78-17.94Q227.52-21.24 228.48-23.16L228.48-23.16Q228.96-24.36 229.80-24.36L229.80-24.36Q230.28-24.36 230.28-23.52L230.28-23.52Q230.28-23.04 229.92-22.08L229.92-22.08Q228.60-19.32 226.80-15.84Q225-12.36 222.78-9Q220.56-5.64 217.98-3.18Q215.40-0.72 212.40 0L212.40 0Q212.04 0.12 211.08 0.12Z","M242.40 0.12L242.40 0.12Q240.12 0.12 237.84-1.74Q235.56-3.60 235.56-7.80L235.56-7.80Q235.56-11.04 237.12-15.24L237.12-15.24Q238.56-19.32 241.02-23.16Q243.48-27 244.56-29.40L244.56-29.40Q244.92-30.36 244.92-31.08L244.92-31.08Q244.92-33.24 242.22-34.20Q239.52-35.16 235.20-35.28L235.20-35.28L233.76-31.32Q232.44-27.48 230.10-22.32Q227.76-17.16 224.94-12.36Q222.12-7.56 219.12-4.68L219.12-4.68Q218.88-4.44 218.52-4.44L218.52-4.44Q218.04-4.44 217.86-5.04Q217.68-5.64 218.40-6.48L218.40-6.48Q223.08-12.72 226.80-20.34Q230.52-27.96 233.10-35.88Q235.68-43.80 236.88-50.52L236.88-50.52Q237.24-52.44 238.20-53.34Q239.16-54.24 240.24-54.24L240.24-54.24Q241.80-54.24 243.12-52.74Q244.44-51.24 244.44-48.48L244.44-48.48Q244.44-48 244.38-47.40Q244.32-46.80 244.20-46.20L244.20-46.20Q243.72-43.68 241.38-41.46Q239.04-39.24 237.60-38.16L237.60-38.16Q238.80-38.04 240.12-37.98Q241.44-37.92 243.00-37.92L243.00-37.92Q248.64-37.92 254.16-38.64L254.16-38.64Q254.40-37.92 254.40-37.56L254.40-37.56Q254.40-36 253.50-33.60Q252.60-31.20 251.64-29.28L251.64-29.28Q251.16-28.20 249.72-25.38Q248.28-22.56 246.60-19.02Q244.92-15.48 243.78-12.06Q242.64-8.64 242.64-6.24L242.64-6.24Q242.64-3.12 245.04-3.12L245.04-3.12Q246.84-3.12 249.00-5.46Q251.16-7.80 253.26-11.22Q255.36-14.64 257.10-17.94Q258.84-21.24 259.80-23.16L259.80-23.16Q260.28-24.36 261.12-24.36L261.12-24.36Q261.60-24.36 261.60-23.52L261.60-23.52Q261.60-23.04 261.24-22.08L261.24-22.08Q259.92-19.32 258.12-15.84Q256.32-12.36 254.10-9Q251.88-5.64 249.30-3.18Q246.72-0.72 243.72 0L243.72 0Q243.36 0.12 242.40 0.12Z","M243.24 38.28L243.24 38.28Q237.00 38.28 234.36 35.82Q231.72 33.36 231.72 30L231.72 30Q231.72 28.20 232.20 26.88Q232.68 25.56 233.64 23.52L233.64 23.52Q235.32 20.04 238.32 17.52Q241.32 15 244.80 13.44L244.80 13.44Q251.04 10.56 259.02 8.76Q267.00 6.96 274.32 4.80L274.32 4.80Q276.60 0.84 278.52-4.26Q280.44-9.36 282.00-14.22Q283.56-19.08 284.52-22.20L284.52-22.20Q283.08-19.56 280.86-15.78Q278.64-12 275.88-8.40Q273.12-4.80 269.94-2.40Q266.76 0 263.28 0L263.28 0Q261.96 0 260.10-0.60Q258.24-1.20 256.86-2.82Q255.48-4.44 255.48-7.68L255.48-7.68Q255.48-10.80 256.98-13.74Q258.48-16.68 259.80-19.44L259.80-19.44Q259.44-19.44 259.02-19.68Q258.60-19.92 258.60-20.40L258.60-20.40Q258.60-20.88 258.84-21.36L258.84-21.36Q259.32-22.32 259.92-23.40Q260.52-24.48 261.00-25.68L261.00-25.68Q262.80-29.40 264.60-32.82Q266.40-36.24 267.72-38.88L267.72-38.88Q269.04-41.52 272.28-41.52L272.28-41.52L279.72-41.52Q278.88-40.80 277.62-39.90Q276.36-39 275.28-37.20L275.28-37.20Q272.04-31.68 269.64-26.58Q267.24-21.48 264.48-15.72L264.48-15.72Q263.16-12.96 262.56-10.68Q261.96-8.40 261.96-6.72L261.96-6.72Q261.96-2.76 264.60-2.76L264.60-2.76Q267.48-2.76 271.56-7.44L271.56-7.44Q274.92-11.40 278.34-16.86Q281.76-22.32 284.94-28.14Q288.12-33.96 290.52-38.88L290.52-38.88Q291.84-41.52 295.20-41.52L295.20-41.52L301.80-41.52Q298.32-39.12 296.46-35.28Q294.60-31.44 292.32-25.44L292.32-25.44Q289.80-18.84 287.58-11.82Q285.36-4.80 282.60 2.28L282.60 2.28Q286.56 0.96 291.54-1.80Q296.52-4.56 300-9.72L300-9.72Q302.76-13.80 304.74-17.58Q306.72-21.36 307.56-23.04L307.56-23.04Q308.04-24.24 308.88-24.24L308.88-24.24Q309.72-24.24 309.72-23.16L309.72-23.16Q309.72-22.56 309.36-21.84L309.36-21.84Q306.24-15.60 303.78-11.34Q301.32-7.08 298.38-4.02Q295.44-0.96 291.24 1.38Q287.04 3.72 280.56 6.12L280.56 6.12Q277.68 11.28 274.02 16.86Q270.36 22.44 265.74 27.30Q261.12 32.16 255.54 35.22Q249.96 38.28 243.24 38.28ZM240.36 35.88L240.36 35.88Q244.32 35.88 248.52 33.48Q252.72 31.08 256.68 27.42Q260.64 23.76 263.94 19.98Q267.24 16.20 269.28 13.32L269.28 13.32Q269.88 12.48 270.60 11.16Q271.32 9.84 272.04 8.64L272.04 8.64Q266.16 10.20 259.14 12.06Q252.12 13.92 246.96 16.20L246.96 16.20Q241.20 18.60 237.90 23.04Q234.60 27.48 234.60 30.96L234.60 30.96Q234.60 33.12 235.98 34.50Q237.36 35.88 240.36 35.88Z","","M378.12 12.36L378.12 12.36Q373.68 12.36 369.06 11.40Q364.44 10.44 359.88 8.52L359.88 8.52Q352.44 5.28 347.88 0.06Q343.32-5.16 341.28-11.76Q339.24-18.36 339.24-25.56L339.24-25.56Q339.24-33.12 341.10-40.68Q342.96-48.24 346.32-55.14Q349.68-62.04 353.88-67.44L353.88-67.44Q353.04-70.56 352.50-74.64Q351.96-78.72 351.96-82.92L351.96-82.92Q351.96-89.28 353.40-95.04L353.40-95.04Q353.88-96.72 355.08-96.72L355.08-96.72Q355.92-96.72 355.92-95.52L355.92-95.52Q355.92-94.80 355.80-94.44L355.80-94.44Q355.56-92.64 355.38-90.72Q355.20-88.80 355.20-86.76L355.20-86.76Q355.20-82.68 355.68-78.72Q356.16-74.76 356.76-71.40L356.76-71.40Q365.52-82.80 376.86-88.38Q388.20-93.96 400.68-93.96L400.68-93.96Q403.92-93.96 406.92-93.60L406.92-93.60Q416.52-92.52 422.64-88.86Q428.76-85.20 431.70-79.92Q434.64-74.64 434.64-68.76L434.64-68.76Q434.64-63 432.00-57.36Q429.36-51.72 424.32-47.10Q419.28-42.48 412.02-39.66Q404.76-36.84 395.64-36.84L395.64-36.84Q393.60-36.84 391.56-36.96Q389.52-37.08 387.12-37.44L387.12-37.44Q377.64-38.88 369.84-43.56Q362.04-48.24 357.24-57.96L357.24-57.96Q356.28-56.76 354.60-53.10Q352.92-49.44 351.24-44.28Q349.56-39.12 348.36-33.06Q347.16-27 347.16-20.88L347.16-20.88Q347.16-15 348.72-9.54Q350.28-4.08 354.12 0.06Q357.96 4.20 364.56 6.24L364.56 6.24Q367.80 7.20 371.28 7.68Q374.76 8.16 378.36 8.16L378.36 8.16Q385.32 8.16 392.16 6.36Q399.00 4.56 404.88 1.08L404.88 1.08Q412.68-3.48 416.88-9.54Q421.08-15.60 424.68-23.16L424.68-23.16Q425.16-24.36 426.00-24.36L426.00-24.36Q426.60-24.36 426.60-23.52L426.60-23.52Q426.60-22.92 426.12-22.08L426.12-22.08Q423.60-16.80 421.08-12.42Q418.56-8.04 415.20-4.32Q411.84-0.60 406.68 3L406.68 3Q400.80 7.08 393.48 9.72Q386.16 12.36 378.12 12.36ZM394.92-39.96L394.92-39.96Q403.20-39.96 409.56-42.42Q415.92-44.88 420.30-48.90Q424.68-52.92 426.90-57.84Q429.12-62.76 429.12-67.80L429.12-67.80Q429.12-72.72 426.84-77.16Q424.56-81.60 419.94-84.78Q415.32-87.96 408.12-88.92L408.12-88.92Q405.48-89.28 402.84-89.28L402.84-89.28Q394.68-89.28 386.82-85.86Q378.96-82.44 372.00-76.26Q365.04-70.08 359.64-61.80L359.64-61.80Q363.84-51.36 371.46-46.44Q379.08-41.52 388.92-40.32L388.92-40.32Q392.04-39.96 394.92-39.96Z","M412.92 0.96L412.92 0.96Q417.96-9.36 423.42-20.70Q428.88-32.04 434.64-43.56Q440.40-55.08 446.04-65.52L446.04-65.52Q448.08-69.12 449.82-71.16Q451.56-73.20 454.44-73.20L454.44-73.20Q455.52-73.20 456.96-72.84Q458.40-72.48 459.72-72.72L459.72-72.72Q458.16-71.04 455.46-66.84Q452.76-62.64 449.46-56.76Q446.16-50.88 442.50-44.10Q438.84-37.32 435.30-30.42Q431.76-23.52 428.76-17.52L428.76-17.52Q431.16-20.64 433.68-23.40Q436.20-26.16 438.60-28.20L438.60-28.20Q441.24-30.60 445.26-33.24Q449.28-35.88 453.30-37.80Q457.32-39.72 459.72-39.72L459.72-39.72Q460.56-39.72 460.92-39.60L460.92-39.60Q460.92-39.60 459.60-37.20Q458.28-34.80 456.30-31.08Q454.32-27.36 452.22-23.04Q450.12-18.72 448.56-14.82Q447.00-10.92 446.52-8.40L446.52-8.40Q446.16-6.48 446.16-5.16L446.16-5.16Q446.16-3.24 446.88-2.58Q447.60-1.92 448.44-1.92L448.44-1.92Q450.48-1.92 452.88-4.44Q455.28-6.96 457.56-10.62Q459.84-14.28 461.70-17.76Q463.56-21.24 464.52-23.16L464.52-23.16Q465.24-24.48 465.96-24.48L465.96-24.48Q466.68-24.48 466.68-23.52L466.68-23.52Q466.68-23.04 466.32-22.08L466.32-22.08Q464.76-18.96 462.78-15.06Q460.80-11.16 458.34-7.62Q455.88-4.08 452.94-1.80Q450 0.48 446.64 0.48L446.64 0.48Q444.24 0.48 441.72-1.20Q439.20-2.88 439.20-7.32L439.20-7.32Q439.20-8.64 439.44-10.14Q439.68-11.64 440.28-13.56L440.28-13.56Q441.00-15.96 442.68-18.90Q444.36-21.84 447.00-26.28L447.00-26.28Q448.20-28.32 448.20-29.52L448.20-29.52Q448.20-30.96 446.76-30.96L446.76-30.96Q445.56-30.96 443.52-29.76Q441.48-28.56 438.36-25.56L438.36-25.56Q435.36-22.68 430.92-17.16Q426.48-11.64 421.44-1.68L421.44-1.68Q420.60-0.12 419.58-0.06Q418.56 0 416.88 0.12L416.88 0.12Q415.80 0.24 414.72 0.30Q413.64 0.36 412.92 0.96Z","M478.80 0.12L478.80 0.12Q476.52 0.12 474.24-1.74Q471.96-3.60 471.96-7.80L471.96-7.80Q471.96-11.04 473.52-15.24L473.52-15.24Q474.96-19.32 477.42-23.16Q479.88-27 480.96-29.40L480.96-29.40Q481.32-30.36 481.32-31.08L481.32-31.08Q481.32-33.24 478.62-34.20Q475.92-35.16 471.60-35.28L471.60-35.28L470.16-31.32Q468.84-27.48 466.50-22.32Q464.16-17.16 461.34-12.36Q458.52-7.56 455.52-4.68L455.52-4.68Q455.28-4.44 454.92-4.44L454.92-4.44Q454.44-4.44 454.26-5.04Q454.08-5.64 454.80-6.48L454.80-6.48Q459.48-12.72 463.20-20.34Q466.92-27.96 469.50-35.88Q472.08-43.80 473.28-50.52L473.28-50.52Q473.64-52.44 474.60-53.34Q475.56-54.24 476.64-54.24L476.64-54.24Q478.20-54.24 479.52-52.74Q480.84-51.24 480.84-48.48L480.84-48.48Q480.84-48 480.78-47.40Q480.72-46.80 480.60-46.20L480.60-46.20Q480.12-43.68 477.78-41.46Q475.44-39.24 474.00-38.16L474.00-38.16Q475.20-38.04 476.52-37.98Q477.84-37.92 479.40-37.92L479.40-37.92Q485.04-37.92 490.56-38.64L490.56-38.64Q490.80-37.92 490.80-37.56L490.80-37.56Q490.80-36 489.90-33.60Q489.00-31.20 488.04-29.28L488.04-29.28Q487.56-28.20 486.12-25.38Q484.68-22.56 483.00-19.02Q481.32-15.48 480.18-12.06Q479.04-8.64 479.04-6.24L479.04-6.24Q479.04-3.12 481.44-3.12L481.44-3.12Q483.24-3.12 485.40-5.46Q487.56-7.80 489.66-11.22Q491.76-14.64 493.50-17.94Q495.24-21.24 496.20-23.16L496.20-23.16Q496.68-24.36 497.52-24.36L497.52-24.36Q498.00-24.36 498.00-23.52L498.00-23.52Q498.00-23.04 497.64-22.08L497.64-22.08Q496.32-19.32 494.52-15.84Q492.72-12.36 490.50-9Q488.28-5.64 485.70-3.18Q483.12-0.72 480.12 0L480.12 0Q479.76 0.12 478.80 0.12Z","M509.28-48.72L509.28-48.72Q507.48-48.72 506.34-49.98Q505.20-51.24 505.20-53.04L505.20-53.04Q505.20-55.32 507.00-57Q508.80-58.68 510.96-58.68L510.96-58.68Q512.88-58.68 514.08-57.48Q515.28-56.28 515.28-54.60L515.28-54.60Q515.28-52.32 513.48-50.52Q511.68-48.72 509.28-48.72ZM499.56 0L499.56 0Q495.12 0 493.32-2.58Q491.52-5.16 491.52-8.52L491.52-8.52Q491.52-10.32 491.94-12.18Q492.36-14.04 492.96-15.60L492.96-15.60L501.00-36.12Q501.36-37.08 501.36-37.80L501.36-37.80Q501.36-39 500.76-39.90Q500.16-40.80 499.92-41.16L499.92-41.16L506.52-41.40Q508.32-41.52 509.10-40.98Q509.88-40.44 509.88-39.72L509.88-39.72Q509.88-39 509.04-37.08L509.04-37.08L499.08-13.68Q499.08-13.68 498.42-12.18Q497.76-10.68 497.64-10.20L497.64-10.20Q497.28-8.40 497.16-7.92Q497.04-7.44 497.04-7.32Q497.04-7.20 497.04-6.36L497.04-6.36Q497.04-4.80 497.82-3.72Q498.60-2.64 500.52-2.64L500.52-2.64Q501.72-2.64 503.28-3.36Q504.84-4.08 505.56-4.80L505.56-4.80Q508.56-7.92 511.50-13.02Q514.44-18.12 516.96-23.16L516.96-23.16Q517.44-24.36 518.16-24.36L518.16-24.36Q518.76-24.36 518.76-23.52L518.76-23.52Q518.76-23.04 518.40-22.08L518.40-22.08Q517.20-19.56 515.40-15.84Q513.60-12.12 511.14-8.46Q508.68-4.80 505.80-2.40Q502.92 0 499.56 0Z","M519.72 0.48L519.72 0.48Q513.84 0.48 511.38-2.58Q508.92-5.64 508.92-9L508.92-9Q508.92-11.76 510.30-14.04Q511.68-16.32 513.60-16.44L513.60-16.44Q516-21.12 518.82-26.64Q521.64-32.16 524.04-37.32L524.04-37.32Q525.72-40.80 528.30-44.04Q530.88-47.28 534-47.76L534-47.76L535.20-47.76Q536.16-47.76 536.94-47.64Q537.72-47.52 538.56-47.16L538.56-47.16Q539.88-46.56 539.88-45.36L539.88-45.36Q539.88-44.64 539.04-44.64L539.04-44.64Q538.68-44.64 538.08-45L538.08-45Q536.64-45.60 535.56-45.60L535.56-45.60Q534.84-45.60 534.24-45.24L534.24-45.24Q531.96-44.04 531.06-41.88Q530.16-39.72 530.16-37.32L530.16-37.32Q530.16-35.40 530.58-33.42Q531-31.44 531.60-29.88L531.60-29.88Q532.92-26.52 534.42-23.28Q535.92-20.04 535.92-16.32L535.92-16.32Q535.92-12.72 533.52-8.70Q531.12-4.68 527.40-2.28L527.40-2.28L528.24-2.16Q528.84-2.04 529.08-2.04Q529.32-2.04 529.44-2.04L529.44-2.04Q532.20-2.04 534.66-3.66Q537.12-5.28 539.04-7.68L539.04-7.68Q540.96-10.08 543.42-14.40Q545.88-18.72 548.16-23.52L548.16-23.52Q548.52-24.12 549-24.12L549-24.12Q549.60-24.12 549.90-23.70Q550.20-23.28 549.96-22.68L549.96-22.68Q548.40-19.32 546.42-15.42Q544.44-11.52 541.92-7.98Q539.40-4.44 536.10-2.22Q532.80 0 528.72 0L528.72 0Q527.76 0 526.68-0.12Q525.60-0.24 524.52-0.60L524.52-0.60Q523.32-0.12 522.06 0.18Q520.80 0.48 519.72 0.48ZM523.32-3.12L523.32-3.12Q525.36-4.80 526.98-8.04Q528.60-11.28 528.60-16.56L528.60-16.56Q528.60-21.24 527.64-26.52Q526.68-31.80 526.68-35.88L526.68-35.88Q526.68-36.72 526.74-37.38Q526.80-38.04 526.92-38.64L526.92-38.64Q525.36-35.40 523.32-31.14Q521.28-26.88 519.24-22.92Q517.20-18.96 515.76-16.20L515.76-16.20Q515.76-16.20 516.42-16.14Q517.08-16.08 517.68-15.30Q518.28-14.52 518.16-12.24L518.16-12.24Q518.04-9.24 519.54-6.66Q521.04-4.08 523.32-3.12ZM518.76-1.44L518.76-1.44Q519.48-1.44 520.08-1.62Q520.68-1.80 521.16-1.92L521.16-1.92Q519.36-3.24 517.98-5.46Q516.60-7.68 516.36-11.16L516.36-11.16Q514.20-8.88 514.20-6.24L514.20-6.24Q514.20-4.32 515.40-2.88Q516.60-1.44 518.76-1.44Z","M553.68 0L553.68 0Q550.32 0 547.68-2.34Q545.04-4.68 545.04-9.72L545.04-9.72Q545.04-13.68 546.54-19.50Q548.04-25.32 550.26-31.62Q552.48-37.92 554.64-43.08L554.64-43.08L548.28-43.08Q547.44-43.08 547.44-44.28L547.44-44.28Q547.44-44.88 547.74-45.36Q548.04-45.84 548.64-45.84L548.64-45.84L555.84-45.84Q557.88-50.40 560.16-54.72Q562.44-59.04 564.60-62.88L564.60-62.88Q567.36-67.68 570.48-70.08Q573.60-72.48 575.88-72.48L575.88-72.48Q577.68-72.48 578.88-71.10Q580.08-69.72 580.08-66.96L580.08-66.96Q580.08-65.28 579.36-62.34Q578.64-59.40 577.08-56.16L577.08-56.16Q576.24-54.48 574.74-51.36Q573.24-48.24 571.80-45.84L571.80-45.84L577.56-45.84Q578.40-45.84 578.40-44.64L578.40-44.64Q578.40-44.16 578.16-43.62Q577.92-43.08 577.44-43.08L577.44-43.08L570.36-43.08Q567.36-37.92 563.52-33Q559.68-28.08 554.40-23.16L554.40-23.16Q554.04-22.08 553.50-20.04Q552.96-18 552.54-15.90Q552.12-13.80 551.82-12.36Q551.52-10.92 551.52-10.92L551.52-10.92Q551.16-9.36 551.16-8.04L551.16-8.04Q551.16-5.52 552.36-4.38Q553.56-3.24 555.12-3.24L555.12-3.24Q556.08-3.24 557.04-3.54Q558.00-3.84 559.20-4.68L559.20-4.68Q563.40-7.68 566.58-12.84Q569.76-18 572.16-22.80L572.16-22.80Q572.88-24.24 573.60-24.24L573.60-24.24Q574.08-24.24 574.08-23.52L574.08-23.52Q574.08-23.16 573.72-22.20L573.72-22.20Q571.08-16.68 569.28-13.32Q567.48-9.96 565.80-7.74Q564.12-5.52 561.84-3.36L561.84-3.36Q560.16-1.68 558.00-0.84Q555.84 0 553.68 0ZM563.16-45.84L563.16-45.84L569.28-45.84Q570.96-48.96 572.46-51.96Q573.96-54.96 575.16-57.96L575.16-57.96Q576.00-59.88 576.60-62.28Q577.20-64.68 577.20-66L577.20-66Q577.20-67.80 576.36-67.80L576.36-67.80Q575.76-67.80 574.62-66.78Q573.48-65.76 571.80-63.36L571.80-63.36Q569.64-60.36 567.54-55.62Q565.44-50.88 563.16-45.84ZM555.36-27L555.36-27Q558.84-30.60 561.90-34.68Q564.96-38.76 567.60-43.08L567.60-43.08L561.96-43.08Q560.04-38.64 558.36-34.44Q556.68-30.24 555.36-27Z","M560.64 0.60L560.64 0.60Q565.08-7.92 569.04-16.50Q573.00-25.08 577.08-32.76L577.08-32.76Q579.48-37.08 581.10-38.82Q582.72-40.56 585.48-40.56L585.48-40.56Q586.44-40.56 587.52-40.26Q588.60-39.96 589.68-39.96L589.68-39.96Q590.40-39.96 590.76-40.08L590.76-40.08Q589.08-39.12 586.44-35.34Q583.80-31.56 581.04-26.64Q578.28-21.72 576.12-17.40L576.12-17.40Q578.40-20.16 580.86-22.92Q583.32-25.68 586.32-28.20L586.32-28.20Q588.96-30.48 591.90-33.18Q594.84-35.88 597.72-37.80Q600.60-39.72 602.76-39.72L602.76-39.72Q603.60-39.72 603.84-39.60L603.84-39.60Q606.12-38.64 606.12-36.48L606.12-36.48Q606.12-35.76 605.52-34.32L605.52-34.32Q603.96-30.24 601.50-25.98Q599.04-21.72 596.88-17.40L596.88-17.40Q598.68-19.56 601.38-22.68Q604.08-25.80 606.84-28.20L606.84-28.20Q609.48-30.60 613.56-33.24Q617.64-35.88 621.60-37.80Q625.56-39.72 627.96-39.72L627.96-39.72Q628.80-39.72 629.16-39.60L629.16-39.60Q629.16-39.60 627.84-37.26Q626.52-34.92 624.54-31.14Q622.56-27.36 620.52-23.10Q618.48-18.84 616.86-14.94Q615.24-11.04 614.76-8.40L614.76-8.40Q614.40-6.84 614.40-5.52L614.40-5.52Q614.40-3.60 615.12-3Q615.84-2.40 616.68-2.40L616.68-2.40Q619.08-2.40 621.60-4.92Q624.12-7.44 626.46-10.98Q628.80-14.52 630.60-17.94Q632.40-21.36 633.24-23.16L633.24-23.16Q633.96-24.48 634.68-24.48L634.68-24.48Q635.40-24.48 635.40-23.52L635.40-23.52Q635.40-22.92 635.04-22.20L635.04-22.20Q633.60-19.44 631.62-15.60Q629.64-11.76 627.12-8.10Q624.60-4.44 621.54-1.98Q618.48 0.48 615.00 0.48L615.00 0.48Q612.48 0.48 609.90-1.20Q607.32-2.88 607.32-7.44L607.32-7.44Q607.32-9.96 608.40-13.56L608.40-13.56Q609.24-15.96 610.98-19.08Q612.72-22.20 615.24-26.28L615.24-26.28Q616.44-28.32 616.44-29.52L616.44-29.52Q616.44-30.96 615.00-30.96L615.00-30.96Q613.80-30.96 611.70-29.76Q609.60-28.56 606.48-25.56L606.48-25.56Q604.56-23.76 601.98-20.58Q599.40-17.40 596.76-13.68Q594.12-9.96 592.20-6.36Q590.28-2.76 589.68 0L589.68 0Q587.88 0 586.80-1.50Q585.72-3 585.72-5.04L585.72-5.04Q585.72-5.40 585.72-5.76Q585.72-6.12 585.84-6.60L585.84-6.60Q586.44-10.32 587.76-13.56Q589.08-16.80 590.76-20.28L590.76-20.28Q592.08-22.80 593.40-25.74Q594.72-28.68 594.72-30.24L594.72-30.24Q594.72-31.20 594.00-31.20L594.00-31.20Q593.16-31.20 591.24-29.94Q589.32-28.68 585.96-25.56L585.96-25.56Q582.96-22.68 578.70-17.28Q574.44-11.88 569.40-1.92L569.40-1.92Q568.68-0.60 567.72-0.30Q566.76 0 564.72 0L564.72 0Q563.40 0 562.50 0.06Q561.60 0.12 560.64 0.60Z","M658.92 0.36L658.92 0.36Q657.60 0.48 655.92-0.24Q654.24-0.96 652.98-2.88Q651.72-4.80 651.72-8.28L651.72-8.28Q651.72-11.16 652.80-15.24L652.80-15.24Q651.36-12.96 649.08-9.66Q646.80-6.36 644.16-3.84L644.16-3.84Q641.88-1.68 639.84-0.72Q637.80 0.24 636.12 0.24L636.12 0.24Q633 0.24 631.08-2.58Q629.16-5.40 629.16-9.96L629.16-9.96Q629.16-14.76 631.56-20.88Q633.96-27 639.36-33.60L639.36-33.60Q642.84-37.80 647.82-40.38Q652.80-42.96 657.60-42.96L657.60-42.96Q660.36-42.96 662.88-42.06Q665.40-41.16 667.32-39.12L667.32-39.12Q668.16-38.28 668.16-37.20L668.16-37.20Q668.16-36.48 667.56-36Q666.96-35.52 666-35.76L666-35.76Q664.68-39.96 660.36-39.96L660.36-39.96Q658.32-39.96 655.68-38.64L655.68-38.64Q651.60-36.48 647.22-31.56Q642.84-26.64 639.60-21.36L639.60-21.36Q639.12-20.64 638.10-18.60Q637.08-16.56 636.12-14.04Q635.16-11.52 634.80-9.12L634.80-9.12Q634.68-8.40 634.68-8.10Q634.68-7.80 634.68-7.20L634.68-7.20Q634.68-3.24 637.68-3.24L637.68-3.24Q641.28-3.24 645.84-8.52L645.84-8.52Q648.96-12.36 651.48-16.56Q654-20.76 656.64-25.56L656.64-25.56Q658.44-28.80 660-30.96Q661.56-33.12 664.44-33.12L664.44-33.12Q665.76-33.12 667.08-32.76Q668.40-32.40 669.84-32.64L669.84-32.64Q668.88-31.68 667.26-29.04Q665.64-26.40 663.84-23.04Q662.04-19.68 660.60-16.20Q659.16-12.72 658.56-10.20L658.56-10.20Q658.44-9.48 658.26-8.16Q658.08-6.84 658.08-6.24L658.08-6.24Q658.08-2.88 660-2.88L660-2.88Q661.92-2.88 664.14-5.16Q666.36-7.44 668.52-10.80Q670.68-14.16 672.48-17.58Q674.28-21 675.36-23.16L675.36-23.16Q675.84-24.36 676.80-24.36L676.80-24.36Q677.40-24.36 677.40-23.52L677.40-23.52Q677.40-23.16 677.04-22.20L677.04-22.20Q675.60-19.20 673.56-15.42Q671.52-11.64 669.12-8.10Q666.72-4.56 664.14-2.22Q661.56 0.12 658.92 0.36Z","M678 0.48L678 0.48Q672.12 0.48 669.66-2.58Q667.20-5.64 667.20-9L667.20-9Q667.20-11.76 668.58-14.04Q669.96-16.32 671.88-16.44L671.88-16.44Q674.28-21.12 677.10-26.64Q679.92-32.16 682.32-37.32L682.32-37.32Q684-40.80 686.58-44.04Q689.16-47.28 692.28-47.76L692.28-47.76L693.48-47.76Q694.44-47.76 695.22-47.64Q696-47.52 696.84-47.16L696.84-47.16Q698.16-46.56 698.16-45.36L698.16-45.36Q698.16-44.64 697.32-44.64L697.32-44.64Q696.96-44.64 696.36-45L696.36-45Q694.92-45.60 693.84-45.60L693.84-45.60Q693.12-45.60 692.52-45.24L692.52-45.24Q690.24-44.04 689.34-41.88Q688.44-39.72 688.44-37.32L688.44-37.32Q688.44-35.40 688.86-33.42Q689.28-31.44 689.88-29.88L689.88-29.88Q691.20-26.52 692.70-23.28Q694.20-20.04 694.20-16.32L694.20-16.32Q694.20-12.72 691.80-8.70Q689.40-4.68 685.68-2.28L685.68-2.28L686.52-2.16Q687.12-2.04 687.36-2.04Q687.60-2.04 687.72-2.04L687.72-2.04Q690.48-2.04 692.94-3.66Q695.40-5.28 697.32-7.68L697.32-7.68Q699.24-10.08 701.70-14.40Q704.16-18.72 706.44-23.52L706.44-23.52Q706.80-24.12 707.28-24.12L707.28-24.12Q707.88-24.12 708.18-23.70Q708.48-23.28 708.24-22.68L708.24-22.68Q706.68-19.32 704.70-15.42Q702.72-11.52 700.20-7.98Q697.68-4.44 694.38-2.22Q691.08 0 687 0L687 0Q686.04 0 684.96-0.12Q683.88-0.24 682.80-0.60L682.80-0.60Q681.60-0.12 680.34 0.18Q679.08 0.48 678 0.48ZM681.60-3.12L681.60-3.12Q683.64-4.80 685.26-8.04Q686.88-11.28 686.88-16.56L686.88-16.56Q686.88-21.24 685.92-26.52Q684.96-31.80 684.96-35.88L684.96-35.88Q684.96-36.72 685.02-37.38Q685.08-38.04 685.20-38.64L685.20-38.64Q683.64-35.40 681.60-31.14Q679.56-26.88 677.52-22.92Q675.48-18.96 674.04-16.20L674.04-16.20Q674.04-16.20 674.70-16.14Q675.36-16.08 675.96-15.30Q676.56-14.52 676.44-12.24L676.44-12.24Q676.32-9.24 677.82-6.66Q679.32-4.08 681.60-3.12ZM677.04-1.44L677.04-1.44Q677.76-1.44 678.36-1.62Q678.96-1.80 679.44-1.92L679.44-1.92Q677.64-3.24 676.26-5.46Q674.88-7.68 674.64-11.16L674.64-11.16Q672.48-8.88 672.48-6.24L672.48-6.24Q672.48-4.32 673.68-2.88Q674.88-1.44 677.04-1.44Z"]){
    if(!d)continue;
    const fill=document.createElementNS(NS,'path');fill.setAttribute('d',d);fill.setAttribute('class','fl');sigFill.appendChild(fill);
    for(const sd of d.split(/(?=M)/).filter(s=>s.trim().length>2)){
      const el=document.createElementNS(NS,'path');el.setAttribute('d',sd);el.setAttribute('class','st');sigStroke.appendChild(el);
      const len=el.getTotalLength();el.style.strokeDasharray=(len+1)+' '+(len+1);el.style.strokeDashoffset=String(len+1);
      sig.segs.push({el,len,start:acc});acc+=len;
    }
    sig.glyphs.push({el:fill,end:acc});
  }
  sig.total=acc;sig.ready=true;
}
buildSignature();
function updateSignature(T) {
  if (!sig.ready) return;
  const t = T - T_WRITE;
  if (t < 0) {
    if (sig.lastState !== 'hidden') {
      sig.segs.forEach(s => s.el.style.strokeDashoffset = `${s.len + 1}`);
      sig.glyphs.forEach(g => g.el.style.fillOpacity = '0');
      if (sig.fallback) { sig.fallback.style.strokeDashoffset = '2600'; sig.fallback.style.fillOpacity = '0'; }
      nib.style.opacity = '0'; sigSvg.style.opacity = '1'; sig.lastState = 'hidden';
    }
    return;
  }
  const p = Math.min(1, t / WRITE_DUR);
  if (p < 1 || sig.lastState !== 'done') {
    if (sig.fallback) {
      const f = sig.fallback;
      f.style.strokeDashoffset = `${2600 * (1 - p)}`;
      f.style.fillOpacity = `${clamp((t - 0.6) / WRITE_DUR, 0, 1) * 0.92}`;
      const bb = f.getBBox();
      nib.setAttribute('transform', `translate(${bb.x + bb.width * p},${bb.y + bb.height * (0.55 + 0.25 * Math.sin(t * 19))})`);
    } else {
      const L = p * sig.total;
      let nx = 0, ny = 0;
      for (const s of sig.segs) {
        const local = clamp(L - s.start, 0, s.len);
        s.el.style.strokeDashoffset = `${s.len + 1 - local}`;
        if (L >= s.start && L <= s.start + s.len) { const pt = s.el.getPointAtLength(local); nx = pt.x; ny = pt.y; }
      }
      for (const g of sig.glyphs) {
        const doneAt = (g.end / sig.total) * WRITE_DUR;
        g.el.style.fillOpacity = `${clamp((t - doneAt) / 0.5, 0, 1) * 0.92}`;
      }
      nib.setAttribute('transform', `translate(${nx},${ny})`);
    }
    nib.style.opacity = p < 1 ? '1' : '0';
    if (p >= 1 && t > WRITE_DUR + 0.6) sig.lastState = 'done'; else sig.lastState = 'writing';
  }
  if (p >= 1) sigSvg.style.opacity = `${0.86 + 0.14 * Math.sin(T * 1.6)}`;
}

/* =====================================================================
   16. CODE AMBIENCE LAYER (typewriter)
   ===================================================================== */
const CODE_SRC = `// ❄ aurora-tree — procedural pine skeleton, GPU-driven
import * as THREE from 'three';
const rand = mulberry32(1225);
const H = 10.6, R = 4.2, TIERS = 9;

function buildTree(N) {
  for (let tier = 0; tier < TIERS; tier++) {
    const branches = 7 + tier * 2;
    for (let b = 0; b < branches; b++) {
      const spine = [];
      for (let i = 0; i <= 12; i++) {
        const s = i / 12;
        const droop = -0.28 * s * s * reach;   // gravity sag
        spine.push(curve(angle, s * reach, y + droop));
      }
      scatterNeedles(spine, Math.sqrt(rand()));
    }
  }
  bake('aHomePos', 'aBurstPos', 'aCloudPos');
}

// vertex shader — all 150k particles animate on the GPU
uniform float uTime;
attribute vec3 aHomePos, aBurstPos, aCloudPos;
void main() {
  vec3 p = mix(aBurstPos, aCloudPos, eio(k1));
  p = spiralRise(p, aHomePos, eio(k2));     // 4.95s → 6.0s
  float lit = clamp((uWaveY - p.y) / 0.9, 0., 1.);
  gl_PointSize = uSize * uPx / -mv.z;
}

// fragment — 22-step FBM aurora curtains
for (int i = 0; i < 22; i++) {
  vec2 p = dir.xz / (dir.y + 0.35) * (1.0 + k);
  acc += mix(GREEN, VIOLET, k) * smoothstep(0.55, 0.95, band);
}

timeline
  .at(0.0, 'starCore')   .at(0.6, 'cometSpiral')
  .at(3.2, 'bloomUnfurl') .at(4.3, 'collapse')
  .at(5.85, 'lightWave') .at(8.4, 'starShock')
  .at(8.95, 'write("Merry Christmas")');
`;
const codeEl = document.getElementById('code'), codePre = document.getElementById('codePre');
let codeOn = false, codeIdx = 0, codeAcc = 0, codeHold = 0;
const esc = s => s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
function highlight(src) {
  const re = /(\/\/[^\n]*)|('[^'\n]*'?|"[^"\n]*"?)|\b(const|let|for|function|import|from|return|uniform|attribute|void|float|vec2|vec3|int|new)\b|\b(\d+\.?\d*)\b|\b([A-Za-z_]\w*)(?=\()/g;
  let out = '', last = 0, m;
  while ((m = re.exec(src))) {
    out += esc(src.slice(last, m.index));
    const cls = m[1] ? 'c' : m[2] ? 's' : m[3] ? 'k' : m[4] ? 'n' : 'f';
    out += `<span class="${cls}">${esc(m[0])}</span>`; last = re.lastIndex;
  }
  return out + esc(src.slice(last));
}
function updateCode(dt) {
  if (!codeOn) return;
  if (codeIdx >= CODE_SRC.length) { codeHold += dt; if (codeHold > 3.5) { codeIdx = 0; codeHold = 0; } else return; }
  codeAcc += dt * 85;
  const add = Math.floor(codeAcc);
  if (add <= 0) return;
  codeAcc -= add; codeIdx = Math.min(CODE_SRC.length, codeIdx + add);
  codePre.innerHTML = highlight(CODE_SRC.slice(0, codeIdx)) + '<span class="cur"></span>';
  codePre.scrollTop = codePre.scrollHeight;
}

/* =====================================================================
   17. TIMELINE DIRECTOR
   ===================================================================== */
let T = options.time ?? (scope.reduced() ? 12 : 0), paused = options.paused ?? scope.reduced(), spin = 0;
const tmpV = new THREE.Vector3(), tmpV2 = new THREE.Vector3(), tmpV3 = new THREE.Vector3(), tmpV4 = new THREE.Vector3();
function director(T, dt) {
  U.uT.value = T;
  gradePass.uniforms.uT.value = T;
  U.uFade.value = smooth(0, 0.6, T);
  U.uAur.value = 0.28 + 0.72 * smooth(4.0, 9.5, T);

  // phase 1–2 : the five-point star wakes, then flies the spiral; 2.85–3.2 it glides to the apex and charges
  const cPos = tmpV3;
  let cScale = 0, cOp = 1, cGlow = 1, cRoll = T * 0.9, cYaw = Math.sin(T * 1.6) * 0.55;
  if (T < T_ORB) {
    cPos.copy(ORB_CENTER);
    const k = smooth(0.0, 0.55, T);
    cScale = k > 0 ? easeOutBack(clamp(T / 0.55, 0, 1)) : 0;
    cRoll = (1 - k) * 4.0 + T * 0.9; cGlow = 1 + 0.15 * Math.sin(T * 8);
    orbFlare.set(ORB_CENTER, k * (0.4 + 0.06 * Math.sin(T * 8)), { core: 0.012, streak: 0.7 + T * 0.8 });
  } else if (T < T_ARRIVE) {
    cometPos((T - T_ORB) / (T_ARRIVE - T_ORB), cPos).applyMatrix4(treeGroup.matrixWorld);
    cScale = 1;
    orbFlare.set(cPos, 0.42, { core: 0.012, streak: 0.8 });
  } else if (T < T_BURST) {
    const k = (T - T_ARRIVE) / (T_BURST - T_ARRIVE), e = easeInOutCubic(k);
    cometPos(1, tmpV4).applyMatrix4(treeGroup.matrixWorld);
    cPos.lerpVectors(tmpV4, tmpV2.set(0, H, 0), e);
    cScale = 1 - 0.18 * e;                                   // gathers itself in…
    cRoll = T * 0.9 + e * e * 5.0;                           // …spinning up
    cGlow = 1 + 1.6 * e * e;
    orbFlare.set(cPos, 0.42 + 0.4 * e * e, { core: 0.012 + 0.012 * e, streak: 0.8 + 1.2 * e });
  } else {
    const k = clamp((T - T_BURST) / 0.28, 0, 1);              // …then dissolves into the bloom
    cPos.set(0, H, 0); cScale = 0.82 + 0.9 * k; cOp = 1 - smooth(0, 1, k); cGlow = 2.6 + 2 * k; cRoll = T * 0.9 + 5.0 + k * 1.5;
    orbFlare.set(ORB_CENTER, 0);
  }
  placeStar(cometStar, cPos, cScale, false, cRoll, cYaw, cOp, cGlow);

  const kC = clamp((T - T_ORB) / (T_ARRIVE - T_ORB), 0, 1);
  ribbonU.uRev1.value = T < T_ORB ? -1 : easeInOutQuad(kC);
  ribbonU.uA1.value = T < T_BURST ? 1 : 1 - smooth(T_BURST, T_BURST + 0.75, T);

  // phase 3 : burst flare + flash
  const tb = T - T_BURST;
  const apex = tmpV2.set(0, H, 0);
  const pre = smooth(T_ARRIVE, T_BURST, T);
  const bI = tb < 0 ? pre * pre * 0.45 : (0.45 + 3.0 * smooth(0, 0.12, tb)) * Math.exp(-tb * 2.1);
  burstFlare.set(apex, bI, { core: 0.04, streak: 1.6 + 1.2 * smooth(0, 0.3, Math.max(tb, 0)) });

  // phase 5 : bottom-up lighting wave
  let waveY;
  if (T < T_TREE) waveY = -10;
  else if (T < T_STAR) waveY = -0.4 + easeInOutCubic((T - T_TREE) / (T_STAR - T_TREE)) * (H + 1.4);
  else waveY = 99;
  U.uWaveY.value = waveY;
  updateDecor(waveY, T);
  ribbonU.uRev2.value = T < T_TREE ? -1 : (T < T_STAR ? (waveY - 0.4) / 10.2 : 1.02);
  iceUniforms.uGlow.value = smooth(T_TREE, T_STAR, T);

  // phase 6 : star bloom
  const ts = T - T_STAR;
  starFlare.set(TOP_STAR_POS, ts < 0 ? 0 : Math.min(1, ts / 0.08) * (0.55 + 3.0 * Math.exp(-ts * 3.5)) * (1 + 0.06 * Math.sin(T * 2.3)),
    { core: 0.014, rays: 0, streak: 0.9 + 1.8 * Math.exp(-Math.max(ts, 0) * 3) });
  if (ts > 0) {
    const k = clamp(ts / 0.75, 0, 1);
    placeStar(topStar, TOP_STAR_POS, easeOutBack(k), true, 0.04 * Math.sin(T * 0.7), (1 - easeInOutCubic(k)) * Math.PI * 2 + Math.sin(T * 0.6) * 0.5,
      smooth(0, 0.15, ts), 1.1 + 1.4 * Math.exp(-ts * 2.5) + 0.08 * Math.sin(T * 2.3));
  } else placeStar(topStar, TOP_STAR_POS, 0, true, 0, 0, 0, 1);

  let flash = 0;
  if (tb > 0) flash += 0.34 * Math.exp(-tb * 3.6) * smooth(0, 0.14, tb);
  if (ts > 0) flash += 0.3 * Math.exp(-ts * 6) * Math.min(1, ts / 0.08);
  gradePass.uniforms.uFlash.value = flash;

  // snow
  snowU.uFade.value = smooth(0.2, 2.0, T);
  snowU.uDensity.value = 0.5 + 0.5 * smooth(T_STAR, T_STAR + 1.2, T);
  snowU.uFocus.value = camera.position.distanceTo(controls.target);

  // fireworks
  if (T >= 7.7) scheduleFireworks(T);
  fwFlareJobs.forEach((j, i) => {
    if (!j) return; const t = T - j.t;
    fwFlares[i].set(j.pos, t < 0 ? 0 : Math.min(1, t / 0.03) * 1.6 * Math.exp(-t * 6), { core: 0.012, streak: 0.9, color: j.col });
  });

  // spin (celebration loop)
  spin += 0.13 * smooth(T_TREE, 9.0, T) * dt;
  treeGroup.rotation.y = spin;

  updateSignature(T);
}

/* =====================================================================
   18. UI
   ===================================================================== */
const bPause = document.getElementById('bPause'), bQuality = document.getElementById('bQuality'), bCode = document.getElementById('bCode');
document.getElementById('bReplay').onclick = () => { T = 0; spin = 0; resetFireworks(); sig.lastState = ''; };
bPause.onclick = () => { paused = !paused; bPause.textContent = paused ? '▶ 继续' : '❚❚ 暂停'; bPause.classList.toggle('on', paused); };
bQuality.onclick = () => {
  quality = quality === 'std' ? 'ultra' : 'std';
  const g = buildTreeGeometry(QUALITY[quality]);
  treePts.main.geometry = g; treePts.mirror.geometry = g;
  treeGeo.dispose(); treeGeo = g; setGain(QUALITY[quality]);
  bQuality.textContent = quality === 'std' ? '画质 · 标准 15万' : '画质 · 极致 30万';
  bQuality.classList.toggle('on', quality === 'ultra');
};
bCode.onclick = () => {
  codeOn = !codeOn; codeEl.classList.toggle('on', codeOn);
  bCode.textContent = codeOn ? '代码层 · 开' : '代码层 · 关'; bCode.classList.toggle('on', codeOn);
  if (codeOn) { codeIdx = 0; codeHold = 0; codePre.innerHTML = ''; }
};

function onResize() {
  const w = innerWidth, h = innerHeight;
  camera.aspect = w / h; camera.updateProjectionMatrix();
  renderer.setSize(w, h); composer.setSize(w, h); bloom.resolution.set(w, h);
  U.uAspect.value = w / h; updatePx();
  const nd = fitDistance(w / h);
  controls.maxDistance = Math.max(48, nd * 1.5);
  const forestScale = Math.max(1, (nd + 12) / 30);
  forest.scale.set(forestScale, 1, forestScale); forestMirror.scale.set(forestScale, -1, forestScale);
  const off = camera.position.clone().sub(controls.target);
  off.setLength(off.length() * nd / fitD); fitD = nd;
  camera.position.copy(controls.target).add(off);
}
window.addEventListener('resize', onResize);

/* =====================================================================
   19. LOOP — breathing camera, render
   ===================================================================== */
const savedPos = new THREE.Vector3(), savedQuat = new THREE.Quaternion();
const camRight = new THREE.Vector3(), camUp = new THREE.Vector3(), projV = new THREE.Vector3();
let last = performance.now();
function frame(now) {
  requestAnimationFrame(frame);
  const dtReal = Math.max(0, Math.min((now - last) / 1000, 0.05)); last = now;
  const dt = paused ? 0 : dtReal;
  T += dt;
  controls.update();
  if (camera.position.y < 0.45) camera.position.y = 0.45;
  treeGroup.updateMatrixWorld();
  director(T, dt);
  updateCode(dt);

  savedPos.copy(camera.position); savedQuat.copy(camera.quaternion);
  const toCam = tmpV.copy(camera.position).sub(controls.target);
  const dolly = 0.10 * (1 - smooth(0, 11, T));
  camera.position.addScaledVector(toCam, dolly);
  camRight.setFromMatrixColumn(camera.matrixWorld, 0); camUp.setFromMatrixColumn(camera.matrixWorld, 1);
  camera.position.addScaledVector(camRight, Math.sin(T * 0.23) * 0.18).addScaledVector(camUp, Math.sin(T * 0.31 + 1.0) * 0.10);
  camera.lookAt(controls.target);
  camera.updateMatrixWorld();
  sky.position.copy(camera.position);

  projV.set(0, H, 0).project(camera);
  gradePass.uniforms.uFlashY.value = clamp(projV.y * 0.5 + 0.5, 0, 1);

  composer.render();
  scope.element.dataset.time = T.toFixed(3);
  scope.element.dataset.paused = String(paused);
  scope.element.dataset.quality = quality;
  if (!painted) { painted = true; scope.element.dataset.motionReady = 'true'; scope.ready(); }
  camera.position.copy(savedPos); camera.quaternion.copy(savedQuat);
}
window.__setT = v => { T = v; };
window.__dbg = { camera, controls };   // debug / recording hook
requestAnimationFrame(frame);

  const resize=()=>{innerWidth=scope.frame.clientWidth;innerHeight=scope.frame.clientHeight;onResize();};
  const observer=new ResizeObserver(resize);observer.observe(scope.frame);
  const intersection=new IntersectionObserver(([entry])=>{visible=entry.isIntersecting;last=performance.now();});intersection.observe(scope.element);
  const originalUpdate=scope.controller.update;
  // Reduced-motion freezes the clock; direct user input can still repaint the scene.
  const repaint=()=>{if(scope.reduced()){director(T,0);sky.position.copy(camera.position);composer.render();}};
  controls.addEventListener('change',repaint);
  for(const button of [document.getElementById('bReplay'),bPause,bQuality])scope.on(button,'click',repaint);
  function update(next){
    options={...options,...next};originalUpdate(next);resize();
    if(next.time!==undefined){T=Math.max(0,next.time);sig.lastState='';resetFireworks();}
    if(next.paused!==undefined)paused=next.paused;
    else if(next.reducedMotion!==undefined)paused=scope.reduced();
    if(next.quality!==undefined&&next.quality!==quality)bQuality.click();
    if(next.code!==undefined&&next.code!==codeOn)bCode.click();
    bPause.textContent=paused?'▶ 继续':'❚❚ 暂停';bPause.classList.toggle('on',paused);
    bPause.setAttribute('aria-pressed',String(paused));
    bQuality.setAttribute('aria-pressed',String(quality==='ultra'));bCode.setAttribute('aria-pressed',String(codeOn));
    last=performance.now();
    repaint();
  }
  update(options);
  scope.on(canvas,'keydown',event=>{if(event.code==='Space'){event.preventDefault();bPause.click();}else if(event.key.toLowerCase()==='r'){document.getElementById('bReplay').click();}});
  scope.on(bPause,'click',()=>bPause.setAttribute('aria-pressed',String(paused)));
  scope.on(bCode,'click',()=>bCode.setAttribute('aria-pressed',String(codeOn)));
  scope.on(bQuality,'click',()=>bQuality.setAttribute('aria-pressed',String(quality==='ultra')));
  let destroyed=false;
  return {...scope.controller,update,destroy(){
    if(destroyed)return;destroyed=true;observer.disconnect();intersection.disconnect();controls.removeEventListener('change',repaint);controls.dispose();
    const geometries=new Set(),materials=new Set(),textures=new Set();
    scene.traverse(object=>{if(object.geometry)geometries.add(object.geometry);for(const material of (Array.isArray(object.material)?object.material:[object.material]))if(material)materials.add(material);});
    for(const material of materials){for(const value of Object.values(material))if(value?.isTexture)textures.add(value);for(const uniform of Object.values(material.uniforms??{}))if(uniform?.value?.isTexture)textures.add(uniform.value);material.dispose();}
    geometries.forEach(value=>value.dispose());textures.forEach(value=>value.dispose());
    environmentTarget?.dispose();for(const pass of composer.passes)pass.dispose?.();composer.dispose();renderer.dispose();renderer.forceContextLoss();scope.controller.destroy();
  }};
}
