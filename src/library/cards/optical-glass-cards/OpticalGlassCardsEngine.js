import {createSurface} from './motion-runtime';
/* Procedural shader fields preserved from the supplied HTML; source license not supplied or verified. */
const fragAI = `
        uniform vec2 u_res;
        uniform float u_time;

        vec2 rot2(vec2 v, float a) {
          float c = cos(a), s = sin(a);
          return vec2(c * v.x - s * v.y, s * v.x + c * v.y);
        }

        float smin(float a, float b, float k) {
          float h = clamp(0.5 + 0.5 * (b - a) / k, 0.0, 1.0);
          return mix(b, a, h) - k * h * (1.0 - h);
        }

        float sdSegment2D(vec2 p, vec2 a, vec2 b) {
          vec2 pa = p - a, ba = b - a;
          float h = clamp(dot(pa, ba) / dot(ba, ba), 0.0, 1.0);
          return length(pa - ba * h);
        }

        float sdWLogo2D(vec2 p) {
          vec2 n0 = vec2(-0.34,  0.14);
          vec2 n1 = vec2(-0.18, -0.15);
          vec2 n2 = vec2( 0.00,  0.12);
          vec2 n3 = vec2( 0.17, -0.15);
          vec2 n4 = vec2( 0.35,  0.14);

          float d = length(p - n0) - 0.112;
          d = smin(d, length(p - n1) - 0.104, 0.055);
          d = smin(d, length(p - n2) - 0.104, 0.055);
          d = smin(d, length(p - n3) - 0.104, 0.055);
          d = smin(d, length(p - n4) - 0.108, 0.055);

          d = smin(d, sdSegment2D(p, n0, n1) - 0.038, 0.060);
          d = smin(d, sdSegment2D(p, n1, n2) - 0.038, 0.060);
          d = smin(d, sdSegment2D(p, n2, n3) - 0.038, 0.060);
          d = smin(d, sdSegment2D(p, n3, n4) - 0.038, 0.060);
          return d;
        }

        vec2 intersectSphere(vec3 ro, vec3 rd, float r) {
          float b = dot(ro, rd);
          float c = dot(ro, ro) - r * r;
          float h = b * b - c;
          if (h < 0.0) return vec2(-1.0);
          h = sqrt(h);
          return vec2(-b - h, -b + h);
        }

        vec3 toCoinSpace(vec3 p, float t) {
          p.y -= sin(t * 1.15) * 0.022;
          float phase = t * 0.88;
          float pitch = -0.62 + 0.18 * sin(phase);
          float yaw   =  0.34 + 0.24 * cos(phase);
          float roll  =  0.22 + 0.14 * sin(phase * 0.5);

          p.xy = rot2(p.xy, -roll);
          p.xz = rot2(p.xz, -yaw);
          p.yz = rot2(p.yz, -pitch);
          return p;
        }

        float mapCoin(vec3 p, float t) {
          vec3 q = toCoinSpace(p, t);

          float R = 0.86;
          float H = 0.135;
          float bevel = 0.075;
          vec2 dCyl = abs(vec2(length(q.xy), q.z)) - vec2(R, H);
          float coin = min(max(dCyl.x, dCyl.y), 0.0) + length(max(dCyl, 0.0)) - bevel;

          float rimRing = abs(length(q.xy) - (R + 0.006)) - 0.018;
          float frontMask = smoothstep(0.05, 0.18, q.z);
          coin -= exp(-max(rimRing, 0.0) * 20.0) * 0.010 * frontMask;

          if (q.z > 0.0) {
            vec2 wp = q.xy * 1.15;
            float dw = sdWLogo2D(wp);
            float carve = smoothstep(0.032, -0.022, dw);
            float ridge = exp(-abs(dw - 0.016) * 38.0);
            float faceMask = smoothstep(0.10, 0.20, q.z);
            coin += carve * 0.038 * faceMask;
            coin -= ridge * 0.014 * faceMask;
          }

          return coin;
        }

        vec3 calcNormal(vec3 p, float t) {
          vec2 e = vec2(0.0020, -0.0020);
          return normalize(
            e.xyy * mapCoin(p + e.xyy, t) +
            e.yyx * mapCoin(p + e.yyx, t) +
            e.yxy * mapCoin(p + e.yxy, t) +
            e.xxx * mapCoin(p + e.xxx, t)
          );
        }

        void main() {
          vec2 uv = v_uv;
          float aspect = u_res.x / u_res.y;
          float rBg = length((uv - vec2(0.5, 0.50)) * vec2(aspect, 1.0));

          vec3 bgOuter = vec3(0.976, 0.892, 0.812);
          vec3 bgInner = vec3(0.996, 0.946, 0.896);
          vec3 bg = mix(bgInner, bgOuter, smoothstep(0.12, 0.78, rBg));
          float halo = exp(-rBg * rBg * 6.0);
          bg = mix(bg, vec3(0.992, 0.882, 0.790), halo * 0.42);

          vec2 p = (uv - 0.5) * 2.0;
          p.x *= aspect;
          vec3 ro = vec3(0.0, 0.0, 4.30);
          vec3 rd = normalize(vec3(p, -2.55));

          vec2 bounds = intersectSphere(ro, rd, 1.18);
          if (bounds.y < 0.0) {
            fragColor = vec4(bg, 1.0);
            return;
          }

          float dist = max(0.0, bounds.x);
          float maxDist = bounds.y;
          bool hit = false;

          for (int i = 0; i < 46; i++) {
            vec3 pos = ro + rd * dist;
            float d = mapCoin(pos, u_time);
            if (d < 0.0012) {
              hit = true;
              break;
            }
            dist += d * 0.86;
            if (dist > maxDist) break;
          }

          if (!hit) {
            float glowDist = length(p - vec2(0.02, -0.06));
            float softShadow = exp(-glowDist * glowDist * 4.2);
            bg = mix(bg, vec3(0.978, 0.835, 0.728), softShadow * 0.36);
            fragColor = vec4(bg, 1.0);
            return;
          }

          vec3 pos = ro + rd * dist;
          vec3 n = calcNormal(pos, u_time);
          vec3 v = -rd;
          vec3 q = toCoinSpace(pos, u_time);

          float ndv = clamp(dot(n, v), 0.0, 1.0);
          float fresnel = pow(1.0 - ndv, 3.0);
          float rDisc = length(q.xy);

          vec3 coralDeep  = vec3(0.905, 0.425, 0.210);
          vec3 coralCore  = vec3(0.946, 0.515, 0.288);
          vec3 peachSkirt = vec3(0.985, 0.760, 0.635);

          vec3 baseCol = mix(coralCore, coralDeep, smoothstep(0.15, 0.88, rDisc));

          vec3 lKey = normalize(vec3(-0.28, 0.56, 0.78));
          vec3 lRim = normalize(vec3(0.84, 0.16, 0.52));
          float diff = clamp(dot(n, lKey) * 0.42 + 0.58, 0.0, 1.0);
          vec3 col = baseCol * (0.86 + 0.18 * diff);

          // Translucent lighter coral-peach glass side skirt + crisp bottom glass rim
          float isSide = 1.0 - smoothstep(0.11, 0.19, q.z);
          float bottomEdge = smoothstep(-0.21, -0.12, q.z) * (1.0 - smoothstep(-0.08, 0.04, q.z));
          col = mix(col, peachSkirt, isSide * 0.55);
          col = mix(col, vec3(0.998, 0.925, 0.885), bottomEdge * 0.55);

          // 1. Crisp studio softbox pool on upper-left of top face (partially grazing W)
          vec3 hKey = normalize(lKey + v);
          vec3 hRim = normalize(lRim + v);
          float specPool = pow(clamp(dot(n, hKey), 0.0, 1.0), 18.0);
          float specCore = pow(clamp(dot(n, hKey), 0.0, 1.0), 68.0);
          float upperLeftSpot = exp(-dot(q.xy - vec2(-0.14, 0.30), q.xy - vec2(-0.14, 0.30)) * 7.5) * smoothstep(0.10, 0.20, q.z);
          col = mix(col, vec3(1.0, 0.975, 0.955), clamp(specPool * 0.38 + specCore * 0.55 + upperLeftSpot * 0.48, 0.0, 0.92));

          // 2. Curved glossy reflection ribbon along right inner bevel
          float bevelBand = smoothstep(0.64, 0.84, rDisc) * smoothstep(0.96, 0.84, rDisc);
          float rightSide = smoothstep(-0.05, 0.72, q.x) * smoothstep(-0.65, 0.55, q.y);
          float specRibbon = pow(clamp(dot(n, hRim), 0.0, 1.0), 16.0) * 0.52 + bevelBand * rightSide * 0.68;
          col = mix(col, vec3(1.0, 0.97, 0.945), clamp(specRibbon, 0.0, 0.88));

          // 3. Recessed liquid metaball W emblem with crisp white glass rim
          if (q.z > 0.06) {
            vec2 wp = q.xy * 1.15;
            float dw = sdWLogo2D(wp);
            float wOutline = exp(-abs(dw) * 44.0);
            float wInner   = smoothstep(0.015, -0.025, dw);
            vec3 wFill = mix(vec3(0.955, 0.550, 0.340), vec3(1.0, 0.965, 0.94), clamp(specPool * 0.95 + upperLeftSpot * 0.85 + 0.12, 0.0, 0.95));
            col = mix(col, wFill, wInner * 0.68);
            col = mix(col, vec3(1.0, 0.975, 0.955), wOutline * 0.90);
          }

          // 4. Razor-crisp pearlescent outer bevel Fresnel rim
          float crispRim = smoothstep(0.55, 0.92, 1.0 - ndv);
          col = mix(col, vec3(1.0, 0.965, 0.94), fresnel * 0.78 + crispRim * 0.28);

          col = mix(col, bg, pow(1.0 - ndv, 5.5) * 0.22);
          fragColor = vec4(clamp(col, 0.0, 1.0), 1.0);
        }
      `;
