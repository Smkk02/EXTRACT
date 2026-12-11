
const $ = (selector) => document.querySelector(selector);

/* ВЕРХНЯЯ НАВИГАЦИЯ И КОДЕКС ОШИБОК */

function installNavigationAndErrorView() {
  const topbar = $(".topbar");
  const main = $(".main-content");
  const nav = $(".bottom-nav");

  if (!topbar || !main || !nav) return;

  topbar.insertAdjacentElement("afterend", nav);

  let errorsView = $("#errors-view");

  if (!errorsView) {
    errorsView = document.createElement("section");
    errorsView.id = "errors-view";
    errorsView.className = "view errors-view";

    errorsView.innerHTML = `
      <div class="page-heading">
        <div class="eyebrow"><span></span> СПРАВОЧНИК</div>
        <h2>Кодекс <span>ошибок.</span></h2>
      </div>

      <div class="error-code-list">

        <article class="error-code-item">
          <span class="error-code-id">EX-01</span>
          <div class="error-code-copy">
            <div class="error-code-field">
              <span>Ошибка</span>
              <strong>Неверная ссылка</strong>
            </div>
            <div class="error-code-field">
              <span>Причина</span>
              <p>Ссылка имеет неверный формат или не использует HTTPS.</p>
            </div>
          </div>
        </article>

        <article class="error-code-item">
          <span class="error-code-id">EX-02</span>
          <div class="error-code-copy">
            <div class="error-code-field">
              <span>Ошибка</span>
              <strong>Платформа не поддерживается</strong>
            </div>
            <div class="error-code-field">
              <span>Причина</span>
              <p>Источник не входит в список поддерживаемых платформ.</p>
            </div>
          </div>
        </article>

        <article class="error-code-item">
          <span class="error-code-id">EX-03</span>
          <div class="error-code-copy">
            <div class="error-code-field">
              <span>Ошибка</span>
              <strong>Видео удалено</strong>
            </div>
            <div class="error-code-field">
              <span>Причина</span>
              <p>Исходное видео больше не существует на платформе.</p>
            </div>
          </div>
        </article>

        <article class="error-code-item">
          <span class="error-code-id">EX-04</span>
          <div class="error-code-copy">
            <div class="error-code-field">
              <span>Ошибка</span>
              <strong>Видео недоступно</strong>
            </div>
            <div class="error-code-field">
              <span>Причина</span>
              <p>Платформа не предоставляет доступ к исходному видео.</p>
            </div>
          </div>
        </article>

        <article class="error-code-item">
          <span class="error-code-id">EX-05</span>
          <div class="error-code-copy">
            <div class="error-code-field">
              <span>Ошибка</span>
              <strong>Приватное видео</strong>
            </div>
            <div class="error-code-field">
              <span>Причина</span>
              <p>Видео закрыто настройками приватности.</p>
            </div>
          </div>
        </article>

        <article class="error-code-item">
          <span class="error-code-id">EX-06</span>
          <div class="error-code-copy">
            <div class="error-code-field">
              <span>Ошибка</span>
              <strong>Ошибка соединения</strong>
            </div>
            <div class="error-code-field">
              <span>Причина</span>
              <p>Соединение прервано или запрос не получил ответ.</p>
            </div>
          </div>
        </article>

        <article class="error-code-item">
          <span class="error-code-id">EX-07</span>
          <div class="error-code-copy">
            <div class="error-code-field">
              <span>Ошибка</span>
              <strong>Ошибка извлечения аудио</strong>
            </div>
            <div class="error-code-field">
              <span>Причина</span>
              <p>Не удалось получить или преобразовать аудиопоток.</p>
            </div>
          </div>
        </article>

        <article class="error-code-item">
          <span class="error-code-id">EX-08</span>
          <div class="error-code-copy">
            <div class="error-code-field">
              <span>Ошибка</span>
              <strong>Превышен лимит файла</strong>
            </div>
            <div class="error-code-field">
              <span>Причина</span>
              <p>Размер готового MP3 превышает ограничение 20 МБ.</p>
            </div>
          </div>
        </article>

      </div>
    `;

    main.append(errorsView);
  }

  nav.innerHTML = `
    <button class="nav-item active" type="button" data-view="home">
      <span>Главная</span>
    </button>

    <button class="nav-item" type="button" data-view="errors">
      <span>Кодекс ошибок</span>
    </button>

    <button class="nav-item" type="button" data-view="history">
      <span>История</span>
    </button>
  `;
}

