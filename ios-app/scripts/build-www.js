// Copies the website (../site) into www/ for the iPhone app, leaving out web-only files.
const fs = require("fs"), path = require("path");
const SRC = path.join(__dirname, "..", "..", "site"), OUT = path.join(__dirname, "..", "www");
const SKIP = new Set(["media", "partners", "_headers", "_redirects", "sw.js"]);   // big videos, partner pages, Netlify config, web service worker
fs.rmSync(OUT, { recursive: true, force: true });
(function copy(src, dst) {
  fs.mkdirSync(dst, { recursive: true });
  for (const e of fs.readdirSync(src, { withFileTypes: true })) {
    if (src === SRC && SKIP.has(e.name)) continue;
    const s = path.join(src, e.name), d = path.join(dst, e.name);
    e.isDirectory() ? copy(s, d) : fs.copyFileSync(s, d);
  }
})(SRC, OUT);
console.log("www/ ready from", SRC);
