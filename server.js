
import express from "express";
import helmet from "helmet";
import rateLimit from "express-rate-limit";
import { spawn } from "node:child_process";
import { randomUUID } from "node:crypto";
import { promises as fs } from "node:fs";
import path from "node:path";
import os from "node:os";
import { fileURLToPath } from "node:url";

const app = express();
const PORT = Number(process.env.PORT) || 3000;
const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const PUBLIC_DIR = path.join(__dirname, "public");
const TEMP_DIR = path.join(os.tmpdir(), "extract-jobs");

const MAX_FILE_SIZE = 20 * 1024 * 1024;
const MAX_SOURCE_SIZE = "100M";
const MAX_QUEUE_SIZE = 6;
const MAX_ACTIVE_JOBS = 1;
const JOB_LIFETIME = 10 * 60 * 1000;
const JOB_TIMEOUT = 8 * 60 * 1000;

const ALLOWED_HOSTS = [
  "youtube.com",
  "youtu.be",
  "tiktok.com",
  "instagram.com",
  "soundcloud.com"
];

const jobs = new Map();
const queue = [];
let activeJobs = 0;

app.set("trust proxy", 1);

app.use(
  helmet({
    crossOriginResourcePolicy: { policy: "cross-origin" },
    contentSecurityPolicy: {
      directives: {
        defaultSrc: ["'self'"],
        scriptSrc: ["'self'"],
        styleSrc: ["'self'", "'unsafe-inline'"],
        imgSrc: ["'self'", "data:", "https:"],
        connectSrc: ["'self'"],
        fontSrc: ["'self'", "https:", "data:"],
        objectSrc: ["'none'"],
        frameAncestors: ["'none'"]
      }
    }
  })
);

app.use(express.json({ limit: "20kb" }));

app.use(
  "/api",
  rateLimit({
    windowMs: 15 * 60 * 1000,
    limit: 30,
    standardHeaders: "draft-7",
    legacyHeaders: false,
    message: {
      error: "Слишком много запросов. Попробуйте позже."
    }
  })
);

function isAllowedUrl(value) {
  try {
    const url = new URL(value);

    if (url.protocol !== "https:") {
      return false;
    }

    const hostname = url.hostname.toLowerCase();

    return ALLOWED_HOSTS.some(
      (host) => hostname === host || hostname.endsWith(`.${host}`)
    );
  } catch {
    return false;
  }
}

