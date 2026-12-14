import {createSurface} from '../../_shared/motion-runtime';
/* Supplied embedded artwork; no separate image license was supplied or verified. */
const PAINTING_SRC = "/media/inline/72160fea9016.jpg";

/* Supplied HTML adaptation. Design reference: @moizarshi29.
   No separate source or embedded-artwork license was supplied or verified. */


function createGlassRippleOnboarding(scope,initial={}){
  const {document,window,on,requestAnimationFrame,cancelAnimationFrame}=scope;
  const root=document.getElementById('glassRippleOnboarding');
  const canvas=document.getElementById('ripple-canvas'),card=document.getElementById('phoneCard');
  const uiLayer=document.getElementById('uiLayer'),sheet=document.getElementById('setupSheet');
  const startButton=document.getElementById('getStartedBtn'),closeButton=document.getElementById('closeSheetBtn');
  const pulseButton=document.getElementById('starburstBtn'),goalList=document.getElementById('goalList');
  const continueButton=document.getElementById('continueGoalBtn'),status=document.getElementById('setupStatus');
  const goals=[...goalList.querySelectorAll('.goal-option')];
  const values=['spending','emergency','milestone'];
  const labels=goals.map(button=>button.dataset.goal);
  const CENTER_X=.5,CENTER_Y=.655,RING_PERIOD=2,RING_WAVELENGTH=.158;
  let options={...initial},destroyed=false,ready=false,raf=null,elapsed=0,lastTime=0,pulseStart=-10,pulses=0;
  let open=false,goal=values.includes(initial.goal)?initial.goal:'spending',render=null;
  const reduced=()=>scope.reduced();
  const running=()=>!reduced()&&!options.paused&&!document.hidden;
  const img=new Image();
  const gl=canvas.getContext('webgl',{alpha:false,antialias:true,preserveDrawingBuffer:true});
  const gpu={shaders:[],program:null,buffer:null,texture:null};

  const VERT_SRC = `
  attribute vec2 a_pos;
  varying vec2 v_uv;
  void main() {
    v_uv = vec2(a_pos.x * 0.5 + 0.5, 0.5 - a_pos.y * 0.5);
    gl_Position = vec4(a_pos, 0.0, 1.0);
  }
`;

const FRAG_SRC = `
  precision highp float;
  uniform sampler2D u_tex;
  uniform vec2 u_res;
  uniform vec2 u_imgSize;
  uniform float u_time;
  uniform float u_pulseStart;
  varying vec2 v_uv;

  const float PI = 3.14159265359;
  const float TAU = 6.28318530718;

  vec2 coverUV(vec2 uv) {
    float canvasAspect = u_res.x / u_res.y;
    float imgAspect = u_imgSize.x / u_imgSize.y;
    vec2 scale = vec2(1.0);
    if (canvasAspect > imgAspect) {
      scale.y = imgAspect / canvasAspect;
    } else {
      scale.x = canvasAspect / imgAspect;
    }
    return (uv - 0.5) * (scale * 0.94) + 0.5;
  }

  // Smooth C-infinity Gerstner-like asymmetric liquid wave slope (zero slicing or hard cuts)
  float waveSlope(float theta) {
    float skewed = theta + 0.44 * sin(theta);
    float d1 = cos(skewed) * (1.0 + 0.44 * cos(theta));
    // Subtle trailing secondary capillary swell for organic liquid feel
    float d2 = 0.22 * cos(2.0 * theta - 0.55);
    return d1 + d2;
  }

  void main() {
    float aspect = u_res.x / u_res.y;
    vec2 center = vec2(${CENTER_X.toFixed(4)}, ${CENTER_Y.toFixed(4)});
    vec2 delta = (v_uv - center) * vec2(aspect, 1.0);
    float dist = length(delta);
    vec2 dir = dist > 0.0001 ? delta / dist : vec2(0.0, -1.0);
    float angle = atan(delta.y, delta.x);

    float wavelength = ${RING_WAVELENGTH.toFixed(4)};
    float speed = wavelength / ${RING_PERIOD.toFixed(4)};

    // Gentle organic angular undulation so waves feel fluid rather than compass-drawn
    float organicWarp = 0.0045 * sin(angle * 3.0 + u_time * 0.55)
                      + 0.0025 * cos(angle * 5.0 - u_time * 0.38);

    // Slightly expanding wavelength with distance (natural dispersion of water ripples)
    float warpedDist = dist + organicWarp * smoothstep(0.05, 0.28, dist);
    float theta = ((warpedDist - u_time * speed) / wavelength) * TAU;

    // Smooth envelope: calm right inside starburst, rich in mid-field, graceful fade into upper sky
    float innerEnv = smoothstep(0.032, 0.11, dist);
    float outerEnv = exp(-dist * 1.12);
    float env = innerEnv * outerEnv;

    float slope = waveSlope(theta) * env;

    // Interactive tap ripple (smooth Gaussian-windowed liquid wave packet)
    float pulseAge = u_time - u_pulseStart;
    if (pulseAge > 0.0 && pulseAge < 2.4) {
      float pRadius = pulseAge * 0.42;
      float pDiff = dist - pRadius;
      float packet = exp(-pDiff * pDiff * 240.0) * (1.0 - pulseAge / 2.4);
      slope += sin(pDiff * 52.0) * packet * 1.45;
    }

    // Smooth optical refraction displacement (proportional to surface slope)
    float refractStrength = 0.030;
    vec2 disp = (dir * (slope * refractStrength)) / vec2(aspect, 1.0);

    // Subtle liquid-lens softness along steep wave crests (3-tap radial optical sampling)
    float steepness = clamp(abs(slope), 0.0, 2.0);
    vec2 blurStep = (dir * (0.0026 * steepness)) / vec2(aspect, 1.0);

    // Ultra-subtle optical dispersion (keeps painting natural, no harsh rainbow fringes)
    vec2 uvC = clamp(coverUV(v_uv - disp), 0.002, 0.998);
    vec2 uvP = clamp(coverUV(v_uv - disp - blurStep), 0.002, 0.998);
    vec2 uvM = clamp(coverUV(v_uv - disp + blurStep), 0.002, 0.998);

    vec3 colC = texture2D(u_tex, uvC).rgb;
    vec3 colP = texture2D(u_tex, uvP).rgb;
    vec3 colM = texture2D(u_tex, uvM).rgb;
    vec3 col = colC * 0.56 + (colP + colM) * 0.22;

    // True 3D water surface normal for soft natural lighting & specular gloss
    vec3 N = normalize(vec3(-dir * slope * 0.52, 1.0));
    vec3 L = normalize(vec3(-0.22, -0.55, 0.80));
    vec3 V = vec3(0.0, 0.0, 1.0);
    vec3 H = normalize(L + V);

    // Soft diffuse shading & caustic volume (gives liquid depth without any hard outlines)
    float ndl = dot(N, L);
    float baseNdl = dot(vec3(0.0, 0.0, 1.0), L);
    float shading = 1.0 + (ndl - baseNdl) * 0.14;
    col *= shading;

    // Delicate glossy water highlight only on curved crests facing overhead light
    float spec = pow(max(dot(N, H), 0.0), 52.0) * 0.18 * env;
    // Gentle Fresnel sky sheen along steep water shoulders
    float fresnel = pow(1.0 - max(dot(N, V), 0.0), 3.8) * 0.11 * env;
    col += vec3(0.94, 0.96, 0.92) * (spec + fresnel);

    gl_FragColor = vec4(clamp(col, 0.0, 1.0), 1.0);
  }
`;



  function publish(){
    root.dataset.open=String(open);root.dataset.goal=goal;
    root.dataset.time=elapsed.toFixed(3);root.dataset.pulses=String(pulses);
    root.dataset.paused=String(Boolean(options.paused));root.dataset.reduced=String(reduced());
  }
  function draw(){if(!destroyed&&ready){render(elapsed);publish();}}
  function wake(){
    if(!destroyed&&ready&&running()&&raf===null){lastTime=performance.now();raf=requestAnimationFrame(tick);}
  }
  function tick(now){
    raf=null;
    if(destroyed||!ready||!running())return;
    elapsed+=Math.max(0,(now-lastTime)*.001);lastTime=Math.max(lastTime,now);
    draw();raf=requestAnimationFrame(tick);
  }
  function pulse(){
    if(destroyed)return;
    pulses++;if(running())pulseStart=elapsed;publish();draw();wake();
  }
  function setGoal(value,notify=false){
    if(!values.includes(value)||destroyed)return;
    const changed=goal!==value;goal=value;
    goals.forEach((button,index)=>{
      const active=values[index]===goal;
      button.classList.toggle('is-selected',active);
      button.setAttribute('aria-checked',String(active));button.tabIndex=active?0:-1;
      button.querySelector('.goal-check').textContent=active?'✓':'';
    });
    status.textContent='';publish();
    if(changed&&notify)options.onGoalChange?.(goal);
  }
  function setOpen(value,notify=false,focus=false){
    if(destroyed)return;
    const changed=open!==value;open=value;
    // Blur before hiding the previous layer; iframe replays never move host focus.
    const previous=open?uiLayer:sheet;
    if(previous.contains(document.activeElement))document.activeElement.blur();
    uiLayer.classList.toggle('is-hidden',open);uiLayer.inert=open;
    uiLayer.setAttribute('aria-hidden',String(open));
    sheet.classList.toggle('is-open',open);sheet.inert=!open;
    sheet.setAttribute('aria-hidden',String(!open));status.textContent='';publish();
    if(focus)(open?goals[values.indexOf(goal)]:startButton).focus({preventScroll:true});
    if(changed&&notify)options.onOpenChange?.(open);
  }
  on(pulseButton,'click',pulse);on(canvas,'click',pulse);
  on(startButton,'click',event=>{pulse();setOpen(true,true,event.isTrusted);});
  on(closeButton,'click',event=>setOpen(false,true,event.isTrusted));
  goals.forEach((button,index)=>on(button,'click',()=>setGoal(values[index],true)));
  on(goalList,'keydown',event=>{
    if(!open||!['ArrowUp','ArrowDown','ArrowLeft','ArrowRight','Home','End'].includes(event.key))return;
    event.preventDefault();
    const current=values.indexOf(goal);
    const index=event.key==='Home'?0:event.key==='End'?2:(current+(['ArrowUp','ArrowLeft'].includes(event.key)?2:1))%3;
    setGoal(values[index],true);goals[index].focus({preventScroll:true});
  });
  on(root,'keydown',event=>{
    if(open&&event.key==='Escape'){event.preventDefault();setOpen(false,true,event.isTrusted);}
  });
  on(continueButton,'click',()=>{
    if(destroyed||!open)return;
    pulse();status.textContent='Ready: '+labels[values.indexOf(goal)];options.onContinue?.(goal);
  });

  function compile(type,source){
    const shader=gl.createShader(type);gpu.shaders.push(shader);
    gl.shaderSource(shader,source);gl.compileShader(shader);return shader;
  }
  function initWebGL(){
    const program=gl.createProgram();gpu.program=program;
    gl.attachShader(program,compile(gl.VERTEX_SHADER,VERT_SRC));gl.attachShader(program,compile(gl.FRAGMENT_SHADER,FRAG_SRC));
    gl.linkProgram(program);gl.useProgram(program);
    const buffer=gl.createBuffer();gpu.buffer=buffer;
    gl.bindBuffer(gl.ARRAY_BUFFER,buffer);gl.bufferData(gl.ARRAY_BUFFER,new Float32Array([-1,-1,1,-1,-1,1,1,1]),gl.STATIC_DRAW);
    const position=gl.getAttribLocation(program,'a_pos');gl.enableVertexAttribArray(position);gl.vertexAttribPointer(position,2,gl.FLOAT,false,0,0);
    const texture=gl.createTexture();gpu.texture=texture;gl.bindTexture(gl.TEXTURE_2D,texture);
    gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_WRAP_S,gl.CLAMP_TO_EDGE);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_WRAP_T,gl.CLAMP_TO_EDGE);
    gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MIN_FILTER,gl.LINEAR);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MAG_FILTER,gl.LINEAR);
    gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,gl.RGBA,gl.UNSIGNED_BYTE,img);
    const res=gl.getUniformLocation(program,'u_res'),imageSize=gl.getUniformLocation(program,'u_imgSize');
    const time=gl.getUniformLocation(program,'u_time'),pulseTime=gl.getUniformLocation(program,'u_pulseStart');
    render=seconds=>{
      gl.viewport(0,0,canvas.width,canvas.height);
      gl.uniform2f(res,canvas.width,canvas.height);gl.uniform2f(imageSize,img.naturalWidth,img.naturalHeight);
      gl.uniform1f(time,seconds);gl.uniform1f(pulseTime,pulseStart);gl.drawArrays(gl.TRIANGLE_STRIP,0,4);
    };
  }
  function initCanvas2D(){
    const ctx=canvas.getContext('2d');
    function cover(scaleBoost){
      const scale=Math.max(canvas.width/img.naturalWidth,canvas.height/img.naturalHeight)*scaleBoost;
      const width=img.naturalWidth*scale,height=img.naturalHeight*scale;
      ctx.drawImage(img,(canvas.width-width)*.5,(canvas.height-height)*.5,width,height);
    }
    render=seconds=>{
      const width=canvas.width,height=canvas.height,cx=width*CENTER_X,cy=height*CENTER_Y;
      const wave=height*RING_WAVELENGTH,offset=(seconds%RING_PERIOD)/RING_PERIOD*wave;
      ctx.clearRect(0,0,width,height);cover(1);
      for(let index=5;index>=0;index--){
        const radius=index*wave+offset;if(radius<8)continue;
        ctx.save();ctx.beginPath();ctx.arc(cx,cy,radius,0,Math.PI*2);ctx.clip();cover(index%2===0?1.035:.975);ctx.restore();
        ctx.beginPath();ctx.arc(cx,cy,radius,0,Math.PI*2);
        ctx.strokeStyle='rgba(255,255,255,'+Math.max(.04,.22-index*.035)+')';ctx.lineWidth=Math.max(1,width*.004);ctx.stroke();
      }
    };
  }
  function resize(){
    if(destroyed)return;
    const height=Math.max(1,Math.min(root.clientHeight*.9,780,Math.max(1,root.clientWidth-32)*460/219));
    root.style.setProperty('--phone-h',height+'px');root.style.setProperty('--phone-w',height*219/460+'px');
    const dpr=Math.min(window.devicePixelRatio||1,2);
    const width=Math.max(1,Math.round(card.clientWidth*dpr)),pixels=Math.max(1,Math.round(card.clientHeight*dpr));
    if(canvas.width!==width)canvas.width=width;if(canvas.height!==pixels)canvas.height=pixels;
    draw();
  }
  function refresh(){
    if(destroyed)return;
    if(raf!==null)cancelAnimationFrame(raf);raf=null;publish();resize();wake();
  }
  on(document,'visibilitychange',refresh);
  on(scope.matchMedia('(prefers-reduced-motion:reduce)'),'change',refresh);
  const observer=new scope.ResizeObserver(resize);observer.observe(root);
  root.dataset.renderer=gl?'webgl':'canvas2d';setGoal(goal);setOpen(Boolean(initial.open));resize();
  img.onload=()=>{
    if(destroyed)return;
    if(gl)initWebGL();else initCanvas2D();
    ready=true;resize();draw();root.dataset.ready='true';wake();
  };
  img.src=PAINTING_SRC;
  return {
    update(next){
      if(destroyed)return;options={...options,...next};
      if(values.includes(next.goal))setGoal(next.goal);
      if(typeof next.open==='boolean')setOpen(next.open);
      refresh();
    },
    destroy(){
      if(destroyed)return;destroyed=true;
      if(raf!==null)cancelAnimationFrame(raf);observer.disconnect();img.onload=null;img.src='';
      root.querySelectorAll('.starburst-svg').forEach(node=>node.getAnimations().forEach(animation=>animation.cancel()));
      if(gl){
        gpu.shaders.forEach(shader=>gl.deleteShader(shader));
        if(gpu.texture)gl.deleteTexture(gpu.texture);if(gpu.program)gl.deleteProgram(gpu.program);if(gpu.buffer)gl.deleteBuffer(gpu.buffer);
        gl.getExtension('WEBGL_lose_context')?.loseContext();
      }
      canvas.width=1;canvas.height=1;
    },
  };
}

