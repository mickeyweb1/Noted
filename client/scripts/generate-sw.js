import { createHash } from "node:crypto";
import {
  readdir,
  readFile,
  stat,
  writeFile,
} from "node:fs/promises";
import path from "node:path";
import { fileURLToPath } from "node:url";

const scriptDirectory = path.dirname(fileURLToPath(import.meta.url));
const clientDirectory = path.resolve(scriptDirectory, "..");
const distDirectory = path.join(clientDirectory, "dist");

const MAX_FILE_SIZE = 12 * 1024 * 1024;

async function getFiles(directory) {
  const entries = await readdir(directory, { withFileTypes: true });
  const files = [];

  for (const entry of entries) {
    const fullPath = path.join(directory, entry.name);

    if (entry.isDirectory()) {
      files.push(...await getFiles(fullPath));
    } else if (entry.isFile()) {
      files.push(fullPath);
    }
  }

  return files;
}

async function generateServiceWorker() {
  const allFiles = await getFiles(distDirectory);
  const selectedFiles = [];

  for (const file of allFiles) {
    const relativePath = path
      .relative(distDirectory, file)
      .split(path.sep)
      .join("/");

    // The Service Worker must not cache itself.
    if (relativePath === "sw.js") continue;

    // These files are not required for the offline application shell.
    if (/\.(map|mp4|m4a|mp3|webm|mov|pdf|zip)$/i.test(relativePath)) {
      continue;
    }

    const fileInfo = await stat(file);

    if (fileInfo.size > MAX_FILE_SIZE) continue;

    selectedFiles.push({
      file,
      url: `/${relativePath}`,
    });
  }

  if (!selectedFiles.some((file) => file.url === "/index.html")) {
    throw new Error("Could not find dist/index.html. Build the client first.");
  }

  // Generate a new cache version whenever a cached file changes.
  const hash = createHash("sha256");

  for (const item of selectedFiles) {
    hash.update(item.url);
    hash.update(await readFile(item.file));
  }

  const version = hash.digest("hex").slice(0, 12);

  const urls = selectedFiles.map((item) => item.url);

  const workerCode = `
const CACHE_PREFIX = "noted-app-shell-";
const CACHE_NAME = CACHE_PREFIX + "${version}";

const PRECACHE_URLS = new Set(
  ${JSON.stringify(urls)}
);

// Install: download the application shell and its local assets.
self.addEventListener("install", (event) => {
  event.waitUntil(
    (async () => {
      const cache = await caches.open(CACHE_NAME);
      await cache.addAll([...PRECACHE_URLS]);
    })()
  );
});

// Activate: remove outdated Noted application caches.
self.addEventListener("activate", (event) => {
  event.waitUntil(
    (async () => {
      const cacheNames = await caches.keys();

      await Promise.all(
        cacheNames
          .filter(
            (name) =>
              name.startsWith(CACHE_PREFIX) &&
              name !== CACHE_NAME
          )
          .map((name) => caches.delete(name))
      );

      await self.clients.claim();
    })()
  );
});

// Fetch: support offline page navigation and cached assets.
self.addEventListener("fetch", (event) => {
  const request = event.request;

  if (request.method !== "GET") return;

  const url = new URL(request.url);

  // Never cache API requests or Socket.IO traffic.
  if (
    url.origin !== self.location.origin ||
    url.pathname.startsWith("/api/") ||
    url.pathname.startsWith("/socket.io/")
  ) {
    return;
  }

  // Navigation requests use the network first.
  // When offline, return the cached application.
  if (request.mode === "navigate") {
    event.respondWith(
      (async () => {
        const cache = await caches.open(CACHE_NAME);

        try {
          const response = await fetch(request);

          if (response.ok) {
            cache.put(request, response.clone()).catch(() => {});
          }

          return response;
        } catch {
          const routePath = url.pathname.endsWith("/")
            ? url.pathname + "index.html"
            : url.pathname + "/index.html";

          return (
            await cache.match(request) ||
            await cache.match(url.pathname) ||
            await cache.match(routePath) ||
            await cache.match("/index.html") ||
            new Response(
              "Noted is currently offline. Please reconnect to the internet.",
              {
                status: 503,
                headers: {
                  "Content-Type": "text/plain; charset=utf-8",
                },
              }
            )
          );
        }
      })()
    );

    return;
  }

  // Application files use the cache first.
  if (PRECACHE_URLS.has(url.pathname)) {
    event.respondWith(
      (async () => {
        const cache = await caches.open(CACHE_NAME);

        const cached =
          await cache.match(request) ||
          await cache.match(url.pathname);

        return cached || fetch(request);
      })()
    );
  }
});
`;

  await writeFile(
    path.join(distDirectory, "sw.js"),
    workerCode,
    "utf8"
  );

  console.log(
    `Generated Service Worker. Cached ${selectedFiles.length} files.`
  );
}

generateServiceWorker().catch((error) => {
  console.error("Service Worker generation failed:", error);
  process.exitCode = 1;
});