import { put } from "@vercel/blob";
import { readdir, readFile, stat } from "node:fs/promises";
import path from "node:path";

const token = process.env.BLOB_READ_WRITE_TOKEN;
const root = path.resolve(process.argv[2] || "repo");
if (!token) throw new Error("BLOB_READ_WRITE_TOKEN is required.");
const files = [];

async function walk(dir) {
  for (const entry of await readdir(dir, { withFileTypes: true })) {
    const full = path.join(dir, entry.name);
    if (entry.isSymbolicLink()) throw new Error(`Symlinks are not allowed: ${full}`);
    if (entry.isDirectory()) await walk(full);
    else if (entry.isFile()) files.push(full);
  }
}
await walk(root);
if (!files.length) throw new Error(`No repository files found in ${root}`);

const priority = file => {
  const name = path.basename(file);
  if (name === "InRelease" || name === "Release.gpg") return 2;
  if (name === "Release") return 1;
  return 0;
};
files.sort((a, b) => priority(a) - priority(b) || a.localeCompare(b));

for (const file of files) {
  const info = await stat(file);
  if (!info.size) throw new Error(`Refusing to publish empty file: ${file}`);
  const relative = path.relative(root, file).split(path.sep).join("/");
  const pathname = `apt/${relative}`;
  await put(pathname, await readFile(file), {
    access: "public",
    addRandomSuffix: false,
    allowOverwrite: true,
    token,
    contentType: relative.endsWith(".deb")
      ? "application/vnd.debian.binary-package"
      : relative.endsWith(".gz") ? "application/gzip" : "application/octet-stream"
  });
  process.stdout.write(`Published ${pathname} (${info.size} bytes)\n`);
}
console.log(`Published ${files.length} repository files.`);