installNavigationAndErrorView();

const views = {
  home: $("#home-view"),
  analyzing: $("#analyzing-view"),
  extracting: $("#extracting-view"),
  complete: $("#complete-view"),
  history: $("#history-view"),
  errors: $("#errors-view")
};

const urlInput = $("#video-url");
const errorBox = $("#form-error");
const startButton = $("#start-button");
const settingsModal = $("#settings-modal");
const qualityInput = $("#quality");
const filenameInput = $("#filename");

const API = {
  convert: "/api/convert",
  job: (id) => `/api/jobs/${encodeURIComponent(id)}`,
  file: (id) => `/api/jobs/${encodeURIComponent(id)}/file`
};

let activeJobId = null;
let pollTimer = null;
let requestController = null;
let currentView = "home";

let displayedProgress = 0;
let progressFrame = null;

/* ПОДСВЕТКА ПОЛЯ ССЫЛКИ */

function installUrlValidationStyles() {
  const styleId = "extract-url-validation-styles";

  if (document.getElementById(styleId)) return;

  const style = document.createElement("style");
  style.id = styleId;

  style.textContent = `
    #video-url {
      transition:
        border-color .3s ease,
        box-shadow .3s ease,
        background-color .3s ease;
    }

    #video-url.extract-url-valid {
      border-color: rgba(135, 195, 157, .82) !important;
      box-shadow:
        0 0 0 1px rgba(135, 195, 157, .18),
        0 0 17px rgba(105, 190, 135, .16) !important;
    }

    #video-url.extract-url-invalid {
      border-color: rgba(205, 112, 119, .88) !important;
      box-shadow:
        0 0 0 1px rgba(205, 112, 119, .18),
        0 0 17px rgba(205, 85, 100, .15) !important;
    }

    #video-url.extract-url-valid:focus {
      border-color: rgba(155, 215, 176, .95) !important;
      box-shadow:
        0 0 0 1px rgba(135, 195, 157, .25),
        0 0 21px rgba(105, 190, 135, .2) !important;
    }

    #video-url.extract-url-invalid:focus {
      border-color: rgba(225, 130, 137, .98) !important;
      box-shadow:
        0 0 0 1px rgba(205, 112, 119, .25),
        0 0 21px rgba(205, 85, 100, .2) !important;
    }

    @media (prefers-reduced-motion: reduce) {
      #video-url {
        transition: none;
      }
    }
  `;

  document.head.append(style);
}

function updateUrlValidation() {
  if (!urlInput) return;

  const value = urlInput.value.trim();

  urlInput.classList.remove(
    "extract-url-valid",
    "extract-url-invalid"
  );

  if (!value) return;

  if (isAllowedUrl(value)) {
    urlInput.classList.add("extract-url-valid");
  } else {
    urlInput.classList.add("extract-url-invalid");
  }
}

installUrlValidationStyles();
updateUrlValidation();

/* ПЛАВНЫЙ ПРОГРЕСС */

function setProgressInstant(value) {
  if (progressFrame !== null) {
    cancelAnimationFrame(progressFrame);
    progressFrame = null;
  }

  displayedProgress = Math.max(0, Math.min(100, value));

  $("#progress-value").textContent = `${Math.round(displayedProgress)}%`;
  $("#progress-fill").style.width = `${displayedProgress}%`;
}

function animateProgress(target, duration = 1400) {
  target = Math.max(0, Math.min(100, target));
  target = Math.max(displayedProgress, target);

  if (progressFrame !== null) {
    cancelAnimationFrame(progressFrame);
    progressFrame = null;
  }

  const startValue = displayedProgress;
  const difference = target - startValue;

  if (difference <= 0.05) return;

  const startTime = performance.now();

  function frame(now) {
    const elapsed = now - startTime;
    const raw = Math.min(1, elapsed / duration);

    const eased = raw < 0.5
      ? 4 * raw * raw * raw
      : 1 - Math.pow(-2 * raw + 2, 3) / 2;

    displayedProgress = startValue + difference * eased;

    $("#progress-value").textContent = `${Math.round(displayedProgress)}%`;
    $("#progress-fill").style.width = `${displayedProgress}%`;

    if (raw < 1) {
      progressFrame = requestAnimationFrame(frame);
    } else {
      displayedProgress = target;
      $("#progress-value").textContent = `${Math.round(target)}%`;
      $("#progress-fill").style.width = `${target}%`;
      progressFrame = null;
    }
  }

  progressFrame = requestAnimationFrame(frame);
}

