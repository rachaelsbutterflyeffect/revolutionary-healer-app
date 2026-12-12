// Writes the butterfly loader into the files that use it. Usage: node scripts/sync-butterfly-loader.mjs [myrev] [app]   (no argument = both)
import { readFileSync, writeFileSync } from "node:fs";
import path from "node:path";
import { ROOT, MYREV_START, MYREV_END, APP_START, APP_END, appBlock, myrevBlock, LIB_FILE, libFile } from "./butterfly-loader.mjs";

function replaceBlock(src, start, end, block, fallbackInsert) {
  const a = src.indexOf(start.slice(0, 8)), b = src.indexOf(end);
  if (a >= 0 && b > a) return src.slice(0, a) + block + src.slice(b + end.length);
  return fallbackInsert(src, block);
}

const which = process.argv.slice(2);
const all = !which.length;
if (all || which.includes("myrev")) {
  const f = path.join(ROOT, "myrev/myrev-live.js");
  const src = readFileSync(f, "utf8");
  writeFileSync(f, replaceBlock(src, MYREV_START, MYREV_END, myrevBlock(), (s, blk) => blk + "\n" + s));
}
if (all || which.includes("app")) {
  const f = path.join(ROOT, "public/app-refresh.html");
  const src = readFileSync(f, "utf8");
  writeFileSync(f, replaceBlock(src, APP_START, APP_END, appBlock(), (s, blk) => s.replace('<body class="rf" data-rf="home">', '<body class="rf" data-rf="home">\n' + blk)));
}
if (all || which.includes("lib")) writeFileSync(path.join(ROOT, LIB_FILE), libFile());
console.log("synced", all ? "myrev app" : which.join(" "));
