
(() => {
  "use strict";

  if (window.__EXTRACT_ANIMATIONS_INITIALIZED__) return;
  window.__EXTRACT_ANIMATIONS_INITIALIZED__ = true;

  const ANALYSIS_COLOR = "#a9b4c4";
  const SUCCESS_COLOR = "#dce5f0";
  const ERROR_COLOR = "#d99a9e";

  const ERROR_CODES = Object.freeze({
    "EX-01": "Некорректная ссылка",
    "EX-02": "Неподдерживаемая платформа",
    "EX-03": "Видео удалено",
    "EX-04": "Видео недоступно",
    "EX-05": "Приватное видео",
    "EX-06": "Ошибка сети",
    "EX-07": "Ошибка извлечения аудио",
    "EX-08": "Превышен допустимый размер файла"
  });

  // =========================================================
  // 01. АНИМАЦИЯ АНАЛИЗА
  // =========================================================

  const analysisSvg = `
    <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 36 36"
      role="presentation" focusable="false">
      <style>
        .box5532 {
          fill: currentColor;
          transform-origin: 50% 50%;
        }

        @keyframes box5532-1 {
          9.0909% { transform: translate(-12px,0); }
          18.1818%,27.2727% { transform: translate(0,0); }
          36.3636%,63.6363% { transform: translate(12px,12px); }
          72.7272% { transform: translate(12px,0); }
          81.8181% { transform: translate(0,0); }
          90.909% { transform: translate(-12px,0); }
          100% { transform: translate(0,0); }
        }
        .box5532:nth-child(1) { animation: box5532-1 4s infinite; }

        @keyframes box5532-2 {
          9.0909% { transform: translate(0,0); }
          18.1818% { transform: translate(12px,0); }
          27.2727% { transform: translate(0,0); }
          36.3636%,72.7272% { transform: translate(12px,0); }
          45.4545%,63.6363% { transform: translate(12px,12px); }
          81.8181%,90.909% { transform: translate(0,12px); }
          100% { transform: translate(0,0); }
        }
        .box5532:nth-child(2) { animation: box5532-2 4s infinite; }

        @keyframes box5532-3 {
          9.0909%,18.1818% { transform: translate(-12px,0); }
          27.2727% { transform: translate(0,0); }
          36.3636%,72.7272% { transform: translate(-12px,0); }
          81.8181% { transform: translate(-12px,-12px); }
          90.909% { transform: translate(0,-12px); }
          100% { transform: translate(0,0); }
        }
        .box5532:nth-child(3) { animation: box5532-3 4s infinite; }

        @keyframes box5532-4 {
          9.0909%,18.1818% { transform: translate(-12px,0); }
          27.2727% { transform: translate(-12px,-12px); }
          36.3636% { transform: translate(0,-12px); }
          45.4545% { transform: translate(0,0); }
          54.5454%,72.7272% { transform: translate(0,-12px); }
          81.8181% { transform: translate(-12px,-12px); }
          90.909% { transform: translate(-12px,0); }
          100% { transform: translate(0,0); }
        }
        .box5532:nth-child(4) { animation: box5532-4 4s infinite; }

        @keyframes box5532-5 {
          9.0909%,27.2727% { transform: translate(0,0); }
          36.3636%,72.7272% { transform: translate(12px,0); }
          81.8181% { transform: translate(12px,-12px); }
          90.909% { transform: translate(0,-12px); }
          100% { transform: translate(0,0); }
        }
        .box5532:nth-child(5) { animation: box5532-5 4s infinite; }

        @keyframes box5532-6 {
          9.0909% { transform: translate(0,0); }
          18.1818%,27.2727% { transform: translate(-12px,0); }
          36.3636%,63.6363% { transform: translate(0,0); }
          72.7272% { transform: translate(0,12px); }
          81.8181% { transform: translate(-12px,12px); }
          90.909% { transform: translate(-12px,0); }
          100% { transform: translate(0,0); }
        }
        .box5532:nth-child(6) { animation: box5532-6 4s infinite; }

        @keyframes box5532-7 {
          9.0909%,27.2727% { transform: translate(12px,0); }
          36.3636% { transform: translate(0,0); }
          45.4545% { transform: translate(0,-12px); }
          54.5454% { transform: translate(12px,-12px); }
          63.6363%,72.7272% { transform: translate(0,-12px); }
          81.8181% { transform: translate(0,0); }
          90.909% { transform: translate(12px,0); }
          100% { transform: translate(0,0); }
        }
        .box5532:nth-child(7) { animation: box5532-7 4s infinite; }

        @keyframes box5532-8 {
          9.0909% { transform: translate(0,0); }
          18.1818% { transform: translate(-12px,0); }
          27.2727% { transform: translate(-12px,-12px); }
          36.3636%,72.7272% { transform: translate(0,-12px); }
          81.8181% { transform: translate(12px,-12px); }
          90.909% { transform: translate(12px,0); }
          100% { transform: translate(0,0); }
        }
        .box5532:nth-child(8) { animation: box5532-8 4s infinite; }

        @keyframes box5532-9 {
          9.0909%,18.1818% { transform: translate(-12px,0); }
          27.2727% { transform: translate(0,0); }
          36.3636% { transform: translate(-12px,0); }
          45.4545%,54.5454% { transform: translate(0,0); }
          63.6363%,72.7272% { transform: translate(-12px,0); }
          81.8181% { transform: translate(-24px,0); }
          90.909% { transform: translate(-12px,0); }
          100% { transform: translate(0,0); }
        }
        .box5532:nth-child(9) { animation: box5532-9 4s infinite; }
      </style>
      <g>
        <rect class="box5532" x="13" y="1" rx="1" width="10" height="10"/>
        <rect class="box5532" x="13" y="1" rx="1" width="10" height="10"/>
        <rect class="box5532" x="25" y="25" rx="1" width="10" height="10"/>
        <rect class="box5532" x="13" y="13" rx="1" width="10" height="10"/>
        <rect class="box5532" x="13" y="13" rx="1" width="10" height="10"/>
        <rect class="box5532" x="25" y="13" rx="1" width="10" height="10"/>
        <rect class="box5532" x="1" y="25" rx="1" width="10" height="10"/>
        <rect class="box5532" x="13" y="25" rx="1" width="10" height="10"/>
        <rect class="box5532" x="25" y="25" rx="1" width="10" height="10"/>
      </g>
    </svg>
  `;

  // =========================================================
  // 02. АНИМАЦИЯ ИЗВЛЕЧЕНИЯ
  // =========================================================

  const extractionSvg = `
    <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 240 240"
      role="presentation" focusable="false">
      <style>
        .pl1123__ring {
          animation: ringA 2s linear infinite;
          fill: none;
          stroke: currentColor;
          stroke-linecap: round;
        }
        .pl1123__ring--b { animation-name: ringB; }
        .pl1123__ring--c { animation-name: ringC; }
        .pl1123__ring--d { animation-name: ringD; }

        @keyframes ringA {
          from, 4% { stroke-dasharray:0 660; stroke-width:20; stroke-dashoffset:-330; }
          12% { stroke-dasharray:60 600; stroke-width:30; stroke-dashoffset:-335; }
          32% { stroke-dasharray:60 600; stroke-width:30; stroke-dashoffset:-595; }
          40%,54% { stroke-dasharray:0 660; stroke-width:20; stroke-dashoffset:-660; }
          62% { stroke-dasharray:60 600; stroke-width:30; stroke-dashoffset:-665; }
          82% { stroke-dasharray:60 600; stroke-width:30; stroke-dashoffset:-925; }
          90%,to { stroke-dasharray:0 660; stroke-width:20; stroke-dashoffset:-990; }
        }
        @keyframes ringB {
          from,12% { stroke-dasharray:0 220; stroke-width:20; stroke-dashoffset:-110; }
          20% { stroke-dasharray:20 200; stroke-width:30; stroke-dashoffset:-115; }
          40% { stroke-dasharray:20 200; stroke-width:30; stroke-dashoffset:-195; }
          48%,62% { stroke-dasharray:0 220; stroke-width:20; stroke-dashoffset:-220; }
          70% { stroke-dasharray:20 200; stroke-width:30; stroke-dashoffset:-225; }
          90% { stroke-dasharray:20 200; stroke-width:30; stroke-dashoffset:-305; }
          98%,to { stroke-dasharray:0 220; stroke-width:20; stroke-dashoffset:-330; }
        }
        @keyframes ringC {
          from { stroke-dasharray:0 440; stroke-width:20; stroke-dashoffset:0; }
          8% { stroke-dasharray:40 400; stroke-width:30; stroke-dashoffset:-5; }
          28% { stroke-dasharray:40 400; stroke-width:30; stroke-dashoffset:-175; }
          36%,58% { stroke-dasharray:0 440; stroke-width:20; stroke-dashoffset:-220; }
          66% { stroke-dasharray:40 400; stroke-width:30; stroke-dashoffset:-225; }
          86% { stroke-dasharray:40 400; stroke-width:30; stroke-dashoffset:-395; }
          94%,to { stroke-dasharray:0 440; stroke-width:20; stroke-dashoffset:-440; }
        }
        @keyframes ringD {
          from,8% { stroke-dasharray:0 440; stroke-width:20; stroke-dashoffset:0; }
          16% { stroke-dasharray:40 400; stroke-width:30; stroke-dashoffset:-5; }
          36% { stroke-dasharray:40 400; stroke-width:30; stroke-dashoffset:-175; }
          44%,50% { stroke-dasharray:0 440; stroke-width:20; stroke-dashoffset:-220; }
          58% { stroke-dasharray:40 400; stroke-width:30; stroke-dashoffset:-225; }
          78% { stroke-dasharray:40 400; stroke-width:30; stroke-dashoffset:-395; }
          86%,to { stroke-dasharray:0 440; stroke-width:20; stroke-dashoffset:-440; }
        }
      </style>
      <circle class="pl1123__ring pl1123__ring--a" cx="120" cy="120" r="105" stroke-dasharray="0 660" stroke-dashoffset="-330"/>
      <circle class="pl1123__ring pl1123__ring--b" cx="120" cy="120" r="35" stroke-dasharray="0 220" stroke-dashoffset="-110"/>
      <circle class="pl1123__ring pl1123__ring--c" cx="85" cy="120" r="70" stroke-dasharray="0 440"/>
      <circle class="pl1123__ring pl1123__ring--d" cx="155" cy="120" r="70" stroke-dasharray="0 440"/>
    </svg>
  `;

  // =========================================================
  // 03. СТИЛИ
  // =========================================================

  function addStyles() {
    let style = document.getElementById("extract-loader-styles");

    if (!style) {
      style = document.createElement("style");
      style.id = "extract-loader-styles";
      document.head.appendChild(style);
    }

    style.textContent = `
      .extract-loader {
        width:78px!important;
        height:78px!important;
        min-width:78px;
        min-height:78px;
        display:grid!important;
        place-items:center;
        margin:0 auto 30px!important;
        padding:0!important;
        color:${ANALYSIS_COLOR}!important;
        background:transparent!important;
        border:0!important;
        box-shadow:none!important;
        overflow:visible!important;
        line-height:0;
        flex:0 0 78px;
      }

      .extract-loader svg {
        display:block;
        width:100%!important;
        height:100%!important;
        overflow:visible;
      }

      .extract-loader--analysis svg {
        width:72px!important;
        height:72px!important;
      }

      .extract-loader--extraction svg {
        width:78px!important;
        height:78px!important;
      }

      .extract-success-mark {
        width:112px;
        height:112px;
        display:grid;
        place-items:center;
        margin:0 auto 30px;
        color:${SUCCESS_COLOR};
        background:transparent;
        border:0;
        box-shadow:none;
        overflow:visible;
      }

      .extract-success-mark svg {
        display:block;
        width:100%;
        height:100%;
        overflow:visible;
      }

      .extract-success-ring {
        fill:none;
        stroke:${SUCCESS_COLOR};
        stroke-width:2.2;
        stroke-linecap:round;
        stroke-dasharray:214;
        stroke-dashoffset:214;
        opacity:0;
      }

      .extract-success-check {
        fill:none;
        stroke:#f0f3f7;
        stroke-width:3.2;
        stroke-linecap:round;
        stroke-linejoin:round;
        stroke-dasharray:56;
        stroke-dashoffset:56;
        opacity:0;
      }

      .extract-success-pulse {
        fill:none;
        stroke:${SUCCESS_COLOR};
        stroke-width:1.3;
        opacity:0;
        transform:scale(.82);
        transform-box:fill-box;
        transform-origin:center;
      }

      #complete-view.extract-success-active .extract-success-ring {
        animation:extract-ring-draw .85s cubic-bezier(.45,0,.2,1) both;
      }

      #complete-view.extract-success-active .extract-success-check {
        animation:extract-check-draw .55s cubic-bezier(.2,.75,.25,1) .72s both;
      }

      #complete-view.extract-success-active .extract-success-pulse {
        animation:extract-success-pulse .9s cubic-bezier(.16,.65,.3,1) 1.12s both;
      }

      @keyframes extract-ring-draw {
        0% { stroke-dashoffset:214; opacity:0; transform:scale(.88); }
        18% { opacity:1; }
        100% { stroke-dashoffset:0; opacity:1; transform:scale(1); }
      }

      @keyframes extract-check-draw {
        0% { stroke-dashoffset:56; opacity:0; }
        15% { opacity:1; }
        100% { stroke-dashoffset:0; opacity:1; }
      }

      @keyframes extract-success-pulse {
        0% { opacity:0; transform:scale(.82); }
        35% { opacity:.48; }
        100% { opacity:0; transform:scale(1.16); }
      }

      .extract-feedback {
        position:fixed!important;
        z-index:10000!important;
        top:calc(env(safe-area-inset-top,0px) + 76px);
        left:50%;
        width:max-content;
        max-width:calc(100vw - 32px);
        min-height:34px;
        box-sizing:border-box;
        display:flex;
        align-items:center;
        justify-content:center;
        gap:8px;
        padding:6px 12px 6px 7px;
        border:1px solid rgba(169,180,196,.20);
        border-radius:999px;
        background:rgba(17,21,29,.72);
        -webkit-backdrop-filter:blur(14px) saturate(.85);
        backdrop-filter:blur(14px) saturate(.85);
        box-shadow:0 5px 20px rgba(0,0,0,.16),inset 0 1px 0 rgba(255,255,255,.035);
        color:${SUCCESS_COLOR};
        pointer-events:none;
        opacity:0;
        visibility:hidden;
        transform:translateX(-50%);
        transition:opacity .35s ease,visibility 0s linear .35s;
        will-change:opacity;
      }

      .extract-feedback.is-visible {
        opacity:1;
        visibility:visible;
        transition:opacity .35s ease,visibility 0s linear 0s;
      }

      .extract-feedback-icon {
        width:20px;
        height:20px;
        min-width:20px;
        display:grid;
        place-items:center;
        border:1px solid currentColor;
        border-radius:50%;
        color:currentColor;
        opacity:.9;
      }

      .extract-feedback-icon svg {
        display:block;
        width:11px;
        height:11px;
        fill:none;
        stroke:currentColor;
        stroke-width:1.8;
        stroke-linecap:round;
        stroke-linejoin:round;
      }

      .extract-feedback-title {
        margin:0;
        color:currentColor;
        font-family:inherit;
        font-size:10px;
        line-height:1;
        font-weight:500;
        letter-spacing:1.15px;
        text-transform:uppercase;
        white-space:nowrap;
      }

      .extract-feedback[data-state="success"] {
        color:${SUCCESS_COLOR};
        border-color:rgba(169,180,196,.22);
      }

      .extract-feedback[data-state="error"] {
        color:${ERROR_COLOR};
        border-color:rgba(217,154,158,.25);
        background:rgba(28,16,20,.76);
      }

      @media(max-width:380px) {
        .extract-loader {
          width:70px!important;
          height:70px!important;
          min-width:70px;
          min-height:70px;
          flex-basis:70px;
        }
        .extract-success-mark {
          width:104px;
          height:104px;
        }
        .extract-feedback {
          top:calc(env(safe-area-inset-top,0px) + 68px);
        }
      }

      @media(prefers-reduced-motion:reduce) {
        #complete-view.extract-success-active .extract-success-ring,
        #complete-view.extract-success-active .extract-success-check {
          animation:none!important;
          stroke-dashoffset:0!important;
          opacity:1!important;
        }
        #complete-view.extract-success-active .extract-success-pulse {
          display:none!important;
          animation:none!important;
        }
        .extract-feedback,
        .extract-feedback.is-visible {
          transition:opacity .15s linear,visibility .15s linear;
        }
      }
    `;
  }

  // =========================================================
  // 04. ЗАГРУЗОЧНЫЕ АНИМАЦИИ
  // =========================================================

  function mountLoader(selector, className, markup) {
    const host = document.querySelector(selector);
    if (!host) return null;

    host.className = `extract-loader ${className}`;
    host.innerHTML = markup;
    host.setAttribute("aria-hidden", "true");

    return host;
  }

  function initLoaders() {
    const analysis = mountLoader(
      ".analyzing-icon",
      "extract-loader--analysis",
      analysisSvg
    );

    const extraction = mountLoader(
      ".audio-visual",
      "extract-loader--extraction",
      extractionSvg
    );

    const loaders = [analysis, extraction].filter(Boolean);

    if (!loaders.length) return;

    if ("IntersectionObserver" in window) {
      const observer = new IntersectionObserver(entries => {
        entries.forEach(entry => {
          entry.target.classList.toggle(
            "is-visible",
            entry.isIntersecting &&
            document.visibilityState === "visible"
          );
        });
      }, { threshold:0.15 });

      loaders.forEach(loader => observer.observe(loader));

      document.addEventListener("visibilitychange", () => {
        if (document.visibilityState === "hidden") {
          loaders.forEach(loader => loader.classList.remove("is-visible"));
        }
      });
    } else {
      loaders.forEach(loader => loader.classList.add("is-visible"));
    }
  }

  // =========================================================
  // 05. ФИНАЛЬНАЯ ГАЛОЧКА
  // =========================================================

  function mountSuccessAnimation(completeView) {
    const content =
      completeView.querySelector(".complete-content") || completeView;

    let host = content.querySelector(".extract-success-mark");

    if (!host) {
      host = document.createElement("div");
      host.className = "extract-success-mark";
      host.setAttribute("aria-hidden", "true");

      const heading = content.querySelector("h2");

      if (heading) {
        content.insertBefore(host, heading);
      } else {
        content.insertBefore(host, content.firstChild);
      }
    }

    host.innerHTML = `
      <svg xmlns="http://www.w3.org/2000/svg"
        viewBox="0 0 100 100"
        role="presentation"
        focusable="false">
        <circle class="extract-success-pulse" cx="50" cy="50" r="43"/>
        <circle class="extract-success-ring" cx="50" cy="50" r="34"/>
        <path class="extract-success-check" d="M31 50.5 L44 63 L69 37"/>
      </svg>
    `;

    return host;
  }

  function initSuccessAnimation() {
    const completeView = document.getElementById("complete-view");
    if (!completeView) return;

    const host = mountSuccessAnimation(completeView);
    if (!host) return;

    let wasActive = false;
    let animationFrame = 0;

    function isVisible() {
      // Не проверяем opacity: во время перехода она временно равна нулю.
      // Основной сигнал появления экрана — класс active.
      if (!completeView.classList.contains("active")) {
        return false;
      }

      const style = window.getComputedStyle(completeView);

      return (
        style.display !== "none" &&
        style.visibility !== "hidden" &&
        !completeView.hidden
      );
    }

    function resetAnimation() {
      cancelAnimationFrame(animationFrame);
      completeView.classList.remove("extract-success-active");

      const ring = host.querySelector(".extract-success-ring");
      const check = host.querySelector(".extract-success-check");
      const pulse = host.querySelector(".extract-success-pulse");

      if (ring) {
        ring.style.animation = "none";
        ring.style.strokeDashoffset = "214";
        ring.style.opacity = "0";
      }

      if (check) {
        check.style.animation = "none";
        check.style.strokeDashoffset = "56";
        check.style.opacity = "0";
      }

      if (pulse) {
        pulse.style.animation = "none";
        pulse.style.opacity = "0";
      }

      void host.getBoundingClientRect();

      if (ring) ring.style.animation = "";
      if (check) check.style.animation = "";
      if (pulse) pulse.style.animation = "";
    }

    function startAnimation() {
      resetAnimation();

      animationFrame = requestAnimationFrame(() => {
        completeView.classList.add("extract-success-active");
      });
    }

    function update() {
      const active = isVisible();

      if (active && !wasActive) {
        wasActive = true;
        startAnimation();
        return;
      }

      if (!active && wasActive) {
        wasActive = false;
        resetAnimation();
      }
    }

    const observer = new MutationObserver(update);

    observer.observe(completeView, {
      attributes:true,
      attributeFilter:["class","style","hidden"]
    });

    document.addEventListener("visibilitychange", update);

    // Повторная проверка после завершения перехода экрана.
    completeView.addEventListener("transitionend", update);

    update();
  }

  // =========================================================
  // 06. УВЕДОМЛЕНИЯ
  // =========================================================

  let hideTimer = 0;
  let lastFeedbackKey = "";
  let feedbackHost = null;

  function createFeedback() {
    let host = document.getElementById("extract-feedback");

    if (host) {
      feedbackHost = host;
      return host;
    }

    host = document.createElement("div");
    host.id = "extract-feedback";
    host.className = "extract-feedback";
    host.setAttribute("role", "status");
    host.setAttribute("aria-live", "polite");
    host.setAttribute("aria-atomic", "true");

    host.innerHTML = `
      <div class="extract-feedback-icon" aria-hidden="true"></div>
      <p class="extract-feedback-title"></p>
    `;

    document.body.appendChild(host);
    feedbackHost = host;

    return host;
  }

  function getFeedbackIcon(type) {
    if (type === "success") {
      return `
        <svg viewBox="0 0 16 16" aria-hidden="true">
          <path d="M3.5 8.2 L6.6 11.1 L12.5 4.8"/>
        </svg>
      `;
    }

    return `
      <svg viewBox="0 0 16 16" aria-hidden="true">
        <path d="M4.5 4.5 L11.5 11.5 M11.5 4.5 L4.5 11.5"/>
      </svg>
    `;
  }

  function hideFeedback() {
    if (!feedbackHost) return;

    clearTimeout(hideTimer);
    feedbackHost.classList.remove("is-visible");
    lastFeedbackKey = "";
  }

  function showFeedback(type, code = "", message = "", duration = 2200) {
    const host = createFeedback();
    const title = host.querySelector(".extract-feedback-title");
    const icon = host.querySelector(".extract-feedback-icon");

    const normalizedCode = ERROR_CODES[code] ? code : "EX-01";
    const key = `${type}:${type === "error" ? normalizedCode : ""}`;

    clearTimeout(hideTimer);

    if (
      key === lastFeedbackKey &&
      host.classList.contains("is-visible")
    ) {
      hideTimer = window.setTimeout(hideFeedback, duration);
      return;
    }

    lastFeedbackKey = key;
    host.classList.remove("is-visible");
    host.dataset.state = type;
    icon.innerHTML = getFeedbackIcon(type);

    title.textContent = type === "success"
      ? "Успешно!"
      : normalizedCode;

    void message;

    requestAnimationFrame(() => {
      host.classList.add("is-visible");
    });

    hideTimer = window.setTimeout(hideFeedback, duration);
  }

  // =========================================================
  // 07. ПРОВЕРКА ССЫЛКИ
  // =========================================================

  function getUrlStatus(value) {
    const raw = String(value || "").trim();

    if (!raw) return { state:"empty" };

    let parsed;

    try {
      parsed = new URL(raw);
    } catch {
      return { state:"error", code:"EX-01" };
    }

    if (parsed.protocol !== "https:" || !parsed.hostname) {
      return { state:"error", code:"EX-01" };
    }

    const host = parsed.hostname
      .toLowerCase()
      .replace(/^www\./, "");

    const platforms = [
      "youtube.com",
      "youtu.be",
      "tiktok.com",
      "vm.tiktok.com",
      "vt.tiktok.com",
      "instagram.com",
      "soundcloud.com"
    ];

    const supported = platforms.some(domain =>
      host === domain || host.endsWith(`.${domain}`)
    );

    if (!supported) {
      return { state:"error", code:"EX-02" };
    }

    return { state:"success" };
  }

  function validateAndNotify(input) {
    if (!input) return;

    const result = getUrlStatus(input.value);

    if (result.state === "empty") {
      hideFeedback();
      return;
    }

    if (result.state === "success") {
      showFeedback("success");
    } else {
      showFeedback("error", result.code, "", 2600);
    }
  }

  function initUrlFeedback() {
    const input = document.getElementById("video-url");
    const pasteButton = document.getElementById("paste-button");
    const startButton = document.getElementById("start-button");

    if (!input) return;

    let validationTimer = 0;

    function scheduleValidation() {
      clearTimeout(validationTimer);

      if (!input.value.trim()) {
        hideFeedback();
        return;
      }

      validationTimer = window.setTimeout(() => {
        validateAndNotify(input);
      }, 650);
    }

    input.addEventListener("input", scheduleValidation);

    input.addEventListener("change", () => {
      validateAndNotify(input);
    });

    if (pasteButton) {
      pasteButton.addEventListener("click", () => {
        window.setTimeout(() => validateAndNotify(input), 180);
      });
    }

    if (startButton) {
      startButton.addEventListener("click", () => {
        clearTimeout(validationTimer);
        validateAndNotify(input);
      });
    }
  }

  // =========================================================
  // 08. ИНИЦИАЛИЗАЦИЯ
  // =========================================================

  function init() {
    addStyles();
    initLoaders();
    initSuccessAnimation();
    initUrlFeedback();

    console.info("EXTRACT: animations initialized.");
  }

  window.EXTRACT_ERROR_CODES = ERROR_CODES;

  window.EXTRACT_FEEDBACK = {
    success() {
      showFeedback("success");
    },

    error(code = "EX-01") {
      showFeedback("error", code);
    },

    hide() {
      hideFeedback();
    }
  };

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", init, { once:true });
  } else {
    init();
  }
})();