/* АНИМАЦИЯ ДВУХ КВАДРАТОВ */

function installSquareAnimation() {
  const visual = $(".audio-visual");

  if (!visual || visual.dataset.squaresInstalled === "true") return;

  visual.dataset.squaresInstalled = "true";

  const styleId = "extract-square-motion-styles";

  if (!document.getElementById(styleId)) {
    const style = document.createElement("style");
    style.id = styleId;

    style.textContent = `
      .audio-visual {
        position: relative;
        overflow: visible;
      }

      .square-motion {
        display: block;
        width: 100%;
        height: 100%;
        overflow: visible;
      }

      .square-orbit {
        transform-box: view-box;
        transform-origin: 90px 59px;
        opacity: 0;
        will-change: transform;
      }

      .square-reveal {
        opacity: 0;
        transform-box: fill-box;
        transform-origin: center;
        will-change: transform, opacity;
      }

      .square-outline {
        fill: none;
        stroke-width: 1.45;
        stroke-linecap: round;
        stroke-linejoin: round;
        stroke-dasharray: 1;
        stroke-dashoffset: 1;
        vector-effect: non-scaling-stroke;
      }

      .square-a {
        stroke: rgba(255,255,255,.98);
        filter: drop-shadow(0 0 5px rgba(255,255,255,.2));
      }

      .square-b {
        stroke: rgba(185,177,175,.94);
        filter: drop-shadow(0 0 5px rgba(220,210,210,.16));
      }

      .square-core {
        fill: white;
        opacity: 0;
        transform-box: fill-box;
        transform-origin: center;
      }

      .square-ripple {
        fill: none;
        stroke: rgba(255,255,255,.75);
        stroke-width: .8;
        opacity: 0;
        transform-box: fill-box;
        transform-origin: center;
      }

      .square-particle {
        fill: rgba(255,255,255,.9);
        opacity: 0;
        transform-box: fill-box;
        transform-origin: center;
      }

      .audio-visual.is-building .square-orbit-a {
        animation:
          square-orbit-reveal .7s cubic-bezier(.16,1,.3,1) forwards,
          square-dance-a 5.8s cubic-bezier(.65,0,.35,1) .7s infinite;
      }

      .audio-visual.is-building .square-orbit-b {
        animation:
          square-orbit-reveal .7s cubic-bezier(.16,1,.3,1) .16s forwards,
          square-dance-b 5.8s cubic-bezier(.65,0,.35,1) .86s infinite;
      }

      .audio-visual.is-building .square-reveal-a {
        animation: square-reveal-a .8s cubic-bezier(.16,1,.3,1) .05s forwards;
      }

      .audio-visual.is-building .square-reveal-b {
        animation: square-reveal-b .8s cubic-bezier(.16,1,.3,1) .2s forwards;
      }

      .audio-visual.is-building .square-a {
        animation: square-draw 1.05s cubic-bezier(.65,0,.35,1) .08s forwards;
      }

      .audio-visual.is-building .square-b {
        animation: square-draw 1.05s cubic-bezier(.65,0,.35,1) .24s forwards;
      }

      .audio-visual.is-building .square-core {
        animation: square-core-pulse 5.8s ease-in-out infinite;
      }

      .audio-visual.is-building .square-ripple {
        animation: square-ripple 2.9s ease-out infinite;
      }

      .audio-visual.is-building .square-particle {
        animation: square-particle-flight 1.1s cubic-bezier(.16,1,.3,1) 1.05s both;
      }

      @keyframes square-dance-a {
        0% {
          transform: translate(-43px,-12px) rotate(-42deg) scale(.82);
        }
        17% {
          transform: translate(-25px,-28px) rotate(12deg) scale(.96);
        }
        34% {
          transform: translate(0px,-5px) rotate(105deg) scale(1.08);
        }
        50% {
          transform: translate(35px,15px) rotate(190deg) scale(.88);
        }
        67% {
          transform: translate(12px,28px) rotate(265deg) scale(1.04);
        }
        83% {
          transform: translate(-32px,8px) rotate(330deg) scale(.94);
        }
        100% {
          transform: translate(-43px,-12px) rotate(318deg) scale(.82);
        }
      }

      @keyframes square-dance-b {
        0% {
          transform: translate(43px,12px) rotate(42deg) scale(.82);
        }
        17% {
          transform: translate(25px,28px) rotate(-12deg) scale(.96);
        }
        34% {
          transform: translate(0px,5px) rotate(-105deg) scale(1.08);
        }
        50% {
          transform: translate(-35px,-15px) rotate(-190deg) scale(.88);
        }
        67% {
          transform: translate(-12px,-28px) rotate(-265deg) scale(1.04);
        }
        83% {
          transform: translate(32px,-8px) rotate(-330deg) scale(.94);
        }
        100% {
          transform: translate(43px,12px) rotate(-318deg) scale(.82);
        }
      }

      @keyframes square-orbit-reveal {
        0% { opacity: 0; }
        100% { opacity: 1; }
      }

      @keyframes square-reveal-a {
        0% {
          opacity: 0;
          transform: scale(.35) rotate(-35deg);
        }
        65% {
          opacity: 1;
          transform: scale(1.12) rotate(8deg);
        }
        100% {
          opacity: 1;
          transform: scale(1) rotate(0);
        }
      }

      @keyframes square-reveal-b {
        0% {
          opacity: 0;
          transform: scale(.35) rotate(35deg);
        }
        65% {
          opacity: 1;
          transform: scale(1.12) rotate(-8deg);
        }
        100% {
          opacity: 1;
          transform: scale(1) rotate(0);
        }
      }

      @keyframes square-draw {
        0% {
          stroke-dashoffset: 1;
          opacity: 0;
        }
        15% { opacity: 1; }
        100% {
          stroke-dashoffset: 0;
          opacity: 1;
        }
      }

      @keyframes square-core-pulse {
        0%, 100% {
          opacity: .15;
          transform: scale(.65);
        }
        30% {
          opacity: .9;
          transform: scale(1.5);
        }
        52% {
          opacity: .15;
          transform: scale(.7);
        }
        70% {
          opacity: .75;
          transform: scale(1.25);
        }
      }

      @keyframes square-ripple {
        0%, 12% {
          opacity: 0;
          transform: scale(.2);
        }
        28% { opacity: .65; }
        60% {
          opacity: 0;
          transform: scale(3.2);
        }
        100% {
          opacity: 0;
          transform: scale(3.2);
        }
      }

      @keyframes square-particle-flight {
        0% {
          opacity: 0;
          transform: translate(0,0) scale(.3);
        }
        15% { opacity: .95; }
        100% {
          opacity: 0;
          transform: translate(var(--particle-x),var(--particle-y)) scale(.1);
        }
      }

      @media (prefers-reduced-motion: reduce) {
        .audio-visual.is-building .square-orbit-a,
        .audio-visual.is-building .square-orbit-b,
        .audio-visual.is-building .square-reveal,
        .audio-visual.is-building .square-a,
        .audio-visual.is-building .square-b,
        .audio-visual.is-building .square-core,
        .audio-visual.is-building .square-ripple,
        .audio-visual.is-building .square-particle {
          animation-duration: .01ms !important;
          animation-delay: 0ms !important;
          animation-iteration-count: 1 !important;
        }
      }
    `;

    document.head.append(style);
  }

  const particles = [
    [-27,-25],
    [-12,-34],
    [9,-31],
    [28,-22],
    [35,2],
    [24,26],
    [5,35],
    [-19,29],
    [-35,8],
    [15,13],
    [-13,-9],
    [31,14]
  ];

  const particleMarkup = particles.map(([x,y],index) => {
    const radius = index % 3 === 0 ? 1.5 : 1;

    return `
      <circle
        class="square-particle"
        cx="90"
        cy="59"
        r="${radius}"
        style="--particle-x:${x}px;--particle-y:${y}px"
      />
    `;
  }).join("");

  visual.innerHTML = `
    <svg
      class="square-motion"
      viewBox="0 0 180 120"
      xmlns="http://www.w3.org/2000/svg"
      role="img"
      aria-label="Движение двух квадратов"
    >
      <g class="square-orbit square-orbit-a">
        <g class="square-reveal square-reveal-a">
          <rect
            class="square-outline square-a"
            x="71"
            y="40"
            width="38"
            height="38"
            pathLength="1"
          />
        </g>
      </g>

      <g class="square-orbit square-orbit-b">
        <g class="square-reveal square-reveal-b">
          <rect
            class="square-outline square-b"
            x="71"
            y="40"
            width="38"
            height="38"
            pathLength="1"
          />
        </g>
      </g>

      <circle class="square-core" cx="90" cy="59" r="3" />
      <circle class="square-ripple" cx="90" cy="59" r="8" />

      ${particleMarkup}
    </svg>
  `;
}

