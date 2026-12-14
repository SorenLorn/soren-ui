import { createSurface } from '../../_shared/motion-runtime';
/* Adapted from the supplied Aqib portfolio demo, credited to @MAQIB135. */
function runRetroComputerCord({
  document, on, rect, point, reduced, requestAnimationFrame, cancelAnimationFrame,
  setTimeout, clearTimeout, ResizeObserver,
}) {

  /* =====================================================================
     1. LOOPING HANDWRITTEN SVG SIGNATURE ("Hey, I'm Aqib")
     ===================================================================== */
  const hwBtn = document.getElementById('handwriting-btn');
  const hwStrokes = Array.from(document.querySelectorAll('.hw-stroke'));
  let hwTimers = [];

  function clearHwTimers() {
    hwTimers.forEach(clearTimeout);
    hwTimers = [];
  }

  function runHandwritingLoop() {
    clearHwTimers();
    if (reduced()) {
      hwStrokes.forEach(p => { p.style.cssText = "transition:none;opacity:1;stroke-dashoffset:0"; });
      return;
    }

    // Reset strokes to hidden immediately
    hwStrokes.forEach((p) => {
      const len = p.getTotalLength();
      p.style.transition = 'none';
      p.style.opacity = '1';
      p.style.strokeDasharray = `${len + 1}`;
      p.style.strokeDashoffset = `${len + 1}`;
    });

    // Force layout reflow
    void hwBtn.offsetWidth;

    let cursorMs = 120;
    hwStrokes.forEach((p) => {
      const len = p.getTotalLength();
      // Natural pen speed proportional to stroke length
      const dur = Math.max(85, Math.min(270, len * 6.8));
      const t = setTimeout(() => {
        p.style.transition = `stroke-dashoffset ${dur}ms cubic-bezier(0.32, 0.04, 0.28, 1)`;
        p.style.strokeDashoffset = '0';
      }, cursorMs);
      hwTimers.push(t);
      cursorMs += dur * 0.78;
    });

    // Hold completed signature, then fade out gently and restart
    const holdEnd = cursorMs + 4200;
    hwTimers.push(
      setTimeout(() => {
        hwStrokes.forEach((p) => {
          p.style.transition = 'opacity 420ms ease';
          p.style.opacity = '0';
        });
      }, holdEnd)
    );

    hwTimers.push(
      setTimeout(() => {
        runHandwritingLoop();
      }, holdEnd + 650)
    );
  }

  on(hwBtn, 'click', runHandwritingLoop);

  /* =====================================================================
     2. FLOATING HOVER PREVIEW CARDS ("product" & "web") — SILKY INERTIA
     ===================================================================== */
  const previewMap = {
    product: {
      el: document.getElementById('preview-product'),
      baseTilt: -2.4
    },
    web: {
      el: document.getElementById('preview-web'),
      baseTilt: -1.2
    }
  };

  let activePreviewKey = null;
  let renderingPreviewKey = null;
  let hidePreviewTimer = null;

  let triggerCenterX = 0;
  let targetCardX = 0;
  let targetCardY = 0;
  let curCardX = 0;
  let curCardY = 0;
  let smoothVx = 0;

  // Velvety critically-damped spring tilt driven by smoothed horizontal inertia
  let curCardRot = 0;
  let cardRotVel = 0;
  let baseCardRot = 0;
  let curCardScale = 0.9;
  let targetCardScale = 0.9;

  function openPreview(key, triggerEl, clientX) {
    const info = previewMap[key];
    if (!info) return;
    clearTimeout(hidePreviewTimer);

    const bounds = rect(triggerEl);
    triggerCenterX = bounds.left + bounds.width / 2;
    const offsetX = typeof clientX === 'number' ? (clientX - triggerCenterX) * 0.65 : 0;

    targetCardX = clampCardX(info.el, triggerCenterX + offsetX);
    targetCardY = bounds.top - 14;
    baseCardRot = info.baseTilt + offsetX * 0.08;
    targetCardScale = 1;

    if (activePreviewKey !== key) {
      Object.keys(previewMap).forEach((k) => {
        if (k !== key) previewMap[k].el.classList.remove('is-open');
      });
      curCardX = targetCardX;
      curCardY = targetCardY + 10;
      smoothVx = 0;
      curCardRot = baseCardRot;
      cardRotVel = 0;
      curCardScale = 0.9;
      activePreviewKey = key;
      renderingPreviewKey = key;
    }
    info.el.classList.add('is-open');
    requestPaint();
  }

  function clampCardX(card, x) {
    const margin = card.offsetWidth / 2 + 8;
    return Math.max(margin, Math.min(document.body.clientWidth - margin, x));
  }

  function closePreview(key) {
    if (activePreviewKey === key) {
      previewMap[key].el.classList.remove('is-open');
      targetCardScale = 0.92;
      requestPaint();
      activePreviewKey = null;
      clearTimeout(hidePreviewTimer);
      hidePreviewTimer = setTimeout(() => {
        if (!activePreviewKey) renderingPreviewKey = null;
      }, 260);
    }
  }

  document.querySelectorAll('.specialty-trigger').forEach((trigger) => {
    const key = trigger.dataset.preview;

    on(trigger, 'pointerenter', (e) => {
      if (e.pointerType === 'touch') return;
      trigger.classList.add('is-active');
      openPreview(key, trigger, point(e).x);
    });

    on(trigger, 'pointermove', (e) => {
      if (activePreviewKey === key) {
        const bounds = rect(trigger);
        triggerCenterX = bounds.left + bounds.width / 2;
        const dx = (point(e).x - triggerCenterX) * 0.65;
        targetCardX = clampCardX(previewMap[key].el, triggerCenterX + dx);
        targetCardY = bounds.top - 14;
        baseCardRot = previewMap[key].baseTilt + dx * 0.08;
        requestPaint();
      }
    });

    on(trigger, 'pointerleave', (e) => {
      if (e.pointerType === 'touch' || document.activeElement === trigger) return;
      trigger.classList.remove('is-active');
      closePreview(key);
    });

    on(trigger, 'focus', () => {
      if (!trigger.matches(':focus-visible')) return;
      trigger.classList.add('is-active');
      openPreview(key, trigger);
    });

    on(trigger, 'blur', () => {
      trigger.classList.remove('is-active');
      closePreview(key);
    });

    // Support tap toggle on touch devices
    on(trigger, 'click', (e) => {
      if (e.pointerType === 'mouse') return;
      if (activePreviewKey === key) {
        trigger.classList.remove('is-active');
        closePreview(key);
      } else {
        document.querySelectorAll('.specialty-trigger').forEach((el) => el.classList.remove('is-active'));
        trigger.classList.add('is-active');
        openPreview(key, trigger);
      }
    });
  });

  /* =====================================================================
     3. SOCIAL ICONS & EMAIL COPY TOOLTIP ("Click to copy" -> "Copied")
     ===================================================================== */
  const emailItem = document.getElementById('email-item');
  const emailBtn = document.getElementById('email-btn');
  const copyTooltip = document.getElementById('copy-tooltip');
  const microToast = document.getElementById('micro-toast');
  const DEMO_EMAIL = 'aqib@example.com';

  let copiedTimer = null;
  let isEmailHovered = false;
  let toastTimer = null;

  function showToast(msg) {
    microToast.textContent = msg;
    microToast.classList.add('is-visible');
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => {
      microToast.classList.remove('is-visible');
    }, 1800);
  }

  async function copyToClipboard(text) {
    try {
      if (navigator.clipboard) {
        await navigator.clipboard.writeText(text);
        return true;
      }
    } catch {
      // Opaque preview frames may only support the selection-based fallback.
    }
    if (!emailBtn.isConnected) return false;
    const previous = document.activeElement;
    const input = document.createElement('textarea');
    input.value = text;
    input.style.cssText = 'position:absolute;opacity:0;pointer-events:none';
    emailItem.appendChild(input);
    input.select();
    try {
      return document.execCommand('copy');
    } catch {
      return false;
    } finally {
      input.remove();
      previous?.focus({ preventScroll: true });
    }
  }

  on(emailItem, 'pointerenter', () => {
    isEmailHovered = true;
    emailItem.classList.add('show-tooltip');
  });

  on(emailItem, 'pointerleave', () => {
    isEmailHovered = false;
    if (!copiedTimer) {
      emailItem.classList.remove('show-tooltip');
    }
  });

  on(emailBtn, 'focus', () => {
    emailItem.classList.add('show-tooltip');
  });

  on(emailBtn, 'blur', () => {
    if (!copiedTimer) emailItem.classList.remove('show-tooltip');
  });

  on(emailBtn, 'click', async () => {
    const copied = await copyToClipboard(DEMO_EMAIL);
    if (!emailBtn.isConnected) return;
    copyTooltip.textContent = copied ? 'Copied' : 'Copy unavailable';
    copyTooltip.classList.toggle('is-copied', copied);
    emailItem.classList.add('show-tooltip');

    clearTimeout(copiedTimer);
    copiedTimer = setTimeout(() => {
      copiedTimer = null;
      copyTooltip.classList.remove('is-copied');
      if (!isEmailHovered) {
        emailItem.classList.remove('show-tooltip');
        setTimeout(() => {
          copyTooltip.textContent = 'Click to copy';
        }, 180);
      } else {
        copyTooltip.textContent = 'Click to copy';
      }
    }, 1850);
  });

  document.querySelectorAll('.social-btn[data-social]').forEach((btn) => {
    on(btn, 'click', () => {
      showToast(`External link: ${btn.dataset.social}`);
    });
  });

  /* =====================================================================
     4. MACINTOSH 128K: CRT TINT CYCLE, OUTLET POWER, DRAG & PHYSICS CORD
     ===================================================================== */
  const macWrapper = document.getElementById('mac-wrapper');
  const macBody = document.getElementById('mac-body');
  const crtScreen = document.getElementById('mac-crt-screen');
  const crtFlash = document.getElementById('mac-crt-flash');
  const wallOutlet = document.getElementById('wall-outlet');
  const reconnectBtn = document.getElementById('reconnect-btn');

  const cordConnected = document.getElementById('cord-connected');
  const cordOutletTail = document.getElementById('cord-outlet-tail');
  const cordMacTail = document.getElementById('cord-mac-tail');

  const TINTS = ['cyan', 'green', 'amber', 'mono'];
  let tintIndex = 0;

  // State
  let isPoweredOn = true;
  let isPluggedIn = true;
  let dragPointer = null;
  let isReturningHome = false;
  let powerOnTimer = null;

  // Mac translation relative to home (0, 0)
  let macX = 0;
  let macY = 0;
  let macVx = 0;
  let macVy = 0;

  // Drag tracking
  let dragStartPtrX = 0;
  let dragStartPtrY = 0;
  let dragStartMacX = 0;
  let dragStartMacY = 0;
  let dragMovedDist = 0;

  // Dangling cord pendulum physics (angle & angular velocity)
  let outletAngle = 0;
  let outletAngVel = 0;
  let macTailAngle = 0;
  let macTailAngVel = 0;
  let lastMacX = 0;

  // Connected cord sag spring
  let cordSag = 22;
  let cordSagVel = 0;

  const UNPLUG_DISTANCE = 175;

  function triggerCrtFlash(type) {
    crtFlash.classList.remove('play-off', 'play-on');
    void crtFlash.offsetWidth;
    crtFlash.classList.add(type === 'off' ? 'play-off' : 'play-on');
  }

  function setPower(on) {
    if (isPoweredOn === on) return;
    isPoweredOn = on;
    wallOutlet.setAttribute('aria-pressed', String(on));
    if (on) {
      crtScreen.classList.remove('is-off');
      wallOutlet.classList.remove('is-off');
      triggerCrtFlash('on');
    } else {
      crtScreen.classList.add('is-off');
      wallOutlet.classList.add('is-off');
      triggerCrtFlash('off');
    }
  }

  function cycleScreenTint() {
    if (!isPoweredOn || !isPluggedIn) return;
    tintIndex = (tintIndex + 1) % TINTS.length;
    crtScreen.setAttribute('data-tint', TINTS[tintIndex]);
    crtScreen.classList.remove('is-glitching');
    void crtScreen.offsetWidth;
    crtScreen.classList.add('is-glitching');
  }

  function unplugMac() {
    if (!isPluggedIn) return;
    clearTimeout(powerOnTimer);
    isPluggedIn = false;
    setPower(false);
    wallOutlet.classList.add('is-unplugged');
    wallOutlet.setAttribute('aria-label', 'Reconnect power');
    reconnectBtn.tabIndex = 0;
    reconnectBtn.classList.add('is-visible');

    // Kick pendulum physics for the snapped cord tails
    outletAngle = macX < 0 ? -0.42 : 0.42;
    outletAngVel = macX < 0 ? 0.04 : -0.04;
    macTailAngle = macX < 0 ? 0.48 : -0.48;
    macTailAngVel = 0;

    cordConnected.style.display = 'none';
    cordOutletTail.style.display = 'block';
    cordMacTail.style.display = 'block';
  }

  function reconnectMac() {
    if (isPluggedIn || isReturningHome) return;
    reconnectBtn.classList.remove('is-visible');
    reconnectBtn.tabIndex = -1;
    isReturningHome = true;
    requestPaint();
  }

  // Click on wall outlet: toggle power if plugged in, or reconnect if unplugged
  on(wallOutlet, 'click', () => {
    if (!isPluggedIn) {
      reconnectMac();
      return;
    }
    clearTimeout(powerOnTimer);
    setPower(!isPoweredOn);
  });

  // Some touch browsers suppress the click immediately after a captured drag.
  on(reconnectBtn, 'pointerup', (e) => {
    if (e.pointerType !== 'touch' || !e.isPrimary) return;
    const { x, y } = point(e);
    const { left, right, top, height } = rect(reconnectBtn);
    if (x >= left && x <= right && y >= top && y <= top + height) reconnectMac();
  });
  on(reconnectBtn, 'click', (e) => {
    e.stopPropagation();
    reconnectMac();
  });

  // Drag & click on Macintosh
  on(macWrapper, 'pointerdown', (e) => {
    if (e.button !== 0 || dragPointer !== null || reconnectBtn.contains(e.target)) return;
    e.preventDefault();
    dragPointer = e.pointerId;
    isReturningHome = false;
    dragMovedDist = 0;
    dragStartPtrX = point(e).x;
    dragStartPtrY = point(e).y;
    dragStartMacX = macX;
    dragStartMacY = macY;
    macWrapper.classList.add('is-pressing');
    if (e.isTrusted) macWrapper.setPointerCapture(e.pointerId);
    requestPaint();
  });

  on(macWrapper, 'pointermove', (e) => {
    if (dragPointer !== e.pointerId) return;
    const dx = point(e).x - dragStartPtrX;
    const dy = point(e).y - dragStartPtrY;
    dragMovedDist = Math.hypot(dx, dy);

    if (dragMovedDist > 5) {
      macWrapper.classList.remove('is-pressing');
      macWrapper.classList.add('is-dragging');
      macX = dragStartMacX + dx;
      macY = dragStartMacY + dy;

      // Keep within generous viewport bounds
      const home = rect(macWrapper.parentElement);
      const bounds = rect(document.body);
      const maxShiftX = Math.max(225, bounds.width * 0.42);
      const minX = Math.max(-maxShiftX, 36 - home.left - macWrapper.offsetWidth);
      const maxX = Math.min(maxShiftX, bounds.width - home.left - 36);
      macX = Math.max(minX, Math.min(maxX, macX));
      macY = Math.max(-70, Math.min(220, bounds.height - (home.top - bounds.top) - 56, macY));

      // Check cord unplug distance
      if (isPluggedIn) {
        const stretchDist = Math.hypot(macX, macY);
        if (stretchDist > UNPLUG_DISTANCE) {
          unplugMac();
        }
      }
      requestPaint();
    }
  });

  function endDrag(e) {
    if (dragPointer !== e.pointerId) return;
    dragPointer = null;
    macWrapper.classList.remove('is-dragging', 'is-pressing');
    if (macWrapper.hasPointerCapture(e.pointerId)) {
      macWrapper.releasePointerCapture(e.pointerId);
    }

    if (e.type === 'pointerup' && dragMovedDist <= 5) {
      // Short tap/click on Mac screen cycles CRT phosphor tint
      cycleScreenTint();
    } else if (isPluggedIn) {
      // Still plugged in when released -> spring gently back to desk spot
      isReturningHome = true;
    } else if (!isReturningHome) {
      reconnectBtn.classList.add('is-visible');
      reconnectBtn.tabIndex = 0;
    }
    requestPaint();
  }

  on(macWrapper, 'pointerup', endDrag);
  on(macWrapper, 'pointercancel', endDrag);
  on(macWrapper, 'lostpointercapture', endDrag);

  // Keyboard accessibility on Mac
  on(macBody, 'keydown', (e) => {
    if (!e.repeat && (e.key === 'Enter' || e.key === ' ')) {
      e.preventDefault();
      if (!isPluggedIn) {
        reconnectMac();
      } else {
        cycleScreenTint();
      }
    }
  });

  /* =====================================================================
     5. MASTER 60FPS PHYSICS & ANIMATION LOOP (CORD + SPRING + PREVIEW CARD)
     ===================================================================== */
  let lastFrameTime = performance.now();
  let pendingFrame = 0;
  let animateUntil = 0;

  function requestPaint() {
    if (reduced()) {
      cancelAnimationFrame(pendingFrame);
      renderFrame(performance.now());
      return;
    }
    animateUntil = performance.now() + 700;
    if (!pendingFrame) pendingFrame = requestAnimationFrame(renderFrame);
  }

  function renderFrame(now) {
    pendingFrame = 0;
    const still = reduced();
    const dt = Math.min(0.032, Math.max(0.004, (now - lastFrameTime) / 1000));
    lastFrameTime = now;
    // A. Spring return-to-home animation for Mac
    if (isReturningHome && dragPointer === null) {
      const stiffness = 0.14;
      const damping = 0.76;
      macVx = (macVx + (0 - macX) * stiffness) * damping;
      macVy = (macVy + (0 - macY) * stiffness) * damping;
      macX += macVx;
      macY += macVy;

      if (still || Math.hypot(macX, macY) < 0.6 && Math.hypot(macVx, macVy) < 0.25) {
        macX = 0;
        macY = 0;
        macVx = 0;
        macVy = 0;
        isReturningHome = false;

        if (!isPluggedIn) {
          isPluggedIn = true;
          wallOutlet.classList.remove('is-unplugged');
          wallOutlet.setAttribute('aria-label', 'Toggle Macintosh power');
          cordConnected.style.display = 'block';
          cordOutletTail.style.display = 'none';
          cordMacTail.style.display = 'none';
          cordSag = 32; // soft bounce on reattach
          cordSagVel = -2.2;
          if (still) setPower(true);
          else powerOnTimer = setTimeout(() => {
            if (isPluggedIn) setPower(true);
          }, 220);
        }
      }
    }

    macWrapper.style.transform = `translate3d(${macX.toFixed(2)}px, ${macY.toFixed(2)}px, 0)`;

    // B. Update Power Cord Geometry
    const macRect = rect(macWrapper);
    const outletRect = rect(wallOutlet);

    // Right rear port on Mac chassis
    const portX = macRect.right - 2;
    const portY = macRect.top + macRect.height * 0.52;

    // Center of wall outlet socket
    const plugX = outletRect.left + outletRect.width / 2;
    const plugY = outletRect.top + outletRect.height / 2 + 2;

    if (isPluggedIn) {
      const dist = Math.hypot(plugX - portX, plugY - portY);
      // Target sag decreases as cord pulls taut
      const slackRatio = Math.max(0, 1 - dist / 260);
      const targetSag = 5 + slackRatio * 24;
      cordSagVel = (cordSagVel + (targetSag - cordSag) * 0.18) * 0.78;
      cordSag = still ? targetSag : cordSag + cordSagVel;

      const midX = (portX + plugX) / 2;
      const midY = Math.max(portY, plugY) + cordSag;

      cordConnected.setAttribute(
        'd',
        `M ${portX.toFixed(1)} ${portY.toFixed(1)} Q ${midX.toFixed(1)} ${midY.toFixed(1)} ${plugX.toFixed(1)} ${plugY.toFixed(1)}`
      );
    } else {
      // Dangling outlet cord pendulum
      outletAngVel = (outletAngVel - outletAngle * 0.055) * 0.92;
      outletAngle = still ? 0 : outletAngle + outletAngVel;
      const oLen = 84;
      const oEndX = plugX + Math.sin(outletAngle) * oLen;
      const oEndY = plugY + Math.cos(outletAngle) * oLen;
      const oCtrlX = plugX + Math.sin(outletAngle * 0.5) * (oLen * 0.5);
      const oCtrlY = plugY + oLen * 0.52;
      cordOutletTail.setAttribute(
        'd',
        `M ${plugX.toFixed(1)} ${plugY.toFixed(1)} Q ${oCtrlX.toFixed(1)} ${oCtrlY.toFixed(1)} ${oEndX.toFixed(1)} ${oEndY.toFixed(1)}`
      );

      // Dangling Mac cord tail pendulum (reacts to horizontal drag velocity)
      const macDx = macX - lastMacX;
      macTailAngVel = (macTailAngVel - macTailAngle * 0.06 - macDx * 0.008) * 0.9;
      macTailAngle = still ? 0 : Math.max(-0.9, Math.min(0.9, macTailAngle + macTailAngVel));
      const mLen = 78;
      const mEndX = portX + Math.sin(macTailAngle) * mLen;
      const mEndY = portY + Math.cos(macTailAngle) * mLen;
      const mCtrlX = portX + Math.sin(macTailAngle * 0.55) * (mLen * 0.5);
      const mCtrlY = portY + mLen * 0.52;
      cordMacTail.setAttribute(
        'd',
        `M ${portX.toFixed(1)} ${portY.toFixed(1)} Q ${mCtrlX.toFixed(1)} ${mCtrlY.toFixed(1)} ${mEndX.toFixed(1)} ${mEndY.toFixed(1)}`
      );
    }

    lastMacX = macX;

    // C. Silky Inertia Sway for Floating Preview Card (zero jitter, frame-rate independent)
    if (renderingPreviewKey) {
      const prevX = curCardX;
      const posAlpha = still ? 1 : 1 - Math.exp(-13 * dt);
      curCardX += (targetCardX - curCardX) * posAlpha;
      curCardY += (targetCardY - curCardY) * posAlpha;

      // Smooth horizontal velocity (px/s) from already-smoothed position
      const instVx = (curCardX - prevX) / dt;
      smoothVx += (instVx - smoothVx) * (1 - Math.exp(-10 * dt));

      // Target tilt glides gently with horizontal inertia (like a weighted cup)
      const inertiaTilt = Math.max(-10, Math.min(10, smoothVx * 0.038));
      const targetRot = baseCardRot + inertiaTilt;

      // Soft, well-damped angular spring (smooth sway & gentle settle, no jitter)
      const rotAcc = (targetRot - curCardRot) * 120 - cardRotVel * 16.5;
      cardRotVel += rotAcc * dt;
      curCardRot = still ? baseCardRot : curCardRot + cardRotVel * dt;

      // Smooth scale ease
      curCardScale += (targetCardScale - curCardScale) * (still ? 1 : 1 - Math.exp(-16 * dt));

      const cardEl = previewMap[renderingPreviewKey].el;
      cardEl.style.transform = `translate3d(${curCardX.toFixed(2)}px, ${curCardY.toFixed(2)}px, 0) translate(-50%, -100%) scale(${curCardScale.toFixed(3)}) rotate(${curCardRot.toFixed(2)}deg)`;
    }

    if (!still && (isReturningHome || now < animateUntil)) {
      pendingFrame = requestAnimationFrame(renderFrame);
    }
  }

  const resize = new ResizeObserver(requestPaint);
  resize.observe(document.body);
  if (!document.documentElement.hasAttribute('data-leibox-motion-preview')) runHandwritingLoop();
  renderFrame(performance.now());
  let reducedBefore = reduced();
  return () => {
    if (reducedBefore !== reduced()) {
      reducedBefore = reduced();
      runHandwritingLoop();
    }
    requestPaint();
  };
}