function sanitizeFilename(value) {
  const cleaned = String(value || "extract")
    .replace(/[<>:"/\\|?*\x00-\x1F]/g, "")
    .replace(/\s+/g, " ")
    .trim()
    .slice(0, 80);

  return cleaned || "extract";
}

function sendError(res, status, message) {
  return res.status(status).json({ error: message });
}

function updateJob(id, values) {
  const job = jobs.get(id);

  if (!job) return;

  Object.assign(job, values);
  job.updatedAt = Date.now();
}

function scheduleJobRemoval(id, directory) {
  const timer = setTimeout(async () => {
    try {
      await fs.rm(directory, { recursive: true, force: true });
    } catch {
      // Временные файлы будут удалены при следующей очистке.
    }

    jobs.delete(id);
  }, JOB_LIFETIME);

  timer.unref?.();
}

async function ensureTempDirectory() {
  await fs.mkdir(TEMP_DIR, { recursive: true });
}

function parseProgress(line) {
  const match = line.match(/(\d+(?:\.\d+)?)%/);

  if (!match) return null;

  return Math.min(99, Math.max(0, Math.round(Number(match[1]))));
}

function runYtDlp(args, jobId) {
  return new Promise((resolve, reject) => {
    const process = spawn("yt-dlp", args, {
      stdio: ["ignore", "pipe", "pipe"]
    });

    let stderr = "";
    let finished = false;

    const timeout = setTimeout(() => {
      process.kill("SIGKILL");
      finish(new Error("Превышено время обработки."));
    }, JOB_TIMEOUT);

    function finish(error, code) {
      if (finished) return;
      finished = true;
      clearTimeout(timeout);

      if (error) {
        reject(error);
      } else if (code === 0) {
        resolve();
      } else {
        reject(new Error(stderr.slice(-1500) || "Ошибка обработки видео."));
      }
    }

    process.stdout.on("data", (chunk) => {
      const text = chunk.toString();

      for (const line of text.split(/\r?\n/)) {
        const progress = parseProgress(line);

        if (progress !== null) {
          updateJob(jobId, {
            status: "downloading",
            progress
          });
        }
      }
    });

    process.stderr.on("data", (chunk) => {
      const text = chunk.toString();
      stderr += text;

      if (stderr.length > 5000) {
        stderr = stderr.slice(-5000);
      }

      for (const line of text.split(/\r?\n/)) {
        const progress = parseProgress(line);

        if (progress !== null) {
          updateJob(jobId, {
            status: "downloading",
            progress
          });
        }
      }

      if (/Extracting audio|Destination:|Post-processing/i.test(text)) {
        updateJob(jobId, {
          status: "extracting",
          progress: 98
        });
      }
    });

    process.on("error", (error) => {
      finish(new Error(`Не удалось запустить yt-dlp: ${error.message}`));
    });

    process.on("close", (code) => {
      finish(null, code);
    });
  });
}

async function processJob(job) {
  const directory = path.join(TEMP_DIR, job.id);

  try {
    await fs.mkdir(directory, { recursive: true });

    updateJob(job.id, {
      status: "analyzing",
      progress: 1
    });

    const outputTemplate = path.join(directory, "audio.%(ext)s");

    const args = [
      "--no-playlist",
      "--no-warnings",
      "--newline",
      "--max-filesize",
      MAX_SOURCE_SIZE,
      "--extract-audio",
      "--audio-format",
      "mp3",
      "--audio-quality",
      `${job.quality}K`,
      "--output",
      outputTemplate,
      job.url
    ];

    await runYtDlp(args, job.id);

    updateJob(job.id, {
      status: "extracting",
      progress: 99
    });

    const files = await fs.readdir(directory);
    const mp3File = files.find((name) => name.toLowerCase().endsWith(".mp3"));

    if (!mp3File) {
      throw new Error("Не удалось получить MP3-файл.");
    }

    const filePath = path.join(directory, mp3File);
    const stats = await fs.stat(filePath);

    if (stats.size > MAX_FILE_SIZE) {
      throw new Error("Готовый MP3 превышает ограничение 20 МБ.");
    }

    updateJob(job.id, {
      status: "completed",
      progress: 100,
      filePath,
      size: stats.size,
      filename: `${job.filename}.mp3`,
      completedAt: Date.now()
    });

    scheduleJobRemoval(job.id, directory);
  } catch (error) {
    const message = error?.message || "Не удалось обработать ссылку.";

    updateJob(job.id, {
      status: "failed",
      progress: 0,
      error: message
    });

    scheduleJobRemoval(job.id, directory);
  }
}

async function processQueue() {
  if (activeJobs >= MAX_ACTIVE_JOBS || queue.length === 0) {
    return;
  }

  const job = queue.shift();

  if (!job || !jobs.has(job.id)) {
    return processQueue();
  }

  activeJobs += 1;

  try {
    await processJob(job);
  } finally {
    activeJobs -= 1;
    processQueue();
  }
}

app.post("/api/convert", async (req, res) => {
  const { url, quality, filename } = req.body || {};

  if (!url || typeof url !== "string" || !isAllowedUrl(url)) {
    return sendError(res, 400, "Введите корректную ссылку поддерживаемой платформы.");
  }

  const allowedQualities = ["128", "192", "320"];
  const selectedQuality = String(quality || "192");

  if (!allowedQualities.includes(selectedQuality)) {
    return sendError(res, 400, "Выбрано неподдерживаемое качество MP3.");
  }

  const waitingCount = queue.length + activeJobs;

  if (waitingCount >= MAX_QUEUE_SIZE) {
    return sendError(res, 503, "Сервер занят. Попробуйте немного позже.");
  }

  const id = randomUUID();

  const job = {
    id,
    url,
    quality: selectedQuality,
    filename: sanitizeFilename(filename),
    status: "queued",
    progress: 0,
    createdAt: Date.now(),
    updatedAt: Date.now()
  };

  jobs.set(id, job);
  queue.push(job);

  res.status(202).json({
    id,
    status: job.status,
    progress: job.progress
  });

  processQueue();
});

app.get("/api/jobs/:id", (req, res) => {
  const job = jobs.get(req.params.id);

  if (!job) {
    return sendError(res, 404, "Задача не найдена или срок её хранения истёк.");
  }

  res.json({
    id: job.id,
    status: job.status,
    progress: job.progress,
    filename: job.filename,
    size: job.size || null,
    error: job.error || null
  });
});

app.get("/api/jobs/:id/file", async (req, res) => {
  const job = jobs.get(req.params.id);

  if (!job) {
    return sendError(res, 404, "Файл не найден.");
  }

  if (job.status !== "completed" || !job.filePath) {
    return sendError(res, 409, "Файл ещё не готов.");
  }

  try {
    await fs.access(job.filePath);

    res.download(job.filePath, job.filename, (error) => {
      if (error && !res.headersSent) {
        sendError(res, 500, "Не удалось отправить файл.");
      }
    });
  } catch {
    sendError(res, 404, "Файл больше недоступен.");
  }
});

app.get("/api/health", (req, res) => {
  res.json({
    status: "online",
    service: "EXTRACT",
    queue: queue.length,
    active: activeJobs
  });
});

app.use(express.static(PUBLIC_DIR));

app.use((req, res, next) => {
  if (req.path.startsWith("/api/")) {
    return sendError(res, 404, "API-маршрут не найден.");
  }

  if (req.method === "GET" && req.accepts("html")) {
    return res.sendFile(path.join(PUBLIC_DIR, "index.html"));
  }

  next();
});

app.use((error, req, res, next) => {
  if (res.headersSent) return next(error);

  res.status(500).json({
    error: "Внутренняя ошибка сервера."
  });
});

async function startServer() {
  await ensureTempDirectory();

  app.listen(PORT, "0.0.0.0", () => {
    console.log(`EXTRACT server running on port ${PORT}`);
  });
}

startServer().catch((error) => {
  console.error("Server startup failed:", error);
  process.exit(1);
});
