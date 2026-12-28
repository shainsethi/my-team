// A pretend phone or computer screen that an agent can use. Each tester name gets its own browser.
import { chromium } from "playwright-core";
import { execFileSync, spawn } from "node:child_process";
import { existsSync, mkdirSync, readdirSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { homedir, tmpdir } from "node:os";
import { join } from "node:path";

const HELP = `uitest <tester> <command>
  open <url> [390x664] [dark] [calm]   start (sizes: 390x664 phone, 320x568 small phone, 1280x800 computer; calm = reduced motion)
  look | reload | back
  tap "words"          a button, link, box or text you can see (or an icon's spoken label)
  type "words"         into the box you tapped
  key Tab              press one key: Tab, Enter, Escape...
  drag left|right      a finger across the last picture on the screen
  scroll down|up
  stop                 close this tester's browser and delete its pictures
Every command prints the path of a screen picture. Read it to see the screen.`;
const [, , name, act, arg = "", ...more] = process.argv;
if (!/^[a-z0-9-]+$/.test(name ?? "") || !act) { console.log(HELP); process.exit(1); }
const home = join(tmpdir(), `uitest-${process.getuid()}`, name), stateFile = join(home, "state.json"), shots = join(home, "shots");
const state = existsSync(stateFile) ? JSON.parse(readFileSync(stateFile)) : null;
const running = (s) => { try { return readFileSync(`/proc/${s.pid}/cmdline`, "utf8").includes(join(home, "profile")); } catch { return false; } };

function stop() {
  if (state && running(state)) process.kill(state.pid);
  for (let i = 0; i < 20 && state && running(state); i++) execFileSync("sleep", ["0.1"]);
  rmSync(home, { recursive: true, force: true, maxRetries: 5, retryDelay: 100 });
}

async function start() {
  if (!/^https?:\/\//.test(arg)) throw new Error("open needs a full web address, like http://localhost:8081");
  stop();
  mkdirSync(shots, { recursive: true });
  const [w, h] = (more.find((m) => /^\d+x\d+$/.test(m)) ?? "390x664").split("x").map(Number);
  const cache = join(homedir(), ".cache/ms-playwright");
  const newest = (existsSync(cache) ? readdirSync(cache) : []).filter((d) => d.startsWith("chromium_headless_shell-")).sort((a, b) => b.split("-")[1] - a.split("-")[1])[0];
  if (!newest) throw new Error("No test browser found. Run: npx playwright install chromium");
  const folder = join(cache, newest), exe = readdirSync(folder, { recursive: true }).find((f) => f.endsWith("chrome-headless-shell"));
  const child = spawn(join(folder, exe), ["--remote-debugging-port=0", "--remote-debugging-address=127.0.0.1", `--user-data-dir=${join(home, "profile")}`, `--window-size=${w},${h}`, "about:blank"], { detached: true, stdio: "ignore" });
  child.unref();
  const portFile = join(home, "profile/DevToolsActivePort");
  for (let i = 0; i < 80 && !existsSync(portFile); i++) await new Promise((r) => setTimeout(r, 100));
  const s = { pid: child.pid, port: readFileSync(portFile, "utf8").split("\n")[0], w, h, dark: more.includes("dark"), calm: more.includes("calm") };
  writeFileSync(stateFile, JSON.stringify(s));
  return s;
}

if (act === "stop") { stop(); console.log("closed"); process.exit(0); }
const notes = [];
try {
  const s = act === "open" ? await start() : state;
  if (!s || !running(s)) throw new Error(`Nothing is open. Start with: uitest ${name} open <url>`);
  const b = await chromium.connectOverCDP(`http://127.0.0.1:${s.port}`), p = b.contexts()[0].pages()[0];
  p.on("pageerror", (e) => notes.push(`PAGE ERROR: ${e.message.slice(0, 300)}`));
  p.on("console", (m) => m.type() === "error" && notes.push(`console error: ${m.text().slice(0, 300)}`));
  await p.setViewportSize({ width: s.w, height: s.h });
  await p.emulateMedia({ colorScheme: s.dark ? "dark" : "light", reducedMotion: s.calm ? "reduce" : "no-preference" });
  if (act === "open") await p.goto(arg, { waitUntil: "load", timeout: 40000 });
  await p.evaluate(() => { window.open = (u) => { window.__opened = String(u); return null; }; }); // a new tab would be invisible here
  if (act === "reload") await p.reload({ waitUntil: "load" });
  else if (act === "back") await p.goBack();
  else if (act === "tap") {
    let hit;
    for (const find of [...["button", "link", "checkbox", "textbox", "tab"].map((r) => p.getByRole(r, { name: arg })), p.getByLabel(arg), p.getByPlaceholder(arg), p.getByText(arg)])
      for (const e of await find.all()) { const r = await e.boundingBox(); if (!hit && r && (await e.isVisible()) && r.y + r.height / 2 >= 0 && r.y + r.height / 2 < s.h) hit = r; }
    if (hit) await p.mouse.click(hit.x + hit.width / 2, hit.y + hit.height / 2);
    notes.push(hit ? `tapped "${arg}"` : `"${arg}" is not on the screen right now`);
  } else if (act === "type") await p.keyboard.type(arg);
  else if (act === "key") await p.keyboard.press(arg);
  else if (act === "drag") {
    const r = await p.locator("[role=img], img, canvas").last().boundingBox(), [from, to] = arg === "left" ? [0.85, 0.15] : [0.15, 0.85], y = r.y + r.height / 3;
    await p.mouse.move(r.x + r.width * from, y); await p.mouse.down(); await p.mouse.move(r.x + r.width * to, y, { steps: 8 }); await p.mouse.up();
  } else if (act === "scroll") { await p.mouse.move(s.w / 2, s.h / 2); await p.mouse.wheel(0, (arg === "up" ? -0.6 : 0.6) * s.h); }
  else if (!["open", "look"].includes(act)) throw new Error(HELP);
  await p.waitForTimeout(900);
  const opened = await p.evaluate(() => { const u = window.__opened; window.__opened = null; return u && new URL(u, location.href).href; }).catch(() => null);
  if (opened) {
    notes.push(`It opened a new tab: ${opened}`);
    if (/\.pdf($|\?)/.test(opened)) {
      const pdf = join(home, "opened.pdf");
      writeFileSync(pdf, Buffer.from(await (await fetch(opened)).arrayBuffer()));
      execFileSync("pdftoppm", ["-r", "110", "-png", pdf, join(home, "pdf-page")]);
      notes.push(`Its pages as pictures: ${readdirSync(home).filter((f) => f.startsWith("pdf-page")).map((f) => join(home, f)).join(" ")}`);
    }
  }
  const at = await p.evaluate(() => ({ url: location.href, wide: document.documentElement.scrollWidth > innerWidth }));
  if (at.wide) notes.push("The page is wider than the screen (it scrolls sideways).");
  const shot = join(shots, `${String(readdirSync(shots).length + 1).padStart(3, "0")}.png`);
  await p.screenshot({ path: shot });
  console.log([...new Set(notes), `page: ${at.url}`, `picture: ${shot}`].join("\n"));
  process.exit(0);
} catch (e) { console.log([...notes, `FAILED: ${e.message.slice(0, 700)}`].join("\n")); process.exit(1); }
