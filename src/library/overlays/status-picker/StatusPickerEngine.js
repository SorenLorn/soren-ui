import { createSurface } from '../../_shared/motion-runtime';
/* Supplied HTML adaptation. Design reference: Nitish Khagwal (@nitishkmrk).
   Original HTML and embedded avatar did not include a separate license. */
function createStatusPicker(scope, initial = {}) {
  const { document, on, requestAnimationFrame, cancelAnimationFrame, setTimeout, clearTimeout } = scope;
  let options = { ...initial };
  let destroyed = false;
  const STATUSES = ["online", "focus", "dnd"];
  const LABELS = {
    online: "Online",
    focus: "Focus",
    dnd: "Do Not Disturb"
  };

  const avatarCluster = document.getElementById("avatarCluster");
  const avatarWrap = document.getElementById("avatarWrap");
  const pickerAnchor = document.getElementById("pickerAnchor");
  const pickerShell = document.getElementById("pickerShell");
  const collapsedTrigger = document.getElementById("collapsedTrigger");
  const tooltipPill = document.getElementById("tooltipPill");
  const tooltipMeasurer = document.getElementById("tooltipMeasurer");
  const orbButtons = Array.from(document.querySelectorAll(".status-orb"));

  // Preserve the supplied 48px dot inside its 72px glass ring.
  const COLLAPSED_W = 72;
  const COLLAPSED_H = 72;
  const COLLAPSED_DOT_SCALE = 48 / 76;

  const EXPANDED_W = 266;
  const EXPANDED_H = 94;
  const ORB_SIZE = 76;
  const ORB_PAD = 9;
  const ORB_GAP = 10;
  const ORB_X = [
    ORB_PAD,
    ORB_PAD + ORB_SIZE + ORB_GAP,
    ORB_PAD + (ORB_SIZE + ORB_GAP) * 2
  ];
  const ORB_Y = (EXPANDED_H - ORB_SIZE) / 2; // 9px exact vertical center

  const AVATAR_EXPAND_SCALE = 1.203;

  const labelWidths = { online: 94, focus: 92, dnd: 168 };
  function measureLabelWidth(key) {
    tooltipMeasurer.textContent = LABELS[key];
    const measured = Math.ceil(tooltipMeasurer.offsetWidth);
    const w = Math.max(measured + 10, key === "dnd" ? 164 : 88);
    labelWidths[key] = w;
    return w;
  }
  function measureAllLabels() {
    if (!destroyed) STATUSES.forEach(measureLabelWidth);
  }
  measureAllLabels();
  if (document.fonts && document.fonts.ready) {
    document.fonts.ready.then(measureAllLabels);
  }

  function makeSpring(initial, stiffness, damping) {
    return { val: initial, target: initial, vel: 0, k: stiffness, c: damping };
  }

  function stepSpring(sp, dt) {
    if (scope.reduced()) {
      sp.val = sp.target;
      sp.vel = 0;
      return false;
    }
    const accel = -sp.k * (sp.val - sp.target) - sp.c * sp.vel;
    sp.vel += accel * dt;
    sp.val += sp.vel * dt;
    if (Math.abs(sp.val - sp.target) < 0.002 && Math.abs(sp.vel) < 0.01) {
      sp.val = sp.target;
      sp.vel = 0;
      return false;
    }
    return true;
  }

  const spOpen = makeSpring(0, 320, 24);
  const spCollapsedScale = makeSpring(1, 420, 24);
  const orbHoverSprings = STATUSES.map(() => makeSpring(1, 460, 24));

  const spTipOpacity = makeSpring(0, 320, 28);
  const spTipY = makeSpring(8, 320, 26);
  const spTipX = makeSpring(EXPANDED_W / 2, 340, 26);
  const spTipW = makeSpring(labelWidths.focus, 340, 26);

  let isOpen = false;
  let currentStatus = initial.status ?? "online";
  let displayedTooltipLabel = null;
  let rafId = null;
  let lastTime = 0;
  let sheenTimer = null;
  const springs = [spOpen, spCollapsedScale, spTipOpacity, spTipY, spTipX, spTipW, ...orbHoverSprings];

  function ensureLoop() {
    if (scope.reduced()) {
      cancelAnimationFrame(rafId);
      rafId = null;
      springs.forEach(spring => { spring.val = spring.target; spring.vel = 0; });
      renderFrame();
      return;
    }
    if (rafId === null) {
      lastTime = performance.now();
      rafId = requestAnimationFrame(tick);
    }
  }

  function setTooltipText(label) {
    if (!label || displayedTooltipLabel === label) return;
    displayedTooltipLabel = label;

    if (scope.reduced()) {
      tooltipPill.replaceChildren();
    }
    Array.from(tooltipPill.children).forEach((oldEl) => {
      oldEl.classList.remove("is-visible", "is-entering");
      oldEl.classList.add("is-exiting");
      setTimeout(() => {
        if (oldEl.parentNode === tooltipPill) {
          tooltipPill.removeChild(oldEl);
        }
      }, 250);
    });

    const nextEl = document.createElement("span");
    nextEl.className = "tooltip-text-layer is-entering";
    nextEl.textContent = label;
    tooltipPill.appendChild(nextEl);

    const reveal = () => {
      nextEl.classList.remove("is-entering");
      nextEl.classList.add("is-visible");
    };
    if (scope.reduced()) reveal(); else requestAnimationFrame(reveal);
  }

  function updateTooltipTarget(statusKey) {
    if (!isOpen || !statusKey) {
      spTipOpacity.target = 0;
      spTipY.target = 8;
      tooltipPill.setAttribute("aria-hidden", "true");
      ensureLoop();
      return;
    }

    const idx = STATUSES.indexOf(statusKey);
    const orbCenterX = ORB_X[idx] + ORB_SIZE / 2;
    const targetW = measureLabelWidth(statusKey);
    const blendedCenter = orbCenterX * 0.65 + (EXPANDED_W / 2) * 0.35;
    const clampedCenter = Math.max(targetW / 2 + 2, Math.min(EXPANDED_W - targetW / 2 - 2, blendedCenter));

    if (spTipOpacity.val < 0.05) {
      spTipX.val = clampedCenter;
      spTipX.vel = 0;
      spTipW.val = targetW;
      spTipW.vel = 0;
    }

    spTipX.target = clampedCenter;
    spTipW.target = targetW;
    spTipOpacity.target = 1;
    spTipY.target = 0;
    tooltipPill.setAttribute("aria-hidden", "false");
    setTooltipText(LABELS[statusKey]);
    ensureLoop();
  }

  function triggerSheen(statusKey) {
    const idx = STATUSES.indexOf(statusKey);
    const orb = orbButtons[idx];
    if (!orb) return;
    const sheen = orb.querySelector(".orb-sheen");
    if (!sheen) return;
    sheen.classList.remove("is-sweeping");
    void sheen.offsetWidth;
    sheen.classList.add("is-sweeping");
  }

  function openPicker() {
    if (isOpen) return;
    clearTimeout(sheenTimer);
    isOpen = true;
    pickerShell.dataset.open = "true";
    pickerShell.classList.add("is-open");
    collapsedTrigger.setAttribute("aria-expanded", "true");
    orbButtons.forEach((b, i) => b.tabIndex = STATUSES[i] === currentStatus ? 0 : -1);
    spOpen.target = 1;
    spCollapsedScale.target = 1;
    ensureLoop();
  }

  function closePicker(selectedKey) {
    if (!isOpen) return;
    const changed = selectedKey && selectedKey !== currentStatus;
    if (selectedKey) {
      currentStatus = selectedKey;
      collapsedTrigger.setAttribute("aria-label", "Change status (current: " + LABELS[currentStatus] + ")");
    }
    isOpen = false;
    pickerShell.dataset.open = "false";
    pickerShell.classList.remove("is-open");
    collapsedTrigger.setAttribute("aria-expanded", "false");
    orbButtons.forEach((b, i) => {
      b.setAttribute("tabindex", "-1");
      orbHoverSprings[i].target = 1;
    });

    updateTooltipTarget(null);
    spOpen.target = 0;
    ensureLoop();

    syncStatus();
    if (pickerShell.contains(document.activeElement)) collapsedTrigger.focus({ preventScroll: true });
    if (changed) {
      options.onStatusChange?.(currentStatus);
    }
    if (selectedKey && !scope.reduced()) {
      // Trigger the diagonal white light sweep right as the orb lands in the glass ring
      sheenTimer = setTimeout(() => {
        if (!isOpen) triggerSheen(currentStatus);
      }, 180);
    }
  }

  function getResponsiveScale() {
    const vw = document.querySelector(".stage").clientWidth;
    return Math.min(1, Math.max(0.1, (vw - 36) / 440));
  }

  function renderFrame() {
    const p = spOpen.val;
    const clampedP = Math.max(0, Math.min(1, p));
    const speed = Math.abs(spOpen.vel);
    const motionBlur = Math.min(4.8, speed * 0.85);
    // Reduce opacity slightly during the fastest part of the morph.
    const morphAlphaDip = Math.min(0.18, speed * 0.032);
    const respScale = getResponsiveScale();

    // 1. Dynamically keep the whole cluster optically centered
    const clusterShiftX = -74 * p * respScale;
    const clusterShiftY = 14 * p * respScale;
    avatarCluster.style.transform = `translate3d(${clusterShiftX.toFixed(2)}px, ${clusterShiftY.toFixed(2)}px, 0) scale(${respScale.toFixed(4)})`;

    // 2. Avatar scales up smoothly (1.0 -> 1.203x)
    const avScale = 1 + (AVATAR_EXPAND_SCALE - 1) * p;
    avatarWrap.style.transform = `scale(${avScale.toFixed(4)})`;

    // 3. Picker anchor rides cleanly with the expanding avatar shoulder
    const anchorShiftX = 8 * p;
    const anchorShiftY = -36 * p;
    pickerAnchor.style.transform = `translate3d(${anchorShiftX.toFixed(2)}px, ${anchorShiftY.toFixed(2)}px, 0)`;

    // 4. Outer Liquid Glass pill morph
    const shellW = COLLAPSED_W + (EXPANDED_W - COLLAPSED_W) * p;
    const shellH = COLLAPSED_H + (EXPANDED_H - COLLAPSED_H) * p;
    const collapsedScale = 1 + (spCollapsedScale.val - 1) * (1 - clampedP);

    pickerShell.style.width = Math.max(COLLAPSED_W * 0.92, shellW).toFixed(2) + "px";
    pickerShell.style.height = Math.max(COLLAPSED_H * 0.92, shellH).toFixed(2) + "px";
    pickerShell.style.transform = `scale(${collapsedScale.toFixed(4)})`;

    // Exact centered dot origin inside 72x72 borderless glass circle: (72 - 76)/2 = -2.00px
    const collapsedLeft = (COLLAPSED_W - ORB_SIZE) / 2;
    const collapsedTop = (COLLAPSED_H - ORB_SIZE) / 2;

    // 5. Render each of the 3 pure flat solid status circles
    orbButtons.forEach((orb, idx) => {
      const key = STATUSES[idx];
      const isCurrent = key === currentStatus;
      const hoverScale = orbHoverSprings[idx].val;

      const x = collapsedLeft + (ORB_X[idx] - collapsedLeft) * p;
      const y = collapsedTop + (ORB_Y - collapsedTop) * p;
      const baseScale = COLLAPSED_DOT_SCALE + (1 - COLLAPSED_DOT_SCALE) * p;
      const finalScale = Math.max(0.2, baseScale * (1 + (hoverScale - 1) * clampedP));

      const rawOpacity = isCurrent ? 1 : Math.max(0, Math.min(1, (clampedP - 0.04) * 1.45));
      const orbOpacity = Math.max(0, rawOpacity - (rawOpacity > 0.2 ? morphAlphaDip : 0));

      orb.style.zIndex = isCurrent ? "3" : "2";
      orb.style.opacity = orbOpacity.toFixed(3);
      orb.style.transform = `translate3d(${x.toFixed(2)}px, ${y.toFixed(2)}px, 0) scale(${finalScale.toFixed(4)})`;
      orb.style.filter = motionBlur > 0.12 ? `blur(${motionBlur.toFixed(2)}px)` : "none";

      const iconP = Math.max(0, Math.min(1, (clampedP - 0.25) / 0.65));
      const svg = orb.querySelector("svg");
      if (svg) {
        svg.style.opacity = iconP.toFixed(3);
        svg.style.transform = `scale(${(0.55 + 0.45 * iconP).toFixed(3)})`;
      }
    });

    // 6. Floating Liquid Glass tooltip pill
    const tipOp = Math.max(0, Math.min(1, spTipOpacity.val));
    const tipW = Math.max(60, spTipW.val);
    const tipLeft = spTipX.val - tipW / 2;
    const tipBlur = (1 - tipOp) * 4;

    tooltipPill.style.width = tipW.toFixed(2) + "px";
    tooltipPill.style.opacity = tipOp.toFixed(3);
    tooltipPill.style.transform = `translate3d(${tipLeft.toFixed(2)}px, ${spTipY.val.toFixed(2)}px, 0)`;
    tooltipPill.style.filter = tipBlur > 0.1 ? `blur(${tipBlur.toFixed(2)}px)` : "none";
  }

  function tick(now) {
    const rawDt = Math.min(0.05, Math.max(0.001, (now - lastTime) / 1000));
    lastTime = now;
    const steps = rawDt > 0.012 ? 2 : 1;
    const dt = rawDt / steps;
    let moving = false;

    for (let s = 0; s < steps; s++) {
      moving = stepSpring(spOpen, dt) || moving;
      moving = stepSpring(spCollapsedScale, dt) || moving;
      moving = stepSpring(spTipOpacity, dt) || moving;
      moving = stepSpring(spTipY, dt) || moving;
      moving = stepSpring(spTipX, dt) || moving;
      moving = stepSpring(spTipW, dt) || moving;
      for (let i = 0; i < orbHoverSprings.length; i++) {
        moving = stepSpring(orbHoverSprings[i], dt) || moving;
      }
    }

    renderFrame();

    if (moving) {
      rafId = requestAnimationFrame(tick);
    } else {
      rafId = null;
    }
  }

  on(collapsedTrigger, "pointerenter", () => {
    if (!isOpen) {
      spCollapsedScale.target = 1.06;
      ensureLoop();
    }
  });

  on(collapsedTrigger, "pointerleave", () => {
    if (!isOpen) {
      spCollapsedScale.target = 1;
      ensureLoop();
    }
  });

  on(collapsedTrigger, "pointerdown", () => {
    if (!isOpen) {
      spCollapsedScale.target = 0.94;
      ensureLoop();
    }
  });

  for (const type of ["pointerup", "pointercancel"]) on(collapsedTrigger, type, () => {
    spCollapsedScale.target = 1;
    ensureLoop();
  });

  on(collapsedTrigger, "click", (e) => {
    e.stopPropagation();
    openPicker();
    if (e.detail === 0) orbButtons[STATUSES.indexOf(currentStatus)].focus({ preventScroll: true });
  });

  orbButtons.forEach((orb, idx) => {
    const key = STATUSES[idx];

    on(orb, "pointerenter", e => {
      if (e.pointerType === "touch") return;
      if (!isOpen) return;
      orbHoverSprings[idx].target = 1.07;
      updateTooltipTarget(key);
    });

    on(orb, "pointerleave", () => {
      orbHoverSprings[idx].target = 1;
      if (document.activeElement === orb) return;
      updateTooltipTarget(null);
    });

    on(orb, "pointerdown", () => {
      if (!isOpen) return;
      orbHoverSprings[idx].target = 0.94;
      ensureLoop();
    });

    for (const type of ["pointerup", "pointercancel"]) on(orb, type, () => {
      orbHoverSprings[idx].target = 1;
      ensureLoop();
    });

    on(orb, "focus", () => {
      if (!isOpen) return;
      orbHoverSprings[idx].target = 1.07;
      updateTooltipTarget(key);
    });

    on(orb, "blur", () => {
      orbHoverSprings[idx].target = 1;
      updateTooltipTarget(null);
    });

    on(orb, "click", (e) => {
      e.stopPropagation();
      if (!isOpen) return;
      closePicker(key);
    });
  });

  on(pickerShell, "pointerleave", () => {
    if (isOpen) {
      updateTooltipTarget(null);
    }
  });

  on(document.querySelector(".stage"), "click", e => {
    if (isOpen && !e.composedPath().includes(pickerShell)) closePicker(null);
  });

  on(pickerShell, "keydown", e => {
    if (!isOpen) return;
    const current = orbButtons.indexOf(document.activeElement);
    const direction = e.key === "ArrowRight" || e.key === "ArrowDown" ? 1 : -1;
    let next;
    if (["ArrowLeft", "ArrowRight", "ArrowUp", "ArrowDown"].includes(e.key)) next = (current + direction + 3) % 3;
    if (e.key === "Home") next = 0;
    if (e.key === "End") next = 2;
    if (next === undefined) return;
    e.preventDefault();
    orbButtons.forEach((button, index) => button.tabIndex = index === next ? 0 : -1);
    orbButtons[next].focus();
  });

  on(pickerShell, "focusout", e => {
    // Opening hides the trigger and transfers focus into the expanded choices.
    if (e.target === collapsedTrigger) return;
    setTimeout(() => {
      if (isOpen && !pickerShell.contains(document.activeElement)) closePicker(null);
    }, 0);
  });

  on(pickerShell, "keydown", (e) => {
    if (e.key === "Escape" && isOpen) {
      closePicker(null);
      collapsedTrigger.focus();
    }
  });

  const sizeObserver = new scope.ResizeObserver(renderFrame);
  sizeObserver.observe(document.querySelector(".stage"));

  function syncStatus() {
    pickerShell.dataset.status = currentStatus;
    collapsedTrigger.setAttribute("aria-label", "Change status (current: " + LABELS[currentStatus] + ")");
    orbButtons.forEach(button => button.setAttribute("aria-pressed", String(button.dataset.status === currentStatus)));
  }

  syncStatus();
  renderFrame();
  if (initial.open) openPicker();
  return {
    refresh: ensureLoop,
    update(next) {
      options = { ...options, ...next };
      if (next.status !== undefined && next.status !== currentStatus) {
        currentStatus = next.status;
        syncStatus();
      }
      if (next.open !== undefined) {
        if (next.open) openPicker(); else closePicker(null);
      }
      ensureLoop();
    },
    destroy() {
      destroyed = true;
      sizeObserver.disconnect();
      cancelAnimationFrame(rafId);
    },
  };
}

