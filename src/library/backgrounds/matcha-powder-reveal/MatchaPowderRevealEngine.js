// src/lib/motion-core/matcha-powder-reveal.mjs
import * as THREE3 from "three";
import { createSurface } from "../../_shared/motion-runtime";

// src/lib/motion-core/matcha-pouch-model.mjs
import * as THREE2 from "three";

// src/lib/motion-core/matcha-powder-simulation.mjs
import * as THREE from "three";
var POWDER_EROSION_GLSL = `
float powderHash(vec2 p){return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5453);}
float powderNoise(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(powderHash(i),powderHash(i+vec2(1.,0.)),f.x),mix(powderHash(i+vec2(0.,1.)),powderHash(i+1.),f.x),f.y);}
float powderThreshold(vec2 uv){float n=.7*powderNoise(uv*vec2(12.,15.))+.3*powderNoise(uv*vec2(33.,28.));return clamp((.915-uv.y)/.915+(n-.5)*.19,0.,1.);}
`;
var FLOW_GLSL = `
vec3 powderCurl(vec3 p,float t){
 float a=p.z*.011+p.y*.016+t*.73,b=p.x*.013+p.z*.017-t*.65,c=p.y*.014+p.x*.012+t*.58;
 return vec3(.014*cos(c)-.017*cos(b),.011*cos(a)-.012*cos(c),.013*cos(b)-.016*cos(a))*35.;
}
`;
function createMatchaPowder(image, surfaceDepth) {
  let state = 17;
  const rnd = () => {
    state = Math.imul(state, 1664525) + 1013904223 >>> 0;
    return (state + 0.5) / 4294967296;
  };
  const gaussian = () => Math.max(-3, Math.min(3, Math.sqrt(-2 * Math.log(rnd())) * Math.cos(6.28318530718 * rnd())));
  const elapsed = { value: 0 }, pixelScale = { value: 1 }, burst = { value: new THREE.Vector3(-0.15, 0.1, 1) }, releaseMatrix = { value: new THREE.Matrix4() };
  const uniforms = { elapsed, pixelScale, burst, releaseMatrix };
  const count = 26e3, position = new Float32Array(count * 3), uv = new Float32Array(count * 2), seed = new Float32Array(count * 4), launch = new Float32Array(count * 3), tint = new Float32Array(count * 3), pixels = image.getContext("2d").getImageData(0, 0, image.width, image.height).data;
  const col = new THREE.Color();
  for (let i = 0; i < count; i++) {
    const u = rnd(), v = rnd() * 0.915, fine = rnd(), depth = gaussian() * 14;
    position.set([(u - 0.5) * 450, (v - 0.5) * 500, surfaceDepth(u, v) + depth], i * 3);
    uv.set([u, v], i * 2);
    seed.set([rnd(), rnd(), rnd(), fine], i * 4);
    launch.set([gaussian() * (fine < 0.68 ? 170 : 120), (fine < 0.68 ? 120 : -10) + gaussian() * 80, gaussian() * 85], i * 3);
    const k = (Math.min(image.height - 1, Math.floor((1 - v) * image.height)) * image.width + Math.floor(u * image.width)) * 4;
    col.setRGB(pixels[k] / 255, pixels[k + 1] / 255, pixels[k + 2] / 255, THREE.SRGBColorSpace).toArray(tint, i * 3);
  }
  const grainGeometry = new THREE.BufferGeometry();
  grainGeometry.setAttribute("position", new THREE.BufferAttribute(position, 3));
  grainGeometry.setAttribute("sourceUv", new THREE.BufferAttribute(uv, 2));
  grainGeometry.setAttribute("seed", new THREE.BufferAttribute(seed, 4));
  grainGeometry.setAttribute("launch", new THREE.BufferAttribute(launch, 3));
  grainGeometry.setAttribute("tint", new THREE.BufferAttribute(tint, 3));
  const grainMaterial = new THREE.ShaderMaterial({ transparent: true, depthWrite: false, uniforms, vertexShader: `
 attribute vec2 sourceUv;attribute vec4 seed;attribute vec3 launch;attribute vec3 tint;
 uniform float elapsed;uniform float pixelScale;uniform vec3 burst;uniform mat4 releaseMatrix;
 varying vec4 vColor;varying vec2 vShape;
 ${POWDER_EROSION_GLSL}${FLOW_GLSL}
 void main(){
  float birth=.06+.54*powderThreshold(sourceUv),age=max(0.,elapsed-birth),fine=1.-step(.68,seed.w);
  float drag=mix(.65,1.5,fine),travel=(1.-exp(-drag*age))/drag;
  vec3 origin=(releaseMatrix*vec4(position,1.)).xyz;
  vec3 velocity=mat3(releaseMatrix)*launch*burst.z;
  velocity.xy+=burst.xy*vec2(110.,65.);
  vec3 p=origin+velocity*travel;
  float loosen=1.-exp(-age*2.8);
  p.x-=origin.x*.12*loosen;
  p+=powderCurl(origin+velocity*age*.35,age+seed.z*.8)*(35.+seed.y*48.)*loosen;
  p.y+=fine*50.*age*exp(-age*.45)-.5*mix(135.,30.,fine)*age*age;
  float life=mix(1.5+seed.x*.9,1.8+seed.x*1.25,fine),alpha=smoothstep(0.,.07,elapsed-birth)*(1.-smoothstep(life*.48,life,age));
  vec4 mv=modelViewMatrix*vec4(p,1.);gl_Position=projectionMatrix*mv;
  float perspective=clamp(1483./max(1.,-mv.z),.65,1.7);
  gl_PointSize=(mix(1.8,4.7,seed.y)-fine*.65)*pixelScale*perspective;
  vec3 powder=mix(vec3(.20,.29,.075),vec3(.55,.64,.27),seed.z);
  vColor=vec4(mix(tint,powder,smoothstep(0.,.14,age)),alpha*(.34+seed.x*.5));vShape=vec2(seed.y,seed.z);
 }`, fragmentShader: `
 varying vec4 vColor;varying vec2 vShape;
 void main(){vec2 q=(gl_PointCoord-.5)*2.;float a=vShape.y*6.283;mat2 r=mat2(cos(a),-sin(a),sin(a),cos(a));q=r*q;q.x*=1.+vShape.x*.5;float d=length(q);float edge=1.-smoothstep(.45,1.,d);float light=.82+.18*clamp(1.-dot(q,vec2(.4,.7)),0.,1.);gl_FragColor=vec4(vColor.rgb*light,vColor.a*edge);
 #include <colorspace_fragment>
 }` });
  const grains = new THREE.Points(grainGeometry, grainMaterial);
  grains.frustumCulled = false;
  const puffCount = 96, base = new THREE.PlaneGeometry(1, 1), puffGeometry = new THREE.InstancedBufferGeometry();
  puffGeometry.index = base.index;
  puffGeometry.attributes.position = base.attributes.position;
  puffGeometry.attributes.uv = base.attributes.uv;
  const origins = new Float32Array(puffCount * 3), velocities = new Float32Array(puffCount * 3), puffSeed = new Float32Array(puffCount * 4);
  for (let i = 0; i < puffCount; i++) {
    const lobe = i % 7, side = (lobe - 3) / 3;
    origins.set([side * 140 + gaussian() * 17, 202 + gaussian() * 14, gaussian() * 24], i * 3);
    velocities.set([side * 90 + gaussian() * 30, 150 + gaussian() * 35, gaussian() * 45], i * 3);
    puffSeed.set([rnd() * 0.36, 52 + rnd() * 58, rnd(), rnd()], i * 4);
  }
  puffGeometry.setAttribute("origin", new THREE.InstancedBufferAttribute(origins, 3));
  puffGeometry.setAttribute("velocity", new THREE.InstancedBufferAttribute(velocities, 3));
  puffGeometry.setAttribute("seed", new THREE.InstancedBufferAttribute(puffSeed, 4));
  puffGeometry.instanceCount = puffCount;
  const puffMaterial = new THREE.ShaderMaterial({ transparent: true, depthWrite: false, side: THREE.DoubleSide, uniforms, vertexShader: `
 attribute vec3 origin;attribute vec3 velocity;attribute vec4 seed;
 uniform float elapsed;uniform vec3 burst;uniform mat4 releaseMatrix;
 varying vec2 vUv;varying vec3 vPuff;
 ${FLOW_GLSL}
 void main(){
  float age=max(0.,elapsed-seed.x),travel=(1.-exp(-age*1.1))/1.1;
  vec3 start=(releaseMatrix*vec4(origin,1.)).xyz,vel=mat3(releaseMatrix)*velocity*mix(.85,1.2,burst.z-.6);
  vel.xy+=burst.xy*vec2(95.,45.);vec3 p=start+vel*travel;
  p+=powderCurl(start+vel*age*.3,age)*65.*(1.-exp(-age*2.));p.y+=25.*age;
  float radius=(18.+seed.y*(1.-exp(-age*1.45)))*(1.+age*.13);
  float angle=seed.z*6.28+age*(seed.w-.5)*.5;mat2 rotation=mat2(cos(angle),-sin(angle),sin(angle),cos(angle));
  vec2 offset=rotation*(position.xy*radius*2.*vec2(1.15,.86));
  vec4 mv=modelViewMatrix*vec4(p,1.);mv.xy+=offset;gl_Position=projectionMatrix*mv;
  float life=2.2+seed.z*1.1;float opacity=smoothstep(0.,.22,elapsed-seed.x)*(1.-smoothstep(life*.38,life,age));
  vUv=uv;vPuff=vec3(opacity*(.085+seed.w*.055),seed.z*17.,age);
 }`, fragmentShader: `
 varying vec2 vUv;varying vec3 vPuff;
 ${POWDER_EROSION_GLSL}
 void main(){
  vec2 q=(vUv-.5)*2.;float n=powderNoise(q*2.8+vPuff.y+vec2(vPuff.z*.13,-vPuff.z*.2));
  q+=vec2(n-.5,powderNoise(q*2.+vPuff.y+7.)-.5)*.25;
  float r=length(q),edge=1.-smoothstep(.55,1.,r);float density=exp(-2.6*r*r)*edge*(.65+.35*n);
  vec3 color=mix(vec3(.32,.42,.10),vec3(.48,.57,.22),n);
  gl_FragColor=vec4(color,vPuff.x*density);
  #include <colorspace_fragment>
 }` });
  const dust = new THREE.Mesh(puffGeometry, puffMaterial);
  dust.frustumCulled = false;
  dust.renderOrder = 1;
  const group = new THREE.Group();
  group.add(grains, dust);
  group.visible = false;
  const stamp = image.ownerDocument.createElement("canvas");
  stamp.width = stamp.height = 128;
  const c = stamp.getContext("2d"), gradient = c.createRadialGradient(64, 64, 0, 64, 64, 64);
  gradient.addColorStop(0, "#9aac6260");
  gradient.addColorStop(0.55, "#9aac6224");
  gradient.addColorStop(1, "#9aac6200");
  c.fillStyle = gradient;
  c.fillRect(0, 0, 128, 128);
  function drawFallback(ctx, seconds) {
    if (seconds < 0) return;
    const force = burst.value;
    for (let i = 0; i < puffCount; i += 2) {
      const k = i * 4, j = i * 3, age = seconds - puffSeed[k];
      if (age <= 0) continue;
      const life = 2.2 + puffSeed[k + 2] * 1.1, fade = Math.max(0, 1 - age / life), travel = (1 - Math.exp(-age * 1.1)) / 1.1, r = 18 + puffSeed[k + 1] * (1 - Math.exp(-age * 1.45));
      ctx.globalAlpha = fade * 0.5;
      ctx.drawImage(stamp, origins[j] + (velocities[j] + force.x * 95) * travel - r, -origins[j + 1] - (velocities[j + 1] + force.y * 45) * travel - age * 25 - r, r * 2.3, r * 1.72);
    }
    ctx.fillStyle = "#879e4a";
    for (let i = 0; i < count; i += 13) {
      const k = i * 4, j = i * 3, age = seconds - (0.06 + 0.54 * (0.915 - uv[i * 2 + 1]) / 0.915);
      if (age <= 0) continue;
      const fine = seed[k + 3] < 0.68, drag = fine ? 1.5 : 0.65, travel = (1 - Math.exp(-drag * age)) / drag, life = fine ? 1.8 + seed[k] * 1.25 : 1.5 + seed[k] * 0.9, fade = Math.max(0, 1 - age / life);
      if (!fade) continue;
      const x = position[j] + (launch[j] * force.z + force.x * 110) * travel + Math.sin(position[j + 1] * 0.015 + age) * 45 * (1 - Math.exp(-age * 2)), y = position[j + 1] + launch[j + 1] * travel + (fine ? 50 * age * Math.exp(-age * 0.45) : 0) - 0.5 * (fine ? 30 : 135) * age * age;
      ctx.globalAlpha = fade * 0.6;
      ctx.beginPath();
      ctx.arc(x, -y, 0.6 + seed[k + 1] * 1.7, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.globalAlpha = 1;
  }
  return { group, elapsed, pixelScale, burst, releaseMatrix, drawFallback, update(seconds) {
    elapsed.value = Math.max(0, seconds);
    group.visible = seconds >= 0;
  }, dispose() {
    grainGeometry.dispose();
    grainMaterial.dispose();
    puffGeometry.dispose();
    puffMaterial.dispose();
    stamp.width = stamp.height = 1;
  } };
}

// src/lib/motion-core/matcha-pouch-model.mjs
var clamp = (x, a = 0, b = 1) => Math.max(a, Math.min(b, x));
function pouchDepth(u, v, back = false) {
  const x = u * 512, y = (1 - v) * 576, r = Math.hypot(x - 256, y - 301), a = clamp((u - 0.045) / 0.91), b = clamp((v - 0.06) / 0.82);
  const bulge = 29 * Math.pow(Math.max(0, Math.sin(Math.PI * a) * Math.sin(Math.PI * b)), 0.7);
  let fold = 0;
  for (const [slope, offset, strength] of [[0.72, 47, 5.5], [-0.72, 531, 4.1], [0.3, 340, 2], [-0.31, 430, 2.5]]) {
    const d = y - slope * x - offset;
    fold += strength * (Math.exp(-((d / 15) ** 2)) - 0.5 * Math.exp(-(((d + 13) / 22) ** 2)));
  }
  const seal = u < 0.045 || u > 0.955 ? Math.sin(y * 1.13) * 0.55 : v < 0.048 || v > 0.953 ? Math.sin(x * 1.3) * 0.55 : 0;
  const stamp = back ? 0 : 4.7 * Math.exp(-(((r - 96) / 5) ** 2)) - 2.8 * Math.exp(-(((r - 82) / 5) ** 2)) - 1.6 * Math.exp(-((r / 72) ** 6));
  return (back ? -1 : 1) * (0.9 + bulge + (fold + stamp) * Math.sin(Math.PI * a) * Math.sin(Math.PI * b) + seal);
}
function closedSurface(v0, v1, nx, ny) {
  const positions = [], uvs = [], indices = [], row = nx + 1, faceSize = row * (ny + 1);
  for (let side = 0; side < 2; side++) for (let y = 0; y <= ny; y++) for (let x = 0; x <= nx; x++) {
    const u = x / nx, v = v0 + y / ny * (v1 - v0);
    let px = (u - 0.5) * 450;
    if (u > 0.972 && v > 0.865 && v < 0.9) px -= 12 * (1 - Math.abs(v - 0.8825) / 0.0175);
    positions.push(px, (v - 0.5) * 500, pouchDepth(u, v, Boolean(side)));
    uvs.push(u, v);
  }
  for (let side = 0; side < 2; side++) for (let y = 0; y < ny; y++) for (let x = 0; x < nx; x++) {
    const a = side * faceSize + y * row + x, b = a + 1, c = a + row, d = c + 1;
    if (!side) indices.push(a, b, c, b, d, c);
    else indices.push(a, c, b, b, c, d);
  }
  const frontCount = nx * ny * 6, edge = (a, b) => indices.push(a, b, a + faceSize, b, b + faceSize, a + faceSize);
  for (let x = 0; x < nx; x++) {
    edge(x + 1, x);
    edge(ny * row + x, ny * row + x + 1);
  }
  for (let y = 0; y < ny; y++) {
    edge(y * row, (y + 1) * row);
    edge((y + 1) * row + nx, y * row + nx);
  }
  const g = new THREE2.BufferGeometry();
  g.setAttribute("position", new THREE2.Float32BufferAttribute(positions, 3));
  g.setAttribute("uv", new THREE2.Float32BufferAttribute(uvs, 2));
  g.setIndex(indices);
  g.addGroup(0, frontCount, 0);
  g.addGroup(frontCount, indices.length - frontCount, 1);
  g.computeVertexNormals();
  g.computeBoundingBox();
  return g;
}
function createPouch(texture, doc, dissolve) {
  const group = new THREE2.Group(), geometries = [closedSurface(0, 0.915, 96, 104), closedSurface(0.915, 1, 96, 8)];
  const backCanvas = doc.createElement("canvas");
  backCanvas.width = 256;
  backCanvas.height = 288;
  const c = backCanvas.getContext("2d"), g = c.createLinearGradient(0, 0, 256, 0);
  g.addColorStop(0, "#116f35");
  g.addColorStop(0.6, "#238d46");
  g.addColorStop(1, "#14753b");
  c.fillStyle = g;
  c.fillRect(0, 0, 256, 288);
  c.fillStyle = "#08562b";
  c.fillRect(122, 15, 13, 258);
  c.fillStyle = "#8ebc7560";
  for (let y = 15; y < 273; y += 4) c.fillRect(122, y, 13, 1);
  const backTexture = new THREE2.CanvasTexture(backCanvas);
  backTexture.colorSpace = THREE2.SRGBColorSpace;
  const make = (map) => new THREE2.MeshPhysicalMaterial({ map, metalness: 0.45, roughness: 0.3, clearcoat: 0.45, clearcoatRoughness: 0.23, envMapIntensity: 1.35 });
  const front = make(texture), rear = make(backTexture), capFront = front.clone(), capRear = rear.clone();
  capFront.transparent = capRear.transparent = true;
  for (const m of [front, rear]) m.onBeforeCompile = (shader) => {
    shader.uniforms.uDissolve = dissolve;
    shader.fragmentShader = "uniform float uDissolve;\n" + POWDER_EROSION_GLSL + shader.fragmentShader.replace("#include <alphatest_fragment>", "#include <alphatest_fragment>\nif(uDissolve>0.&&powderThreshold(vMapUv)<uDissolve)discard;");
  };
  const body = new THREE2.Mesh(geometries[0], [front, rear]), cap = new THREE2.Mesh(geometries[1], [capFront, capRear]);
  group.add(body, cap);
  const rest = geometries.map((g2) => g2.attributes.position.array.slice()), grip = new THREE2.Vector3(218, 215, 3);
  let cache = "", lastRip = -1;
  function update(q, pull, age, burst) {
    cap.visible = age < 0.95;
    if (!cap.visible) return;
    capFront.opacity = capRear.opacity = clamp((0.95 - age) / 0.4);
    const flight = 1 - Math.exp(-age * 6), key = [q, pull.x, pull.y, pull.z, pull.twist, age].join(":");
    if (key === cache) return;
    cache = key;
    const threshold = 1 - q;
    const p = geometries[1].attributes.position, uv = geometries[1].attributes.uv;
    for (let i = 0; i < p.count; i++) {
      const u = uv.getX(i), x = rest[1][i * 3], y = rest[1][i * 3 + 1], z = rest[1][i * 3 + 2];
      let px = x, py = y, pz = z;
      if (q > 1e-4 && u > threshold) {
        const k = (u - threshold) / q, L = 450 * q, bell = Math.sin(k * Math.PI), dy = y - 207.5;
        px = 225 - 450 * q + (450 * q + pull.x) * k + L * 0.36 * bell;
        const twist = k * q * 0.75 + (pull.twist || 0) * bell;
        py = 207.5 + pull.y * k + 42 * q * bell + dy * Math.cos(twist);
        pz = z + (pull.z ?? 45 * q) * k + 90 * q * bell + dy * Math.sin(twist);
      }
      if (flight > 0) {
        const a = 0.4 + burst.x * age * 0.35, tx = -225 + (x + 225) * Math.cos(a) - (y - 207.5) * Math.sin(a) + (burst.x * 125 - 25) * age, ty = 207.5 + (x + 225) * Math.sin(a) + (y - 207.5) * Math.cos(a) + (210 + burst.y * 80) * age - 140 * age * age;
        p.setXYZ(i, THREE2.MathUtils.lerp(px, tx, flight), THREE2.MathUtils.lerp(py, ty, flight), THREE2.MathUtils.lerp(pz, z + 80 * flight, flight));
      } else p.setXYZ(i, px, py, pz);
    }
    p.needsUpdate = true;
    geometries[1].computeVertexNormals();
    if (lastRip !== q) {
      const bp = geometries[0].attributes.position, bu = geometries[0].attributes.uv;
      for (let i = 0; i < bp.count; i++) {
        if (bu.getY(i) < 0.9149) continue;
        const u = bu.getX(i), rip = u > threshold ? (Math.sin(u * 181) + Math.sin(u * 399)) * 0.9 : 0;
        bp.setY(i, rest[0][i * 3 + 1] - rip);
      }
      bp.needsUpdate = true;
      lastRip = q;
    }
    grip.set(218 + pull.x, 215 + pull.y, 3 + (pull.z ?? 45 * q));
  }
  return { group, body, cap, grip, update, thickness: geometries[0].boundingBox.max.z - geometries[0].boundingBox.min.z, dispose() {
    geometries.forEach((g2) => g2.dispose());
    [front, rear, capFront, capRear].forEach((m) => m.dispose());
    backTexture.dispose();
    backCanvas.width = backCanvas.height = 1;
  } };
}

// src/lib/motion-core/matcha-powder-reveal.mjs
var clamp2 = (v, a = 0, b = 1) => Math.max(a, Math.min(b, v));
var smooth = (a, b, v) => {
  const x = clamp2((v - a) / (b - a));
  return x * x * (3 - 2 * x);
};
function makeTexture(doc) {
  const c = doc.createElement("canvas");
  c.width = 768;
  c.height = 864;
  const g = c.getContext("2d");
  g.scale(1.5, 1.5);
  const bg = g.createLinearGradient(0, 0, 512, 576);
  bg.addColorStop(0, "#14743a");
  bg.addColorStop(0.5, "#258e48");
  bg.addColorStop(1, "#29934b");
  g.fillStyle = bg;
  g.fillRect(0, 0, 512, 576);
  g.fillStyle = "#187f38";
  g.fillRect(0, 0, 512, 27);
  g.fillRect(0, 549, 512, 27);
  g.fillRect(0, 0, 23, 576);
  g.fillRect(489, 0, 23, 576);
  for (let i = 0; i < 512; i += 5) {
    g.fillStyle = i % 10 ? "#5aaf6255" : "#005a2477";
    g.fillRect(i, 0, 2, 27);
    g.fillRect(i, 549, 2, 27);
  }
  for (let j = 0; j < 576; j += 6) {
    g.fillStyle = j % 12 ? "#79b47a50" : "#005e2677";
    g.fillRect(0, j, 23, 2);
    g.fillRect(489, j, 23, 2);
  }
  g.fillStyle = "#e4e7c9";
  const label = (s, x, y, size, scale = 0.73) => {
    g.save();
    g.translate(x, y);
    g.scale(scale, 1);
    g.font = `850 ${size}px MatchaInter,Arial,sans-serif`;
    g.fillText(s, 0, 0);
    g.restore();
  };
  label("HOW TO ENJOY", 48, 103, 22);
  label("1 SERVING (2 g)", 315, 103, 22);
  ["WATER", "LATTE", "CEREMONY"].forEach((s, i) => label(s, 48, 138 + i * 18, 14, 0.66));
  ["300 ml", "120 ml", "20 ml", "150 ml"].forEach((s, i) => label(s, 237, 149 + i * 18, 13, 0.7));
  ["HOT or ICE", "MILK", "HOT WATER", "WATER or MILK"].forEach((s, i) => {
    g.save();
    g.textAlign = "right";
    g.translate(465, 144 + i * 18);
    g.scale(0.65, 1);
    g.font = "750 14px MatchaInter,Arial";
    g.fillText(s, 0, 0);
    g.restore();
  });
  label("MATCHA", 38, 526, 112, 0.73);
  label("\u2122", 430, 451, 15, 1);
  g.strokeStyle = "#dce5bc";
  g.lineWidth = 2;
  g.beginPath();
  g.moveTo(444, 363);
  g.lineTo(426, 395);
  g.lineTo(462, 395);
  g.closePath();
  g.stroke();
  label("OTHER", 428, 408, 12, 0.7);
  return c;
}
function createMatchaPowderReveal(target, initial, CSS2, MARKUP2) {
  const s = createSurface(target, { css: CSS2, markup: MARKUP2, width: 1280, height: 720 }, initial), doc = target.ownerDocument, win = doc.defaultView, root = s.root, scene = root.querySelector(".mp-scene"), canvas = root.querySelector("canvas"), caption = root.querySelector(".mp-caption"), slider = root.querySelector("input"), button = root.querySelector("[data-action=play]"), grip = root.querySelector(".mp-grip");
  let options = { playing: true, loop: false, autoTear: false, speed: 1, ...initial }, time = initial.progress !== void 0 ? clamp2(initial.progress) * 7 : s.reduced() ? 1.7 : 0, dead = false, raf = 0, last = 0, paintTime = 0, visible = !doc.hidden, inView = true, dirty = true, embedScale = 1, drag = null, turn = 0, waiting = false, manualTear = 0, releaseCaptured = false, releasePose = null, releasePull = null, releaseQ = 1;
  const look = { x: 0, y: 0 }, lookTarget = { x: 0, y: 0 }, pull = { x: 0, y: 0, z: 0, twist: 0 };
  waiting = !options.autoTear && time >= 1.7 && time < 3.15;
  const image = makeTexture(doc), texture = new THREE3.CanvasTexture(image);
  texture.colorSpace = THREE3.SRGBColorSpace;
  const world = new THREE3.Scene(), camera = new THREE3.PerspectiveCamera(40, 1280 / 720, 1, 4e3);
  camera.position.set(0, 0, 1483);
  const envScene = new THREE3.Scene();
  envScene.background = new THREE3.Color("#869187");
  const rooms = [];
  for (const [x, y, z, w, h, c] of [[-700, 100, 450, 350, 1100, "#718075"], [500, 250, 650, 900, 1400, "#ffffff"], [0, 800, 0, 1500, 350, "#f6f6ee"]]) {
    const geo = new THREE3.PlaneGeometry(w, h), mat = new THREE3.MeshBasicMaterial({ color: c, side: THREE3.DoubleSide }), mesh = new THREE3.Mesh(geo, mat);
    mesh.position.set(x, y, z);
    mesh.lookAt(0, 0, 0);
    envScene.add(mesh);
    rooms.push(mesh);
  }
  let renderer = null, environment = null, fallback = null;
  try {
    renderer = new THREE3.WebGLRenderer({ canvas, alpha: true, antialias: true, powerPreference: "high-performance" });
    renderer.setPixelRatio(1);
    renderer.setSize(1, 1, false);
    renderer.toneMapping = THREE3.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 0.94;
    const pmrem = new THREE3.PMREMGenerator(renderer);
    environment = pmrem.fromScene(envScene, 0.05);
    pmrem.dispose();
    world.environment = environment.texture;
    scene.dataset.renderer = "webgl";
  } catch {
    scene.dataset.renderer = "fallback";
    fallback = canvas.getContext("2d");
  }
  rooms.forEach((m) => {
    m.geometry.dispose();
    m.material.dispose();
  });
  world.add(new THREE3.AmbientLight("#ffffff", 1.25));
  const key = new THREE3.DirectionalLight("#ffffff", 2.2);
  key.position.set(600, 600, 900);
  world.add(key);
  const dissolve = { value: 0 }, pouch = createPouch(texture, doc, dissolve), bag = pouch.group;
  world.add(bag);
  scene.dataset.model = "closed-pouch";
  scene.dataset.thickness = pouch.thickness.toFixed(1);
  const powder = createMatchaPowder(image, pouchDepth), pixelScale = powder.pixelScale;
  world.add(powder.group);
  const shadowCanvas = doc.createElement("canvas");
  shadowCanvas.width = 256;
  shadowCanvas.height = 64;
  const ctx = shadowCanvas.getContext("2d"), grad = ctx.createRadialGradient(128, 32, 0, 128, 32, 126);
  grad.addColorStop(0, "#456c3540");
  grad.addColorStop(1, "#456c3500");
  ctx.fillStyle = grad;
  ctx.scale(1, 0.25);
  ctx.fillRect(0, 0, 256, 256);
  const shadowTexture = new THREE3.CanvasTexture(shadowCanvas), shadowMat = new THREE3.SpriteMaterial({ map: shadowTexture, transparent: true, depthWrite: false }), shadow = new THREE3.Sprite(shadowMat);
  shadow.position.set(0, -310, -80);
  shadow.scale.set(560, 65, 1);
  world.add(shadow);
  function playing() {
    return options.playing && !s.reduced() && !drag && (!waiting || options.autoTear);
  }
  function tearing() {
    return (waiting || drag?.kind === "tear") && manualTear > 0 ? manualTear : smooth(2.65, 3.15, time);
  }
  function project(point) {
    const v = bag.localToWorld(point.clone()).project(camera);
    return { x: (v.x + 1) * scene.clientWidth / 2, y: (1 - v.y) * scene.clientHeight / 2 };
  }
  function localPoint(e) {
    const b = canvas.getBoundingClientRect(), ray = new THREE3.Raycaster();
    ray.setFromCamera(new THREE3.Vector2((e.clientX - b.left) / b.width * 2 - 1, 1 - (e.clientY - b.top) / b.height * 2), camera);
    const normal = new THREE3.Vector3(0, 0, 1).applyQuaternion(bag.quaternion), plane = new THREE3.Plane().setFromNormalAndCoplanarPoint(normal, bag.position), v = new THREE3.Vector3();
    return ray.ray.intersectPlane(plane, v) ? bag.worldToLocal(v) : new THREE3.Vector3();
  }
  function paint() {
    if (dead) return;
    dirty = false;
    const t = Math.min(time, 7), entry = 1 - (1 - clamp2((t - 0.18) / 0.85)) ** 3, q = tearing(), age = Math.max(0, t - 3.15), breakup = clamp2((t - 3.18) / 0.54), fade = options.loop ? 1 - smooth(7, 7.6, time) : 1;
    if (t < 3.15) {
      releaseCaptured = false;
      releasePose = null;
      releasePull = null;
    }
    const modelQ = releasePull && t >= 3.15 ? releaseQ + (1 - releaseQ) * smooth(0, 0.15, age) : q;
    if (drag?.kind !== "tear" && !(waiting && manualTear > 0) && !releasePull) {
      pull.x = -450 * q;
      pull.y = 140 * q;
      pull.z = 45 * q;
      pull.twist = 0;
    }
    if (releasePull) Object.assign(pull, releasePull);
    const kick = t >= 3.15 ? Math.exp(-age * 9) * Math.sin(age * 23) * powder.burst.value.z : 0, pose = releasePose ?? { x: look.x, y: look.y, turn };
    bag.position.set(t < 3.15 ? -6 * q : kick * 9, (1 - entry) * 700 + kick * 5, 0);
    bag.rotation.set(pose.y + 0.025, 0.17 + pose.x + pose.turn - 0.3 * (1 - entry), -0.12 * (1 - entry) + 0.018 * q + kick * 0.025);
    bag.visible = t < 4.15;
    dissolve.value = breakup;
    pouch.body.visible = t < 3.73;
    pouch.update(modelQ, pull, age, powder.burst.value);
    bag.updateMatrixWorld(true);
    if (t >= 3.15 && !releaseCaptured) {
      powder.releaseMatrix.value.copy(bag.matrixWorld);
      releasePose = { x: look.x, y: look.y, turn };
      releaseCaptured = true;
    }
    const point = project(pouch.grip);
    grip.style.left = point.x + "px";
    grip.style.top = point.y + "px";
    grip.hidden = t < 1.05 || t >= 3.15;
    grip.setAttribute("aria-label", q > 0 ? "Continue tearing package" : "Drag left to tear package");
    powder.update(t - 3.12);
    scene.dataset.burstStrength = powder.burst.value.z.toFixed(3);
    shadowMat.opacity = entry * (1 - breakup) * 0.65;
    caption.style.opacity = String(smooth(3.85, 4.1, t) * fade);
    scene.dataset.progress = (Math.min(time, 7) / 7).toFixed(4);
    scene.dataset.tear = q.toFixed(4);
    scene.dataset.stage = t < 0.2 ? "entering" : t < 2.65 ? "package" : t < 3.15 ? "opening" : t < 3.83 ? "dissolving" : t < 6.4 ? "powder" : "complete";
    scene.dataset.interaction = t >= 3.15 ? "opened" : q > 0 ? "partial" : waiting ? "ready" : "entering";
    scene.dataset.playing = String(playing());
    slider.value = String(Math.round(Math.min(time, 7) / 7 * 100));
    button.setAttribute("aria-label", waiting ? "Tear package" : options.playing ? "Pause animation" : "Play animation");
    button.setAttribute("aria-pressed", String(!playing()));
    if (renderer) {
      renderer.render(world, camera);
    } else if (fallback) {
      const c = fallback;
      canvas.width = scene.clientWidth;
      canvas.height = scene.clientHeight;
      c.clearRect(0, 0, canvas.width, canvas.height);
      c.save();
      c.translate(canvas.width / 2, canvas.height / 2);
      c.scale(canvas.width / 1920, canvas.width / 1920);
      if (t < 3.73) {
        c.save();
        c.translate(0, (1 - entry) * -700);
        c.globalAlpha = 1 - breakup;
        c.drawImage(image, 0, image.height * 0.085, image.width, image.height * 0.915, -225, -207.5, 450, 457.5);
        c.save();
        c.translate(-225 - q * 60, -250 - q * 110);
        c.rotate(-q * 0.4);
        c.drawImage(image, 0, 0, image.width, image.height * 0.085, 0, 0, 450, 42.5);
        c.restore();
        c.restore();
      }
      powder.drawFallback(c, t - 3.12);
      c.restore();
    }
  }
  function tick(now) {
    raf = 0;
    if (dead || !visible) return;
    const dt = last ? Math.min(0.05, (now - last) / 1e3) : 0;
    last = now;
    if (playing()) {
      time += dt * clamp2(options.speed, 0.25, 2);
      if (!options.autoTear && time >= 1.7 && time < 2.65) {
        time = 1.7;
        waiting = true;
      }
      if (time >= 7.6) {
        if (options.loop) {
          time = 0;
          waiting = false;
          manualTear = 0;
        } else {
          time = 7;
          options.playing = false;
        }
      }
      dirty = true;
    }
    if (!drag) {
      const k = 1 - Math.exp(-dt * 10);
      look.x += (lookTarget.x - look.x) * k;
      look.y += (lookTarget.y - look.y) * k;
      if (Math.abs(turn) > 1e-3) turn *= Math.exp(-dt * 7);
    }
    const settling = Math.abs(look.x - lookTarget.x) + Math.abs(look.y - lookTarget.y) + Math.abs(turn) > 1e-3;
    if (settling) dirty = true;
    if (dirty && now - paintTime >= 1e3 / 60) {
      paint();
      paintTime = now - (now - paintTime) % (1e3 / 60);
    }
    if (dirty || playing() || !drag && settling) raf = win.requestAnimationFrame(tick);
  }
  function request() {
    dirty = true;
    if (!dead && visible && !raf) {
      last = 0;
      raf = win.requestAnimationFrame(tick);
    }
  }
  function seek(value, notify = false) {
    releaseCaptured = false;
    releasePose = null;
    releasePull = null;
    releaseQ = 1;
    powder.burst.value.set(-0.15, 0.1, 1);
    time = clamp2(value) * 7;
    manualTear = smooth(2.65, 3.15, time);
    pull.x = -450 * manualTear;
    pull.y = 140 * manualTear;
    waiting = !options.autoTear && time >= 1.7 && time < 3.15;
    drag = null;
    request();
    if (notify) options.onProgress?.(clamp2(value));
  }
  function replay() {
    releaseCaptured = false;
    releasePose = null;
    releasePull = null;
    releaseQ = 1;
    powder.burst.value.set(-0.15, 0.1, 1);
    drag = null;
    time = s.reduced() ? 1.7 : 0;
    options.playing = true;
    waiting = s.reduced();
    manualTear = 0;
    turn = 0;
    look.x = look.y = lookTarget.x = lookTarget.y = 0;
    request();
  }
  function complete(gesture) {
    const rest = gesture ? Math.exp(-Math.max(0, (win.performance.now() - gesture.lastAt) / 1e3 - 0.02) * 8) : 1, vx = (gesture?.vx ?? -300) * rest, vy = (gesture?.vy ?? 150) * rest;
    powder.burst.value.set(clamp2(vx / 1100, -0.9, 0.9), clamp2(vy / 900, -0.3, 0.7), clamp2(0.65 + Math.hypot(vx, vy) / 1100, 0.65, 1.55));
    releaseQ = manualTear;
    releasePull = { ...pull };
    releaseCaptured = false;
    releasePose = null;
    drag = null;
    manualTear = 1;
    waiting = false;
    time = s.reduced() ? 4.2 : 3.15;
    options.playing = true;
    request();
  }
  s.on(slider, "input", () => {
    options.playing = false;
    seek(Number(slider.value) / 100, true);
  });
  s.on(button, "click", () => {
    if (waiting) {
      complete();
      return;
    }
    if (time >= 7 && !options.playing) {
      replay();
      return;
    }
    options.playing = !options.playing;
    request();
  });
  s.on(root.querySelector("[data-action=replay]"), "click", replay);
  s.on(canvas, "keydown", (e) => {
    if (e.key === " ") {
      e.preventDefault();
      if (waiting) complete();
      else {
        options.playing = !options.playing;
        request();
      }
    } else if (e.key.toLowerCase() === "r") replay();
    else if (["ArrowLeft", "ArrowRight", "Home", "End"].includes(e.key)) {
      e.preventDefault();
      options.playing = false;
      seek(e.key === "Home" ? 0 : e.key === "End" ? 1 : time / 7 + (e.key === "ArrowRight" ? 0.05 : -0.05), true);
    }
  });
  function beginTear(e) {
    if (e.button !== 0 || time < 1.05 || time >= 3.15) return;
    e.preventDefault();
    const p = localPoint(e);
    manualTear = tearing();
    waiting = true;
    drag = { kind: "tear", id: e.pointerId, x: p.x, y: p.y, q: manualTear, lift: pull.y, lastX: p.x, lastY: p.y, lastAt: win.performance.now(), vx: 0, vy: 0 };
    grip.setPointerCapture(e.pointerId);
    scene.dataset.dragging = "tear";
    request();
  }
  function move(e) {
    if (drag?.kind === "tear") {
      const p2 = localPoint(e), now = win.performance.now(), dt = clamp2((now - drag.lastAt) / 1e3, 8e-3, 0.08);
      drag.vx = drag.vx * 0.65 + (p2.x - drag.lastX) / dt * 0.35;
      drag.vy = drag.vy * 0.65 + (p2.y - drag.lastY) / dt * 0.35;
      drag.lastX = p2.x;
      drag.lastY = p2.y;
      drag.lastAt = now;
      manualTear = Math.max(manualTear, clamp2(drag.q + (drag.x - p2.x) / 410));
      pull.x = -450 * manualTear;
      pull.y = clamp2(drag.lift + p2.y - drag.y, manualTear * 55, 240);
      pull.z = 45 * manualTear + clamp2(Math.hypot(drag.vx, drag.vy) * 0.025, 0, 45);
      pull.twist = clamp2(drag.vy * 35e-5, -0.25, 0.35);
      time = 2.65 + manualTear * 0.5;
      options.onProgress?.(time / 7);
      request();
      return;
    }
    if (drag) {
      turn = clamp2(drag.turn + (e.clientX - drag.x) / canvas.getBoundingClientRect().width * 3, -0.9, 0.9);
      request();
      return;
    }
    const p = localPoint(e);
    lookTarget.x = clamp2(p.x / 225, -1, 1) * 0.27;
    lookTarget.y = -clamp2(p.y / 250, -1, 1) * 0.16;
    request();
  }
  function release(e) {
    if (!drag) return;
    const gesture = drag, kind = drag.kind;
    drag = null;
    scene.dataset.dragging = "";
    for (const el of [canvas, grip]) if (el.hasPointerCapture(e.pointerId)) el.releasePointerCapture(e.pointerId);
    if (kind === "tear" && manualTear >= 0.88) complete(gesture);
    else request();
  }
  s.on(grip, "click", (e) => {
    if (e.detail === 0) complete();
  });
  s.on(grip, "pointerdown", beginTear);
  s.on(grip, "pointermove", move);
  s.on(grip, "pointerup", release);
  s.on(grip, "pointercancel", release);
  s.on(grip, "keydown", (e) => {
    if (e.key === "Enter" || e.key === " ") {
      e.preventDefault();
      complete();
    }
  });
  s.on(canvas, "pointerdown", (e) => {
    if (e.button !== 0 || time > 3.15) return;
    const p = localPoint(e);
    if (p.distanceTo(pouch.grip) < 85) {
      beginTear(e);
      return;
    }
    drag = { kind: "orbit", id: e.pointerId, x: e.clientX, turn };
    canvas.setPointerCapture(e.pointerId);
    request();
  });
  s.on(canvas, "pointermove", move);
  s.on(canvas, "pointerup", release);
  s.on(canvas, "pointercancel", release);
  s.on(canvas, "pointerleave", () => {
    if (!drag) {
      lookTarget.x = lookTarget.y = 0;
      request();
    }
  });
  function visibility() {
    visible = !doc.hidden && inView;
    if (!visible) {
      win.cancelAnimationFrame(raf);
      raf = 0;
      last = 0;
    } else request();
  }
  s.on(doc, "visibilitychange", visibility);
  const io = new s.IntersectionObserver((entries) => {
    inView = entries[entries.length - 1].isIntersecting;
    visibility();
  });
  io.observe(s.element);
  function resize() {
    if (dead) return;
    const box = scene.getBoundingClientRect(), ratio = Math.min(win.devicePixelRatio || 1, 1.5), w = Math.max(1, Math.round(box.width * embedScale * ratio)), h = Math.max(1, Math.round(box.height * embedScale * ratio));
    scene.style.setProperty("--mp-control-scale", String(Math.max(1, scene.clientWidth / (box.width * embedScale))));
    const aspect = scene.clientWidth / scene.clientHeight;
    camera.aspect = aspect;
    camera.position.z = 960 / (Math.tan(THREE3.MathUtils.degToRad(20)) * aspect);
    camera.updateProjectionMatrix();
    pixelScale.value = w / 1920;
    if (renderer && (canvas.width !== w || canvas.height !== h)) renderer.setSize(w, h, false);
    paint();
  }
  const ro = new s.ResizeObserver(resize);
  ro.observe(scene);
  ro.observe(s.element);
  s.on(win, "message", (e) => {
    const d = e.data;
    if (e.source !== win.parent || d?.type !== "leibox-render-size" || d.slug !== "matcha-powder-reveal") return;
    if (typeof d.width !== "number" || typeof d.height !== "number" || !Number.isFinite(d.width) || !Number.isFinite(d.height) || d.width <= 0 || d.height <= 0 || d.width > 16384 || d.height > 16384) return;
    embedScale = Math.min(1, d.width / win.innerWidth);
    resize();
  });
  s.on(s.matchMedia("(prefers-reduced-motion: reduce)"), "change", request);
  resize();
  scene.dataset.ready = "true";
  s.body.dataset.motionReady = "true";
  s.ready();
  request();
  doc.fonts.ready.then(() => {
    if (!dead) {
      const redraw = makeTexture(doc);
      const g = image.getContext("2d");
      g.setTransform(1, 0, 0, 1, 0, 0);
      g.drawImage(redraw, 0, 0);
      redraw.width = redraw.height = 1;
      texture.needsUpdate = true;
      request();
    }
  });
  s.addCleanup(() => {
    dead = true;
    win.cancelAnimationFrame(raf);
    io.disconnect();
    ro.disconnect();
    pouch.dispose();
    powder.dispose();
    shadowMat.dispose();
    texture.dispose();
    shadowTexture.dispose();
    environment?.dispose();
    renderer?.dispose();
    renderer?.forceContextLoss();
    image.width = image.height = shadowCanvas.width = shadowCanvas.height = 1;
  });
  return { ...s.controller, update(next) {
    if (dead) return;
    options = { ...options, ...next };
    s.controller.update(next);
    if (next.progress !== void 0) seek(next.progress);
    if (next.height !== void 0) resize();
    request();
  } };
}

// src/lib/motion-core/matcha-powder-reveal-entry.js
/*!
 Embedded Inter subset for a self-contained copyable component.
Copyright 2020 The Inter Project Authors (https://github.com/rsms/inter)

This Font Software is licensed under the SIL Open Font License, Version 1.1.
This license is copied below, and is also available with a FAQ at:
https://scripts.sil.org/OFL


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


ISC License

Copyright (c) 2026 Lucide Icons and Contributors

Permission to use, copy, modify, and/or distribute this software for any
purpose with or without fee is hereby granted, provided that the above
copyright notice and this permission notice appear in all copies.

THE SOFTWARE IS PROVIDED "AS IS" AND THE AUTHOR DISCLAIMS ALL WARRANTIES
WITH REGARD TO THIS SOFTWARE INCLUDING ALL IMPLIED WARRANTIES OF
MERCHANTABILITY AND FITNESS. IN NO EVENT SHALL THE AUTHOR BE LIABLE FOR
ANY SPECIAL, DIRECT, INDIRECT, OR CONSEQUENTIAL DAMAGES OR ANY DAMAGES
WHATSOEVER RESULTING FROM LOSS OF USE, DATA OR PROFITS, WHETHER IN AN
ACTION OF CONTRACT, NEGLIGENCE OR OTHER TORTIOUS ACTION, ARISING OUT OF
OR IN CONNECTION WITH THE USE OR PERFORMANCE OF THIS SOFTWARE.

---

The following Lucide icons are derived from the Feather project:

airplay, alert-circle, alert-octagon, alert-triangle, aperture, arrow-down-circle, arrow-down-left, arrow-down-right, arrow-down, arrow-left-circle, arrow-left, arrow-right-circle, arrow-right, arrow-up-circle, arrow-up-left, arrow-up-right, arrow-up, at-sign, calendar, cast, check, chevron-down, chevron-left, chevron-right, chevron-up, chevrons-down, chevrons-left, chevrons-right, chevrons-up, circle, clipboard, clock, code, columns, command, compass, corner-down-left, corner-down-right, corner-left-down, corner-left-up, corner-right-down, corner-right-up, corner-up-left, corner-up-right, crosshair, database, divide-circle, divide-square, dollar-sign, download, external-link, feather, frown, hash, headphones, help-circle, info, italic, key, layout, life-buoy, link-2, link, loader, lock, log-in, log-out, maximize, meh, minimize, minimize-2, minus-circle, minus-square, minus, monitor, moon, more-horizontal, more-vertical, move, music, navigation-2, navigation, octagon, pause-circle, percent, plus-circle, plus-square, plus, power, radio, rss, search, server, share, shopping-bag, sidebar, smartphone, smile, square, table-2, tablet, target, terminal, trash-2, trash, triangle, tv, type, upload, x-circle, x-octagon, x-square, x, zoom-in, zoom-out

The MIT License (MIT) (for the icons listed above)

Copyright (c) 2013-present Cole Bemis

Permission is hereby granted, free of charge, to any person obtaining a copy
of this software and associated documentation files (the "Software"), to deal
in the Software without restriction, including without limitation the rights
to use, copy, modify, merge, publish, distribute, sublicense, and/or sell
copies of the Software, and to permit persons to whom the Software is
furnished to do so, subject to the following conditions:

The above copyright notice and this permission notice shall be included in all
copies or substantial portions of the Software.

THE SOFTWARE IS PROVIDED "AS IS", WITHOUT WARRANTY OF ANY KIND, EXPRESS OR
IMPLIED, INCLUDING BUT NOT LIMITED TO THE WARRANTIES OF MERCHANTABILITY,
FITNESS FOR A PARTICULAR PURPOSE AND NONINFRINGEMENT. IN NO EVENT SHALL THE
AUTHORS OR COPYRIGHT HOLDERS BE LIABLE FOR ANY CLAIM, DAMAGES OR OTHER
LIABILITY, WHETHER IN AN ACTION OF CONTRACT, TORT OR OTHERWISE, ARISING FROM,
OUT OF OR IN CONNECTION WITH THE SOFTWARE OR THE USE OR OTHER DEALINGS IN THE
SOFTWARE.

Visual reference: Andreas Kruszakin-Liboska, https://x.com/andreaskruszaki/status/2115308820687950002/video/1
Independent procedural reconstruction; no original footage, model, artwork or author source code included.
*/
var CSS = '@font-face { font-family: "MatchaInter"; src: url("/media/inline/0ac5492f2c6d.woff") format("woff"); font-weight: 100 900; font-style: normal; font-display: swap; }\n.mp-scene{position:relative;width:100%;height:var(--motion-height,720px);overflow:hidden;background:radial-gradient(ellipse at 69% 68%,#e7eee8aa,transparent 52%),#ececed;color:#235d38;font-family:MatchaInter,Arial,sans-serif}.mp-canvas{display:block;width:100%;height:100%;touch-action:pan-y;outline:none}.mp-caption{position:absolute;top:52%;left:50%;margin:0;white-space:nowrap;font-size:48px;line-height:1.2;font-weight:900;letter-spacing:-.8px;transform:translate(-50%,-50%) scaleX(.9);pointer-events:none;opacity:0}.mp-controls{position:absolute;left:50%;bottom:20px;display:flex;align-items:center;gap:10px;padding:8px 12px;border:1px solid #245b3626;border-radius:28px;background:#f5f7f0ed;transform:translateX(-50%) scale(var(--mp-control-scale,1));transform-origin:center bottom;opacity:0;transition:opacity .15s;pointer-events:none}.mp-scene:hover .mp-controls,.mp-scene:focus-within .mp-controls{opacity:1;pointer-events:auto}.mp-controls button{display:grid;place-items:center;width:40px;height:40px;border:0;border-radius:50%;background:transparent;color:inherit;cursor:pointer}.mp-controls button:hover{background:#245b3612}.mp-controls svg{width:17px;height:17px;fill:none;stroke:currentColor;stroke-width:1.8}.mp-controls input{width:110px;accent-color:#235d38}.mp-controls :focus-visible{outline:2px solid #235d38;outline-offset:3px}.mp-canvas:focus-visible{outline:2px solid #235d38;outline-offset:-5px}\r\n\r\n.mp-controls [data-icon=play]{display:none}.mp-controls button[aria-pressed=true] [data-icon=play]{display:block}.mp-controls button[aria-pressed=true] [data-icon=pause]{display:none}\r\n.mp-grip{position:absolute;z-index:2;width:44px;height:44px;padding:0;border:0;border-radius:50%;background:transparent;transform:translate(-50%,-50%) scale(var(--mp-control-scale,1));touch-action:none;cursor:grab;color:#f8fff1}.mp-grip span{display:block;width:18px;height:18px;margin:auto;border:1.5px dashed currentColor;border-radius:50%;opacity:.5;transition:opacity .15s}.mp-grip:hover span,.mp-grip:focus-visible span{opacity:1}.mp-grip:focus-visible{outline:2px solid #235d38;outline-offset:3px}.mp-scene[data-dragging=tear] .mp-grip{cursor:grabbing}.mp-canvas{cursor:grab}.mp-scene[data-dragging=tear] .mp-canvas{cursor:grabbing}\r\n';
var MARKUP = `<main class="mp-scene" aria-label="Package tear and powder reveal"><canvas class="mp-canvas" tabindex="0" role="region" aria-label="Drag from the upper-right notch to the left to tear the pouch. Space opens, R resets, arrows seek."></canvas><button type="button" class="mp-grip" aria-label="Drag left to tear package"><span aria-hidden="true"></span></button><p class="mp-caption">it's just matcha.</p><div class="mp-controls"><button type="button" data-action="play" aria-label="Pause animation"><span data-icon="pause"><svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" class="lucide lucide-pause" aria-hidden="true"><rect x="14" y="3" width="5" height="18" rx="1"></rect><rect x="5" y="3" width="5" height="18" rx="1"></rect></svg></span><span data-icon="play"><svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" class="lucide lucide-play" aria-hidden="true"><path d="M5 5a2 2 0 0 1 3.008-1.728l11.997 6.998a2 2 0 0 1 .003 3.458l-12 7A2 2 0 0 1 5 19z"></path></svg></span></button><button type="button" data-action="replay" aria-label="Replay animation"><svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" class="lucide lucide-rotate-ccw" aria-hidden="true"><path d="M3 12a9 9 0 1 0 9-9 9.75 9.75 0 0 0-6.74 2.74L3 8"></path><path d="M3 3v5h5"></path></svg></button><input type="range" min="0" max="100" step="1" value="0" aria-label="Animation progress"></div></main>`;
function mountMatchaPowderReveal(target, options = {}) {
  return createMatchaPowderReveal(target, options, CSS, MARKUP);
}
export {
  mountMatchaPowderReveal
};
