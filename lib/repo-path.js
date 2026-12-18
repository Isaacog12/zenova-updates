const SAFE_SEGMENT = /^[A-Za-z0-9._+~%-]+$/;

export function normalizeRepoPath(segments = []) {
  if (!Array.isArray(segments) || segments.length === 0) return null;
  const decoded = [];
  for (const raw of segments) {
    let part;
    try { part = decodeURIComponent(raw); } catch { return null; }
    if (!part || part === "." || part === ".." || part.includes("/") ||
        part.includes("\\") || part.includes("\0") || !SAFE_SEGMENT.test(part)) {
      return null;
    }
    decoded.push(part);
  }
  return decoded.join("/");
}

export function contentTypeFor(path) {
  if (path.endsWith(".deb")) return "application/vnd.debian.binary-package";
  if (path.endsWith(".gz")) return "application/gzip";
  if (path.endsWith("/InRelease") || path.endsWith("/Release") || path.endsWith("/Release.gpg")) return "text/plain; charset=utf-8";
  if (path.endsWith("/Packages")) return "text/plain; charset=utf-8";
  return "application/octet-stream";
}