export function mountRetroComputerCord(target, options = {}) {
  const scope = createSurface(target, {"markup":"\r\n  <!-- Full-viewport SVG overlay for the live physics power cord -->\r\n  <svg id=\"cord-layer\" aria-hidden=\"true\">\r\n    <path id=\"cord-connected\" fill=\"none\" stroke=\"#c0c0c0\" stroke-width=\"1.2\" stroke-linecap=\"round\" />\r\n    <path id=\"cord-outlet-tail\" fill=\"none\" stroke=\"#c0c0c0\" stroke-width=\"1.2\" stroke-linecap=\"round\" style=\"display:none;\" />\r\n    <path id=\"cord-mac-tail\" fill=\"none\" stroke=\"#c0c0c0\" stroke-width=\"1.2\" stroke-linecap=\"round\" style=\"display:none;\" />\r\n  </svg>\r\n\r\n  <!-- Floating Hover Preview Cards -->\r\n  <div id=\"preview-product\" class=\"preview-card\" aria-hidden=\"true\">\r\n    <img src=\"/media/inline/a05801c824c2.png\" alt=\"Product design preview\" />\r\n  </div>\r\n  <div id=\"preview-web\" class=\"preview-card\" aria-hidden=\"true\">\r\n    <img src=\"/media/inline/b11b42a587ba.png\" alt=\"Web design preview\" />\r\n  </div>\r\n\r\n  <main class=\"page-shell\">\r\n    <section class=\"portfolio-column\" aria-label=\"Aqib Portfolio Intro\">\r\n      <!-- Interactive Macintosh + Wall Outlet Stage -->\r\n      <div class=\"hero-stage\" id=\"hero-stage\">\r\n        <div class=\"mac-wrapper\" id=\"mac-wrapper\">\r\n          <button type=\"button\" class=\"reconnect-btn\" id=\"reconnect-btn\" tabindex=\"-1\">Reconnect</button>\r\n          <div class=\"mac-body\" id=\"mac-body\" role=\"button\" tabindex=\"0\" aria-label=\"Macintosh 128K. Click to change screen tint, or drag away to unplug.\">\r\n            <img class=\"mac-chassis-img\" src=\"/media/inline/6ca454a1d2dc.png\" alt=\"Macintosh 128K\" draggable=\"false\" />\r\n            <div class=\"mac-crt-bezel\">\r\n              <div class=\"mac-crt-screen\" id=\"mac-crt-screen\" data-tint=\"cyan\">\r\n                <img class=\"mac-crt-img\" src=\"/media/inline/2b66dc8184b0.png\" alt=\"Aqib portrait on CRT display\" draggable=\"false\" />\r\n                <div class=\"mac-crt-scanlines\"></div>\r\n              <div class=\"mac-crt-flash\" id=\"mac-crt-flash\"></div>\r\n              </div>\r\n            </div>\r\n          </div>\r\n        </div>\r\n\r\n        <button type=\"button\" class=\"wall-outlet\" id=\"wall-outlet\" aria-pressed=\"true\" aria-label=\"Toggle Macintosh power\" title=\"Click to toggle power\">\r\n          <span class=\"outlet-socket\"></span>\r\n        </button>\r\n      </div>\r\n\r\n      <!-- Looping Handwritten SVG Signature -->\r\n      <div class=\"greeting-wrap\">\r\n        <button type=\"button\" class=\"handwriting-btn\" id=\"handwriting-btn\" aria-label=\"Hey, I'm Aqib (click to replay handwriting)\">\r\n          <svg class=\"handwriting-svg\" viewBox=\"0 0 132 34\" xmlns=\"http://www.w3.org/2000/svg\">\r\n            <!-- H -->\r\n            <path class=\"hw-stroke\" d=\"M 5 8 C 4.5 14, 3.2 21, 2.5 25.5\" />\r\n            <path class=\"hw-stroke\" d=\"M 14.5 7.5 C 13.8 14, 12.6 20.5, 11.8 25.5\" />\r\n            <path class=\"hw-stroke\" d=\"M 4 16.5 C 7.5 16, 11.2 15.5, 14 15.2\" />\r\n            <!-- e -->\r\n            <path class=\"hw-stroke\" d=\"M 16.5 20.2 C 19.5 19.5, 22.8 18, 22.5 16.2 C 22.2 14.8, 19.2 15.4, 17.6 17.8 C 16 20.4, 16.8 23.8, 20.4 23.5 C 22.3 23.3, 23.8 22.2, 24.8 21\" />\r\n            <!-- y -->\r\n            <path class=\"hw-stroke\" d=\"M 26.5 16.8 C 25.8 19.8, 26.2 22.8, 28.4 22.4 C 30.2 22, 31.8 19.2, 32.8 16.8 C 31.8 21.5, 30.2 27.2, 27.6 30.2 C 26.2 31.8, 24.6 31.2, 25.6 29.4\" />\r\n            <!-- , -->\r\n            <path class=\"hw-stroke\" d=\"M 35.6 23.4 C 35.2 25.2, 34.4 26.8, 33.4 27.8\" />\r\n            <!-- I -->\r\n            <path class=\"hw-stroke\" d=\"M 46.2 9.2 C 49 8.8, 52.5 8.5, 55.2 8.5\" />\r\n            <path class=\"hw-stroke\" d=\"M 51 9 C 50.2 14.2, 49.2 19.6, 48.2 24.4\" />\r\n            <path class=\"hw-stroke\" d=\"M 45.2 24.8 C 47.8 24.6, 50.8 24.3, 53.2 24.1\" />\r\n            <!-- ' -->\r\n            <path class=\"hw-stroke\" d=\"M 57.6 9.5 C 57.2 11.2, 56.6 12.6, 56 13.6\" />\r\n            <!-- m -->\r\n            <path class=\"hw-stroke\" d=\"M 59.5 23.5 C 60.2 20.2, 60.8 17.6, 61.5 16.4 C 62.6 15.8, 63.8 16.5, 63.8 19.2 L 63.2 23.4 C 64.2 19.6, 65.8 16.6, 67.6 16.5 C 69 16.4, 69.6 18.2, 69.2 20.8 L 68.7 23.6 C 69.8 19.8, 71.4 16.8, 73.2 16.8 C 74.6 16.8, 75 18.6, 74.6 21.5 C 74.4 22.8, 75.2 23.5, 76.6 23\" />\r\n            <!-- A -->\r\n            <path class=\"hw-stroke\" d=\"M 85.4 24.8 C 87.8 18.4, 90.6 12.2, 93.2 8.2 C 94.2 12.8, 95 18.8, 95.8 24.6\" />\r\n            <path class=\"hw-stroke\" d=\"M 87.6 18.8 C 90.6 18.3, 93.8 17.8, 96.4 17.6\" />\r\n            <!-- q -->\r\n            <path class=\"hw-stroke\" d=\"M 105.6 17.2 C 103.8 15.4, 100.4 16.4, 99.6 19.6 C 98.9 22.4, 100.8 24, 103 23.2 C 104.4 22.6, 105.4 20.6, 106.2 17.6 C 105.2 22.4, 104 27.6, 103.2 31.2\" />\r\n            <!-- i -->\r\n            <path class=\"hw-stroke\" d=\"M 110.6 17.4 C 110 19.8, 109.6 22.2, 110.4 23.6 C 111 24.2, 112 23.6, 112.8 22.4\" />\r\n            <path class=\"hw-stroke\" d=\"M 111.4 12.6 L 111.7 13.1\" />\r\n            <!-- b -->\r\n            <path class=\"hw-stroke\" d=\"M 118.2 8.2 C 117.2 13.6, 116 19.2, 115.2 24 C 116.8 19.8, 119.2 17.2, 121.4 17.4 C 123.4 17.6, 123.6 20.4, 122 22.6 C 120.4 24.6, 117.4 24.8, 115.6 23.8\" />\r\n          </svg>\r\n        </button>\r\n      </div>\r\n\r\n      <!-- Bio Copy -->\r\n      <p class=\"bio-text\">\r\n        I’ve spent the past 4+ years designing SaaS products. I care about how they look, and how easily people can use them. I believe good design feels effortless, even when the product behind it isn’t.\r\n      </p>\r\n\r\n      <p class=\"bio-text\">\r\n        I specialize in\r\n        <button type=\"button\" class=\"specialty-trigger\" id=\"trigger-product\" data-preview=\"product\" aria-label=\"Preview product design work\">product</button>\r\n        and\r\n        <button type=\"button\" class=\"specialty-trigger\" id=\"trigger-web\" data-preview=\"web\" aria-label=\"Preview web design work\">web</button>\r\n        design.\r\n      </p>\r\n\r\n      <!-- Social Icons Row -->\r\n      <nav class=\"social-row\" aria-label=\"Social links and contact\">\r\n        <div class=\"social-item\">\r\n          <button type=\"button\" class=\"social-btn\" data-social=\"LinkedIn\" aria-label=\"LinkedIn\">\r\n            <svg viewBox=\"0 0 24 24\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"1.65\" stroke-linecap=\"round\" stroke-linejoin=\"round\">\r\n              <rect x=\"3\" y=\"3\" width=\"18\" height=\"18\" rx=\"4\" />\r\n              <line x1=\"8\" y1=\"11\" x2=\"8\" y2=\"16\" />\r\n              <line x1=\"8\" y1=\"8\" x2=\"8\" y2=\"8.05\" stroke-width=\"2\" />\r\n              <path d=\"M12 16v-5\" />\r\n              <path d=\"M16 16v-3a2 2 0 0 0-4 0\" />\r\n            </svg>\r\n          </button>\r\n        </div>\r\n\r\n        <span class=\"social-dot\" aria-hidden=\"true\">·</span>\r\n\r\n        <div class=\"social-item\">\r\n          <button type=\"button\" class=\"social-btn\" data-social=\"X (@MAQIB135)\" aria-label=\"X\">\r\n            <svg viewBox=\"0 0 24 24\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"1.55\" stroke-linecap=\"round\" stroke-linejoin=\"round\">\r\n              <path d=\"M4 4l6.8 9.2L4.2 20h2.4l5.4-5.9L16.3 20H20l-7.1-9.6L19.1 4h-2.4l-4.9 5.3L7.8 4H4z\" />\r\n            </svg>\r\n          </button>\r\n        </div>\r\n\r\n        <span class=\"social-dot\" aria-hidden=\"true\">·</span>\r\n\r\n        <div class=\"social-item\">\r\n          <button type=\"button\" class=\"social-btn social-dribbble\" data-social=\"Dribbble\" aria-label=\"Dribbble\">\r\n            <svg viewBox=\"0 0 24 24\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"1.65\" stroke-linecap=\"round\" stroke-linejoin=\"round\">\r\n              <defs>\r\n                <clipPath id=\"dribbble-clip\">\r\n                  <circle cx=\"12\" cy=\"12\" r=\"9\" />\r\n                </clipPath>\r\n              </defs>\r\n              <circle cx=\"12\" cy=\"12\" r=\"9\" />\r\n              <g clip-path=\"url(#dribbble-clip)\">\r\n                <path d=\"M8.4 3.1c4.1 5.4 6.3 10.1 7.8 17.7\" />\r\n                <path d=\"M3.1 11.1c6.1-.2 11.4-1.8 15.5-5.6\" />\r\n                <path d=\"M5.4 18.6c3.8-4.7 8.7-6.3 15.6-5.5\" />\r\n              </g>\r\n            </svg>\r\n          </button>\r\n        </div>\r\n\r\n        <span class=\"social-dot\" aria-hidden=\"true\">·</span>\r\n\r\n        <div class=\"social-item\" id=\"email-item\">\r\n          <span class=\"copy-tooltip\" id=\"copy-tooltip\" role=\"status\" aria-live=\"polite\">Click to copy</span>\r\n          <button type=\"button\" class=\"social-btn\" id=\"email-btn\" aria-label=\"Copy email address\">\r\n            <svg viewBox=\"0 0 24 24\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"1.65\" stroke-linecap=\"round\" stroke-linejoin=\"round\">\r\n              <rect x=\"3\" y=\"5\" width=\"18\" height=\"14\" rx=\"3\" />\r\n              <path d=\"M4.5 7l7.5 5.5L19.5 7\" />\r\n            </svg>\r\n          </button>\r\n        </div>\r\n      </nav>\r\n\r\n      <hr class=\"section-divider\" />\r\n    </section>\r\n  </main>\r\n\r\n  <div class=\"micro-toast\" id=\"micro-toast\" role=\"status\" aria-live=\"polite\"></div>\r\n\r\n  ","css":"/* Embedded Inter subset for a self-contained copyable component.\r\nCopyright 2020 The Inter Project Authors (https://github.com/rsms/inter)\r\n\r\nThis Font Software is licensed under the SIL Open Font License, Version 1.1.\r\nThis license is copied below, and is also available with a FAQ at:\r\nhttps://scripts.sil.org/OFL\r\n\r\n\r\n-----------------------------------------------------------\r\nSIL OPEN FONT LICENSE Version 1.1 - 26 February 2007\r\n-----------------------------------------------------------\r\n\r\nPREAMBLE\r\nThe goals of the Open Font License (OFL) are to stimulate worldwide\r\ndevelopment of collaborative font projects, to support the font creation\r\nefforts of academic and linguistic communities, and to provide a free and\r\nopen framework in which fonts may be shared and improved in partnership\r\nwith others.\r\n\r\nThe OFL allows the licensed fonts to be used, studied, modified and\r\nredistributed freely as long as they are not sold by themselves. The\r\nfonts, including any derivative works, can be bundled, embedded,\r\nredistributed and/or sold with any software provided that any reserved\r\nnames are not used by derivative works. The fonts and derivatives,\r\nhowever, cannot be released under any other type of license. The\r\nrequirement for fonts to remain under this license does not apply\r\nto any document created using the fonts or their derivatives.\r\n\r\nDEFINITIONS\r\n\"Font Software\" refers to the set of files released by the Copyright\r\nHolder(s) under this license and clearly marked as such. This may\r\ninclude source files, build scripts and documentation.\r\n\r\n\"Reserved Font Name\" refers to any names specified as such after the\r\ncopyright statement(s).\r\n\r\n\"Original Version\" refers to the collection of Font Software components as\r\ndistributed by the Copyright Holder(s).\r\n\r\n\"Modified Version\" refers to any derivative made by adding to, deleting,\r\nor substituting -- in part or in whole -- any of the components of the\r\nOriginal Version, by changing formats or by porting the Font Software to a\r\nnew environment.\r\n\r\n\"Author\" refers to any designer, engineer, programmer, technical\r\nwriter or other person who contributed to the Font Software.\r\n\r\nPERMISSION & CONDITIONS\r\nPermission is hereby granted, free of charge, to any person obtaining\r\na copy of the Font Software, to use, study, copy, merge, embed, modify,\r\nredistribute, and sell modified and unmodified copies of the Font\r\nSoftware, subject to the following conditions:\r\n\r\n1) Neither the Font Software nor any of its individual components,\r\nin Original or Modified Versions, may be sold by itself.\r\n\r\n2) Original or Modified Versions of the Font Software may be bundled,\r\nredistributed and/or sold with any software, provided that each copy\r\ncontains the above copyright notice and this license. These can be\r\nincluded either as stand-alone text files, human-readable headers or\r\nin the appropriate machine-readable metadata fields within text or\r\nbinary files as long as those fields can be easily viewed by the user.\r\n\r\n3) No Modified Version of the Font Software may use the Reserved Font\r\nName(s) unless explicit written permission is granted by the corresponding\r\nCopyright Holder. This restriction only applies to the primary font name as\r\npresented to the users.\r\n\r\n4) The name(s) of the Copyright Holder(s) or the Author(s) of the Font\r\nSoftware shall not be used to promote, endorse or advertise any\r\nModified Version, except to acknowledge the contribution(s) of the\r\nCopyright Holder(s) and the Author(s) or with their explicit written\r\npermission.\r\n\r\n5) The Font Software, modified or unmodified, in part or in whole,\r\nmust be distributed entirely under this license, and must not be\r\ndistributed under any other license. The requirement for fonts to\r\nremain under this license does not apply to any document created\r\nusing the Font Software.\r\n\r\nTERMINATION\r\nThis license becomes null and void if any of the above conditions are\r\nnot met.\r\n\r\nDISCLAIMER\r\nTHE FONT SOFTWARE IS PROVIDED \"AS IS\", WITHOUT WARRANTY OF ANY KIND,\r\nEXPRESS OR IMPLIED, INCLUDING BUT NOT LIMITED TO ANY WARRANTIES OF\r\nMERCHANTABILITY, FITNESS FOR A PARTICULAR PURPOSE AND NONINFRINGEMENT\r\nOF COPYRIGHT, PATENT, TRADEMARK, OR OTHER RIGHT. IN NO EVENT SHALL THE\r\nCOPYRIGHT HOLDER BE LIABLE FOR ANY CLAIM, DAMAGES OR OTHER LIABILITY,\r\nINCLUDING ANY GENERAL, SPECIAL, INDIRECT, INCIDENTAL, OR CONSEQUENTIAL\r\nDAMAGES, WHETHER IN AN ACTION OF CONTRACT, TORT OR OTHERWISE, ARISING\r\nFROM, OUT OF THE USE OR INABILITY TO USE THE FONT SOFTWARE OR FROM\r\nOTHER DEALINGS IN THE FONT SOFTWARE.\r\n\r\n*/\r\n@font-face { font-family: \"Inter\"; src: url(\"/media/inline/0ac5492f2c6d.woff\") format(\"woff\"); font-weight: 100 900; font-style: normal; font-display: swap; }\r\n\r\n    :root {\r\n      --bg: #f5f5f5;\r\n      --text-primary: #1f1f1f;\r\n      --text-muted: #666666;\r\n      --text-subtle: #8f8f8f;\r\n      --underline-dot: #8c8c8c;\r\n      --icon-color: #5c5c5c;\r\n      --icon-hover: #171717;\r\n      --dot-sep: #b8b8b8;\r\n      --divider: #e0e0e0;\r\n      --tooltip-bg: #4a4a4a;\r\n      --tooltip-text: #ffffff;\r\n      --pill-bg: #e7e7e7;\r\n      --pill-hover: #dcdcdc;\r\n      --cord-color: #c2c2c2;\r\n    }\r\n\r\n    *, *::before, *::after {\r\n      box-sizing: border-box;\r\n      margin: 0;\r\n      padding: 0;\r\n    }\r\n\r\n    html, body {\r\n      min-height: 100%;\r\n      background-color: var(--bg);\r\n      color: var(--text-primary);\r\n      font-family: 'Inter', -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif;\r\n      -webkit-font-smoothing: antialiased;\r\n      -moz-osx-font-smoothing: grayscale;\r\n      overflow-x: hidden;\r\n      user-select: none;\r\n    }\r\n\r\n    /* Full-viewport SVG layer for the physics power cord */\r\n    #cord-layer {\r\n      position: fixed;\r\n      inset: 0;\r\n      width: 100vw;\r\n      height: 100vh;\r\n      pointer-events: none;\r\n      z-index: 15;\r\n      overflow: visible;\r\n    }\r\n\r\n    .page-shell {\r\n      min-height: 100vh;\r\n      display: flex;\r\n      flex-direction: column;\r\n      align-items: center;\r\n      justify-content: flex-start;\r\n      padding: clamp(64px, 11vh, 118px) 24px 80px;\r\n    }\r\n\r\n    .portfolio-column {\r\n      width: 100%;\r\n      max-width: 536px;\r\n      position: relative;\r\n    }\r\n\r\n    /* ===================== HERO STAGE (MAC + OUTLET) ===================== */\r\n    .hero-stage {\r\n      position: relative;\r\n      height: 164px;\r\n      margin-bottom: 44px;\r\n      z-index: 20;\r\n    }\r\n\r\n    /* Wall Outlet */\r\n    .wall-outlet {\r\n      position: absolute;\r\n      left: 206px;\r\n      top: 46px;\r\n      width: 22px;\r\n      height: 27px;\r\n      background: #ffffff;\r\n      border: 1px solid #e1e1e1;\r\n      border-radius: 4px;\r\n      box-shadow: 0 1px 2px rgba(0, 0, 0, 0.04), inset 0 0.5px 0 rgba(255, 255, 255, 0.9);\r\n      display: flex;\r\n      align-items: center;\r\n      justify-content: center;\r\n      cursor: pointer;\r\n      padding: 0;\r\n      z-index: 10;\r\n      transition: transform 0.16s cubic-bezier(0.22, 1, 0.36, 1), border-color 0.18s ease, box-shadow 0.18s ease;\r\n      outline: none;\r\n    }\r\n\r\n    .wall-outlet:hover {\r\n      border-color: #c9c9c9;\r\n      box-shadow: 0 2px 5px rgba(0, 0, 0, 0.08);\r\n      transform: scale(1.06);\r\n    }\r\n\r\n    .wall-outlet:active {\r\n      transform: scale(0.94);\r\n    }\r\n\r\n    .wall-outlet:focus-visible {\r\n      box-shadow: 0 0 0 2px rgba(31, 31, 31, 0.25);\r\n    }\r\n\r\n    .outlet-socket {\r\n      width: 10px;\r\n      height: 11px;\r\n      border-radius: 2.5px 2.5px 4px 4px;\r\n      background: #9f9f9f;\r\n      position: relative;\r\n      transition: background-color 0.2s ease, transform 0.2s ease, opacity 0.2s ease;\r\n    }\r\n\r\n    /* Subtle prong slots when unplugged */\r\n    .wall-outlet.is-unplugged .outlet-socket {\r\n      background: #e4e4e4;\r\n      box-shadow: inset 0 1px 1.5px rgba(0, 0, 0, 0.16);\r\n    }\r\n\r\n    .wall-outlet.is-unplugged .outlet-socket::before,\r\n    .wall-outlet.is-unplugged .outlet-socket::after {\r\n      content: '';\r\n      position: absolute;\r\n      top: 2.5px;\r\n      width: 1.5px;\r\n      height: 4px;\r\n      background: #8e8e8e;\r\n      border-radius: 1px;\r\n    }\r\n\r\n    .wall-outlet.is-unplugged .outlet-socket::before {\r\n      left: 2.5px;\r\n    }\r\n\r\n    .wall-outlet.is-unplugged .outlet-socket::after {\r\n      right: 2.5px;\r\n    }\r\n\r\n    .wall-outlet.is-off:not(.is-unplugged) .outlet-socket {\r\n      background: #bcbcbc;\r\n      transform: scale(0.92);\r\n    }\r\n\r\n    /* Draggable Macintosh Container */\r\n    .mac-wrapper {\r\n      position: absolute;\r\n      left: 0;\r\n      top: 0;\r\n      width: 110px;\r\n      height: 145px;\r\n      z-index: 25;\r\n      touch-action: none;\r\n      will-change: transform;\r\n      cursor: grab;\r\n    }\r\n\r\n    .mac-wrapper.is-dragging {\r\n      cursor: grabbing;\r\n      z-index: 60;\r\n    }\r\n\r\n    .mac-body {\r\n      position: relative;\r\n      width: 110px;\r\n      height: 145px;\r\n      transition: transform 0.18s cubic-bezier(0.22, 1, 0.36, 1), filter 0.2s ease;\r\n      filter: drop-shadow(0 8px 10px rgba(0, 0, 0, 0.08));\r\n    }\r\n\r\n    .mac-wrapper.is-dragging .mac-body {\r\n      transform: scale(1.025);\r\n      filter: drop-shadow(0 16px 22px rgba(0, 0, 0, 0.14));\r\n    }\r\n\r\n    .mac-wrapper.is-pressing .mac-body {\r\n      transform: scale(0.98);\r\n    }\r\n\r\n    .mac-chassis-img {\r\n      width: 100%;\r\n      height: 100%;\r\n      object-fit: fill;\r\n      display: block;\r\n      pointer-events: none;\r\n      -webkit-user-drag: none;\r\n    }\r\n\r\n    /* Exact CRT viewport inside the Macintosh bezel */\r\n    .mac-crt-bezel {\r\n      position: absolute;\r\n      top: 12.80%;\r\n      left: 12.74%;\r\n      width: 73.57%;\r\n      height: 44.44%;\r\n      border-radius: 5px;\r\n      overflow: hidden;\r\n      background: #0c0d0e;\r\n      pointer-events: none;\r\n    }\r\n\r\n    .mac-crt-screen {\r\n      width: 100%;\r\n      height: 100%;\r\n      position: relative;\r\n      transform-origin: center center;\r\n      transition: opacity 0.22s ease, transform 0.26s cubic-bezier(0.22, 1, 0.36, 1), filter 0.18s ease;\r\n    }\r\n\r\n    .mac-crt-img {\r\n      width: 100%;\r\n      height: 100%;\r\n      object-fit: cover;\r\n      display: block;\r\n      transition: filter 0.22s ease;\r\n    }\r\n\r\n    /* CRT scanlines + glass vignette */\r\n    .mac-crt-scanlines {\r\n      position: absolute;\r\n      inset: 0;\r\n      background:\r\n        repeating-linear-gradient(\r\n          0deg,\r\n          rgba(0, 0, 0, 0.11) 0px,\r\n          rgba(0, 0, 0, 0.11) 1px,\r\n          transparent 1px,\r\n          transparent 2.5px\r\n        ),\r\n        radial-gradient(circle at 50% 45%, transparent 55%, rgba(0, 0, 0, 0.28) 100%);\r\n      pointer-events: none;\r\n    }\r\n\r\n    /* Phosphor tint modes when clicking the CRT screen */\r\n    .mac-crt-screen[data-tint=\"cyan\"] .mac-crt-img {\r\n      filter: contrast(1.04) saturate(1.05);\r\n    }\r\n\r\n    .mac-crt-screen[data-tint=\"green\"] .mac-crt-img {\r\n      filter: hue-rotate(-52deg) saturate(2.35) brightness(1.05) contrast(1.12);\r\n    }\r\n\r\n    .mac-crt-screen[data-tint=\"amber\"] .mac-crt-img {\r\n      filter: sepia(1) hue-rotate(-14deg) saturate(2.5) brightness(1.02) contrast(1.1);\r\n    }\r\n\r\n    .mac-crt-screen[data-tint=\"mono\"] .mac-crt-img {\r\n      filter: grayscale(1) contrast(1.18) brightness(1.02);\r\n    }\r\n\r\n    /* Brief CRT flicker on tint switch */\r\n    .mac-crt-screen.is-glitching {\r\n      animation: crtFlicker 130ms steps(2, end);\r\n    }\r\n\r\n    @keyframes crtFlicker {\r\n      0% { opacity: 0.45; transform: scaleY(0.96) skewX(2deg); }\r\n      50% { opacity: 1; transform: scaleY(1.02) skewX(-1.5deg); }\r\n      100% { opacity: 1; transform: scaleY(1) skewX(0); }\r\n    }\r\n\r\n    /* CRT Power-Off State */\r\n    .mac-crt-screen.is-off {\r\n      opacity: 0;\r\n      transform: scaleY(0.03) scaleX(0.65);\r\n      filter: brightness(2.4);\r\n    }\r\n\r\n    /* CRT white collapse flash line */\r\n    .mac-crt-flash {\r\n      position: absolute;\r\n      inset: 0;\r\n      background: #ffffff;\r\n      opacity: 0;\r\n      pointer-events: none;\r\n    }\r\n\r\n    .mac-crt-flash.play-off {\r\n      animation: crtOffFlash 260ms cubic-bezier(0.22, 1, 0.36, 1) forwards;\r\n    }\r\n\r\n    .mac-crt-flash.play-on {\r\n      animation: crtOnFlash 280ms cubic-bezier(0.22, 1, 0.36, 1) forwards;\r\n    }\r\n\r\n    @keyframes crtOffFlash {\r\n      0% { opacity: 0.9; transform: scaleY(0.06) scaleX(1); }\r\n      55% { opacity: 0.85; transform: scaleY(0.03) scaleX(0.35); }\r\n      100% { opacity: 0; transform: scaleY(0.01) scaleX(0); }\r\n    }\r\n\r\n    @keyframes crtOnFlash {\r\n      0% { opacity: 0.75; transform: scaleY(0.04) scaleX(0.4); }\r\n      45% { opacity: 0.45; transform: scaleY(1) scaleX(1); }\r\n      100% { opacity: 0; transform: scaleY(1) scaleX(1); }\r\n    }\r\n\r\n    /* Reconnect Pill Button (appears above Mac when unplugged) */\r\n    .reconnect-btn {\r\n      position: absolute;\r\n      left: 50%;\r\n      top: -38px;\r\n      transform: translateX(-50%) translateY(6px) scale(0.92);\r\n      background: var(--pill-bg);\r\n      color: #262626;\r\n      border: 1px solid rgba(0, 0, 0, 0.06);\r\n      border-radius: 999px;\r\n      padding: 6px 14px;\r\n      font-family: inherit;\r\n      font-size: 12.5px;\r\n      font-weight: 500;\r\n      letter-spacing: -0.01em;\r\n      line-height: 1;\r\n      white-space: nowrap;\r\n      cursor: pointer;\r\n      box-shadow: 0 2px 6px rgba(0, 0, 0, 0.05);\r\n      opacity: 0;\r\n      pointer-events: none;\r\n      transition: opacity 0.22s cubic-bezier(0.22, 1, 0.36, 1),\r\n                  transform 0.26s cubic-bezier(0.22, 1, 0.36, 1),\r\n                  background-color 0.15s ease;\r\n    }\r\n\r\n    .reconnect-btn.is-visible {\r\n      opacity: 1;\r\n      pointer-events: auto;\r\n      transform: translateX(-50%) translateY(0) scale(1);\r\n    }\r\n\r\n    .reconnect-btn:hover {\r\n      background: var(--pill-hover);\r\n    }\r\n\r\n    .reconnect-btn:active {\r\n      transform: translateX(-50%) translateY(1px) scale(0.97);\r\n    }\r\n\r\n    /* ===================== HANDWRITTEN SIGNATURE ===================== */\r\n    .greeting-wrap {\r\n      height: 36px;\r\n      margin-bottom: 14px;\r\n      display: flex;\r\n      align-items: center;\r\n    }\r\n\r\n    .handwriting-btn {\r\n      background: none;\r\n      border: none;\r\n      padding: 0;\r\n      cursor: pointer;\r\n      display: inline-flex;\r\n      align-items: center;\r\n      outline: none;\r\n    }\r\n\r\n    .handwriting-svg {\r\n      width: 118px;\r\n      height: 32px;\r\n      overflow: visible;\r\n    }\r\n\r\n    .hw-stroke {\r\n      fill: none;\r\n      stroke: #575757;\r\n      stroke-width: 1.55;\r\n      stroke-linecap: round;\r\n      stroke-linejoin: round;\r\n    }\r\n\r\n    /* ===================== BIO & SPECIALTY TEXT ===================== */\r\n    .bio-text {\r\n      font-size: 15.5px;\r\n      line-height: 1.68;\r\n      color: var(--text-primary);\r\n      letter-spacing: -0.012em;\r\n      user-select: text;\r\n    }\r\n\r\n    .bio-text + .bio-text {\r\n      margin-top: 20px;\r\n    }\r\n\r\n    .specialty-trigger {\r\n      position: relative;\r\n      display: inline-block;\r\n      color: var(--text-muted);\r\n      cursor: pointer;\r\n      padding-bottom: 2px;\r\n      background-image: radial-gradient(circle, var(--underline-dot) 0.9px, transparent 1.1px);\r\n      background-position: left bottom;\r\n      background-size: 4.5px 2px;\r\n      background-repeat: repeat-x;\r\n      transition: color 0.18s ease;\r\n      outline: none;\r\n    }\r\n\r\n    .specialty-trigger:hover,\r\n    .specialty-trigger:focus-visible,\r\n    .specialty-trigger.is-active {\r\n      color: var(--text-primary);\r\n      background-image: radial-gradient(circle, #2a2a2a 0.9px, transparent 1.1px);\r\n    }\r\n\r\n    /* Floating Preview Cards */\r\n    .preview-card {\r\n      position: fixed;\r\n      left: 0;\r\n      top: 0;\r\n      width: 244px;\r\n      border-radius: 11px;\r\n      overflow: hidden;\r\n      background: #ffffff;\r\n      box-shadow:\r\n        0 18px 38px rgba(0, 0, 0, 0.14),\r\n        0 4px 12px rgba(0, 0, 0, 0.06),\r\n        0 0 0 1px rgba(0, 0, 0, 0.05);\r\n      pointer-events: none;\r\n      z-index: 80;\r\n      opacity: 0;\r\n      transform: translate3d(-50%, -100%, 0) scale(0.88) rotate(-3deg);\r\n      transform-origin: center bottom;\r\n      transition: opacity 0.2s cubic-bezier(0.22, 1, 0.36, 1);\r\n      will-change: transform, opacity;\r\n    }\r\n\r\n    .preview-card.is-open {\r\n      opacity: 1;\r\n    }\r\n\r\n    .preview-card img {\r\n      width: 100%;\r\n      height: auto;\r\n      display: block;\r\n    }\r\n\r\n    /* ===================== SOCIAL ROW & TOOLTIP ===================== */\r\n    .social-row {\r\n      display: flex;\r\n      align-items: center;\r\n      margin-top: 30px;\r\n      gap: 0;\r\n    }\r\n\r\n    .social-item {\r\n      position: relative;\r\n      display: inline-flex;\r\n      align-items: center;\r\n      justify-content: center;\r\n    }\r\n\r\n    .social-btn {\r\n      display: inline-flex;\r\n      align-items: center;\r\n      justify-content: center;\r\n      width: 26px;\r\n      height: 26px;\r\n      border: none;\r\n      background: transparent;\r\n      color: var(--icon-color);\r\n      cursor: pointer;\r\n      border-radius: 6px;\r\n      padding: 0;\r\n      text-decoration: none;\r\n      transition: color 0.16s ease, transform 0.18s cubic-bezier(0.22, 1, 0.36, 1), background-color 0.16s ease;\r\n      outline: none;\r\n    }\r\n\r\n    .social-btn:hover,\r\n    .social-btn:focus-visible {\r\n      color: var(--icon-hover);\r\n      transform: translateY(-1.5px);\r\n    }\r\n\r\n    .social-dribbble svg {\r\n      transition: transform 0.45s cubic-bezier(0.22, 1, 0.36, 1);\r\n    }\r\n\r\n    .social-dribbble:hover svg {\r\n      transform: rotate(38deg);\r\n    }\r\n\r\n    .social-btn:active {\r\n      transform: translateY(0) scale(0.93);\r\n    }\r\n\r\n    .social-btn svg {\r\n      width: 17px;\r\n      height: 17px;\r\n      display: block;\r\n    }\r\n\r\n    .social-dot {\r\n      color: var(--dot-sep);\r\n      font-size: 13px;\r\n      margin: 0 9px;\r\n      line-height: 1;\r\n      pointer-events: none;\r\n    }\r\n\r\n    /* Email Copy Tooltip */\r\n    .copy-tooltip {\r\n      position: absolute;\r\n      bottom: calc(100% + 9px);\r\n      left: 50%;\r\n      transform: translateX(-50%) translateY(4px) scale(0.94);\r\n      background: var(--tooltip-bg);\r\n      color: var(--tooltip-text);\r\n      font-size: 11.5px;\r\n      font-weight: 500;\r\n      letter-spacing: -0.01em;\r\n      line-height: 1;\r\n      padding: 6px 10px;\r\n      border-radius: 7px;\r\n      white-space: nowrap;\r\n      pointer-events: none;\r\n      opacity: 0;\r\n      box-shadow: 0 4px 12px rgba(0, 0, 0, 0.14);\r\n      transition: opacity 0.16s ease, transform 0.18s cubic-bezier(0.22, 1, 0.36, 1), background-color 0.18s ease;\r\n      z-index: 40;\r\n    }\r\n\r\n    .copy-tooltip::after {\r\n      content: '';\r\n      position: absolute;\r\n      top: 100%;\r\n      left: 50%;\r\n      transform: translateX(-50%);\r\n      border-width: 4.5px 4.5px 0 4.5px;\r\n      border-style: solid;\r\n      border-color: var(--tooltip-bg) transparent transparent transparent;\r\n    }\r\n\r\n    .social-item.show-tooltip .copy-tooltip {\r\n      opacity: 1;\r\n      transform: translateX(-50%) translateY(0) scale(1);\r\n    }\r\n\r\n    .copy-tooltip.is-copied {\r\n      transform: translateX(-50%) translateY(-1px) scale(1.03);\r\n    }\r\n\r\n    /* Subtle non-intrusive status toast for social link clicks */\r\n    .micro-toast {\r\n      position: fixed;\r\n      bottom: 24px;\r\n      left: 50%;\r\n      transform: translateX(-50%) translateY(10px);\r\n      background: #2b2b2b;\r\n      color: #f5f5f5;\r\n      font-size: 12px;\r\n      padding: 7px 14px;\r\n      border-radius: 999px;\r\n      opacity: 0;\r\n      pointer-events: none;\r\n      transition: opacity 0.2s ease, transform 0.22s cubic-bezier(0.22, 1, 0.36, 1);\r\n      z-index: 100;\r\n      box-shadow: 0 6px 18px rgba(0, 0, 0, 0.14);\r\n    }\r\n\r\n    .micro-toast.is-visible {\r\n      opacity: 1;\r\n      transform: translateX(-50%) translateY(0);\r\n    }\r\n\r\n    /* Bottom Dashed Divider */\r\n    .section-divider {\r\n      margin-top: 56px;\r\n      width: 100%;\r\n      height: 1px;\r\n      border: none;\r\n      border-top: 1px dashed var(--divider);\r\n    }\r\n\r\n    @container (max-width: 520px) {\r\n      .page-shell {\r\n        padding: 48px 20px 64px;\r\n      }\r\n      .wall-outlet {\r\n        left: 186px;\r\n      }\r\n      .preview-card {\r\n        width: 210px;\r\n      }\r\n    }\r\n  \n    body { position: relative; }\n    #cord-layer { position: absolute; width: 100%; height: 100%; }\n    .preview-card, .micro-toast { position: absolute; }\n    .specialty-trigger { border: 0; background-color: transparent; font: inherit; }\n    .mac-body:focus-visible, .handwriting-btn:focus-visible, .specialty-trigger:focus-visible,\n    .social-btn:focus-visible, .wall-outlet:focus-visible, .reconnect-btn:focus-visible {\n      outline: 2px solid #575757; outline-offset: 3px;\n    }\n    .social-btn:is(:hover, :focus-visible), .social-dribbble:hover svg { transform: none; }\n    @media (prefers-reduced-motion: reduce) {\n      *, *::before, *::after { animation-duration: 0s !important; transition-duration: 0s !important; }\n    }\n  \n.motion-frame { container-type: inline-size; }","width":720,"height":540,"responsive":true}, options);
  const refresh = runRetroComputerCord(scope);
  scope.on(target.ownerDocument.defaultView.matchMedia('(prefers-reduced-motion: reduce)'), 'change', refresh);
  scope.ready();
  return {
    ...scope.controller,
    update(next) { scope.controller.update(next); refresh(); },
  };
}