const fragOptical = `
        uniform vec2 u_res;
        uniform float u_time;

        const float TWO_PI = 6.28318530718;

        vec2 intersectSphere(vec3 ro, vec3 rd, float r) {
          float b = dot(ro, rd);
          float c = dot(ro, ro) - r * r;
          float h = b * b - c;
          if (h < 0.0) return vec2(-1.0);
          h = sqrt(h);
          return vec2(-b - h, -b + h);
        }

        // Crisp flat-faced thin circular disc with subtle beveled rim (normal along local X)
        float sdDiscX(vec3 p, float radius, float halfThick, float bevel) {
          vec2 d = abs(vec2(length(p.yz), p.x)) - vec2(radius, halfThick);
          return min(max(d.x, d.y), 0.0) + length(max(d, 0.0)) - bevel;
        }

        float mapRing(vec3 p, float t, out vec3 outLocal) {
          // 1. Tilt ring clockwise ('/') around Z by ~18 deg (0.315 rad)
          float cz = 0.9508, sz = 0.3098;
          vec3 q = vec3(cz * p.x - sz * p.y, sz * p.x + cz * p.y, p.z);

          // 2. Tilt ring around X by ~16 deg so front & back discs separate vertically cleanly
          float cx = 0.9613, sx = 0.2756;
          q = vec3(q.x, cx * q.y - sx * q.z, sx * q.y + cx * q.z);

          // 8.0s seamless rotation loop
          float spin = -t * (TWO_PI / 8.0);

          float ringR = 1.96;
          float discR = 0.67;
          float discH = 0.056;
          float bevel = 0.012;

          float dMin = 1e5;
          vec3 bestLoc = vec3(0.0);

          for (int i = 0; i < 8; i++) {
            float a = float(i) * 0.78539816 + spin;
            float sa = sin(a), ca = cos(a);

            vec3 c = vec3(ringR * sa, 0.0, ringR * ca);
            vec3 dPos = q - c;

            vec3 tAxis = vec3(ca, 0.0, -sa);
            vec3 rAxis = vec3(sa, 0.0,  ca);
            vec3 loc = vec3(dot(dPos, tAxis), dPos.y, dot(dPos, rAxis));

            float d = sdDiscX(loc, discR, discH, bevel);
            if (d < dMin) {
              dMin = d;
              bestLoc = loc;
            }
          }

          outLocal = bestLoc;
          return dMin;
        }

        float mapScene(vec3 p, float t) {
          vec3 loc;
          return mapRing(p, t, loc);
        }

        vec3 calcNormal(vec3 p, float t) {
          vec2 e = vec2(0.0022, -0.0022);
          return normalize(
            e.xyy * mapScene(p + e.xyy, t) +
            e.yyx * mapScene(p + e.yyx, t) +
            e.yxy * mapScene(p + e.yxy, t) +
            e.xxx * mapScene(p + e.xxx, t)
          );
        }

        // Crisp optical depth-of-field background bokeh arcs (top-right & bottom-left)
        vec3 backgroundWithBokeh(vec2 uv, float t) {
          vec3 bg = vec3(0.988, 0.896, 0.822); // #fce4d1
          float aspect = u_res.x / u_res.y;
          vec2 p = (uv - 0.5) * vec2(aspect, 1.0);

          float spin = -t * (TWO_PI / 8.0);
          vec3 bokehCol = vec3(0.955, 0.525, 0.220);

          // Top-right blurred out-of-focus discs
          for (int i = 0; i < 4; i++) {
            float fi = float(i);
            float ph = spin + fi * 1.35;
            vec2 center = vec2(
              0.08 + fi * 0.19 + 0.06 * sin(ph),
              0.44 + 0.05 * cos(ph + fi)
            );
            vec2 diff = (p - center) * vec2(1.45, 0.72);
            float blob = exp(-dot(diff, diff) * 52.0);
            bg = mix(bg, bokehCol, blob * 0.44);
          }

          // Bottom-left subtle blurred discs
          for (int j = 0; j < 3; j++) {
            float fj = float(j);
            float ph = -spin + fj * 1.9;
            vec2 center = vec2(
              -0.56 + fj * 0.20 + 0.06 * cos(ph),
              -0.50 + 0.03 * sin(ph)
            );
            vec2 diff = (p - center) * vec2(1.25, 0.95);
            float blob = exp(-dot(diff, diff) * 44.0);
            bg = mix(bg, bokehCol, blob * 0.26);
          }

          return bg;
        }

        void main() {
          vec2 uv = v_uv;
          vec3 bg = backgroundWithBokeh(uv, u_time);

          vec2 p = (uv - 0.5) * 2.0;
          p.x *= u_res.x / u_res.y;

          // Telephoto camera matching the reference's balanced perspective
          vec3 ro = vec3(0.0, 0.0, 11.50);
          vec3 rd = normalize(vec3(p, -5.65));

          vec2 bounds = intersectSphere(ro, rd, 2.80);
          if (bounds.y < 0.0) {
            fragColor = vec4(bg, 1.0);
            return;
          }

          float dist = max(0.0, bounds.x);
          float maxDist = bounds.y;
          bool hit = false;

          for (int i = 0; i < 54; i++) {
            vec3 pos = ro + rd * dist;
            float d = mapScene(pos, u_time);
            if (d < 0.0014) {
              hit = true;
              break;
            }
            dist += d * 0.90;
            if (dist > maxDist) break;
          }

          if (!hit) {
            fragColor = vec4(bg, 1.0);
            return;
          }

          vec3 pos = ro + rd * dist;
          vec3 n = calcNormal(pos, u_time);
          vec3 loc;
          mapRing(pos, u_time, loc);

          // Velvety matte-satin warm orange-to-cream lighting
          vec3 lKey  = normalize(vec3(-0.46, 0.48, 0.74));
          vec3 lWarm = normalize(vec3( 0.68, -0.42, 0.60));

          float ndl = clamp(dot(n, lKey) * 0.50 + 0.50, 0.0, 1.0);
          float ndw = clamp(dot(n, lWarm) * 0.50 + 0.50, 0.0, 1.0);

          // Smooth creamy directional gradient across each circular face
          vec2 faceDir = loc.yz / 0.67;
          float faceGrad = clamp(0.48 + 0.54 * dot(faceDir, vec2(0.50, -0.86)), 0.0, 1.0);

          vec3 orangeRich  = vec3(0.962, 0.510, 0.130); // Deep tangerine #f58221
          vec3 orangeApric = vec3(0.985, 0.688, 0.400); // Apricot midtone #fbaf66
          vec3 creamGlow   = vec3(0.996, 0.908, 0.822); // Luminous peach-cream #fee8d2

          float shade = clamp(faceGrad * 0.60 + ndl * 0.48 - 0.05, 0.0, 1.0);
          vec3 col = mix(orangeRich, orangeApric, smoothstep(0.05, 0.54, shade));
          col = mix(col, creamGlow, smoothstep(0.48, 0.95, shade));

          // Crisp thin cylinder rim / edge shading
          float isEdge = smoothstep(0.625, 0.675, length(loc.yz));
          vec3 rimCol = mix(orangeRich, vec3(0.994, 0.785, 0.565), clamp(ndw * 0.78, 0.0, 1.0));
          col = mix(col, rimCol, isEdge * 0.84);

          // Soft contact ambient occlusion where overlapping discs meet
          float ao = clamp(mapScene(pos + n * 0.14, u_time) / 0.14, 0.0, 1.0);
          col *= (0.87 + 0.13 * ao);

          // Subtle depth separation between front and back halves of the ring
          float depthFade = smoothstep(10.2, 13.8, dist);
          col = mix(col, bg, depthFade * 0.14);

          fragColor = vec4(clamp(col, 0.0, 1.0), 1.0);
        }
      `;

