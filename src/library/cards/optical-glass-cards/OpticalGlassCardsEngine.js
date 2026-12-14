import {createSurface} from '../../_shared/motion-runtime';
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
  const surface=createSurface(target,{"markup":"\r\n  <main class=\"optical-gallery\" id=\"opticalGallery\" aria-label=\"Two animated optical cards\"><div class=\"stage\">\r\n    <!-- Left Card: AI Browser Content -->\r\n    <article class=\"card card--dark\" id=\"card-ai\">\r\n      <div class=\"card__visual\">\r\n        <canvas class=\"card__canvas\" id=\"canvas-ai\" aria-label=\"3D animated translucent orange glass coin with W emblem\"></canvas>\r\n      </div>\r\n      <div class=\"card__content\">\r\n        <h2 class=\"card__title\">AI Browser Content</h2>\r\n        <p class=\"card__desc\">AI tools can analyze user behavior, suggest relevant information, generate summaries, and even create articles or visuals directly in the browser.</p>\r\n        <button class=\"card__btn\" type=\"button\" data-open=\"overlay-ai\" aria-expanded=\"false\" aria-controls=\"overlay-ai\">Learn More</button>\r\n      </div>\r\n      <div class=\"card__overlay\" id=\"overlay-ai\" role=\"dialog\" aria-labelledby=\"details-title-ai\" inert aria-hidden=\"true\">\r\n        <div>\r\n          <h3 class=\"card__overlay-title\" id=\"details-title-ai\">AI Browser Content</h3>\r\n          <p class=\"card__overlay-text\">AI tools can analyze user behavior, suggest relevant information, generate summaries, and even create articles or visuals directly in the browser.</p>\r\n        </div>\r\n        <button class=\"card__overlay-close\" type=\"button\" data-close=\"overlay-ai\">Close</button>\r\n      </div>\r\n    </article>\r\n\r\n    <!-- Right Card: Optical Fibers -->\r\n    <article class=\"card card--light\" id=\"card-optical\">\r\n      <div class=\"card__visual\">\r\n        <canvas class=\"card__canvas\" id=\"canvas-optical\" aria-label=\"3D animated rotating ring of translucent orange optical discs\"></canvas>\r\n      </div>\r\n      <div class=\"card__content\">\r\n        <h2 class=\"card__title\">Optical Fibers</h2>\r\n        <p class=\"card__desc\">The initial installation cost of optical fiber networks can be high, they offer long-term financial benefits due to their durability, low maintenance needs, and high data capacity.</p>\r\n        <button class=\"card__btn\" type=\"button\" data-open=\"overlay-optical\" aria-expanded=\"false\" aria-controls=\"overlay-optical\">Learn More</button>\r\n      </div>\r\n      <div class=\"card__overlay\" id=\"overlay-optical\" role=\"dialog\" aria-labelledby=\"details-title-optical\" inert aria-hidden=\"true\">\r\n        <div>\r\n          <h3 class=\"card__overlay-title\" id=\"details-title-optical\">Optical Fibers</h3>\r\n          <p class=\"card__overlay-text\">The initial installation cost of optical fiber networks can be high, they offer long-term financial benefits due to their durability, low maintenance needs, and high data capacity.</p>\r\n        </div>\r\n        <button class=\"card__overlay-close\" type=\"button\" data-close=\"overlay-optical\">Close</button>\r\n      </div>\r\n    </article>\r\n  </div></main>\r\n\r\n  ","css":"/* Plus Jakarta Sans — original font and license.\r\nCopyright 2020 The Plus Jakarta Sans Project Authors (https://github.com/tokotype/PlusJakartaSans)\r\n\r\nThis Font Software is licensed under the SIL Open Font License, Version 1.1.\r\nThis license is copied below, and is also available with a FAQ at:\r\nhttp://scripts.sil.org/OFL\r\n\r\n\r\n-----------------------------------------------------------\r\nSIL OPEN FONT LICENSE Version 1.1 - 26 February 2007\r\n-----------------------------------------------------------\r\n\r\nPREAMBLE\r\nThe goals of the Open Font License (OFL) are to stimulate worldwide\r\ndevelopment of collaborative font projects, to support the font creation\r\nefforts of academic and linguistic communities, and to provide a free and\r\nopen framework in which fonts may be shared and improved in partnership\r\nwith others.\r\n\r\nThe OFL allows the licensed fonts to be used, studied, modified and\r\nredistributed freely as long as they are not sold by themselves. The\r\nfonts, including any derivative works, can be bundled, embedded, \r\nredistributed and/or sold with any software provided that any reserved\r\nnames are not used by derivative works. The fonts and derivatives,\r\nhowever, cannot be released under any other type of license. The\r\nrequirement for fonts to remain under this license does not apply\r\nto any document created using the fonts or their derivatives.\r\n\r\nDEFINITIONS\r\n\"Font Software\" refers to the set of files released by the Copyright\r\nHolder(s) under this license and clearly marked as such. This may\r\ninclude source files, build scripts and documentation.\r\n\r\n\"Reserved Font Name\" refers to any names specified as such after the\r\ncopyright statement(s).\r\n\r\n\"Original Version\" refers to the collection of Font Software components as\r\ndistributed by the Copyright Holder(s).\r\n\r\n\"Modified Version\" refers to any derivative made by adding to, deleting,\r\nor substituting -- in part or in whole -- any of the components of the\r\nOriginal Version, by changing formats or by porting the Font Software to a\r\nnew environment.\r\n\r\n\"Author\" refers to any designer, engineer, programmer, technical\r\nwriter or other person who contributed to the Font Software.\r\n\r\nPERMISSION & CONDITIONS\r\nPermission is hereby granted, free of charge, to any person obtaining\r\na copy of the Font Software, to use, study, copy, merge, embed, modify,\r\nredistribute, and sell modified and unmodified copies of the Font\r\nSoftware, subject to the following conditions:\r\n\r\n1) Neither the Font Software nor any of its individual components,\r\nin Original or Modified Versions, may be sold by itself.\r\n\r\n2) Original or Modified Versions of the Font Software may be bundled,\r\nredistributed and/or sold with any software, provided that each copy\r\ncontains the above copyright notice and this license. These can be\r\nincluded either as stand-alone text files, human-readable headers or\r\nin the appropriate machine-readable metadata fields within text or\r\nbinary files as long as those fields can be easily viewed by the user.\r\n\r\n3) No Modified Version of the Font Software may use the Reserved Font\r\nName(s) unless explicit written permission is granted by the corresponding\r\nCopyright Holder. This restriction only applies to the primary font name as\r\npresented to the users.\r\n\r\n4) The name(s) of the Copyright Holder(s) or the Author(s) of the Font\r\nSoftware shall not be used to promote, endorse or advertise any\r\nModified Version, except to acknowledge the contribution(s) of the\r\nCopyright Holder(s) and the Author(s) or with their explicit written\r\npermission.\r\n\r\n5) The Font Software, modified or unmodified, in part or in whole,\r\nmust be distributed entirely under this license, and must not be\r\ndistributed under any other license. The requirement for fonts to\r\nremain under this license does not apply to any document created\r\nusing the Font Software.\r\n\r\nTERMINATION\r\nThis license becomes null and void if any of the above conditions are\r\nnot met.\r\n\r\nDISCLAIMER\r\nTHE FONT SOFTWARE IS PROVIDED \"AS IS\", WITHOUT WARRANTY OF ANY KIND,\r\nEXPRESS OR IMPLIED, INCLUDING BUT NOT LIMITED TO ANY WARRANTIES OF\r\nMERCHANTABILITY, FITNESS FOR A PARTICULAR PURPOSE AND NONINFRINGEMENT\r\nOF COPYRIGHT, PATENT, TRADEMARK, OR OTHER RIGHT. IN NO EVENT SHALL THE\r\nCOPYRIGHT HOLDER BE LIABLE FOR ANY CLAIM, DAMAGES OR OTHER LIABILITY,\r\nINCLUDING ANY GENERAL, SPECIAL, INDIRECT, INCIDENTAL, OR CONSEQUENTIAL\r\nDAMAGES, WHETHER IN AN ACTION OF CONTRACT, TORT OR OTHERWISE, ARISING\r\nFROM, OUT OF THE USE OR INABILITY TO USE THE FONT SOFTWARE OR FROM\r\nOTHER DEALINGS IN THE FONT SOFTWARE.\r\n\r\n*/\r\n/* Space Mono — original font and license.\r\nCopyright 2016 The Space Mono Project Authors (https://github.com/googlefonts/spacemono)\r\n\r\nThis Font Software is licensed under the SIL Open Font License, Version 1.1.\r\nThis license is copied below, and is also available with a FAQ at:\r\nhttp://scripts.sil.org/OFL\r\n\r\n\r\n-----------------------------------------------------------\r\nSIL OPEN FONT LICENSE Version 1.1 - 26 February 2007\r\n-----------------------------------------------------------\r\n\r\nPREAMBLE\r\nThe goals of the Open Font License (OFL) are to stimulate worldwide\r\ndevelopment of collaborative font projects, to support the font creation\r\nefforts of academic and linguistic communities, and to provide a free and\r\nopen framework in which fonts may be shared and improved in partnership\r\nwith others.\r\n\r\nThe OFL allows the licensed fonts to be used, studied, modified and\r\nredistributed freely as long as they are not sold by themselves. The\r\nfonts, including any derivative works, can be bundled, embedded, \r\nredistributed and/or sold with any software provided that any reserved\r\nnames are not used by derivative works. The fonts and derivatives,\r\nhowever, cannot be released under any other type of license. The\r\nrequirement for fonts to remain under this license does not apply\r\nto any document created using the fonts or their derivatives.\r\n\r\nDEFINITIONS\r\n\"Font Software\" refers to the set of files released by the Copyright\r\nHolder(s) under this license and clearly marked as such. This may\r\ninclude source files, build scripts and documentation.\r\n\r\n\"Reserved Font Name\" refers to any names specified as such after the\r\ncopyright statement(s).\r\n\r\n\"Original Version\" refers to the collection of Font Software components as\r\ndistributed by the Copyright Holder(s).\r\n\r\n\"Modified Version\" refers to any derivative made by adding to, deleting,\r\nor substituting -- in part or in whole -- any of the components of the\r\nOriginal Version, by changing formats or by porting the Font Software to a\r\nnew environment.\r\n\r\n\"Author\" refers to any designer, engineer, programmer, technical\r\nwriter or other person who contributed to the Font Software.\r\n\r\nPERMISSION & CONDITIONS\r\nPermission is hereby granted, free of charge, to any person obtaining\r\na copy of the Font Software, to use, study, copy, merge, embed, modify,\r\nredistribute, and sell modified and unmodified copies of the Font\r\nSoftware, subject to the following conditions:\r\n\r\n1) Neither the Font Software nor any of its individual components,\r\nin Original or Modified Versions, may be sold by itself.\r\n\r\n2) Original or Modified Versions of the Font Software may be bundled,\r\nredistributed and/or sold with any software, provided that each copy\r\ncontains the above copyright notice and this license. These can be\r\nincluded either as stand-alone text files, human-readable headers or\r\nin the appropriate machine-readable metadata fields within text or\r\nbinary files as long as those fields can be easily viewed by the user.\r\n\r\n3) No Modified Version of the Font Software may use the Reserved Font\r\nName(s) unless explicit written permission is granted by the corresponding\r\nCopyright Holder. This restriction only applies to the primary font name as\r\npresented to the users.\r\n\r\n4) The name(s) of the Copyright Holder(s) or the Author(s) of the Font\r\nSoftware shall not be used to promote, endorse or advertise any\r\nModified Version, except to acknowledge the contribution(s) of the\r\nCopyright Holder(s) and the Author(s) or with their explicit written\r\npermission.\r\n\r\n5) The Font Software, modified or unmodified, in part or in whole,\r\nmust be distributed entirely under this license, and must not be\r\ndistributed under any other license. The requirement for fonts to\r\nremain under this license does not apply to any document created\r\nusing the Font Software.\r\n\r\nTERMINATION\r\nThis license becomes null and void if any of the above conditions are\r\nnot met.\r\n\r\nDISCLAIMER\r\nTHE FONT SOFTWARE IS PROVIDED \"AS IS\", WITHOUT WARRANTY OF ANY KIND,\r\nEXPRESS OR IMPLIED, INCLUDING BUT NOT LIMITED TO ANY WARRANTIES OF\r\nMERCHANTABILITY, FITNESS FOR A PARTICULAR PURPOSE AND NONINFRINGEMENT\r\nOF COPYRIGHT, PATENT, TRADEMARK, OR OTHER RIGHT. IN NO EVENT SHALL THE\r\nCOPYRIGHT HOLDER BE LIABLE FOR ANY CLAIM, DAMAGES OR OTHER LIABILITY,\r\nINCLUDING ANY GENERAL, SPECIAL, INDIRECT, INCIDENTAL, OR CONSEQUENTIAL\r\nDAMAGES, WHETHER IN AN ACTION OF CONTRACT, TORT OR OTHERWISE, ARISING\r\nFROM, OUT OF THE USE OR INABILITY TO USE THE FONT SOFTWARE OR FROM\r\nOTHER DEALINGS IN THE FONT SOFTWARE.\r\n\r\n*/\r\n@font-face {\r\n  font-family: 'OpticalJakarta';\r\n  font-style: normal;\r\n  font-weight: 400 600;\r\n  font-display: swap;\r\n  src: url(/media/inline/0d6d3a3e6107.woff2) format('woff2');\r\n  unicode-range: U+20-7e;\r\n}\r\n@font-face {\r\n  font-family: 'OpticalMono';\r\n  font-style: normal;\r\n  font-weight: 400;\r\n  font-display: swap;\r\n  src: url(/media/inline/c614cc6fe279.woff2) format('woff2');\r\n  unicode-range: U+20-7e;\r\n}\r\n\n\r\n    *, *::before, *::after {\r\n      box-sizing: border-box;\r\n      margin: 0;\r\n      padding: 0;\r\n    }\r\n\r\n    html,body {width:100%;min-height:100%;margin:0;background:#c1c1c1;font-family:'OpticalJakarta','Inter',-apple-system,BlinkMacSystemFont,'Segoe UI',sans-serif;-webkit-font-smoothing:antialiased;overflow-x:hidden;}\r\n    .optical-gallery {position:relative;width:100%;min-height:var(--motion-height,100dvh);display:flex;align-items:center;justify-content:center;background:#c1c1c1;overflow:hidden;container-type:inline-size;isolation:isolate;}\r\n    .stage {\r\n      display: flex;\r\n      align-items: center;\r\n      justify-content: center;\r\n      gap: 108px;\r\n      padding: 40px 32px;\r\n      transform-origin: center center;\r\n    }\r\n\r\n    .card {\r\n      width: 587px;\r\n      height: 774px;\r\n      border-radius: 28px;\r\n      padding: 12px 12px 36px 12px;\r\n      display: flex;\r\n      flex-direction: column;\r\n      position: relative;\r\n      flex-shrink: 0;\r\n    }\r\n\r\n    .card--dark {\r\n      background-color: #000000;\r\n    }\r\n\r\n    .card--light {\r\n      background-color: #ffffff;\r\n    }\r\n\r\n    .card__visual {\r\n      width: 100%;\r\n      height: 421px;\r\n      border-radius: 20px;\r\n      overflow: hidden;\r\n      position: relative;\r\n      background-color: #fae6d3;\r\n      flex-shrink: 0;\r\n    }\r\n\r\n    .card__canvas {\r\n      display: block;\r\n      width: 100%;\r\n      height: 100%;\r\n    }\r\n\r\n    .card__content {\r\n      flex: 1;\r\n      display: flex;\r\n      flex-direction: column;\r\n      padding: 50px 20px 0 20px;\r\n    }\r\n\r\n    .card__title {\r\n      font-family: 'OpticalJakarta', 'Inter', -apple-system, BlinkMacSystemFont, sans-serif;\r\n      font-size: 42px;\r\n      font-weight: 500;\r\n      line-height: 1.08;\r\n      letter-spacing: -0.025em;\r\n    }\r\n\r\n    .card--dark .card__title {\r\n      color: #ffffff;\r\n    }\r\n\r\n    .card--light .card__title {\r\n      color: #000000;\r\n    }\r\n\r\n    .card__desc {\r\n      margin-top: 26px;\r\n      font-family: 'OpticalMono', 'IBM Plex Mono', 'SFMono-Regular', Menlo, Monaco, Consolas, 'Liberation Mono', monospace;\r\n      font-size: 15.5px;\r\n      font-weight: 400;\r\n      line-height: 1.24;\r\n      letter-spacing: -0.015em;\r\n    }\r\n\r\n    .card--dark .card__desc {\r\n      color: #9e9e9e;\r\n      max-width: 492px;\r\n    }\r\n\r\n    .card--light .card__desc {\r\n      color: #727272;\r\n      max-width: 500px;\r\n    }\r\n\r\n    .card__btn {\r\n      margin-top: auto;\r\n      width: 127px;\r\n      height: 50px;\r\n      border: none;\r\n      border-radius: 12px;\r\n      background-color: #2c2c2c;\r\n      color: #f2f2f2;\r\n      font-family: 'OpticalJakarta', 'Inter', -apple-system, BlinkMacSystemFont, sans-serif;\r\n      font-size: 14.5px;\r\n      font-weight: 400;\r\n      letter-spacing: -0.005em;\r\n      cursor: pointer;\r\n      display: inline-flex;\r\n      align-items: center;\r\n      justify-content: center;\r\n      transition: background-color 0.2s ease, transform 0.18s cubic-bezier(0.22, 1, 0.36, 1);\r\n      user-select: none;\r\n    }\r\n\r\n    .card__btn:hover {\r\n      background-color: #3a3a3a;\r\n    }\r\n\r\n    .card__btn:active {\r\n      transform: scale(0.97);\r\n    }\r\n\r\n    .card__overlay {\r\n      position: absolute;\r\n      inset: 12px;\r\n      border-radius: 20px;\r\n      padding: 32px;\r\n      display: flex;\r\n      flex-direction: column;\r\n      justify-content: space-between;\r\n      opacity: 0;\r\n      pointer-events: none;\r\n      transform: translateY(8px);\r\n      transition: opacity 0.24s ease, transform 0.24s cubic-bezier(0.22, 1, 0.36, 1);\r\n      z-index: 10;\r\n    }\r\n\r\n    .card--dark .card__overlay {\r\n      background: rgba(12, 12, 12, 0.94);\r\n      backdrop-filter: blur(12px);\r\n      color: #ffffff;\r\n    }\r\n\r\n    .card--light .card__overlay {\r\n      background: rgba(255, 255, 255, 0.95);\r\n      backdrop-filter: blur(12px);\r\n      color: #000000;\r\n    }\r\n\r\n    .card__overlay.is-open {\r\n      opacity: 1;\r\n      pointer-events: auto;\r\n      transform: translateY(0);\r\n    }\r\n\r\n    .card__overlay-title {\r\n      font-size: 28px;\r\n      font-weight: 500;\r\n      letter-spacing: -0.02em;\r\n      margin-bottom: 16px;\r\n    }\r\n\r\n    .card__overlay-text {\r\n      font-family: 'OpticalMono', monospace;\r\n      font-size: 14px;\r\n      line-height: 1.55;\r\n      opacity: 0.78;\r\n    }\r\n\r\n    .card__overlay-close {\r\n      align-self: flex-start;\r\n      height: 44px;\r\n      padding: 0 22px;\r\n      border: none;\r\n      border-radius: 10px;\r\n      background-color: #2c2c2c;\r\n      color: #f2f2f2;\r\n      font-family: inherit;\r\n      font-size: 14px;\r\n      cursor: pointer;\r\n    }\r\n\r\n    .card__overlay-close:hover {\r\n      background-color: #3d3d3d;\r\n    }\r\n\r\n    @container (max-width: 1360px) and (min-width: 760px) {\r\n      .stage {\r\n        gap: 48px;\r\n        transform: scale(0.76);\r\n      }\r\n    }\r\n\r\n    @container (max-width: 1020px) and (min-width: 760px) {\r\n      .stage {\r\n        gap: 28px;\r\n        transform: scale(0.60);\r\n      }\r\n    }\r\n\r\n    @container (max-width: 759px) {\r\n      .stage {\r\n        flex-direction: column;\r\n        gap: 28px;\r\n        padding: 20px 16px;\r\n        transform: none;\r\n        width: 100%;\r\n      }\r\n      .card {\r\n        width: min(587px, 100%);\r\n        height: auto;\r\n        min-height: 620px;\r\n      }\r\n      .card__visual {\r\n        height: auto;\r\n        aspect-ratio: 563 / 421;\r\n      }\r\n      .card__content {\r\n        padding: 32px 16px 0 16px;\r\n      }\r\n      .card__title {\r\n        font-size: clamp(28px, 6cqw, 42px);\r\n      }\r\n      .card__desc {\r\n        font-size: clamp(13px, 3.2cqw, 15.5px);\r\n        margin-bottom: 32px;\r\n      }\r\n    }\r\n  \r\n    .optical-gallery[data-preview=true] {background:#f4f4f4;}\r\n    .card--dark button:focus-visible {outline:3px solid #ffe0c4;outline-offset:4px;}\r\n    .card--light button:focus-visible {outline:3px solid #a84312;outline-offset:4px;}\r\n    .card__overlay {transition:opacity .24s ease,transform .24s cubic-bezier(.22,1,.36,1),visibility 0s .24s;}\r\n    .card__overlay[aria-hidden=true] {visibility:hidden;}\r\n    .card__overlay.is-open {visibility:visible;transition-delay:0s;}\r\n    [data-reduced=true] * {transition:none!important;animation:none!important;}\r\n\r\n    .card__btn,.card__overlay-close {position:relative;}\r\n    .card__btn::before {content:\"\";position:absolute;inset:-12px -8px;}\r\n    .card__overlay-close::before {content:\"\";position:absolute;inset:-15px -8px;}\r\n","width":1440,"height":860,"responsive":true},options);
  const gallery=createOpticalGlassCards(surface,options);
  return {
    ...surface.controller,
    update(next){surface.controller.update(next);gallery.update(next);},
    destroy(){gallery.destroy();surface.controller.destroy();},
  };
}
