(function () {
  const config = window.LETTER_CONFIG || {};
  const prefersReducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  const stageLock = document.getElementById("stage-lock");
  const stageEnvelope = document.getElementById("stage-envelope");
  const stageLetter = document.getElementById("stage-letter");

  const lockTitle = document.getElementById("lock-title");
  const passcodeDots = document.getElementById("passcode-dots");
  const dots = Array.from(passcodeDots.querySelectorAll(".dot"));
  const passcodeHint = document.getElementById("passcode-hint");
  const keypadDelete = document.getElementById("keypad-delete");

  const envelopeScene = document.querySelector(".envelope-scene");
  const envelope = document.getElementById("envelope");
  const envelopeRecipient = document.getElementById("envelope-recipient");
  const waxSeal = document.getElementById("wax-seal");

  const letterScroll = document.getElementById("letter-scroll");
  const letterDate = document.getElementById("letter-date");
  const letterGreeting = document.getElementById("letter-greeting");
  const letterBody = document.getElementById("letter-body");
  const letterClosing = document.getElementById("letter-closing");
  const letterSignature = document.getElementById("letter-signature");
  const foldBtn = document.getElementById("fold-btn");

  let enteredCode = "";
  let isCheckingCode = false;
  let isOpeningEnvelope = false;

  function populateContent() {
    const recipient = config.recipientName || "Joey";
    document.title = `For ${recipient}`;
    lockTitle.textContent = `For ${recipient}`;
    envelopeRecipient.textContent = recipient;
    letterDate.textContent = config.dateLabel || "";
    letterGreeting.textContent = config.greeting || `Dear ${recipient},`;
    letterClosing.textContent = config.closing || "Always yours,";
    letterSignature.textContent = config.signature || "";

    letterBody.innerHTML = "";
    const paragraphs = Array.isArray(config.paragraphs) ? config.paragraphs : [];
    paragraphs.forEach((text) => {
      const p = document.createElement("p");
      p.className = "letter-paragraph";
      p.textContent = text;
      letterBody.appendChild(p);
    });
  }

  function createAmbientMotes() {
    if (prefersReducedMotion) return;
    const container = document.getElementById("motes");
    if (!container) return;

    const count = 14;
    for (let i = 0; i < count; i += 1) {
      const mote = document.createElement("span");
      mote.className = "mote";
      const size = (Math.random() * 2.5 + 1.5).toFixed(1);
      mote.style.width = `${size}px`;
      mote.style.height = `${size}px`;
      mote.style.left = `${(Math.random() * 94 + 3).toFixed(1)}%`;
      mote.style.top = `${(Math.random() * 80 + 15).toFixed(1)}%`;
      mote.style.setProperty("--dur", `${(Math.random() * 8 + 10).toFixed(1)}s`);
      mote.style.setProperty("--delay", `${(Math.random() * -12).toFixed(1)}s`);
      mote.style.setProperty("--drift", `${(Math.random() * 32 - 16).toFixed(0)}px`);
      mote.style.setProperty("--alpha", (Math.random() * 0.25 + 0.15).toFixed(2));
      container.appendChild(mote);
    }
  }

  function switchStage(fromStage, toStage) {
    fromStage.classList.remove("is-active");
    fromStage.setAttribute("aria-hidden", "true");

    toStage.classList.add("is-active");
    toStage.setAttribute("aria-hidden", "false");
  }

  function updateDots() {
    dots.forEach((dot, idx) => {
      dot.classList.toggle("is-filled", idx < enteredCode.length);
    });
    passcodeDots.setAttribute("aria-label", `${enteredCode.length} of 4 digits entered`);
  }

  function handleDigit(digit) {
    if (isCheckingCode || enteredCode.length >= 4) return;
    enteredCode += digit;
    updateDots();

    if (enteredCode.length === 4) {
      verifyPasscode();
    }
  }

  function handleDelete() {
    if (isCheckingCode || enteredCode.length === 0) return;
    enteredCode = enteredCode.slice(0, -1);
    updateDots();
  }

  function verifyPasscode() {
    isCheckingCode = true;
    const expected = String(config.passcode || "0520");

    if (enteredCode === expected) {
      setTimeout(() => {
        switchStage(stageLock, stageEnvelope);
        isCheckingCode = false;
      }, 160);
      return;
    }

    passcodeDots.classList.add("is-error");
    passcodeHint.classList.add("is-error");
    passcodeHint.textContent = config.passcodeHint
      ? `Try again. Hint: ${config.passcodeHint}`
      : "Incorrect passcode";

    setTimeout(() => {
      passcodeDots.classList.remove("is-error");
      enteredCode = "";
      updateDots();
      isCheckingCode = false;
    }, 440);
  }

  function revealLetterParagraphs() {
    const paragraphs = letterBody.querySelectorAll(".letter-paragraph");
    paragraphs.forEach((p, index) => {
      const delay = prefersReducedMotion ? 0 : 120 + index * 75;
      setTimeout(() => {
        p.classList.add("is-visible");
      }, delay);
    });
  }

  function resetLetterParagraphs() {
    const paragraphs = letterBody.querySelectorAll(".letter-paragraph");
    paragraphs.forEach((p) => p.classList.remove("is-visible"));
  }

  function openEnvelope() {
    if (isOpeningEnvelope) return;
    isOpeningEnvelope = true;

    envelope.classList.add("is-opening");
    envelopeScene.classList.add("is-opening");

    const openDuration = prefersReducedMotion ? 180 : 720;
    setTimeout(() => {
      letterScroll.scrollTop = 0;
      switchStage(stageEnvelope, stageLetter);
      revealLetterParagraphs();
      isOpeningEnvelope = false;
    }, openDuration);
  }

  function foldBackToEnvelope() {
    switchStage(stageLetter, stageEnvelope);
    setTimeout(() => {
      envelope.classList.remove("is-opening");
      envelopeScene.classList.remove("is-opening");
      resetLetterParagraphs();
    }, 220);
  }

  function bindEvents() {
    document.querySelectorAll(".keypad-btn[data-digit]").forEach((btn) => {
      btn.addEventListener("click", () => {
        handleDigit(btn.getAttribute("data-digit"));
      });
    });

    keypadDelete.addEventListener("click", handleDelete);

    // Allow physical keyboard entry when testing on desktop
    window.addEventListener("keydown", (event) => {
      if (!stageLock.classList.contains("is-active")) return;
      if (/^[0-9]$/.test(event.key)) {
        handleDigit(event.key);
      } else if (event.key === "Backspace") {
        handleDelete();
      }
    });

    waxSeal.addEventListener("click", openEnvelope);
    foldBtn.addEventListener("click", foldBackToEnvelope);
  }

  populateContent();
  createAmbientMotes();
  bindEvents();
})();