/* Supplied HTML adaptation. Design reference: @praveenisomer.
   Source license not supplied or verified; bundled fonts retain their OFL notices. */


function createOpticalGlassCards(scope,initial={}){
  const {document,window,on,requestAnimationFrame,cancelAnimationFrame}=scope;
  const root=document.getElementById('opticalGallery');
  const ids=['ai','optical'],cards=ids.map(id=>document.getElementById('card-'+id));
  const overlays=ids.map(id=>document.getElementById('overlay-'+id));
  const openButtons=cards.map(card=>card.querySelector('[data-open]')),closeButtons=cards.map(card=>card.querySelector('[data-close]'));
  let options={...initial},destroyed=false,raf=null,lastTime=null,renderScale=1;
  const timeValue=value=>Number.isFinite(value)?Math.max(0,value):0;
  let elapsed=timeValue(initial.time);
  const normalizeOpen=value=>new Set(Array.isArray(value)?value.filter(id=>ids.includes(id)):[]);
  let opened=normalizeOpen(initial.open);
  const reduced=()=>scope.reduced();
  const scenes=[createScene(document.getElementById('canvas-ai'),fragAI,'ai'),createScene(document.getElementById('canvas-optical'),fragOptical,'optical')];
  const running=()=>!options.paused&&!document.hidden&&!reduced()&&scenes.some(scene=>scene.gl&&scene.visible);

  function createScene(canvas,fragment,id){
    const resources=[];
    let gl=canvas.getContext('webgl2',{antialias:true,alpha:false,preserveDrawingBuffer:true});
    const webgl2=Boolean(gl);
    if(!gl)gl=canvas.getContext('webgl',{antialias:true,alpha:false,preserveDrawingBuffer:true});
    const gpu=gl;
    const track=(kind,value)=>{resources.push({kind,value});return value;};
    function dispose(){
      if(!gpu)return;
      for(const {kind,value} of resources)gpu['delete'+kind[0].toUpperCase()+kind.slice(1)](value);
      resources.length=0;gpu.getExtension('WEBGL_lose_context')?.loseContext();
    }
    if(gl)try{
      const vertex=webgl2?'#version 300 es\nin vec2 a_pos; out vec2 v_uv; void main(){v_uv=a_pos*.5+.5;gl_Position=vec4(a_pos,0.,1.);}'
        :'attribute vec2 a_pos; varying vec2 v_uv; void main(){v_uv=a_pos*.5+.5;gl_Position=vec4(a_pos,0.,1.);}';
      const source=webgl2?'#version 300 es\nprecision highp float;\nin vec2 v_uv;\nout vec4 fragColor;\n'+fragment
        :'precision highp float;\nvarying vec2 v_uv;\n'+fragment.replaceAll('fragColor','gl_FragColor');
      const compile=(type,source)=>{
        const shader=track('shader',gl.createShader(type));gl.shaderSource(shader,source);gl.compileShader(shader);
        if(!gl.getShaderParameter(shader,gl.COMPILE_STATUS))throw new Error(gl.getShaderInfoLog(shader)||'Shader compilation failed');
        return shader;
      };
      const program=track('program',gl.createProgram());
      gl.attachShader(program,compile(gl.VERTEX_SHADER,vertex));gl.attachShader(program,compile(gl.FRAGMENT_SHADER,source));gl.linkProgram(program);
      if(!gl.getProgramParameter(program,gl.LINK_STATUS))throw new Error(gl.getProgramInfoLog(program)||'Shader link failed');
      gl.useProgram(program);const buffer=track('buffer',gl.createBuffer());gl.bindBuffer(gl.ARRAY_BUFFER,buffer);
      gl.bufferData(gl.ARRAY_BUFFER,new Float32Array([-1,-1,3,-1,-1,3]),gl.STATIC_DRAW);
      const position=gl.getAttribLocation(program,'a_pos');gl.enableVertexAttribArray(position);gl.vertexAttribPointer(position,2,gl.FLOAT,false,0,0);
      canvas.dataset.renderer=webgl2?'webgl2':'webgl';
      return {canvas,gl,program,buffer,position,uRes:gl.getUniformLocation(program,'u_res'),uTime:gl.getUniformLocation(program,'u_time'),dispose,id,visible:true};
    }catch(error){
      root.dataset.gpuError=error.message;dispose();
      const replacement=canvas.cloneNode(false);canvas.replaceWith(replacement);canvas=replacement;gl=null;
    }
    canvas.dataset.renderer='canvas2d';
    return {canvas,gl:null,ctx:canvas.getContext('2d'),dispose:()=>{},id,visible:true};
  }
  function drawFallback(scene){
    const ctx=scene.ctx;if(!ctx)return;
    const w=scene.canvas.width,h=scene.canvas.height;
    const bg=ctx.createRadialGradient(w*.5,h*.45,0,w*.5,h*.5,w*.7);bg.addColorStop(0,'#fff1e6');bg.addColorStop(1,'#f9ddc8');ctx.fillStyle=bg;ctx.fillRect(0,0,w,h);
    const disc=(x,y,rx,ry,rotation)=>{
      ctx.save();ctx.translate(x,y);ctx.rotate(rotation);const gradient=ctx.createLinearGradient(-rx,-ry,rx,ry);
      gradient.addColorStop(0,'#fff0df');gradient.addColorStop(.4,'#f8ab72');gradient.addColorStop(1,'#e97531');
      ctx.fillStyle=gradient;ctx.strokeStyle='#ffd8b9';ctx.lineWidth=Math.max(1,w*.006);ctx.beginPath();ctx.ellipse(0,0,rx,ry,0,0,Math.PI*2);ctx.fill();ctx.stroke();ctx.restore();
    };
    if(scene.id==='ai'){
      disc(w*.5,h*.5,w*.235,h*.215,-.24);
      ctx.save();ctx.translate(w*.5,h*.5);ctx.rotate(-.24);ctx.strokeStyle='#fff0df';ctx.lineWidth=w*.019;ctx.lineCap='round';ctx.lineJoin='round';ctx.beginPath();
      [[-.1,-.045],[-.05,.055],[0,-.025],[.05,.055],[.1,-.045]].forEach(([x,y],i)=>{if(i)ctx.lineTo(x*w,y*h);else ctx.moveTo(x*w,y*h);});ctx.stroke();ctx.restore();
    }else{
      const discs=Array.from({length:8},(_,i)=>({angle:i*Math.PI/4,depth:Math.cos(i*Math.PI/4)})).sort((a,b)=>a.depth-b.depth);
      for(const {angle} of discs)disc(w*(.5+Math.sin(angle)*.25),h*(.5+Math.cos(angle)*.13),w*Math.max(.018,.095*Math.abs(Math.sin(angle))),h*.16,.31);
    }
  }
  function resize(){
    if(destroyed)return;
    const dpr=Math.min(window.devicePixelRatio||1,1.75);
    for(const scene of scenes){
      const rect=scope.rect?scope.rect(scene.canvas):scene.canvas.getBoundingClientRect();
      const w=Math.max(2,Math.round(rect.width*dpr*renderScale)),h=Math.max(2,Math.round(rect.height*dpr*renderScale));
      if(scene.canvas.width!==w||scene.canvas.height!==h){scene.canvas.width=w;scene.canvas.height=h;}
    }
  }
  function paint(){
    if(destroyed)return;
    for(const scene of scenes){
      if(scene.gl){
        const {gl,canvas}=scene;gl.viewport(0,0,canvas.width,canvas.height);gl.useProgram(scene.program);
        gl.bindBuffer(gl.ARRAY_BUFFER,scene.buffer);gl.enableVertexAttribArray(scene.position);gl.vertexAttribPointer(scene.position,2,gl.FLOAT,false,0,0);
        gl.uniform2f(scene.uRes,canvas.width,canvas.height);gl.uniform1f(scene.uTime,elapsed);gl.drawArrays(gl.TRIANGLES,0,3);
      }else drawFallback(scene);
    }
    root.dataset.time=elapsed.toFixed(3);root.dataset.ready='true';
  }
  function stop(){if(raf!==null)cancelAnimationFrame(raf);raf=null;lastTime=null;}
  function schedule(){if(!destroyed&&running()&&raf===null)raf=requestAnimationFrame(tick);}
  function tick(now){
    raf=null;if(destroyed||!running())return;
    const delta=lastTime===null?0:Math.max(0,now-lastTime);lastTime=now;elapsed+=delta/1000;
    paint();schedule();
  }
  function playback(){
    if(destroyed)return;stop();root.dataset.paused=String(Boolean(options.paused)||document.hidden);root.dataset.reduced=String(reduced());paint();schedule();
  }
  function setOpen(next,notify=false,focusIndex=null){
    if(destroyed)return;opened=next;
    ids.forEach((id,index)=>{
      const open=opened.has(id);overlays[index].classList.toggle('is-open',open);overlays[index].inert=!open;overlays[index].setAttribute('aria-hidden',String(!open));
      openButtons[index].setAttribute('aria-expanded',String(open));
      for(const node of [cards[index].querySelector('.card__visual'),cards[index].querySelector('.card__content')]){node.inert=open;node.setAttribute('aria-hidden',String(open));}
    });
    root.dataset.open=ids.filter(id=>opened.has(id)).join(',')||'none';
    if(focusIndex!==null)(opened.has(ids[focusIndex])?closeButtons[focusIndex]:openButtons[focusIndex]).focus({preventScroll:true});
    if(notify)options.onOpenChange?.(ids.filter(id=>opened.has(id)));
  }
  ids.forEach((id,index)=>{
    on(openButtons[index],'click',event=>{const next=new Set(opened);next.add(id);setOpen(next,true,event.isTrusted?index:null);});
    on(closeButtons[index],'click',event=>{const next=new Set(opened);next.delete(id);setOpen(next,true,event.isTrusted?index:null);});
    on(overlays[index],'keydown',event=>{
      if(event.key!=='Escape'||destroyed)return;event.preventDefault();event.stopPropagation();const next=new Set(opened);next.delete(id);setOpen(next,true,event.isTrusted?index:null);
    });
  });
  on(document,'visibilitychange',playback);on(scope.matchMedia('(prefers-reduced-motion:reduce)'),'change',playback);
  const resizeObserver=new scope.ResizeObserver(()=>{resize();paint();});resizeObserver.observe(root);
  const visibility=new scope.IntersectionObserver(entries=>{
    if(destroyed)return;for(const entry of entries){const scene=scenes.find(scene=>scene.canvas===entry.target);if(scene)scene.visible=entry.isIntersecting;}
    stop();schedule();
  });scenes.forEach(scene=>visibility.observe(scene.canvas));
  on(window,'message',event=>{
    if(destroyed||event.source!==window.parent||event.data?.type!=='leibox-render-size'||event.data?.slug!=='optical-glass-cards')return;
    const width=event.data.width;if(!Number.isFinite(width)||width<=0)return;
    renderScale=Math.min(1,width/Math.max(1,window.innerWidth));root.dataset.renderScale=renderScale.toFixed(3);resize();paint();
  });
  root.dataset.preview=String(Boolean(initial.preview));root.dataset.renderer=scenes.every(scene=>scene.gl)?scenes[0].canvas.dataset.renderer:'canvas2d';root.dataset.renderScale='1.000';
  setOpen(opened);resize();playback();
  return {
    update(next={}){
      if(destroyed)return;options={...options,...next};
      if(Object.hasOwn(next,'open'))setOpen(normalizeOpen(next.open));if(Object.hasOwn(next,'time'))elapsed=timeValue(next.time);
      resize();playback();
    },
    destroy(){
      if(destroyed)return;destroyed=true;stop();resizeObserver.disconnect();visibility.disconnect();root.getAnimations({subtree:true}).forEach(animation=>animation.cancel());
      for(const scene of scenes){scene.dispose();scene.canvas.width=1;scene.canvas.height=1;}
    },
  };
}

