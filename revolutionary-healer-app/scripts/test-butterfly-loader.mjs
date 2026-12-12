// Checks the butterfly loader copies (myrev/myrev-live.js and public/app-refresh.html) still match scripts/butterfly-loader.mjs,
// that the loader butterfly is the welcome page's butterfly (same paths), and that the loader always comes down (timeout + restored page).
import { readFileSync } from "node:fs";
import path from "node:path";
import assert from "node:assert/strict";
import { ROOT, welcomeSvg, loaderSvg, MYREV_START, MYREV_END, APP_START, APP_END, appBlock, myrevBlock, LIB_FILE, libFile } from "./butterfly-loader.mjs";

const norm = (svg) => (svg.match(/ d="[^"]+"/g) || []).join("|") + "#" + (svg.match(/<circle [^>]+>/g) || []).join("|");
assert.equal(norm(loaderSvg()), norm(welcomeSvg().replace(/wl-/g, "bf-")).replace(/wlGlow/g, "bfGlow").replace(/wlGold/g, "bfGold"), "loader butterfly must have exactly the welcome page's paths and circles");
assert.ok(!/wl-|wlGlow|wlGold/.test(loaderSvg()), "loader svg must not reuse the welcome page's class or id names");

const live = readFileSync(path.join(ROOT, "myrev/myrev-live.js"), "utf8");
const a = live.indexOf(MYREV_START), b = live.indexOf(MYREV_END);
assert.ok(a >= 0 && b > a, "myrev-live.js has the loader block");
assert.equal(live.slice(a, b + MYREV_END.length), myrevBlock(), "myrev-live.js loader block is out of date: run node scripts/sync-butterfly-loader.mjs");
assert.match(live, /failT = setTimeout\(hide, 9000\)/, "loader has a timeout");
assert.match(live, /e\.persisted/, "loader comes down on a restored page");

const app = readFileSync(path.join(ROOT, "public/app-refresh.html"), "utf8");
const c = app.indexOf(APP_START), d = app.indexOf(APP_END);
if (c >= 0) assert.equal(app.slice(c, d + APP_END.length), appBlock(), "app-refresh.html loader block is out of date: run node scripts/sync-butterfly-loader.mjs");
try { assert.equal(readFileSync(path.join(ROOT, LIB_FILE), "utf8"), libFile(), "lib/butterflyLoader.ts is out of date: run node scripts/sync-butterfly-loader.mjs"); } catch (e) { if (e.code !== "ENOENT") throw e; }
console.log("butterfly loader: ok" + (c >= 0 ? " (myrev + app)" : " (myrev)"));