export function mountGlassRippleOnboarding(target,options={}){
  const surface=createSurface(target,{"markup":"\r\n  <main class=\"stage\" id=\"glassRippleOnboarding\">\r\n    <section class=\"phone-card\" id=\"phoneCard\" aria-label=\"Finance onboarding screen\">\r\n      <canvas id=\"ripple-canvas\" aria-hidden=\"true\"></canvas>\r\n      <div class=\"vignette-layer\" aria-hidden=\"true\"></div>\r\n\r\n      <div class=\"ui-layer\" id=\"uiLayer\">\r\n        <div class=\"glass-panel\">\r\n          <p class=\"tagline\">\r\n            <span>Take control of your finances with</span>\r\n            <span>budgets that fit your needs and help</span>\r\n            <span>you reach your goals faster.</span>\r\n          </p>\r\n        </div>\r\n\r\n        <button class=\"starburst-anchor\" id=\"starburstBtn\" type=\"button\" aria-label=\"Trigger ripple pulse\">\r\n          <svg class=\"starburst-svg\" viewBox=\"0 0 64 64\" fill=\"none\" xmlns=\"http://www.w3.org/2000/svg\" aria-hidden=\"true\">\r\n            <g stroke=\"#FFFFFF\" stroke-width=\"4.2\" stroke-linecap=\"round\">\r\n              <line x1=\"32\" y1=\"7.5\"  x2=\"32\" y2=\"21.5\" transform=\"rotate(0 32 32)\" />\r\n              <line x1=\"32\" y1=\"7.5\"  x2=\"32\" y2=\"21.5\" transform=\"rotate(40 32 32)\" />\r\n              <line x1=\"32\" y1=\"7.5\"  x2=\"32\" y2=\"21.5\" transform=\"rotate(80 32 32)\" />\r\n              <line x1=\"32\" y1=\"7.5\"  x2=\"32\" y2=\"21.5\" transform=\"rotate(120 32 32)\" />\r\n              <line x1=\"32\" y1=\"7.5\"  x2=\"32\" y2=\"21.5\" transform=\"rotate(160 32 32)\" />\r\n              <line x1=\"32\" y1=\"7.5\"  x2=\"32\" y2=\"21.5\" transform=\"rotate(200 32 32)\" />\r\n              <line x1=\"32\" y1=\"7.5\"  x2=\"32\" y2=\"21.5\" transform=\"rotate(240 32 32)\" />\r\n              <line x1=\"32\" y1=\"7.5\"  x2=\"32\" y2=\"21.5\" transform=\"rotate(280 32 32)\" />\r\n              <line x1=\"32\" y1=\"7.5\"  x2=\"32\" y2=\"21.5\" transform=\"rotate(320 32 32)\" />\r\n            </g>\r\n          </svg>\r\n        </button>\r\n\r\n        <div class=\"cta-wrap\">\r\n          <button class=\"cta-button\" id=\"getStartedBtn\" type=\"button\">Get Started</button>\r\n        </div>\r\n      </div>\r\n\r\n      <div class=\"setup-sheet\" id=\"setupSheet\" role=\"group\" aria-label=\"Choose your focus\" inert aria-hidden=\"true\">\r\n        <div class=\"setup-card\">\r\n          <div class=\"setup-header\">\r\n            <h2 class=\"setup-title\">Choose your focus</h2>\r\n            <button class=\"setup-close\" id=\"closeSheetBtn\" type=\"button\" aria-label=\"Back to welcome\">&times;</button>\r\n          </div>\r\n          <p class=\"setup-subtitle\">Pick a starting budget goal to personalize your plan.</p>\r\n          <div class=\"goal-list\" id=\"goalList\" role=\"radiogroup\" aria-label=\"Budget goal\">\r\n            <button class=\"goal-option is-selected\" type=\"button\" role=\"radio\" data-goal=\"Monthly spending balance\">\r\n              <span>Monthly spending balance</span>\r\n              <span class=\"goal-check\" aria-hidden=\"true\">&#10003;</span>\r\n            </button>\r\n            <button class=\"goal-option\" type=\"button\" role=\"radio\" data-goal=\"Build an emergency fund\">\r\n              <span>Build an emergency fund</span>\r\n              <span class=\"goal-check\" aria-hidden=\"true\"></span>\r\n            </button>\r\n            <button class=\"goal-option\" type=\"button\" role=\"radio\" data-goal=\"Save for a milestone\">\r\n              <span>Save for a milestone</span>\r\n              <span class=\"goal-check\" aria-hidden=\"true\"></span>\r\n            </button>\r\n          </div>\r\n          <button class=\"setup-continue\" id=\"continueGoalBtn\" type=\"button\">Continue</button>\r\n          <p class=\"setup-status\" id=\"setupStatus\" role=\"status\" aria-live=\"polite\"></p>\r\n        </div>\r\n      </div>\r\n    </section>\r\n  </main>\r\n\r\n  ","css":"\r\n    :root {\r\n      --page-bg: #ffffff;\r\n      --card-aspect-w: 219;\r\n      --card-aspect-h: 460;\r\n      --card-radius: clamp(28px, calc(var(--motion-height,100dvh) * .052), 42px);\r\n      --glass-bg: rgba(24, 34, 24, 0.17);\r\n      --glass-border: rgba(255, 255, 255, 0.08);\r\n      --halo-bg: rgba(255, 255, 255, 0.14);\r\n      --text-primary: rgba(255, 255, 255, 0.94);\r\n      --btn-bg: #ffffff;\r\n      --btn-text: #181a18;\r\n      --ripple-cx: 50%;\r\n      --ripple-cy: 65.5%;\r\n    }\r\n\r\n    * {\r\n      box-sizing: border-box;\r\n      margin: 0;\r\n      padding: 0;\r\n      -webkit-font-smoothing: antialiased;\r\n      -moz-osx-font-smoothing: grayscale;\r\n    }\r\n\r\n    html, body {\r\n      width: 100%;\r\n      height: 100%;\r\n      background-color: var(--page-bg);\r\n      font-family: -apple-system, BlinkMacSystemFont, \"SF Pro Text\", \"Inter\", \"Segoe UI\", Roboto, Helvetica, Arial, sans-serif;\r\n      overflow: hidden;\r\n    }\r\n\r\n    .stage {\r\n      width: 100%;\r\n      height: 100%;\r\n      display: flex;\r\n      align-items: center;\r\n      justify-content: center;\r\n      padding: clamp(12px, calc(var(--motion-height,100dvh) * .03), 32px) 16px;\r\n      background: var(--page-bg);\r\n    }\r\n\r\n    .phone-card {\r\n      position: relative;\r\n      height: min(90vh, 780px);\r\n      width: auto;\r\n      aspect-ratio: 219 / 460;\r\n      max-width: min(92vw, 380px);\r\n      border-radius: var(--card-radius);\r\n      overflow: hidden;\r\n      background-color: #213022;\r\n      box-shadow:\r\n        0 20px 55px rgba(15, 24, 18, 0.10),\r\n        0 4px 14px rgba(15, 24, 18, 0.06);\r\n      isolation: isolate;\r\n      user-select: none;\r\n      -webkit-tap-highlight-color: transparent;\r\n      container-type: inline-size;\r\n    }\r\n\r\n    #ripple-canvas {\r\n      position: absolute;\r\n      inset: 0;\r\n      width: 100%;\r\n      height: 100%;\r\n      display: block;\r\n      z-index: 1;\r\n      cursor: pointer;\r\n    }\r\n\r\n    /* Subtle bottom vignette to match reference contrast over lower foliage */\r\n    .vignette-layer {\r\n      position: absolute;\r\n      inset: 0;\r\n      z-index: 2;\r\n      pointer-events: none;\r\n      background: linear-gradient(\r\n        to bottom,\r\n        rgba(0, 0, 0, 0.0) 0%,\r\n        rgba(0, 0, 0, 0.0) 56%,\r\n        rgba(14, 22, 14, 0.18) 80%,\r\n        rgba(12, 20, 12, 0.34) 100%\r\n      );\r\n    }\r\n\r\n    /* Foreground onboarding UI layer */\r\n    .ui-layer {\r\n      position: absolute;\r\n      inset: 0;\r\n      z-index: 3;\r\n      pointer-events: none;\r\n      transition: opacity 0.42s cubic-bezier(0.22, 1, 0.36, 1), transform 0.42s cubic-bezier(0.22, 1, 0.36, 1);\r\n    }\r\n\r\n    .ui-layer.is-hidden {\r\n      opacity: 0;\r\n      transform: translateY(-10px) scale(0.98);\r\n    }\r\n\r\n    /* Translucent frosted glass panel behind the description copy */\r\n    .glass-panel {\r\n      position: absolute;\r\n      left: 7.4%;\r\n      right: 7.4%;\r\n      top: 65.5%;\r\n      bottom: 11.4%;\r\n      border-radius: 9.5cqw;\r\n      background: var(--glass-bg);\r\n      backdrop-filter: blur(2.5px) saturate(1.04);\r\n      -webkit-backdrop-filter: blur(2.5px) saturate(1.04);\r\n      border: 1px solid var(--glass-border);\r\n      display: flex;\r\n      flex-direction: column;\r\n      align-items: center;\r\n      justify-content: flex-start;\r\n      padding: 15.5cqw 5.5cqw 5cqw;\r\n      text-align: center;\r\n    }\r\n\r\n    .tagline {\r\n      color: var(--text-primary);\r\n      font-size: 3.92cqw;\r\n      font-weight: 450;\r\n      line-height: 1.44;\r\n      letter-spacing: -0.012em;\r\n      text-shadow: 0 1px 6px rgba(0, 0, 0, 0.28);\r\n      max-width: 100%;\r\n    }\r\n\r\n    .tagline span {\r\n      display: block;\r\n      white-space: nowrap;\r\n    }\r\n\r\n    /* Circular translucent halo + 9-spoke starburst centered at (50%, 65.5%) */\r\n    .starburst-anchor {\r\n      position: absolute;\r\n      left: var(--ripple-cx);\r\n      top: var(--ripple-cy);\r\n      transform: translate(-50%, -50%);\r\n      width: 19.5cqw;\r\n      height: 19.5cqw;\r\n      border-radius: 50%;\r\n      border: none;\r\n      background: rgba(255, 255, 255, 0.13);\r\n      backdrop-filter: blur(2px);\r\n      -webkit-backdrop-filter: blur(2px);\r\n      display: flex;\r\n      align-items: center;\r\n      justify-content: center;\r\n      pointer-events: auto;\r\n      cursor: pointer;\r\n    }\r\n\r\n    .starburst-svg {\r\n      width: 66%;\r\n      height: 66%;\r\n      display: block;\r\n      filter: drop-shadow(0 1px 4px rgba(0, 0, 0, 0.25));\r\n      will-change: transform;\r\n      animation: starburst-spin 3s cubic-bezier(0.65, 0, 0.35, 1) infinite;\r\n    }\r\n\r\n    /* Matches observed kymograph: ~0.35s hold, ~1.6s smooth 360deg rotation, ~1.05s rest = 3.0s cycle */\r\n    @keyframes starburst-spin {\r\n      0%, 12% {\r\n        transform: rotate(0deg);\r\n      }\r\n      66%, 100% {\r\n        transform: rotate(360deg);\r\n      }\r\n    }\r\n\r\n    /* Primary CTA pill button */\r\n    .cta-wrap {\r\n      position: absolute;\r\n      left: 4.55%;\r\n      right: 4.55%;\r\n      bottom: 1.55%;\r\n      height: 7.95%;\r\n      pointer-events: auto;\r\n    }\r\n\r\n    .cta-button {\r\n      width: 100%;\r\n      height: 100%;\r\n      border: none;\r\n      border-radius: 9999px;\r\n      background-color: var(--btn-bg);\r\n      color: var(--btn-text);\r\n      font-family: inherit;\r\n      font-size: 3.72cqw;\r\n      font-weight: 600;\r\n      letter-spacing: -0.01em;\r\n      cursor: pointer;\r\n      display: flex;\r\n      align-items: center;\r\n      justify-content: center;\r\n      box-shadow: 0 4px 16px rgba(0, 0, 0, 0.18);\r\n      transition: transform 0.18s cubic-bezier(0.22, 1, 0.36, 1), background-color 0.18s ease, box-shadow 0.18s ease;\r\n    }\r\n\r\n    .cta-button:hover {\r\n      background-color: #f6f7f5;\r\n      box-shadow: 0 6px 20px rgba(0, 0, 0, 0.22);\r\n    }\r\n\r\n    .cta-button:active {\r\n      transform: scale(0.975);\r\n      background-color: #eceee9;\r\n    }\r\n\r\n    /* Interactive continuation sheet when clicking Get Started (hidden by default so initial screen is 100% faithful) */\r\n    .setup-sheet {\r\n      position: absolute;\r\n      inset: 0;\r\n      z-index: 4;\r\n      display: flex;\r\n      flex-direction: column;\r\n      justify-content: flex-end;\r\n      padding: 6cqw 4.8cqw 4.5cqw;\r\n      background: linear-gradient(to bottom, rgba(16, 26, 18, 0.10) 0%, rgba(16, 26, 18, 0.52) 100%);\r\n      opacity: 0;\r\n      pointer-events: none;\r\n      transform: translateY(18px);\r\n      transition: opacity 0.38s cubic-bezier(0.22, 1, 0.36, 1), transform 0.38s cubic-bezier(0.22, 1, 0.36, 1);\r\n    }\r\n\r\n    .setup-sheet.is-open {\r\n      opacity: 1;\r\n      pointer-events: auto;\r\n      transform: translateY(0);\r\n    }\r\n\r\n    .setup-card {\r\n      border-radius: 9cqw;\r\n      background: rgba(24, 32, 26, 0.72);\r\n      backdrop-filter: blur(18px) saturate(1.2);\r\n      -webkit-backdrop-filter: blur(18px) saturate(1.2);\r\n      border: 1px solid rgba(255, 255, 255, 0.16);\r\n      padding: 6.5cqw 5.5cqw 5.5cqw;\r\n      color: #ffffff;\r\n      box-shadow: 0 18px 40px rgba(0, 0, 0, 0.28);\r\n    }\r\n\r\n    .setup-header {\r\n      display: flex;\r\n      align-items: center;\r\n      justify-content: space-between;\r\n      margin-bottom: 4cqw;\r\n    }\r\n\r\n    .setup-title {\r\n      font-size: 4.8cqw;\r\n      font-weight: 600;\r\n      letter-spacing: -0.02em;\r\n    }\r\n\r\n    .setup-close {\r\n      width: 8cqw;\r\n      height: 8cqw;\r\n      border-radius: 50%;\r\n      border: 1px solid rgba(255, 255, 255, 0.18);\r\n      background: rgba(255, 255, 255, 0.10);\r\n      color: #ffffff;\r\n      font-size: 4.5cqw;\r\n      line-height: 1;\r\n      cursor: pointer;\r\n      display: flex;\r\n      align-items: center;\r\n      justify-content: center;\r\n      transition: background-color 0.16s ease;\r\n    }\r\n\r\n    .setup-close:hover {\r\n      background: rgba(255, 255, 255, 0.22);\r\n    }\r\n\r\n    .setup-subtitle {\r\n      font-size: 3.5cqw;\r\n      color: rgba(255, 255, 255, 0.76);\r\n      line-height: 1.45;\r\n      margin-bottom: 5cqw;\r\n    }\r\n\r\n    .goal-list {\r\n      display: flex;\r\n      flex-direction: column;\r\n      gap: 2.6cqw;\r\n      margin-bottom: 5.5cqw;\r\n    }\r\n\r\n    .goal-option {\r\n      width: 100%;\r\n      padding: 3.6cqw 4.2cqw;\r\n      border-radius: 4.5cqw;\r\n      border: 1px solid rgba(255, 255, 255, 0.14);\r\n      background: rgba(255, 255, 255, 0.08);\r\n      color: #ffffff;\r\n      font-family: inherit;\r\n      font-size: 3.7cqw;\r\n      font-weight: 500;\r\n      text-align: left;\r\n      display: flex;\r\n      align-items: center;\r\n      justify-content: space-between;\r\n      cursor: pointer;\r\n      transition: background-color 0.16s ease, border-color 0.16s ease;\r\n    }\r\n\r\n    .goal-option:hover {\r\n      background: rgba(255, 255, 255, 0.15);\r\n    }\r\n\r\n    .goal-option.is-selected {\r\n      background: rgba(255, 255, 255, 0.22);\r\n      border-color: rgba(255, 255, 255, 0.55);\r\n    }\r\n\r\n    .goal-check {\r\n      width: 4.6cqw;\r\n      height: 4.6cqw;\r\n      border-radius: 50%;\r\n      border: 1.5px solid rgba(255, 255, 255, 0.45);\r\n      display: inline-flex;\r\n      align-items: center;\r\n      justify-content: center;\r\n      font-size: 2.8cqw;\r\n    }\r\n\r\n    .goal-option.is-selected .goal-check {\r\n      background: #ffffff;\r\n      border-color: #ffffff;\r\n      color: #181a18;\r\n    }\r\n\r\n    .setup-continue {\r\n      width: 100%;\r\n      padding: 3.8cqw;\r\n      border-radius: 9999px;\r\n      border: none;\r\n      background: #ffffff;\r\n      color: #181a18;\r\n      font-family: inherit;\r\n      font-size: 3.9cqw;\r\n      font-weight: 600;\r\n      cursor: pointer;\r\n      transition: transform 0.15s ease, background-color 0.15s ease;\r\n    }\r\n\r\n    .setup-continue:active {\r\n      transform: scale(0.98);\r\n    }\r\n\r\n    .setup-status {\r\n      margin-top: 3cqw;\r\n      font-size: 3.3cqw;\r\n      text-align: center;\r\n      color: rgba(215, 240, 212, 0.92);\r\n      min-height: 4.5cqw;\r\n    }\r\n\r\n    @media (prefers-reduced-motion: reduce) {\r\n      .starburst-svg {\r\n        animation: none;\r\n      }\r\n    }\r\n  \r\n.stage {height:var(--motion-height,100dvh);position:relative;overflow:hidden;}\r\n.phone-card {height:var(--phone-h);width:var(--phone-w);max-width:none;flex:none;}\r\n.cta-wrap {height:max(7.95%,44px);}\r\n.goal-option,.setup-continue {min-height:44px;}\r\n.setup-close {min-width:44px;min-height:44px;}\r\n.starburst-anchor:focus-visible,.cta-button:focus-visible,.setup-close:focus-visible,.goal-option:focus-visible,.setup-continue:focus-visible {outline:2px solid white;outline-offset:3px;box-shadow:0 0 0 5px #253929;}\r\n.stage[data-reduced=true] *, .stage[data-reduced=true] *::before {transition-duration:0s!important;}\r\n.stage[data-reduced=true] .starburst-svg {animation:none!important;}\r\n.stage[data-reduced=false] .starburst-svg {animation:starburst-spin 3s cubic-bezier(.65,0,.35,1) infinite;}\r\n.stage[data-paused=true] .starburst-svg {animation-play-state:paused;}\r\n","width":720,"height":780,"responsive":true},options);
  const onboarding=createGlassRippleOnboarding(surface,options);
  return {
    ...surface.controller,
    update(next){surface.controller.update(next);onboarding.update(next);},
    destroy(){onboarding.destroy();surface.controller.destroy();},
  };
}
