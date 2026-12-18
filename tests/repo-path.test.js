import test from "node:test";
import assert from "node:assert/strict";
import { normalizeRepoPath, contentTypeFor } from "../lib/repo-path.js";

test("normalizes valid APT paths", () => {
  assert.equal(normalizeRepoPath(["dists", "trixie", "InRelease"]), "dists/trixie/InRelease");
  assert.equal(normalizeRepoPath(["pool", "main", "zenova_1.0_amd64.deb"]), "pool/main/zenova_1.0_amd64.deb");
});
test("rejects traversal and malformed paths", () => {
  assert.equal(normalizeRepoPath(["..", "secret"]), null);
  assert.equal(normalizeRepoPath(["dists", "../secret"]), null);
  assert.equal(normalizeRepoPath(["dists/../../secret"]), null);
  assert.equal(normalizeRepoPath([""]), null);
  assert.equal(normalizeRepoPath([]), null);
});
test("sets package and metadata MIME types", () => {
  assert.equal(contentTypeFor("pool/main/app.deb"), "application/vnd.debian.binary-package");
  assert.equal(contentTypeFor("dists/trixie/Release.gpg"), "text/plain; charset=utf-8");
});