export function mountStatusPicker(target, options = {}) {
  const surface = createSurface(target, {"markup":"\r\n  <main class=\"stage\" aria-label=\"Status Picker Interaction\">\r\n    <div class=\"avatar-cluster\" id=\"avatarCluster\">\r\n      <div class=\"avatar-wrap\" id=\"avatarWrap\">\r\n        <img\r\n          src=\"/media/inline/be6f7b80a37a.png\"\r\n          alt=\"User profile avatar\"\r\n          draggable=\"false\"\r\n        />\r\n      </div>\r\n\r\n      <div class=\"picker-anchor\" id=\"pickerAnchor\">\r\n        <!-- Floating morphing Liquid Glass tooltip pill -->\r\n        <div class=\"tooltip-pill\" id=\"tooltipPill\" aria-hidden=\"true\"></div>\r\n\r\n        <!-- Morphing Liquid Glass status pill -->\r\n        <div\r\n          class=\"picker-shell\"\r\n          id=\"pickerShell\"\r\n          role=\"group\"\r\n          aria-label=\"Status selector\"\r\n          data-open=\"false\"\r\n        >\r\n          <button\r\n            type=\"button\"\r\n            class=\"collapsed-trigger\"\r\n            id=\"collapsedTrigger\"\r\n            aria-expanded=\"false\"\r\n            aria-label=\"Change status (current: Online)\"\r\n          ></button>\r\n\r\n          <!-- Online (Green) -->\r\n          <button\r\n            type=\"button\"\r\n            class=\"status-orb\"\r\n            data-status=\"online\"\r\n            data-label=\"Online\"\r\n            aria-label=\"Set status to Online\"\r\n            tabindex=\"-1\"\r\n          >\r\n            <svg viewBox=\"0 0 24 24\" fill=\"currentColor\" aria-hidden=\"true\">\r\n              <path d=\"M12 3.5C6.75 3.5 2.5 7.12 2.5 11.6c0 1.98.83 3.8 2.2 5.2-.15 1.25-.67 2.48-1.42 3.36-.18.21-.02.53.26.5 1.85-.2 3.45-.86 4.65-1.66 1.18.39 2.46.6 3.81.6 5.25 0 9.5-3.62 9.5-8.1S17.25 3.5 12 3.5z\" />\r\n            </svg>\r\n            <span class=\"orb-sheen\" aria-hidden=\"true\"></span>\r\n          </button>\r\n\r\n          <!-- Focus (Yellow) -->\r\n          <button\r\n            type=\"button\"\r\n            class=\"status-orb\"\r\n            data-status=\"focus\"\r\n            data-label=\"Focus\"\r\n            aria-label=\"Set status to Focus\"\r\n            tabindex=\"-1\"\r\n          >\r\n            <svg viewBox=\"0 0 24 24\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"2.1\" stroke-linecap=\"round\" stroke-linejoin=\"round\" aria-hidden=\"true\">\r\n              <circle cx=\"12\" cy=\"12\" r=\"8.5\" />\r\n              <circle cx=\"12\" cy=\"12\" r=\"5\" />\r\n              <circle cx=\"12\" cy=\"12\" r=\"1.7\" fill=\"currentColor\" stroke=\"none\" />\r\n            </svg>\r\n            <span class=\"orb-sheen\" aria-hidden=\"true\"></span>\r\n          </button>\r\n\r\n          <!-- Do Not Disturb (Orange) -->\r\n          <button\r\n            type=\"button\"\r\n            class=\"status-orb\"\r\n            data-status=\"dnd\"\r\n            data-label=\"Do Not Disturb\"\r\n            aria-label=\"Set status to Do Not Disturb\"\r\n            tabindex=\"-1\"\r\n          >\r\n            <svg viewBox=\"0 0 24 24\" fill=\"none\" aria-hidden=\"true\">\r\n              <path\r\n                d=\"M18.4 15.6c-.7-.8-1.15-2-1.15-3.95V10.5c0-2.66-1.7-4.9-4.1-5.65V4.2a1.15 1.15 0 1 0-2.3 0v.65a5.98 5.98 0 0 0-1.93 1.05l9.48 9.7z\"\r\n                fill=\"currentColor\"\r\n              />\r\n              <path\r\n                d=\"M6.75 9.25v2.4c0 1.95-.45 3.15-1.15 3.95-.4.45-.5.95-.25 1.38.22.38.65.62 1.15.62h9.35L6.75 9.25z\"\r\n                fill=\"currentColor\"\r\n              />\r\n              <path\r\n                d=\"M14.4 18.8a2.45 2.45 0 0 1-4.8 0h4.8z\"\r\n                fill=\"currentColor\"\r\n              />\r\n              <path\r\n                d=\"M4.2 4.2L19.8 19.8\"\r\n                stroke=\"currentColor\"\r\n                stroke-width=\"2.3\"\r\n                stroke-linecap=\"round\"\r\n              />\r\n            </svg>\r\n            <span class=\"orb-sheen\" aria-hidden=\"true\"></span>\r\n          </button>\r\n        </div>\r\n      </div>\r\n    </div>\r\n\r\n    <span class=\"tooltip-measurer\" id=\"tooltipMeasurer\" aria-hidden=\"true\"></span>\r\n  </main>\r\n\r\n  ","css":"/* Embedded Inter subset for a self-contained copyable component.\r\nCopyright 2020 The Inter Project Authors (https://github.com/rsms/inter)\r\n\r\nThis Font Software is licensed under the SIL Open Font License, Version 1.1.\r\nThis license is copied below, and is also available with a FAQ at:\r\nhttps://scripts.sil.org/OFL\r\n\r\n\r\n-----------------------------------------------------------\r\nSIL OPEN FONT LICENSE Version 1.1 - 26 February 2007\r\n-----------------------------------------------------------\r\n\r\nPREAMBLE\r\nThe goals of the Open Font License (OFL) are to stimulate worldwide\r\ndevelopment of collaborative font projects, to support the font creation\r\nefforts of academic and linguistic communities, and to provide a free and\r\nopen framework in which fonts may be shared and improved in partnership\r\nwith others.\r\n\r\nThe OFL allows the licensed fonts to be used, studied, modified and\r\nredistributed freely as long as they are not sold by themselves. The\r\nfonts, including any derivative works, can be bundled, embedded,\r\nredistributed and/or sold with any software provided that any reserved\r\nnames are not used by derivative works. The fonts and derivatives,\r\nhowever, cannot be released under any other type of license. The\r\nrequirement for fonts to remain under this license does not apply\r\nto any document created using the fonts or their derivatives.\r\n\r\nDEFINITIONS\r\n\"Font Software\" refers to the set of files released by the Copyright\r\nHolder(s) under this license and clearly marked as such. This may\r\ninclude source files, build scripts and documentation.\r\n\r\n\"Reserved Font Name\" refers to any names specified as such after the\r\ncopyright statement(s).\r\n\r\n\"Original Version\" refers to the collection of Font Software components as\r\ndistributed by the Copyright Holder(s).\r\n\r\n\"Modified Version\" refers to any derivative made by adding to, deleting,\r\nor substituting -- in part or in whole -- any of the components of the\r\nOriginal Version, by changing formats or by porting the Font Software to a\r\nnew environment.\r\n\r\n\"Author\" refers to any designer, engineer, programmer, technical\r\nwriter or other person who contributed to the Font Software.\r\n\r\nPERMISSION & CONDITIONS\r\nPermission is hereby granted, free of charge, to any person obtaining\r\na copy of the Font Software, to use, study, copy, merge, embed, modify,\r\nredistribute, and sell modified and unmodified copies of the Font\r\nSoftware, subject to the following conditions:\r\n\r\n1) Neither the Font Software nor any of its individual components,\r\nin Original or Modified Versions, may be sold by itself.\r\n\r\n2) Original or Modified Versions of the Font Software may be bundled,\r\nredistributed and/or sold with any software, provided that each copy\r\ncontains the above copyright notice and this license. These can be\r\nincluded either as stand-alone text files, human-readable headers or\r\nin the appropriate machine-readable metadata fields within text or\r\nbinary files as long as those fields can be easily viewed by the user.\r\n\r\n3) No Modified Version of the Font Software may use the Reserved Font\r\nName(s) unless explicit written permission is granted by the corresponding\r\nCopyright Holder. This restriction only applies to the primary font name as\r\npresented to the users.\r\n\r\n4) The name(s) of the Copyright Holder(s) or the Author(s) of the Font\r\nSoftware shall not be used to promote, endorse or advertise any\r\nModified Version, except to acknowledge the contribution(s) of the\r\nCopyright Holder(s) and the Author(s) or with their explicit written\r\npermission.\r\n\r\n5) The Font Software, modified or unmodified, in part or in whole,\r\nmust be distributed entirely under this license, and must not be\r\ndistributed under any other license. The requirement for fonts to\r\nremain under this license does not apply to any document created\r\nusing the Font Software.\r\n\r\nTERMINATION\r\nThis license becomes null and void if any of the above conditions are\r\nnot met.\r\n\r\nDISCLAIMER\r\nTHE FONT SOFTWARE IS PROVIDED \"AS IS\", WITHOUT WARRANTY OF ANY KIND,\r\nEXPRESS OR IMPLIED, INCLUDING BUT NOT LIMITED TO ANY WARRANTIES OF\r\nMERCHANTABILITY, FITNESS FOR A PARTICULAR PURPOSE AND NONINFRINGEMENT\r\nOF COPYRIGHT, PATENT, TRADEMARK, OR OTHER RIGHT. IN NO EVENT SHALL THE\r\nCOPYRIGHT HOLDER BE LIABLE FOR ANY CLAIM, DAMAGES OR OTHER LIABILITY,\r\nINCLUDING ANY GENERAL, SPECIAL, INDIRECT, INCIDENTAL, OR CONSEQUENTIAL\r\nDAMAGES, WHETHER IN AN ACTION OF CONTRACT, TORT OR OTHERWISE, ARISING\r\nFROM, OUT OF THE USE OR INABILITY TO USE THE FONT SOFTWARE OR FROM\r\nOTHER DEALINGS IN THE FONT SOFTWARE.\r\n\r\n*/\r\n@font-face { font-family: \"Inter\"; src: url(\"/media/inline/0ac5492f2c6d.woff\") format(\"woff\"); font-weight: 100 900; font-style: normal; font-display: swap; }\r\n:root {\r\n  --bg: #f5f5f5;\r\n  --text: #1c1c1e;\r\n  /* Exact flat solid colors sampled from the reference video */\r\n  --online: #22d44a;\r\n  --focus: #f7c508;\r\n  --dnd: #f26f14;\r\n}\r\n\r\n*, *::before, *::after {\r\n  box-sizing: border-box;\r\n  margin: 0;\r\n  padding: 0;\r\n}\r\n\r\nhtml, body {\r\n  width: 100%;\r\n  height: 100%;\r\n  overflow: hidden;\r\n  background-color: var(--bg);\r\n  font-family: \"Inter\", -apple-system, BlinkMacSystemFont, \"SF Pro Text\", \"Helvetica Neue\", sans-serif;\r\n  -webkit-font-smoothing: antialiased;\r\n  -moz-osx-font-smoothing: grayscale;\r\n  user-select: none;\r\n}\r\n\r\n.stage {\r\n  position: relative;\r\n  width: 100vw;\r\n  height: 100vh;\r\n  display: flex;\r\n  align-items: center;\r\n  justify-content: center;\r\n  background-color: var(--bg);\r\n}\r\n\r\n/* Component anchor: dead-center in viewport, smoothly counter-shifts on expand */\r\n.avatar-cluster {\r\n  position: relative;\r\n  width: 180px;\r\n  height: 180px;\r\n  transform-origin: center center;\r\n  will-change: transform;\r\n}\r\n\r\n/* Circular illustrated avatar — scales up smoothly (1.20x) when picker opens */\r\n.avatar-wrap {\r\n  position: relative;\r\n  width: 180px;\r\n  height: 180px;\r\n  border-radius: 50%;\r\n  box-shadow:\r\n    0 18px 38px rgba(0, 0, 0, 0.09),\r\n    0 4px 12px rgba(0, 0, 0, 0.04);\r\n  overflow: hidden;\r\n  background-color: #e6ebe3;\r\n  transform-origin: center center;\r\n  will-change: transform;\r\n}\r\n\r\n.avatar-wrap img {\r\n  width: 100%;\r\n  height: 100%;\r\n  object-fit: cover;\r\n  display: block;\r\n  pointer-events: none;\r\n}\r\n\r\n/* Morphing Liquid Glass status picker anchored on the top-right shoulder of the avatar */\r\n.picker-anchor {\r\n  position: absolute;\r\n  left: 114px;\r\n  top: -6px;\r\n  z-index: 20;\r\n  will-change: transform;\r\n}\r\n\r\n/* Floating morphing Liquid Glass tooltip pill above the expanded picker */\r\n.tooltip-pill {\r\n  position: absolute;\r\n  bottom: calc(100% + 14px);\r\n  left: 0;\r\n  height: 44px;\r\n  border-radius: 999px;\r\n  background: rgba(255, 255, 255, 0.88);\r\n  backdrop-filter: blur(18px) saturate(165%);\r\n  -webkit-backdrop-filter: blur(18px) saturate(165%);\r\n  box-shadow:\r\n    inset 0 1px 0 rgba(255, 255, 255, 0.96),\r\n    0 0 0 1px rgba(0, 0, 0, 0.075),\r\n    0 6px 18px rgba(0, 0, 0, 0.055);\r\n  display: flex;\r\n  align-items: center;\r\n  justify-content: center;\r\n  overflow: hidden;\r\n  pointer-events: none;\r\n  opacity: 0;\r\n  will-change: transform, width, opacity, filter;\r\n}\r\n\r\n/* Crisp directional Liquid Glass refractive rim on tooltip */\r\n.tooltip-pill::after {\r\n  content: \"\";\r\n  position: absolute;\r\n  inset: 0;\r\n  border-radius: 999px;\r\n  padding: 1.25px;\r\n  background: linear-gradient(\r\n    90deg,\r\n    rgba(120, 126, 134, 0.42) 0%,\r\n    rgba(255, 255, 255, 0.92) 22%,\r\n    rgba(255, 255, 255, 0.92) 78%,\r\n    rgba(120, 126, 134, 0.42) 100%\r\n  );\r\n  -webkit-mask: linear-gradient(#fff 0 0) content-box, linear-gradient(#fff 0 0);\r\n  mask: linear-gradient(#fff 0 0) content-box, linear-gradient(#fff 0 0);\r\n  -webkit-mask-composite: xor;\r\n  mask-composite: exclude;\r\n  pointer-events: none;\r\n  z-index: 6;\r\n}\r\n\r\n.tooltip-text-layer {\r\n  position: absolute;\r\n  inset: 0;\r\n  display: flex;\r\n  align-items: center;\r\n  justify-content: center;\r\n  white-space: nowrap;\r\n  font-size: 16.5px;\r\n  font-weight: 500;\r\n  letter-spacing: -0.02em;\r\n  color: var(--text);\r\n  padding: 0 20px;\r\n  transition:\r\n    opacity 220ms cubic-bezier(0.22, 1, 0.36, 1),\r\n    filter 220ms cubic-bezier(0.22, 1, 0.36, 1),\r\n    transform 240ms cubic-bezier(0.22, 1, 0.36, 1);\r\n  will-change: opacity, filter, transform;\r\n}\r\n\r\n.tooltip-text-layer.is-entering {\r\n  opacity: 0;\r\n  filter: blur(4px);\r\n  transform: scale(0.92);\r\n}\r\n\r\n.tooltip-text-layer.is-visible {\r\n  opacity: 1;\r\n  filter: blur(0px);\r\n  transform: scale(1);\r\n}\r\n\r\n.tooltip-text-layer.is-exiting {\r\n  opacity: 0;\r\n  filter: blur(4px);\r\n  transform: scale(0.92);\r\n}\r\n\r\n/* Hidden measurer for exact tooltip width */\r\n.tooltip-measurer {\r\n  position: fixed;\r\n  top: -9999px;\r\n  left: -9999px;\r\n  visibility: hidden;\r\n  display: inline-block;\r\n  white-space: nowrap;\r\n  font-family: \"Inter\", -apple-system, BlinkMacSystemFont, \"SF Pro Text\", \"Helvetica Neue\", sans-serif;\r\n  font-size: 16.5px;\r\n  font-weight: 500;\r\n  letter-spacing: -0.02em;\r\n  padding: 0 22px;\r\n}\r\n\r\n/* Outer Liquid Glass morphing pill — airy high-translucency glass + razor-sharp directional rim */\r\n.picker-shell {\r\n  position: relative;\r\n  width: 72px;\r\n  height: 72px;\r\n  border-radius: 999px;\r\n  background: rgba(255, 255, 255, 0.50);\r\n  backdrop-filter: blur(14px) saturate(160%);\r\n  -webkit-backdrop-filter: blur(14px) saturate(160%);\r\n  box-shadow:\r\n    inset 0 1.5px 1px rgba(255, 255, 255, 0.92),\r\n    inset 0 -1.5px 2px rgba(255, 255, 255, 0.55),\r\n    0 6px 20px rgba(0, 0, 0, 0.045);\r\n  overflow: hidden;\r\n  cursor: pointer;\r\n  will-change: width, height, transform;\r\n}\r\n\r\n/* Crisp crystalline Liquid Glass directional edge (darker refractive side arcs, bright top/bottom) */\r\n.picker-shell::after {\r\n  content: \"\";\r\n  position: absolute;\r\n  inset: 0;\r\n  border-radius: 999px;\r\n  padding: 1.35px;\r\n  background: linear-gradient(\r\n    90deg,\r\n    rgba(110, 116, 124, 0.48) 0%,\r\n    rgba(235, 238, 242, 0.78) 18%,\r\n    rgba(255, 255, 255, 0.94) 50%,\r\n    rgba(235, 238, 242, 0.78) 82%,\r\n    rgba(110, 116, 124, 0.48) 100%\r\n  );\r\n  -webkit-mask: linear-gradient(#fff 0 0) content-box, linear-gradient(#fff 0 0);\r\n  mask: linear-gradient(#fff 0 0) content-box, linear-gradient(#fff 0 0);\r\n  -webkit-mask-composite: xor;\r\n  mask-composite: exclude;\r\n  pointer-events: none;\r\n  z-index: 8;\r\n}\r\n\r\n.picker-shell.is-open {\r\n  cursor: default;\r\n}\r\n\r\n/* Hit trigger button covering collapsed circle for keyboard accessibility */\r\n.collapsed-trigger {\r\n  position: absolute;\r\n  inset: 0;\r\n  width: 100%;\r\n  height: 100%;\r\n  border: none;\r\n  background: transparent;\r\n  border-radius: 999px;\r\n  cursor: pointer;\r\n  z-index: 10;\r\n  outline: none;\r\n}\r\n\r\n.collapsed-trigger:focus-visible {\r\n  box-shadow: inset 0 0 0 2.5px rgba(28, 28, 30, 0.35);\r\n}\r\n\r\n.picker-shell.is-open .collapsed-trigger {\r\n  pointer-events: none;\r\n  display: none;\r\n}\r\n\r\n/* Pure flat solid colored status circles — ZERO static gloss, dome, or outer glow */\r\n.status-orb {\r\n  position: absolute;\r\n  left: 0;\r\n  top: 0;\r\n  width: 76px;\r\n  height: 76px;\r\n  border-radius: 50%;\r\n  border: none;\r\n  display: flex;\r\n  align-items: center;\r\n  justify-content: center;\r\n  cursor: pointer;\r\n  outline: none;\r\n  overflow: hidden;\r\n  transform-origin: center center;\r\n  will-change: transform, opacity, filter;\r\n}\r\n\r\n.status-orb[data-status=\"online\"] {\r\n  background-color: var(--online);\r\n}\r\n\r\n.status-orb[data-status=\"focus\"] {\r\n  background-color: var(--focus);\r\n}\r\n\r\n.status-orb[data-status=\"dnd\"] {\r\n  background-color: var(--dnd);\r\n}\r\n\r\n.status-orb:focus-visible {\r\n  box-shadow: 0 0 0 2.5px rgba(28, 28, 30, 0.35);\r\n}\r\n\r\n.status-orb svg {\r\n  position: relative;\r\n  z-index: 2;\r\n  width: 38px;\r\n  height: 38px;\r\n  display: block;\r\n  color: #ffffff;\r\n  pointer-events: none;\r\n  will-change: transform, opacity;\r\n}\r\n\r\n/* Soft wide diagonal light sweep clipped strictly inside the flat circle, ONLY triggered on selection */\r\n.orb-sheen {\r\n  position: absolute;\r\n  inset: -50%;\r\n  z-index: 3;\r\n  background: linear-gradient(\r\n    130deg,\r\n    rgba(255, 255, 255, 0) 24%,\r\n    rgba(255, 255, 255, 0.72) 50%,\r\n    rgba(255, 255, 255, 0) 76%\r\n  );\r\n  transform: translate3d(-115%, -115%, 0);\r\n  pointer-events: none;\r\n  opacity: 0;\r\n}\r\n\r\n.orb-sheen.is-sweeping {\r\n  animation: sheenSweep 640ms cubic-bezier(0.25, 0.85, 0.35, 1) forwards;\r\n}\r\n\r\n@keyframes sheenSweep {\r\n  0% {\r\n    opacity: 0;\r\n    transform: translate3d(-105%, -105%, 0);\r\n  }\r\n  18% {\r\n    opacity: 1;\r\n  }\r\n  82% {\r\n    opacity: 1;\r\n  }\r\n  100% {\r\n    opacity: 0;\r\n    transform: translate3d(105%, 105%, 0);\r\n  }\r\n}\r\n\r\n@media (max-width: 560px) {\r\n  .stage {\r\n    padding: 0 12px;\r\n  }\r\n}\r\n\n    .stage { width:100%; height:var(--motion-height, 100dvh); }\n    .tooltip-measurer { position:absolute; }\n    .status-orb { touch-action:manipulation; }\n    .status-orb:focus-visible { outline:2.5px solid #1c1c1e; outline-offset:2px; }\n    @media (prefers-reduced-motion:reduce) {\n      *, *::before, *::after { animation-duration:0s!important; transition-duration:0s!important; }\n    }\n  ","width":720,"height":540,"responsive":true}, options);
  const picker = createStatusPicker(surface, options);
  surface.matchMedia('(prefers-reduced-motion:reduce)').addEventListener('change', picker.refresh);
  return {
    ...surface.controller,
    update(next) { surface.controller.update(next); picker.update(next); },
    destroy() { picker.destroy(); surface.controller.destroy(); },
  };
}