function playSquareAnimation() {
  const visual = $(".audio-visual");

  if (!visual) return;

  installSquareAnimation();

  visual.classList.remove("is-building");

  void visual.offsetWidth;

  visual.classList.add("is-building");
}

installSquareAnimation();

/* ЭКРАНЫ */

function showView(name) {
  if (!views[name]) return;

  const previousView = currentView;

  Object.entries(views).forEach(([key, element]) => {
    element.classList.toggle("active", key === name);
  });

  document.querySelectorAll(".nav-item").forEach((button) => {
    button.classList.toggle("active", button.dataset.view === name);
  });

  currentView = name;

  if (name === "extracting" && previousView !== "extracting") {
    playSquareAnimation();
  }
}

function setError(message) {
  errorBox.textContent = message;
}

function stopPolling() {
  if (pollTimer) {
    clearTimeout(pollTimer);
    pollTimer = null;
  }

  if (progressFrame !== null) {
    cancelAnimationFrame(progressFrame);
    progressFrame = null;
  }
}

function cancelCurrentRequest() {
  stopPolling();

  if (requestController) {
    requestController.abort();
    requestController = null;
  }
}

function resetConversion() {
  cancelCurrentRequest();

  activeJobId = null;

  displayedProgress = 0;
  setProgressInstant(0);

  startButton.disabled = false;
  $("#progress-value").textContent = "—";

  $("#download-button").hidden = false;
  $("#download-button").removeAttribute("aria-disabled");
  $("#new-conversion").textContent = "Новое видео";

  $("#result-size").textContent = "Размер проверяется сервером";
  $("#extract-description").textContent = "Обрабатываем файл на сервере.";

  const completeHeading = $("#complete-view h2");
  completeHeading.innerHTML = 'Аудио<br><span>извлечено.</span>';

  $("#complete-view .eyebrow").textContent = "ГОТОВО";

  setError("");
  showView("home");
  updateUrlValidation();
}

