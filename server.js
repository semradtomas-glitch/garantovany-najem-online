const http = require("http");
const fs = require("fs/promises");
const path = require("path");
const crypto = require("crypto");

const PORT = Number(process.env.PORT || 4173);
const HOST = process.env.HOST || "127.0.0.1";
const ROOT = __dirname;
const DATA_DIR = path.join(ROOT, "data");
const DATA_FILE = path.join(DATA_DIR, "garant-najem-data.json");
const MAX_BODY_SIZE = 60 * 1024 * 1024;

const MIME_TYPES = {
  ".html": "text/html; charset=utf-8",
  ".css": "text/css; charset=utf-8",
  ".js": "application/javascript; charset=utf-8",
  ".json": "application/json; charset=utf-8",
  ".pdf": "application/pdf",
  ".docx": "application/vnd.openxmlformats-officedocument.wordprocessingml.document",
  ".jpg": "image/jpeg",
  ".jpeg": "image/jpeg",
  ".png": "image/png",
  ".svg": "image/svg+xml"
};

const TEST_USERS = [
  { name: "Tomas", role: "admin", passcode: "semreal-admin" },
  { name: "Asistence", role: "assistant", passcode: "semreal-test" },
  { name: "Vlastnik", role: "owner", passcode: "vlastnik-test" },
  { name: "Najemnik", role: "tenant", passcode: "najemnik-test" }
];

function sendJson(response, status, payload) {
  response.writeHead(status, { "Content-Type": "application/json; charset=utf-8" });
  response.end(JSON.stringify(payload));
}

async function readBody(request) {
  let size = 0;
  const chunks = [];
  for await (const chunk of request) {
    size += chunk.length;
    if (size > MAX_BODY_SIZE) throw new Error("Soubor nebo data jsou moc velka pro pilotni verzi.");
    chunks.push(chunk);
  }
  return Buffer.concat(chunks).toString("utf-8");
}

async function readState() {
  try {
    const content = await fs.readFile(DATA_FILE, "utf-8");
    return JSON.parse(content);
  } catch (error) {
    if (error.code === "ENOENT") return null;
    throw error;
  }
}

async function writeState(data) {
  await fs.mkdir(DATA_DIR, { recursive: true });
  const payload = {
    ...data,
    serverMeta: {
      updatedAt: new Date().toISOString(),
      version: crypto.randomUUID()
    }
  };
  await fs.writeFile(DATA_FILE, JSON.stringify(payload, null, 2));
  return payload;
}

async function serveStatic(request, response) {
  const url = new URL(request.url, `http://${request.headers.host}`);
  const cleanPath = decodeURIComponent(url.pathname === "/" ? "/index.html" : url.pathname);
  const filePath = path.normalize(path.join(ROOT, cleanPath));

  if (!filePath.startsWith(ROOT)) {
    response.writeHead(403);
    response.end("Forbidden");
    return;
  }

  try {
    const content = await fs.readFile(filePath);
    response.writeHead(200, {
      "Content-Type": MIME_TYPES[path.extname(filePath).toLowerCase()] || "application/octet-stream",
      "Cache-Control": "no-store"
    });
    response.end(content);
  } catch (error) {
    response.writeHead(error.code === "ENOENT" ? 404 : 500);
    response.end(error.code === "ENOENT" ? "Nenalezeno" : "Chyba serveru");
  }
}

async function handleApi(request, response) {
  const url = new URL(request.url, `http://${request.headers.host}`);

  if (url.pathname === "/api/health") {
    sendJson(response, 200, { ok: true, mode: "online-pilot" });
    return;
  }

  if (url.pathname === "/api/users") {
    sendJson(response, 200, TEST_USERS.map(({ passcode, ...user }) => user));
    return;
  }

  if (url.pathname === "/api/login" && request.method === "POST") {
    const body = JSON.parse(await readBody(request) || "{}");
    const user = TEST_USERS.find((item) => item.passcode === body.passcode);
    if (!user) {
      sendJson(response, 401, { ok: false, message: "Neplatny testovaci pristup." });
      return;
    }
    sendJson(response, 200, { ok: true, user: { name: user.name, role: user.role } });
    return;
  }

  if (url.pathname === "/api/state" && request.method === "GET") {
    sendJson(response, 200, { ok: true, data: await readState() });
    return;
  }

  if (url.pathname === "/api/state" && request.method === "PUT") {
    const body = JSON.parse(await readBody(request) || "{}");
    sendJson(response, 200, { ok: true, data: await writeState(body) });
    return;
  }

  sendJson(response, 404, { ok: false, message: "Neznama adresa API." });
}

const server = http.createServer(async (request, response) => {
  try {
    if (request.url.startsWith("/api/")) {
      await handleApi(request, response);
      return;
    }
    await serveStatic(request, response);
  } catch (error) {
    sendJson(response, 500, { ok: false, message: error.message || "Chyba serveru" });
  }
});

server.listen(PORT, HOST, () => {
  console.log(`GarantNajem online pilot bezi na http://${HOST}:${PORT}`);
});