export function mountOpticalGlassCards(target,options={}){
  const surface=createSurface(target,{"markup":"\r\n  <main class=\"optical-gallery\" id=\"opticalGallery\" aria-label=\"Two animated optical cards\"><div class=\"stage\">\r\n    <!-- Left Card: AI Browser Content -->\r\n    <article class=\"card card--dark\" id=\"card-ai\">\r\n      <div class=\"card__visual\">\r\n        <canvas class=\"card__canvas\" id=\"canvas-ai\" aria-label=\"3D animated translucent orange glass coin with W emblem\"></canvas>\r\n      </div>\r\n      <div class=\"card__content\">\r\n        <h2 class=\"card__title\">AI Browser Content</h2>\r\n        <p class=\"card__desc\">AI tools can analyze user behavior, suggest relevant information, generate summaries, and even create articles or visuals directly in the browser.</p>\r\n        <button class=\"card__btn\" type=\"button\" data-open=\"overlay-ai\" aria-expanded=\"false\" aria-controls=\"overlay-ai\">Learn More</button>\r\n      </div>\r\n      <div class=\"card__overlay\" id=\"overlay-ai\" role=\"dialog\" aria-labelledby=\"details-title-ai\" inert aria-hidden=\"true\">\r\n        <div>\r\n          <h3 class=\"card__overlay-title\" id=\"details-title-ai\">AI Browser Content</h3>\r\n          <p class=\"card__overlay-text\">AI tools can analyze user behavior, suggest relevant information, generate summaries, and even create articles or visuals directly in the browser.</p>\r\n        </div>\r\n        <button class=\"card__overlay-close\" type=\"button\" data-close=\"overlay-ai\">Close</button>\r\n      </div>\r\n    </article>\r\n\r\n    <!-- Right Card: Optical Fibers -->\r\n    <article class=\"card card--light\" id=\"card-optical\">\r\n      <div class=\"card__visual\">\r\n        <canvas class=\"card__canvas\" id=\"canvas-optical\" aria-label=\"3D animated rotating ring of translucent orange optical discs\"></canvas>\r\n      </div>\r\n      <div class=\"card__content\">\r\n        <h2 class=\"card__title\">Optical Fibers</h2>\r\n        <p class=\"card__desc\">The initial installation cost of optical fiber networks can be high, they offer long-term financial benefits due to their durability, low maintenance needs, and high data capacity.</p>\r\n        <button class=\"card__btn\" type=\"button\" data-open=\"overlay-optical\" aria-expanded=\"false\" aria-controls=\"overlay-optical\">Learn More</button>\r\n      </div>\r\n      <div class=\"card__overlay\" id=\"overlay-optical\" role=\"dialog\" aria-labelledby=\"details-title-optical\" inert aria-hidden=\"true\">\r\n        <div>\r\n          <h3 class=\"card__overlay-title\" id=\"details-title-optical\">Optical Fibers</h3>\r\n          <p class=\"card__overlay-text\">The initial installation cost of optical fiber networks can be high, they offer long-term financial benefits due to their durability, low maintenance needs, and high data capacity.</p>\r\n        </div>\r\n        <button class=\"card__overlay-close\" type=\"button\" data-close=\"overlay-optical\">Close</button>\r\n      </div>\r\n    </article>\r\n  </div></main>\r\n\r\n  ","css":"/* Plus Jakarta Sans — original font and license.\r\nCopyright 2020 The Plus Jakarta Sans Project Authors (https://github.com/tokotype/PlusJakartaSans)\r\n\r\nThis Font Software is licensed under the SIL Open Font License, Version 1.1.\r\nThis license is copied below, and is also available with a FAQ at:\r\nhttp://scripts.sil.org/OFL\r\n\r\n\r\n-----------------------------------------------------------\r\nSIL OPEN FONT LICENSE Version 1.1 - 26 February 2007\r\n-----------------------------------------------------------\r\n\r\nPREAMBLE\r\nThe goals of the Open Font License (OFL) are to stimulate worldwide\r\ndevelopment of collaborative font projects, to support the font creation\r\nefforts of academic and linguistic communities, and to provide a free and\r\nopen framework in which fonts may be shared and improved in partnership\r\nwith others.\r\n\r\nThe OFL allows the licensed fonts to be used, studied, modified and\r\nredistributed freely as long as they are not sold by themselves. The\r\nfonts, including any derivative works, can be bundled, embedded, \r\nredistributed and/or sold with any software provided that any reserved\r\nnames are not used by derivative works. The fonts and derivatives,\r\nhowever, cannot be released under any other type of license. The\r\nrequirement for fonts to remain under this license does not apply\r\nto any document created using the fonts or their derivatives.\r\n\r\nDEFINITIONS\r\n\"Font Software\" refers to the set of files released by the Copyright\r\nHolder(s) under this license and clearly marked as such. This may\r\ninclude source files, build scripts and documentation.\r\n\r\n\"Reserved Font Name\" refers to any names specified as such after the\r\ncopyright statement(s).\r\n\r\n\"Original Version\" refers to the collection of Font Software components as\r\ndistributed by the Copyright Holder(s).\r\n\r\n\"Modified Version\" refers to any derivative made by adding to, deleting,\r\nor substituting -- in part or in whole -- any of the components of the\r\nOriginal Version, by changing formats or by porting the Font Software to a\r\nnew environment.\r\n\r\n\"Author\" refers to any designer, engineer, programmer, technical\r\nwriter or other person who contributed to the Font Software.\r\n\r\nPERMISSION & CONDITIONS\r\nPermission is hereby granted, free of charge, to any person obtaining\r\na copy of the Font Software, to use, study, copy, merge, embed, modify,\r\nredistribute, and sell modified and unmodified copies of the Font\r\nSoftware, subject to the following conditions:\r\n\r\n1) Neither the Font Software nor any of its individual components,\r\nin Original or Modified Versions, may be sold by itself.\r\n\r\n2) Original or Modified Versions of the Font Software may be bundled,\r\nredistributed and/or sold with any software, provided that each copy\r\ncontains the above copyright notice and this license. These can be\r\nincluded either as stand-alone text files, human-readable headers or\r\nin the appropriate machine-readable metadata fields within text or\r\nbinary files as long as those fields can be easily viewed by the user.\r\n\r\n3) No Modified Version of the Font Software may use the Reserved Font\r\nName(s) unless explicit written permission is granted by the corresponding\r\nCopyright Holder. This restriction only applies to the primary font name as\r\npresented to the users.\r\n\r\n4) The name(s) of the Copyright Holder(s) or the Author(s) of the Font\r\nSoftware shall not be used to promote, endorse or advertise any\r\nModified Version, except to acknowledge the contribution(s) of the\r\nCopyright Holder(s) and the Author(s) or with their explicit written\r\npermission.\r\n\r\n5) The Font Software, modified or unmodified, in part or in whole,\r\nmust be distributed entirely under this license, and must not be\r\ndistributed under any other license. The requirement for fonts to\r\nremain under this license does not apply to any document created\r\nusing the Font Software.\r\n\r\nTERMINATION\r\nThis license becomes null and void if any of the above conditions are\r\nnot met.\r\n\r\nDISCLAIMER\r\nTHE FONT SOFTWARE IS PROVIDED \"AS IS\", WITHOUT WARRANTY OF ANY KIND,\r\nEXPRESS OR IMPLIED, INCLUDING BUT NOT LIMITED TO ANY WARRANTIES OF\r\nMERCHANTABILITY, FITNESS FOR A PARTICULAR PURPOSE AND NONINFRINGEMENT\r\nOF COPYRIGHT, PATENT, TRADEMARK, OR OTHER RIGHT. IN NO EVENT SHALL THE\r\nCOPYRIGHT HOLDER BE LIABLE FOR ANY CLAIM, DAMAGES OR OTHER LIABILITY,\r\nINCLUDING ANY GENERAL, SPECIAL, INDIRECT, INCIDENTAL, OR CONSEQUENTIAL\r\nDAMAGES, WHETHER IN AN ACTION OF CONTRACT, TORT OR OTHERWISE, ARISING\r\nFROM, OUT OF THE USE OR INABILITY TO USE THE FONT SOFTWARE OR FROM\r\nOTHER DEALINGS IN THE FONT SOFTWARE.\r\n\r\n*/\r\n/* Space Mono — original font and license.\r\nCopyright 2016 The Space Mono Project Authors (https://github.com/googlefonts/spacemono)\r\n\r\nThis Font Software is licensed under the SIL Open Font License, Version 1.1.\r\nThis license is copied below, and is also available with a FAQ at:\r\nhttp://scripts.sil.org/OFL\r\n\r\n\r\n-----------------------------------------------------------\r\nSIL OPEN FONT LICENSE Version 1.1 - 26 February 2007\r\n-----------------------------------------------------------\r\n\r\nPREAMBLE\r\nThe goals of the Open Font License (OFL) are to stimulate worldwide\r\ndevelopment of collaborative font projects, to support the font creation\r\nefforts of academic and linguistic communities, and to provide a free and\r\nopen framework in which fonts may be shared and improved in partnership\r\nwith others.\r\n\r\nThe OFL allows the licensed fonts to be used, studied, modified and\r\nredistributed freely as long as they are not sold by themselves. The\r\nfonts, including any derivative works, can be bundled, embedded, \r\nredistributed and/or sold with any software provided that any reserved\r\nnames are not used by derivative works. The fonts and derivatives,\r\nhowever, cannot be released under any other type of license. The\r\nrequirement for fonts to remain under this license does not apply\r\nto any document created using the fonts or their derivatives.\r\n\r\nDEFINITIONS\r\n\"Font Software\" refers to the set of files released by the Copyright\r\nHolder(s) under this license and clearly marked as such. This may\r\ninclude source files, build scripts and documentation.\r\n\r\n\"Reserved Font Name\" refers to any names specified as such after the\r\ncopyright statement(s).\r\n\r\n\"Original Version\" refers to the collection of Font Software components as\r\ndistributed by the Copyright Holder(s).\r\n\r\n\"Modified Version\" refers to any derivative made by adding to, deleting,\r\nor substituting -- in part or in whole -- any of the components of the\r\nOriginal Version, by changing formats or by porting the Font Software to a\r\nnew environment.\r\n\r\n\"Author\" refers to any designer, engineer, programmer, technical\r\nwriter or other person who contributed to the Font Software.\r\n\r\nPERMISSION & CONDITIONS\r\nPermission is hereby granted, free of charge, to any person obtaining\r\na copy of the Font Software, to use, study, copy, merge, embed, modify,\r\nredistribute, and sell modified and unmodified copies of the Font\r\nSoftware, subject to the following conditions:\r\n\r\n1) Neither the Font Software nor any of its individual components,\r\nin Original or Modified Versions, may be sold by itself.\r\n\r\n2) Original or Modified Versions of the Font Software may be bundled,\r\nredistributed and/or sold with any software, provided that each copy\r\ncontains the above copyright notice and this license. These can be\r\nincluded either as stand-alone text files, human-readable headers or\r\nin the appropriate machine-readable metadata fields within text or\r\nbinary files as long as those fields can be easily viewed by the user.\r\n\r\n3) No Modified Version of the Font Software may use the Reserved Font\r\nName(s) unless explicit written permission is granted by the corresponding\r\nCopyright Holder. This restriction only applies to the primary font name as\r\npresented to the users.\r\n\r\n4) The name(s) of the Copyright Holder(s) or the Author(s) of the Font\r\nSoftware shall not be used to promote, endorse or advertise any\r\nModified Version, except to acknowledge the contribution(s) of the\r\nCopyright Holder(s) and the Author(s) or with their explicit written\r\npermission.\r\n\r\n5) The Font Software, modified or unmodified, in part or in whole,\r\nmust be distributed entirely under this license, and must not be\r\ndistributed under any other license. The requirement for fonts to\r\nremain under this license does not apply to any document created\r\nusing the Font Software.\r\n\r\nTERMINATION\r\nThis license becomes null and void if any of the above conditions are\r\nnot met.\r\n\r\nDISCLAIMER\r\nTHE FONT SOFTWARE IS PROVIDED \"AS IS\", WITHOUT WARRANTY OF ANY KIND,\r\nEXPRESS OR IMPLIED, INCLUDING BUT NOT LIMITED TO ANY WARRANTIES OF\r\nMERCHANTABILITY, FITNESS FOR A PARTICULAR PURPOSE AND NONINFRINGEMENT\r\nOF COPYRIGHT, PATENT, TRADEMARK, OR OTHER RIGHT. IN NO EVENT SHALL THE\r\nCOPYRIGHT HOLDER BE LIABLE FOR ANY CLAIM, DAMAGES OR OTHER LIABILITY,\r\nINCLUDING ANY GENERAL, SPECIAL, INDIRECT, INCIDENTAL, OR CONSEQUENTIAL\r\nDAMAGES, WHETHER IN AN ACTION OF CONTRACT, TORT OR OTHERWISE, ARISING\r\nFROM, OUT OF THE USE OR INABILITY TO USE THE FONT SOFTWARE OR FROM\r\nOTHER DEALINGS IN THE FONT SOFTWARE.\r\n\r\n*/\r\n@font-face {\r\n  font-family: 'OpticalJakarta';\r\n  font-style: normal;\r\n  font-weight: 400 600;\r\n  font-display: swap;\r\n  src: url(data:font/woff2;base64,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) format('woff2');\r\n  unicode-range: U+20-7e;\r\n}\r\n@font-face {\r\n  font-family: 'OpticalMono';\r\n  font-style: normal;\r\n  font-weight: 400;\r\n  font-display: swap;\r\n  src: url(data:font/woff2;base64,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) format('woff2');\r\n  unicode-range: U+20-7e;\r\n}\r\n\n\r\n    *, *::before, *::after {\r\n      box-sizing: border-box;\r\n      margin: 0;\r\n      padding: 0;\r\n    }\r\n\r\n    html,body {width:100%;min-height:100%;margin:0;background:#c1c1c1;font-family:'OpticalJakarta','Inter',-apple-system,BlinkMacSystemFont,'Segoe UI',sans-serif;-webkit-font-smoothing:antialiased;overflow-x:hidden;}\r\n    .optical-gallery {position:relative;width:100%;min-height:var(--motion-height,100dvh);display:flex;align-items:center;justify-content:center;background:#c1c1c1;overflow:hidden;container-type:inline-size;isolation:isolate;}\r\n    .stage {\r\n      display: flex;\r\n      align-items: center;\r\n      justify-content: center;\r\n      gap: 108px;\r\n      padding: 40px 32px;\r\n      transform-origin: center center;\r\n    }\r\n\r\n    .card {\r\n      width: 587px;\r\n      height: 774px;\r\n      border-radius: 28px;\r\n      padding: 12px 12px 36px 12px;\r\n      display: flex;\r\n      flex-direction: column;\r\n      position: relative;\r\n      flex-shrink: 0;\r\n    }\r\n\r\n    .card--dark {\r\n      background-color: #000000;\r\n    }\r\n\r\n    .card--light {\r\n      background-color: #ffffff;\r\n    }\r\n\r\n    .card__visual {\r\n      width: 100%;\r\n      height: 421px;\r\n      border-radius: 20px;\r\n      overflow: hidden;\r\n      position: relative;\r\n      background-color: #fae6d3;\r\n      flex-shrink: 0;\r\n    }\r\n\r\n    .card__canvas {\r\n      display: block;\r\n      width: 100%;\r\n      height: 100%;\r\n    }\r\n\r\n    .card__content {\r\n      flex: 1;\r\n      display: flex;\r\n      flex-direction: column;\r\n      padding: 50px 20px 0 20px;\r\n    }\r\n\r\n    .card__title {\r\n      font-family: 'OpticalJakarta', 'Inter', -apple-system, BlinkMacSystemFont, sans-serif;\r\n      font-size: 42px;\r\n      font-weight: 500;\r\n      line-height: 1.08;\r\n      letter-spacing: -0.025em;\r\n    }\r\n\r\n    .card--dark .card__title {\r\n      color: #ffffff;\r\n    }\r\n\r\n    .card--light .card__title {\r\n      color: #000000;\r\n    }\r\n\r\n    .card__desc {\r\n      margin-top: 26px;\r\n      font-family: 'OpticalMono', 'IBM Plex Mono', 'SFMono-Regular', Menlo, Monaco, Consolas, 'Liberation Mono', monospace;\r\n      font-size: 15.5px;\r\n      font-weight: 400;\r\n      line-height: 1.24;\r\n      letter-spacing: -0.015em;\r\n    }\r\n\r\n    .card--dark .card__desc {\r\n      color: #9e9e9e;\r\n      max-width: 492px;\r\n    }\r\n\r\n    .card--light .card__desc {\r\n      color: #727272;\r\n      max-width: 500px;\r\n    }\r\n\r\n    .card__btn {\r\n      margin-top: auto;\r\n      width: 127px;\r\n      height: 50px;\r\n      border: none;\r\n      border-radius: 12px;\r\n      background-color: #2c2c2c;\r\n      color: #f2f2f2;\r\n      font-family: 'OpticalJakarta', 'Inter', -apple-system, BlinkMacSystemFont, sans-serif;\r\n      font-size: 14.5px;\r\n      font-weight: 400;\r\n      letter-spacing: -0.005em;\r\n      cursor: pointer;\r\n      display: inline-flex;\r\n      align-items: center;\r\n      justify-content: center;\r\n      transition: background-color 0.2s ease, transform 0.18s cubic-bezier(0.22, 1, 0.36, 1);\r\n      user-select: none;\r\n    }\r\n\r\n    .card__btn:hover {\r\n      background-color: #3a3a3a;\r\n    }\r\n\r\n    .card__btn:active {\r\n      transform: scale(0.97);\r\n    }\r\n\r\n    .card__overlay {\r\n      position: absolute;\r\n      inset: 12px;\r\n      border-radius: 20px;\r\n      padding: 32px;\r\n      display: flex;\r\n      flex-direction: column;\r\n      justify-content: space-between;\r\n      opacity: 0;\r\n      pointer-events: none;\r\n      transform: translateY(8px);\r\n      transition: opacity 0.24s ease, transform 0.24s cubic-bezier(0.22, 1, 0.36, 1);\r\n      z-index: 10;\r\n    }\r\n\r\n    .card--dark .card__overlay {\r\n      background: rgba(12, 12, 12, 0.94);\r\n      backdrop-filter: blur(12px);\r\n      color: #ffffff;\r\n    }\r\n\r\n    .card--light .card__overlay {\r\n      background: rgba(255, 255, 255, 0.95);\r\n      backdrop-filter: blur(12px);\r\n      color: #000000;\r\n    }\r\n\r\n    .card__overlay.is-open {\r\n      opacity: 1;\r\n      pointer-events: auto;\r\n      transform: translateY(0);\r\n    }\r\n\r\n    .card__overlay-title {\r\n      font-size: 28px;\r\n      font-weight: 500;\r\n      letter-spacing: -0.02em;\r\n      margin-bottom: 16px;\r\n    }\r\n\r\n    .card__overlay-text {\r\n      font-family: 'OpticalMono', monospace;\r\n      font-size: 14px;\r\n      line-height: 1.55;\r\n      opacity: 0.78;\r\n    }\r\n\r\n    .card__overlay-close {\r\n      align-self: flex-start;\r\n      height: 44px;\r\n      padding: 0 22px;\r\n      border: none;\r\n      border-radius: 10px;\r\n      background-color: #2c2c2c;\r\n      color: #f2f2f2;\r\n      font-family: inherit;\r\n      font-size: 14px;\r\n      cursor: pointer;\r\n    }\r\n\r\n    .card__overlay-close:hover {\r\n      background-color: #3d3d3d;\r\n    }\r\n\r\n    @container (max-width: 1360px) and (min-width: 760px) {\r\n      .stage {\r\n        gap: 48px;\r\n        transform: scale(0.76);\r\n      }\r\n    }\r\n\r\n    @container (max-width: 1020px) and (min-width: 760px) {\r\n      .stage {\r\n        gap: 28px;\r\n        transform: scale(0.60);\r\n      }\r\n    }\r\n\r\n    @container (max-width: 759px) {\r\n      .stage {\r\n        flex-direction: column;\r\n        gap: 28px;\r\n        padding: 20px 16px;\r\n        transform: none;\r\n        width: 100%;\r\n      }\r\n      .card {\r\n        width: min(587px, 100%);\r\n        height: auto;\r\n        min-height: 620px;\r\n      }\r\n      .card__visual {\r\n        height: auto;\r\n        aspect-ratio: 563 / 421;\r\n      }\r\n      .card__content {\r\n        padding: 32px 16px 0 16px;\r\n      }\r\n      .card__title {\r\n        font-size: clamp(28px, 6cqw, 42px);\r\n      }\r\n      .card__desc {\r\n        font-size: clamp(13px, 3.2cqw, 15.5px);\r\n        margin-bottom: 32px;\r\n      }\r\n    }\r\n  \r\n    .optical-gallery[data-preview=true] {background:#f4f4f4;}\r\n    .card--dark button:focus-visible {outline:3px solid #ffe0c4;outline-offset:4px;}\r\n    .card--light button:focus-visible {outline:3px solid #a84312;outline-offset:4px;}\r\n    .card__overlay {transition:opacity .24s ease,transform .24s cubic-bezier(.22,1,.36,1),visibility 0s .24s;}\r\n    .card__overlay[aria-hidden=true] {visibility:hidden;}\r\n    .card__overlay.is-open {visibility:visible;transition-delay:0s;}\r\n    [data-reduced=true] * {transition:none!important;animation:none!important;}\r\n\r\n    .card__btn,.card__overlay-close {position:relative;}\r\n    .card__btn::before {content:\"\";position:absolute;inset:-12px -8px;}\r\n    .card__overlay-close::before {content:\"\";position:absolute;inset:-15px -8px;}\r\n","width":1440,"height":860,"responsive":true},options);
  const gallery=createOpticalGlassCards(surface,options);
  return {
    ...surface.controller,
    update(next){surface.controller.update(next);gallery.update(next);},
    destroy(){gallery.destroy();surface.controller.destroy();},
  };
}