function isAllowedUrl(value) {
  let parsed;

  try {
    parsed = new URL(value);
  } catch {
    return false;
  }

  if (parsed.protocol !== "https:") return false;

  const host = parsed.hostname.toLowerCase().replace(/^www\./, "");

  const domains = [
    "youtube.com",
    "youtu.be",
    "m.youtube.com",
    "music.youtube.com",
    "tiktok.com",
    "vm.tiktok.com",
    "vt.tiktok.com",
    "instagram.com",
    "soundcloud.com"
  ];

  return domains.some((domain) => {
    return host === domain || host.endsWith(`.${domain}`);
  });
}

function getSourceName(value) {
  try {
    const host = new URL(value).hostname.replace(/^www\./, "");

    if (host.includes("youtube")) return "YouTube";
    if (host.includes("tiktok")) return "TikTok";
    if (host.includes("instagram")) return "Instagram";
    if (host.includes("soundcloud")) return "SoundCloud";

    return host;
  } catch {
    return "Видео";
  }
}

async function parseResponse(response) {
  const text = await response.text();
  let data = {};

  try {
    data = text ? JSON.parse(text) : {};
  } catch {
    throw new Error("Сервер вернул некорректный ответ.");
  }

  if (!response.ok) {
    throw new Error(
      data.error ||
      data.message ||
      "Не удалось выполнить запрос."
    );
  }

  return data;
}

