
(() => {
  "use strict";

  const canvas = document.getElementById("quicksilver-canvas");
  const appShell = document.querySelector(".app-shell");

  if (!canvas || !appShell) return;

  const gl = canvas.getContext("webgl", {
    alpha: false,
    antialias: false,
    depth: false,
    stencil: false,
    powerPreference: "high-performance"
  });

  function fallback() {
    canvas.style.display = "none";
    document.body.style.background =
      "radial-gradient(ellipse at 50% 40%, #303844 0%, #171c25 38%, #050608 100%)";
  }

  if (!gl) {
    fallback();
    return;
  }

  const vertexSource = `
    attribute vec2 position;

    void main() {
      gl_Position = vec4(position, 0.0, 1.0);
    }
  `;

  const fragmentSource = `
precision highp float;

uniform vec2 u_res;
uniform float u_p;
uniform vec2 u_m;
uniform vec3 u_a;
uniform vec3 u_b;
uniform vec3 u_c;
uniform vec3 u_d;

#define TAU 6.2831853

float hash(vec2 p) {
  vec3 q = fract(vec3(p.xyx) * 0.1031);
  q += dot(q, q.yzx + 33.33);
  return fract((q.x + q.y) * q.z);
}

vec2 hash2(vec2 p) {
  vec3 q = fract(
    vec3(p.xyx) * vec3(0.1031, 0.103, 0.0973)
  );
  q += dot(q, q.yzx + 33.33);
  return fract((q.xx + q.yz) * q.zy);
}

float corner(vec2 i, vec2 f, vec2 o, vec2 per) {
  return dot(
    hash2(mod(i + o, per)) * 2.0 - 1.0,
    f - o
  );
}

float tnoise(vec2 p, vec2 per) {
  vec2 i = floor(p);
  vec2 f = fract(p);
  vec2 u = f * f * f *
    (f * (f * 6.0 - 15.0) + 10.0);

  float v = mix(
    mix(
      corner(i, f, vec2(0.0, 0.0), per),
      corner(i, f, vec2(1.0, 0.0), per),
      u.x
    ),
    mix(
      corner(i, f, vec2(0.0, 1.0), per),
      corner(i, f, vec2(1.0, 1.0), per),
      u.x
    ),
    u.y
  );

  return 0.5 + 0.75 * v;
}

float noise(vec2 p) {
  return tnoise(p, vec2(289.0));
}

float soft(vec2 p) {
  return 0.65 * noise(p) +
         0.35 * noise(p * 2.1 + 9.0);
}

vec2 orbit(float k, float r) {
  return r * vec2(
    cos(TAU * k * u_p),
    sin(TAU * k * u_p)
  );
}

vec2 centered() {
  return (
    gl_FragCoord.xy - 0.5 * u_res
  ) / min(u_res.x, u_res.y);
}

vec3 ramp(float t) {
  t = clamp(t, 0.0, 1.0) * 3.0;

  vec3 c = mix(u_a, u_b, smoothstep(0.0, 1.0, t));
  c = mix(c, u_c, smoothstep(1.0, 2.0, t));

  return mix(c, u_d, smoothstep(2.0, 3.0, t));
}

vec4 finish(vec3 c) {
  float grain = (hash(gl_FragCoord.xy) - 0.5) / 96.0;
  c *= 0.78;
  return vec4(c + grain, 1.0);
}

float height(vec2 q) {
  return soft(
    q * 1.1 +
    soft(q * 0.9 + orbit(1.0, 0.3)) * 1.4 +
    orbit(1.0, 0.12)
  );
}

void main() {
  vec2 q = centered() * 1.25 + u_m * 0.1;

  float e = 0.006;
  float h = height(q);

  vec2 g = vec2(
    height(q + vec2(e, 0.0)) - h,
    height(q + vec2(0.0, e)) - h
  ) / e;

  vec3 n = normalize(vec3(-g * 0.55, 1.0));

  vec3 r = reflect(
    vec3(0.0, 0.0, -1.0),
    n
  );

  float env = 0.5 + 0.5 * sin(
    r.y * 7.0 + r.x * 3.0 + h * 4.0
  );

  env = pow(env, 2.4);

  float horizon = smoothstep(-0.12, 0.12, r.y) * 0.35;

  vec3 c = ramp(env * 0.9 + horizon * 0.35);

  c += u_d * pow(
    max(dot(n, normalize(vec3(0.35, 0.5, 0.8))), 0.0),
    70.0
  ) * 0.9;

  gl_FragColor = finish(c);
}
  `;

  function compile(type, source) {
    const shader = gl.createShader(type);
    if (!shader) return null;

    gl.shaderSource(shader, source);
    gl.compileShader(shader);

    if (!gl.getShaderParameter(shader, gl.COMPILE_STATUS)) {
      console.error(gl.getShaderInfoLog(shader));
      gl.deleteShader(shader);
      return null;
    }

    return shader;
  }

  const vertex = compile(gl.VERTEX_SHADER, vertexSource);
  const fragment = compile(gl.FRAGMENT_SHADER, fragmentSource);

  if (!vertex || !fragment) {
    fallback();
    return;
  }

  const program = gl.createProgram();

  if (!program) {
    fallback();
    return;
  }

  gl.attachShader(program, vertex);
  gl.attachShader(program, fragment);
  gl.linkProgram(program);

  if (!gl.getProgramParameter(program, gl.LINK_STATUS)) {
    console.error(gl.getProgramInfoLog(program));
    fallback();
    return;
  }

  gl.useProgram(program);

  const buffer = gl.createBuffer();

  gl.bindBuffer(gl.ARRAY_BUFFER, buffer);
  gl.bufferData(
    gl.ARRAY_BUFFER,
    new Float32Array([-1, -1, 3, -1, -1, 3]),
    gl.STATIC_DRAW
  );

  const position = gl.getAttribLocation(program, "position");

  gl.enableVertexAttribArray(position);
  gl.vertexAttribPointer(position, 2, gl.FLOAT, false, 0, 0);

  const uniform = (name) => gl.getUniformLocation(program, name);

  const uRes = uniform("u_res");
  const uPhase = uniform("u_p");
  const uPointer = uniform("u_m");

  const hex = (value) => [
    parseInt(value.slice(1, 3), 16) / 255,
    parseInt(value.slice(3, 5), 16) / 255,
    parseInt(value.slice(5, 7), 16) / 255
  ];

  gl.uniform3fv(uniform("u_a"), hex("#050608"));
  gl.uniform3fv(uniform("u_b"), hex("#3a4250"));
  gl.uniform3fv(uniform("u_c"), hex("#a9b4c4"));
  gl.uniform3fv(uniform("u_d"), hex("#ffffff"));

  // Полноэкранный фон.

  document.body.appendChild(canvas);

  canvas.hidden = false;
  canvas.style.cssText = `
    position: fixed;
    inset: 0;
    width: 100%;
    height: 100%;
    height: 100dvh;
    display: block;
    visibility: visible;
    opacity: 0.78;
    z-index: 0;
    pointer-events: none;
  `;

  document.body.style.background = "#050608";
  document.body.style.overflowX = "hidden";

  appShell.style.position = "relative";
  appShell.style.zIndex = "1";
  appShell.style.background = "transparent";

  // Полупрозрачная матовая система поверхностей.

  const globalStyles = document.createElement("style");
  globalStyles.id = "extract-quicksilver-global-styles";

  globalStyles.textContent = `
    .app-shell {
      background: transparent !important;
    }

    /* Фон должен свободно просматриваться. */

    .main-content,
    .view,
    .process-view,
    .complete-view {
      background: transparent !important;
      background-color: transparent !important;
      background-image: none !important;
    }

    /* Верхняя и нижняя панели. */

    .topbar,
    .bottom-nav {
      background: transparent !important;
      background-color: transparent !important;
      background-image: none !important;
      backdrop-filter: none !important;
      -webkit-backdrop-filter: none !important;
      border: none !important;
      box-shadow: none !important;
    }

    /* Основные большие плашки. */

    .input-panel,
    .source-note,
    .progress-block,
    .complete-content,
    .file-card,
    .history-item,
    .empty-history,
    .settings-sheet {
      background: rgba(17, 21, 29, .46) !important;
      background-image: none !important;
      border: 1px solid rgba(210, 222, 239, .13) !important;
      box-shadow: none !important;
      backdrop-filter: blur(10px) saturate(.85) !important;
      -webkit-backdrop-filter: blur(10px) saturate(.85) !important;
    }

    /* Поле ввода и поля настроек. */

    .url-input-wrap,
    .settings-sheet select,
    .settings-sheet input {
      background: rgba(7, 10, 15, .42) !important;
      background-image: none !important;
      border: 1px solid rgba(210, 222, 239, .15) !important;
      box-shadow: none !important;
      backdrop-filter: blur(9px) !important;
      -webkit-backdrop-filter: blur(9px) !important;
    }

    .url-input-wrap:focus-within {
      background: rgba(14, 19, 28, .52) !important;
      border-color: rgba(190, 211, 240, .4) !important;
      box-shadow: none !important;
    }

    /* Кнопки и небольшие элементы. */

    .paste-button,
    .history-download,
    .history-remove,
    .close-button,
    .secondary-button,
    .process-icon,
    .file-type,
    .history-file-icon,
    .empty-history-icon {
      background: rgba(35, 43, 56, .42) !important;
      background-image: none !important;
      border: 1px solid rgba(210, 222, 239, .14) !important;
      box-shadow: none !important;
      backdrop-filter: blur(9px) saturate(.85) !important;
      -webkit-backdrop-filter: blur(9px) saturate(.85) !important;
    }

    .paste-button:active,
    .secondary-button:active,
    .history-download:active,
    .history-remove:active {
      background: rgba(57, 69, 87, .52) !important;
    }

    /* Главная кнопка тоже матовая, но светлее остальных. */

    .primary-button {
      background: rgba(190, 204, 222, .78) !important;
      background-image: none !important;
      border: 1px solid rgba(240, 246, 255, .3) !important;
      color: #10151c !important;
      box-shadow: none !important;
      backdrop-filter: blur(9px) !important;
      -webkit-backdrop-filter: blur(9px) !important;
    }

    .primary-button:active {
      background: rgba(210, 222, 238, .88) !important;
    }

    /* Иконка успешного завершения. */

    .success-mark {
      background: rgba(34, 78, 61, .38) !important;
      backdrop-filter: blur(9px) !important;
      -webkit-backdrop-filter: blur(9px) !important;
      box-shadow: none !important;
    }

    /* Навигация. */

    .nav-item {
      background: transparent !important;
      color: #9aa2af !important;
    }

    .nav-item.active {
      color: #f1f3f6 !important;
    }

    /* Текст. */

    .field-label,
    .setting-label,
    .eyebrow {
      color: #c1c7d0 !important;
    }

    .intro > p,
    .page-heading p,
    .source-note p,
    .settings-hint {
      color: #aeb5c0 !important;
    }

    .intro h1,
    .page-heading h2,
    .process-content h2,
    .complete-content h2 {
      color: #f1f3f6 !important;
    }

    .intro h1 span,
    .page-heading h2 span,
    .process-content h2 span {
      color: #9ba5b4 !important;
    }

    /* Затемнение за окном настроек. */

    .modal-backdrop {
      background: rgba(2, 4, 7, .72) !important;
      backdrop-filter: blur(5px) !important;
      -webkit-backdrop-filter: blur(5px) !important;
    }

    /* Не позволяем старым стилям возвращать плотную заливку. */

    .input-panel,
    .source-note,
    .progress-block,
    .complete-content,
    .file-card,
    .history-item,
    .empty-history,
    .settings-sheet,
    .url-input-wrap,
    .paste-button,
    .secondary-button,
    .history-download,
    .history-remove,
    .close-button,
    .process-icon,
    .file-type,
    .history-file-icon,
    .empty-history-icon,
    .primary-button {
      background-image: none !important;
      box-shadow: none !important;
    }

    .primary-button,
    .secondary-button,
    .paste-button,
    .history-download,
    .history-remove {
      transition:
        background .2s ease,
        border-color .2s ease,
        color .2s ease,
        transform .2s ease !important;
    }
  `;

  document.head.appendChild(globalStyles);

  // Производительность.

  const reducedMotion = window.matchMedia(
    "(prefers-reduced-motion: reduce)"
  ).matches;

  const isMobile = window.matchMedia(
    "(max-width: 767px), (pointer: coarse)"
  ).matches;

  const dpr = Math.min(
    window.devicePixelRatio || 1,
    isMobile ? 1.25 : 1.5
  );

  let quality = 1;
  let width = 1;
  let height = 1;

  let pointerX = 0;
  let pointerY = 0;
  let targetX = 0;
  let targetY = 0;

  let phase = 0.2;
  let lastTime = 0;

  let frameId = null;
  let frameCount = 0;
  let frameTotal = 0;

  let running = false;
  let destroyed = false;

  function resize() {
    const viewport = window.visualViewport;

    const cssWidth = Math.max(
      1,
      viewport ? viewport.width : window.innerWidth
    );

    const cssHeight = Math.max(
      1,
      viewport ? viewport.height : window.innerHeight
    );

    width = Math.max(
      1,
      Math.floor(cssWidth * dpr * quality)
    );

    height = Math.max(
      1,
      Math.floor(cssHeight * dpr * quality)
    );

    if (canvas.width !== width || canvas.height !== height) {
      canvas.width = width;
      canvas.height = height;
    }

    gl.viewport(0, 0, width, height);
    gl.uniform2f(uRes, width, height);

    if (reducedMotion) draw();
  }

  function pointerMove(event) {
    if (reducedMotion) return;

    targetX = Math.max(
      -0.5,
      Math.min(0.5, event.clientX / window.innerWidth - 0.5)
    );

    targetY = Math.max(
      -0.5,
      Math.min(0.5, 0.5 - event.clientY / window.innerHeight)
    );
  }

  function draw() {
    gl.uniform1f(uPhase, phase);
    gl.uniform2f(uPointer, pointerX, pointerY);
    gl.drawArrays(gl.TRIANGLES, 0, 3);
  }

  function render(now) {
    if (!running || destroyed) return;

    if (!lastTime) lastTime = now;

    const delta = Math.min(now - lastTime, 100);
    lastTime = now;

    phase = (phase + delta / 12000) % 1;

    pointerX += (targetX - pointerX) * 0.04;
    pointerY += (targetY - pointerY) * 0.04;

    draw();

    frameCount++;
    frameTotal += delta;

    if (frameCount >= 40) {
      const average = frameTotal / frameCount;

      if (average > 34 && quality > 0.5) {
        quality = Math.max(0.5, quality * 0.8);
        resize();
      } else if (average < 23 && quality < 1) {
        quality = Math.min(1, quality * 1.1);
        resize();
      }

      frameCount = 0;
      frameTotal = 0;
    }

    frameId = requestAnimationFrame(render);
  }

  function start() {
    if (running || destroyed || reducedMotion || document.hidden) {
      return;
    }

    running = true;
    lastTime = 0;
    frameId = requestAnimationFrame(render);
  }

  function stop() {
    running = false;

    if (frameId !== null) {
      cancelAnimationFrame(frameId);
      frameId = null;
    }
  }

  function sync() {
    if (document.hidden) {
      stop();
    } else {
      start();
    }

    canvas.style.visibility = "visible";
  }

  function handleContextLost(event) {
    event.preventDefault();
    stop();
    fallback();
  }

  const observer = new ResizeObserver(resize);

  function cleanup() {
    if (destroyed) return;

    destroyed = true;
    stop();

    observer.disconnect();

    window.removeEventListener("resize", resize);
    window.removeEventListener("pointermove", pointerMove);

    document.removeEventListener("visibilitychange", sync);

    canvas.removeEventListener(
      "webglcontextlost",
      handleContextLost
    );

    if (window.visualViewport) {
      window.visualViewport.removeEventListener("resize", resize);
    }
  }

  canvas.addEventListener(
    "webglcontextlost",
    handleContextLost
  );

  window.addEventListener("resize", resize, { passive: true });
  window.addEventListener("pointermove", pointerMove, { passive: true });

  document.addEventListener("visibilitychange", sync);

  if (window.visualViewport) {
    window.visualViewport.addEventListener(
      "resize",
      resize,
      { passive: true }
    );
  }

  observer.observe(document.documentElement);

  window.addEventListener("pagehide", cleanup, { once: true });

  resize();

  if (reducedMotion) {
    phase = 0.2;
    draw();
  } else {
    start();
  }
})();
