/* ==========================================================================
   An Evening for Priya — Interactive Proposal Logic & Rose Petal Confetti
   ========================================================================== */

(() => {
  const WIFE_NAME = "Priya Kanojiya";
  const FIRST_NAME = "Priya";

  const TEASER_MESSAGES = [
    `Nice try, ${FIRST_NAME}!`,
    "Oops, that button seems a little shy…",
    "The candles are already lit for us.",
    "Plot twist: “No” is out of service tonight.",
    "I think you meant the burgundy button.",
    `Still chasing No? You're cute when you're stubborn, ${FIRST_NAME}.`,
    "Okay fine, I fixed that button for you…"
  ];

  const MAX_DODGES_BEFORE_CONVERT = 6;

  // DOM References
  const proposalView = document.getElementById("proposal-view");
  const acceptedView = document.getElementById("accepted-view");
  const arena = document.getElementById("decision-arena");
  const btnYes = document.getElementById("btn-yes");
  const btnNo = document.getElementById("btn-no");
  const teaserMessage = document.getElementById("teaser-message");
  const attemptCounter = document.getElementById("attempt-counter");

  const choiceChips = document.querySelectorAll(".choice-chip");
  const noteInput = document.getElementById("sweet-note-input");
  const ticketCuisine = document.getElementById("ticket-cuisine");
  const ticketSlot = document.getElementById("ticket-slot");
  const ticketNoteRow = document.getElementById("ticket-note-row");
  const ticketNote = document.getElementById("ticket-note");
  const btnCopyReply = document.getElementById("btn-copy-reply");
  const copyBtnLabel = document.getElementById("copy-btn-label");
  const btnCalendar = document.getElementById("btn-calendar");
  const btnReplay = document.getElementById("btn-replay");
  const statusToast = document.getElementById("status-toast");
  const acceptedSubtitle = document.getElementById("accepted-subtitle");
  const canvas = document.getElementById("celebration-canvas");
  const ctx = canvas.getContext("2d");

  // State
  let dodgeCount = 0;
  let noConvertedToYes = false;
  let lastDodgeAt = 0;
  let toastTimer = null;

  const datePlan = {
    cuisine: "Indian Fine Dining",
    slot: "Tonight · 8:00 PM",
    note: ""
  };

  /* ------------------------------------------------------------------------
     Playful "No" Button Dodge Mechanics
     ------------------------------------------------------------------------ */

  function setTeaser(text) {
    teaserMessage.textContent = text;
    teaserMessage.classList.remove("is-pop");
    // Force reflow to restart pop animation cleanly
    void teaserMessage.offsetWidth;
    teaserMessage.classList.add("is-pop");
  }

  function updateAttemptCounter() {
    if (dodgeCount <= 0) {
      attemptCounter.hidden = true;
      return;
    }
    attemptCounter.hidden = false;
    if (noConvertedToYes) {
      attemptCounter.textContent = `“No” officially retired after ${dodgeCount} tries`;
    } else {
      const label = dodgeCount === 1 ? "attempt" : "attempts";
      attemptCounter.textContent = `Playful “No” ${label}: ${dodgeCount}`;
    }
  }

  function getSafePosition(pointerX, pointerY) {
    const arenaRect = arena.getBoundingClientRect();
    const yesRect = btnYes.getBoundingClientRect();
    const noWidth = btnNo.offsetWidth || 84;
    const noHeight = btnNo.offsetHeight || 46;
    const pad = 10;

    const minX = pad;
    const maxX = Math.max(minX, arenaRect.width - noWidth - pad);
    const minY = pad;
    const maxY = Math.max(minY, arenaRect.height - noHeight - pad);

    // Current Yes box relative to arena (with breathing margin)
    const yesMargin = 16;
    const yesBox = {
      left: yesRect.left - arenaRect.left - yesMargin,
      right: yesRect.right - arenaRect.left + yesMargin,
      top: yesRect.top - arenaRect.top - yesMargin,
      bottom: yesRect.bottom - arenaRect.top + yesMargin
    };

    const currentLeft = parseFloat(btnNo.style.left) || btnNo.getBoundingClientRect().left - arenaRect.left;
    const currentTop = parseFloat(btnNo.style.top) || btnNo.getBoundingClientRect().top - arenaRect.top;

    let bestCandidate = { x: maxX, y: minY, score: -1 };

    for (let i = 0; i < 40; i++) {
      const x = minX + Math.random() * (maxX - minX);
      const y = minY + Math.random() * (maxY - minY);

      const overlapsYes =
        x < yesBox.right &&
        x + noWidth > yesBox.left &&
        y < yesBox.bottom &&
        y + noHeight > yesBox.top;

      if (overlapsYes) continue;

      const distFromCurrent = Math.hypot(x - currentLeft, y - currentTop);
      const distFromPointer =
        typeof pointerX === "number" && typeof pointerY === "number"
          ? Math.hypot(
              arenaRect.left + x + noWidth / 2 - pointerX,
              arenaRect.top + y + noHeight / 2 - pointerY
            )
          : 120;

      const score = distFromCurrent * 0.65 + distFromPointer;
      if (score > bestCandidate.score) {
        bestCandidate = { x, y, score };
      }
    }

    return {
      left: Math.round(Math.min(maxX, Math.max(minX, bestCandidate.x))),
      top: Math.round(Math.min(maxY, Math.max(minY, bestCandidate.y)))
    };
  }

  function convertNoIntoYes() {
    noConvertedToYes = true;
    btnYes.style.setProperty("--yes-scale", "1");
    btnYes.style.transform = "scale(1)";
    btnNo.classList.remove("is-roaming");
    btnNo.classList.add("is-converted");
    btnNo.style.left = "";
    btnNo.style.top = "";
    btnNo.style.transform = "scale(1)";
    btnNo.setAttribute("aria-label", "Okay fine, yes to the dinner date!");
    btnNo.innerHTML = `<span class="btn-icon" aria-hidden="true">&hearts;</span><span>Okay fine, YES!</span>`;
    setTeaser(TEASER_MESSAGES[TEASER_MESSAGES.length - 1]);
    updateAttemptCounter();
  }

  function dodgeNoButton(event) {
    if (noConvertedToYes) return;

    const now = performance.now();
    if (now - lastDodgeAt < 110) return;
    lastDodgeAt = now;

    dodgeCount += 1;

    // Gentle Yes button confidence boost
    const yesScale = Math.min(1.22, 1 + dodgeCount * 0.036);
    btnYes.style.setProperty("--yes-scale", yesScale.toFixed(3));
    btnYes.style.transform = `scale(${yesScale.toFixed(3)})`;

    if (dodgeCount >= MAX_DODGES_BEFORE_CONVERT) {
      convertNoIntoYes();
      return;
    }

    // Switch to roaming position inside arena on first dodge
    if (!btnNo.classList.contains("is-roaming")) {
      const arenaRect = arena.getBoundingClientRect();
      const noRect = btnNo.getBoundingClientRect();
      btnNo.style.left = `${Math.round(noRect.left - arenaRect.left)}px`;
      btnNo.style.top = `${Math.round(noRect.top - arenaRect.top)}px`;
      btnNo.classList.add("is-roaming");
      void btnNo.offsetWidth;
    }

    const pointerX = event?.clientX ?? event?.touches?.[0]?.clientX;
    const pointerY = event?.clientY ?? event?.touches?.[0]?.clientY;

    const nextPos = getSafePosition(pointerX, pointerY);
    const noScale = Math.max(0.76, 1 - dodgeCount * 0.042);

    btnNo.style.left = `${nextPos.left}px`;
    btnNo.style.top = `${nextPos.top}px`;
    btnNo.style.transform = `scale(${noScale.toFixed(3)})`;

    const msgIndex = (dodgeCount - 1) % (TEASER_MESSAGES.length - 1);
    setTeaser(TEASER_MESSAGES[msgIndex]);
    updateAttemptCounter();
  }

  // Hover dodge on desktop pointers
  btnNo.addEventListener("pointerenter", (event) => {
    if (event.pointerType === "mouse") {
      dodgeNoButton(event);
    }
  });

  // Immediate touch dodge on mobile so "No" can never be tapped
  btnNo.addEventListener(
    "touchstart",
    (event) => {
      if (!noConvertedToYes) {
        event.preventDefault();
        dodgeNoButton(event);
      }
    },
    { passive: false }
  );

  // Intercept any click / keyboard activation on "No"
  btnNo.addEventListener("click", (event) => {
    if (noConvertedToYes) {
      acceptDateProposal();
      return;
    }
    event.preventDefault();
    dodgeNoButton(event);
  });

  // Keep roaming button safely inside arena on window resize
  window.addEventListener("resize", () => {
    resizeCanvas();
    if (btnNo.classList.contains("is-roaming") && !noConvertedToYes) {
      const nextPos = getSafePosition();
      btnNo.style.left = `${nextPos.left}px`;
      btnNo.style.top = `${nextPos.top}px`;
    }
  });

  /* ------------------------------------------------------------------------
     Accept Proposal & View Transitions
     ------------------------------------------------------------------------ */

  function acceptDateProposal() {
    if (dodgeCount === 0) {
      acceptedSubtitle.textContent =
        "Straight to Yes on the very first try! Pick how you'd like our evening to unfold.";
    } else if (noConvertedToYes) {
      acceptedSubtitle.textContent = `After ${dodgeCount} adorable attempts to resist, we both know Yes was inevitable. Now pick the vibe below!`;
    } else {
      acceptedSubtitle.textContent =
        "Best decision of the evening. Now let's make it completely yours—pick the vibe below.";
    }

    proposalView.classList.remove("is-active");
    proposalView.classList.add("is-hidden");

    setTimeout(() => {
      proposalView.hidden = true;
      acceptedView.hidden = false;
      acceptedView.classList.remove("is-hidden");
      void acceptedView.offsetWidth;
      acceptedView.classList.add("is-active");
      window.scrollTo({ top: 0, behavior: "smooth" });
      launchCelebration();
    }, 260);
  }

  function resetProposal() {
    dodgeCount = 0;
    noConvertedToYes = false;
    btnNo.classList.remove("is-roaming", "is-converted");
    btnNo.style.left = "";
    btnNo.style.top = "";
    btnNo.style.transform = "";
    btnNo.textContent = "No";
    btnNo.setAttribute("aria-label", "No (good luck clicking this)");

    btnYes.style.setProperty("--yes-scale", "1");
    btnYes.style.transform = "";

    setTeaser("Hint: There is really only one right answer tonight.");
    updateAttemptCounter();
    showToast("");

    acceptedView.classList.remove("is-active");
    acceptedView.classList.add("is-hidden");

    setTimeout(() => {
      acceptedView.hidden = true;
      proposalView.hidden = false;
      proposalView.classList.remove("is-hidden");
      void proposalView.offsetWidth;
      proposalView.classList.add("is-active");
      window.scrollTo({ top: 0, behavior: "smooth" });
    }, 220);
  }

  btnYes.addEventListener("click", acceptDateProposal);
  btnReplay.addEventListener("click", resetProposal);

  /* ------------------------------------------------------------------------
     Ticket Preference Controls
     ------------------------------------------------------------------------ */

  function syncTicket() {
    ticketCuisine.textContent = datePlan.cuisine;
    ticketSlot.textContent = datePlan.slot;

    const trimmed = datePlan.note.trim();
    if (trimmed) {
      ticketNote.textContent = trimmed;
      ticketNoteRow.hidden = false;
    } else {
      ticketNoteRow.hidden = true;
    }
  }

  choiceChips.forEach((chip) => {
    chip.setAttribute("aria-pressed", chip.classList.contains("is-selected") ? "true" : "false");

    chip.addEventListener("click", () => {
      const group = chip.dataset.group;
      const value = chip.dataset.value;

      document.querySelectorAll(`.choice-chip[data-group="${group}"]`).forEach((btn) => {
        btn.classList.remove("is-selected");
        btn.setAttribute("aria-pressed", "false");
      });

      chip.classList.add("is-selected");
      chip.setAttribute("aria-pressed", "true");

      datePlan[group] = value;
      syncTicket();
    });
  });

  noteInput.addEventListener("input", () => {
    datePlan.note = noteInput.value;
    syncTicket();
  });

  /* ------------------------------------------------------------------------
     Copy Confirmation Message & .ics Calendar Download
     ------------------------------------------------------------------------ */

  function showToast(message) {
    if (toastTimer) clearTimeout(toastTimer);
    statusToast.textContent = message;
    if (message) {
      toastTimer = setTimeout(() => {
        statusToast.textContent = "";
      }, 3600);
    }
  }

  async function copyConfirmationReply() {
    const noteLine = datePlan.note.trim() ? `\nSpecial wish: ${datePlan.note.trim()}` : "";
    const message =
      `YES! It's a dinner date!\n` +
      `Cuisine: ${datePlan.cuisine}\n` +
      `Evening: ${datePlan.slot}${noteLine}\n` +
      `— Love, ${WIFE_NAME}`;

    try {
      if (navigator.clipboard && window.isSecureContext) {
        await navigator.clipboard.writeText(message);
      } else {
        const helper = document.createElement("textarea");
        helper.value = message;
        helper.style.position = "fixed";
        helper.style.opacity = "0";
        document.body.appendChild(helper);
        helper.select();
        document.execCommand("copy");
        document.body.removeChild(helper);
      }

      copyBtnLabel.textContent = "Copied to Clipboard!";
      showToast("Ready to paste and send on WhatsApp or text.");
      setTimeout(() => {
        copyBtnLabel.textContent = "Copy Confirmation Reply";
      }, 2400);
    } catch {
      showToast("Couldn't copy automatically—take a screenshot of your pass!");
    }
  }

  function computeEventStart() {
    const now = new Date();
    const target = new Date(now);
    target.setHours(20, 0, 0, 0);

    if (datePlan.slot.includes("Friday")) {
      const day = now.getDay();
      let daysAhead = (5 - day + 7) % 7;
      if (daysAhead === 0 && now.getHours() >= 20) daysAhead = 7;
      target.setDate(now.getDate() + daysAhead);
    } else if (datePlan.slot.includes("Saturday")) {
      const day = now.getDay();
      let daysAhead = (6 - day + 7) % 7;
      if (daysAhead === 0 && now.getHours() >= 20) daysAhead = 7;
      target.setDate(now.getDate() + daysAhead);
    } else if (now.getHours() >= 20) {
      target.setDate(now.getDate() + 1);
    }

    return target;
  }

  function formatIcsDate(date) {
    const pad = (n) => String(n).padStart(2, "0");
    return (
      `${date.getUTCFullYear()}${pad(date.getUTCMonth() + 1)}${pad(date.getUTCDate())}T` +
      `${pad(date.getUTCHours())}${pad(date.getUTCMinutes())}${pad(date.getUTCSeconds())}Z`
    );
  }

  function downloadCalendarInvite() {
    const start = computeEventStart();
    const end = new Date(start.getTime() + 2 * 60 * 60 * 1000);
    const noteText = datePlan.note.trim() ? `\\nSpecial wish: ${datePlan.note.trim()}` : "";

    const icsLines = [
      "BEGIN:VCALENDAR",
      "VERSION:2.0",
      "PRODID:-//Priya Dinner Date//Invitation//EN",
      "CALSCALE:GREGORIAN",
      "BEGIN:VEVENT",
      `UID:priya-dinner-${Date.now()}@datepass`,
      `DTSTAMP:${formatIcsDate(new Date())}`,
      `DTSTART:${formatIcsDate(start)}`,
      `DTEND:${formatIcsDate(end)}`,
      `SUMMARY:Dinner Date with ${WIFE_NAME}`,
      `DESCRIPTION:Cuisine: ${datePlan.cuisine}\\nDress code: Your gorgeous smile${noteText}`,
      "STATUS:CONFIRMED",
      "END:VEVENT",
      "END:VCALENDAR"
    ].join("\r\n");

    const blob = new Blob([icsLines], { type: "text/calendar;charset=utf-8" });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.download = "dinner-date-with-priya.ics";
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);

    showToast("Calendar invite downloaded—see you at 8:00 PM!");
  }

  btnCopyReply.addEventListener("click", copyConfirmationReply);
  btnCalendar.addEventListener("click", downloadCalendarInvite);

  /* ------------------------------------------------------------------------
     Canvas Rose Petals & Antique Gold Foil Celebration
     ------------------------------------------------------------------------ */

  const prefersReducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  let particles = [];
  let rafId = null;

  function resizeCanvas() {
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    canvas.width = Math.floor(window.innerWidth * dpr);
    canvas.height = Math.floor(window.innerHeight * dpr);
    canvas.style.width = `${window.innerWidth}px`;
    canvas.style.height = `${window.innerHeight}px`;
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  }

  function createParticle(fromTop = false) {
    const palette = ["#C87D87", "#DF9FA6", "#6B1F2E", "#D6B076", "#F0CFD3"];
    const shapes = ["petal", "petal", "confetti", "heart"];
    const shape = shapes[Math.floor(Math.random() * shapes.length)];
    const w = window.innerWidth;
    const h = window.innerHeight;

    return {
      x: fromTop ? Math.random() * w : w * 0.5 + (Math.random() - 0.5) * 140,
      y: fromTop ? -20 - Math.random() * 80 : h * 0.38 + (Math.random() - 0.5) * 60,
      vx: fromTop ? (Math.random() - 0.5) * 1.4 : (Math.random() - 0.5) * 9.5,
      vy: fromTop ? 1.2 + Math.random() * 1.8 : -4.5 - Math.random() * 6.5,
      gravity: fromTop ? 0.012 : 0.14,
      size: shape === "heart" ? 7 + Math.random() * 5 : 6 + Math.random() * 6,
      rotation: Math.random() * Math.PI * 2,
      spin: (Math.random() - 0.5) * 0.09,
      wobble: Math.random() * Math.PI * 2,
      wobbleSpeed: 0.02 + Math.random() * 0.03,
      color: palette[Math.floor(Math.random() * palette.length)],
      shape,
      alpha: 0.92,
      life: 0,
      maxLife: fromTop ? 260 + Math.random() * 120 : 170 + Math.random() * 110
    };
  }

  function drawHeart(size) {
    ctx.beginPath();
    ctx.moveTo(0, size * 0.35);
    ctx.bezierCurveTo(-size * 0.65, -size * 0.3, -size * 0.95, size * 0.45, 0, size);
    ctx.bezierCurveTo(size * 0.95, size * 0.45, size * 0.65, -size * 0.3, 0, size * 0.35);
    ctx.closePath();
    ctx.fill();
  }

  function drawPetal(size) {
    ctx.beginPath();
    ctx.moveTo(0, -size * 0.7);
    ctx.bezierCurveTo(size * 0.65, -size * 0.4, size * 0.6, size * 0.55, 0, size * 0.75);
    ctx.bezierCurveTo(-size * 0.6, size * 0.55, -size * 0.65, -size * 0.4, 0, -size * 0.7);
    ctx.closePath();
    ctx.fill();
  }

  function animateParticles() {
    ctx.clearRect(0, 0, window.innerWidth, window.innerHeight);

    particles = particles.filter((p) => p.life < p.maxLife && p.y < window.innerHeight + 40);

    for (const p of particles) {
      p.life += 1;
      p.wobble += p.wobbleSpeed;
      p.vy += p.gravity;
      p.vx *= 0.992;
      p.x += p.vx + Math.sin(p.wobble) * 0.55;
      p.y += p.vy;
      p.rotation += p.spin;

      const fadeStart = p.maxLife * 0.7;
      p.alpha = p.life > fadeStart ? Math.max(0, 1 - (p.life - fadeStart) / (p.maxLife - fadeStart)) : 0.92;

      ctx.save();
      ctx.translate(p.x, p.y);
      ctx.rotate(p.rotation);
      ctx.globalAlpha = p.alpha;
      ctx.fillStyle = p.color;

      if (p.shape === "heart") {
        drawHeart(p.size);
      } else if (p.shape === "petal") {
        drawPetal(p.size);
      } else {
        ctx.fillRect(-p.size * 0.5, -p.size * 0.25, p.size, p.size * 0.45);
      }

      ctx.restore();
    }

    if (particles.length > 0) {
      rafId = requestAnimationFrame(animateParticles);
    } else {
      rafId = null;
      ctx.clearRect(0, 0, window.innerWidth, window.innerHeight);
    }
  }

  function launchCelebration() {
    if (prefersReducedMotion) return;
    resizeCanvas();

    const burstCount = 78;
    for (let i = 0; i < burstCount; i++) {
      particles.push(createParticle(false));
    }

    // Gentle second wave of floating rose petals
    setTimeout(() => {
      for (let i = 0; i < 36; i++) {
        particles.push(createParticle(true));
      }
      if (!rafId) animateParticles();
    }, 380);

    if (!rafId) animateParticles();
  }

  // Initialize
  resizeCanvas();
  syncTicket();
})();