function extractJobId(data) {
  return (
    data?.jobId ||
    data?.id ||
    data?.job?.id ||
    data?.job?.jobId ||
    null
  );
}

function extractJobData(data) {
  return data?.job || data?.data || data;
}

/* РЕАЛЬНАЯ ОБРАБОТКА */

async function createJob(url) {
  requestController = new AbortController();

  const response = await fetch(API.convert, {
    method: "POST",
    headers: {
      "Content-Type": "application/json"
    },
    signal: requestController.signal,
    body: JSON.stringify({
      url,
      quality: qualityInput.value,
      filename: filenameInput.value.trim()
    })
  });

  const data = await parseResponse(response);
  const id = extractJobId(data);

  if (!id) {
    throw new Error("Сервер не вернул идентификатор задания.");
  }

  return id;
}

async function fetchJob(id) {
  const response = await fetch(API.job(id), {
    headers: { "Accept": "application/json" }
  });

  const data = await parseResponse(response);
  return extractJobData(data);
}

function normalizeStatus(job) {
  return String(job?.status || job?.state || "").toLowerCase();
}

function updateProgress(job) {
  const raw = Number(job?.progress ?? job?.percent);

  if (!Number.isFinite(raw)) {
    if (displayedProgress === 0) {
      $("#progress-value").textContent = "—";
    }
    return;
  }

  const progress = Math.max(0, Math.min(99, raw));

  animateProgress(progress, 1450);
}

function getFileName(job) {
  return (
    job?.filename ||
    job?.fileName ||
    job?.name ||
    filenameInput.value.trim() ||
    "audio.mp3"
  );
}

function getFileSize(job) {
  const bytes = Number(
    job?.size ??
    job?.fileSize ??
    job?.outputSize
  );

  if (!Number.isFinite(bytes) || bytes <= 0) {
    return "Размер не указан";
  }

  return `${(bytes / 1024 / 1024).toFixed(2)} МБ`;
}

/* ИСТОРИЯ */

const HISTORY_KEY = "extract_history_v1";

function readHistory() {
  try {
    const items = JSON.parse(localStorage.getItem(HISTORY_KEY) || "[]");
    return Array.isArray(items) ? items : [];
  } catch {
    return [];
  }
}

function writeHistory(items) {
  try {
    localStorage.setItem(HISTORY_KEY, JSON.stringify(items.slice(0, 20)));
  } catch {
    // Ошибка истории не должна блокировать работу приложения.
  }
}

function addHistory(job, id) {
  const entry = {
    id,
    name: getFileName(job),
    size: getFileSize(job),
    date: new Date().toISOString()
  };

  const items = readHistory().filter((item) => item.id !== id);
  items.unshift(entry);
  writeHistory(items);
  renderHistory();
}

function renderHistory() {
  const list = $("#history-list");
  const clearButton = $("#clear-history");
  const description = $("#history-view .page-heading p");

  if (description) {
    description.textContent = "Раздел в разработке";
  }

  if (list) {
    list.replaceChildren();
    list.hidden = true;
  }

  if (clearButton) {
    clearButton.hidden = true;
  }
}

/* РЕЗУЛЬТАТ */

function completeJob(job, id) {
  stopPolling();

  const filename = getFileName(job);

  $("#result-filename").textContent = filename;
  $("#result-size").textContent = getFileSize(job);
  $("#download-button").href = API.file(id);
  $("#download-button").setAttribute("download", filename);

  // 100% устанавливается только после подтверждения сервера.
  setProgressInstant(100);

  addHistory(job, id);

  startButton.disabled = false;
  showView("complete");
}

function failJob(message) {
  stopPolling();
  startButton.disabled = false;
  setError(message || "Не удалось обработать эту ссылку.");
  showView("home");
}

async function pollJob(id) {
  try {
    const job = await fetchJob(id);
    const status = normalizeStatus(job);

    if (["completed", "complete", "done", "finished", "success"].includes(status)) {
      completeJob(job, id);
      return;
    }

    if (["failed", "error", "cancelled", "canceled"].includes(status)) {
      failJob(job?.error || job?.message || "Обработка завершилась с ошибкой.");
      return;
    }

    if (["queued", "pending", "waiting"].includes(status)) {
      $("#progress-status").textContent = "В очереди";
      $("#extract-description").textContent = "Ожидаем свободное место для обработки.";
      showView("extracting");
    } else if (["downloading", "analyzing", "analysis"].includes(status)) {
      $("#progress-status").textContent = "Анализ источника";
      $("#extract-description").textContent = "Получаем исходный аудиопоток.";
      showView("analyzing");
    } else {
      $("#progress-status").textContent = "Извлечение аудио";
      $("#extract-description").textContent = "Обрабатываем файл на сервере.";
      showView("extracting");
    }

    updateProgress(job);

    pollTimer = setTimeout(() => pollJob(id), 1800);
  } catch (error) {
    failJob(error.message);
  }
}

/* ЗАПУСК */

async function startConversion() {
  const url = urlInput.value.trim();

  setError("");
  updateUrlValidation();

  if (!url) {
    setError("Сначала вставь ссылку на видео.");
    urlInput.focus();
    return;
  }

  if (!isAllowedUrl(url)) {
    setError("Проверь ссылку. Поддерживаются YouTube, TikTok, Instagram и SoundCloud.");
    urlInput.focus();
    return;
  }

  cancelCurrentRequest();

  activeJobId = null;
  startButton.disabled = true;

  setProgressInstant(0);

  $("#source-name").textContent = getSourceName(url);
  $("#selected-quality").textContent = `${qualityInput.value} кбит/с`;

  $("#progress-status").textContent = "Отправка запроса";
  $("#extract-description").textContent = "Подключаемся к серверу обработки.";

  showView("analyzing");

  try {
    const id = await createJob(url);
    activeJobId = id;

    showView("extracting");
    pollJob(id);
  } catch (error) {
    startButton.disabled = false;

    if (error.name === "AbortError") return;

    if (error instanceof TypeError) {
      setError("Не удалось подключиться к серверу обработки. Backend пока не подключён.");
    } else {
      setError(error.message);
    }

    showView("home");
  }
}

/* КНОПКИ И НАВИГАЦИЯ */

$("#start-button").addEventListener("click", startConversion);

$("#paste-button").addEventListener("click", async () => {
  setError("");

  try {
    const text = await navigator.clipboard.readText();

    if (!text) {
      setError("Буфер обмена пуст.");
      return;
    }

    urlInput.value = text.trim();
    updateUrlValidation();
    urlInput.focus();
  } catch {
    setError("Разреши доступ к буферу обмена или вставь ссылку вручную.");
    urlInput.focus();
  }
});

$("#settings-open").addEventListener("click", () => {
  settingsModal.hidden = false;
});

$("#settings-close").addEventListener("click", () => {
  settingsModal.hidden = true;
});

$("#settings-save").addEventListener("click", () => {
  $("#settings-summary").textContent = `MP3 · ${qualityInput.value} кбит/с`;
  settingsModal.hidden = true;
});

settingsModal.addEventListener("click", (event) => {
  if (event.target === settingsModal) {
    settingsModal.hidden = true;
  }
});

$("#new-conversion").addEventListener("click", () => {
  urlInput.value = "";
  filenameInput.value = "";
  resetConversion();
  updateUrlValidation();
  urlInput.focus();
});

$("#cancel-analysis").addEventListener("click", resetConversion);
$("#cancel-extraction").addEventListener("click", resetConversion);

$("#clear-history").addEventListener("click", () => {
  writeHistory([]);
  renderHistory();
});

document.querySelectorAll(".nav-item").forEach((button) => {
  button.addEventListener("click", () => {
    if (currentView === "analyzing" || currentView === "extracting") {
      return;
    }

    showView(button.dataset.view);
  });
});

urlInput.addEventListener("input", () => {
  updateUrlValidation();

  if (errorBox.textContent) {
    setError("");
  }
});

qualityInput.addEventListener("change", () => {
  $("#settings-summary").textContent = `MP3 · ${qualityInput.value} кбит/с`;
});

window.addEventListener("beforeunload", cancelCurrentRequest);

renderHistory();
