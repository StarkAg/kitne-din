// Clicks through the built site: every choice, the share card, the dropdown, no JavaScript, 404s, every plan's search text.
// PLAYWRIGHT=<path to playwright-core> node scripts/check.mjs http://localhost:3000 <folder for pictures>
import { createRequire } from "node:module";
const { chromium } = createRequire(import.meta.url)(process.env.PLAYWRIGHT ?? "playwright-core");
const [base = "http://localhost:3000", out = "shots/check"] = process.argv.slice(2);
const bad = [], ok = (test, what) => { if (!test) bad.push(what); };
const browser = await chromium.launch({ channel: "chrome" }).catch(() => chromium.launch());
const phone = { viewport: { width: 360, height: 780 }, hasTouch: true, isMobile: true, deviceScaleFactor: 2 };

for (const [name, to] of [["hi", "/"], ["en", "/en"]]) {
  const page = await (await browser.newContext(phone)).newPage();
  page.on("pageerror", (e) => bad.push(`${name}: ${e.message}`));
  await page.goto(base + to, { waitUntil: "networkidle" });
  const groups = page.locator(".ask .boxes");
  for (let i = 0; i < 4; i++) for (let j = 0; j < 4; j++) {
    await groups.nth(0).locator("button").nth(i).click(); await groups.nth(1).locator("button").nth(j).click();
    const got = await page.evaluate(() => {
      const f = document.querySelector(".fight"), s = [...f.querySelectorAll(".side")];
      const cut = s.flatMap((x) => [...x.children]).some((x) => x.offsetWidth > x.parentElement.clientWidth - 2 || x.scrollWidth > x.offsetWidth + 2);
      return { prices: s.map((x) => +x.querySelector("strong").textContent.replace(/\D/g, "")), tags: s.map((x) => x.querySelector("em").textContent), wins: s.map((x) => !!x.querySelector(".win")), days: [...document.querySelectorAll(".rows tbody tr:first-child td")].map((x) => x.textContent), costs: [...document.querySelectorAll(".rows tbody tr:nth-child(6) td")].map((x) => +x.textContent.replace(/\D/g, "")), cut, wide: document.documentElement.scrollWidth, near: document.querySelector(".near")?.textContent };
    });
    const by = got.days[0] === got.days[1] ? got.prices : got.costs, id = `${name} ${i}${j} ${JSON.stringify(got)}`;
    ok(got.wins[0] === by[0] < by[1] && got.wins[1] === by[1] < by[0], `wrong winner: ${id}`);
    ok(!got.cut && got.wide <= 360, `does not fit: ${id}`);
    if (name === "hi") console.log(i, j, got.prices.join(" v "), got.days.join(" v "), got.tags.join(" | "), got.near ?? "");
  }
  // Phone: the share sheet gets a picture and the link.
  await page.evaluate(() => { navigator.canShare = () => true; navigator.share = async (d) => { window.sent = { type: d.files[0].type, size: d.files[0].size, text: d.text }; }; });
  await page.locator(".send").first().click(); await page.waitForFunction(() => window.sent);
  const sent = await page.evaluate(() => window.sent); ok(sent.type === "image/png" && sent.text.includes("http"), `${name}: share sheet`);
  if (name === "hi") console.log(sent);
  // Dropdown by keyboard.
  const select = page.locator(".checker .select"); await select.focus(); await page.keyboard.press("ArrowDown"); await page.keyboard.press("ArrowDown"); await page.keyboard.press("Enter");
  ok(await page.locator(".menu").count() === 0, `${name}: list closes on Enter`);
  await select.click(); ok(await page.locator(".menu li").first().evaluate((x) => x.offsetHeight >= 48), `${name}: row height`);
  await page.screenshot({ path: `${out}/menu-${name}.png` });
  await page.keyboard.press("Escape"); ok(await page.locator(".menu").count() === 0, `${name}: list closes on Escape`);
}
// The plan finder: tap through it, go back, change an answer, open a sent link, then every possible set of answers on a small phone.
const sims = ["jio", "airtel", "both"], days = ["month", "season", "year", "any"], sets = [];
for (const net of ["none", "little"]) for (const d of days) for (const s of sims) sets.push([net, d, s]);
for (const net of ["daily", "heavy"]) for (const g of ["yes", "no"]) for (const d of days) for (const s of sims) for (const app of ["none", "hotstar", "netflix", "prime"]) sets.push([net, g, d, s, app]);
await Promise.all([["hi", "/find-my-plan"], ["en", "/en/find-my-plan"]].map(async ([name, to]) => {
  const page = await (await browser.newContext(phone)).newPage(), hash = () => new URL(page.url()).hash;
  page.on("pageerror", (e) => bad.push(`finder ${name}: ${e.message}`));
  await page.goto(base + to, { waitUntil: "networkidle" });
  const fits = async (id) => ok(await page.evaluate(() => document.documentElement.scrollWidth <= 360 && [...document.querySelectorAll(".finder button,.finder h1,.finder h2,.found h1,.found td,.found th,.found .side>*")].every((x) => x.scrollWidth <= x.clientWidth + 2 || getComputedStyle(x).display === "inline")), `finder ${name} does not fit: ${id}`);
  const tap = (i) => page.locator(".options button").nth(i).click();
  for (const [i, pick] of [2, 0, 1, 2, 0].entries()) {
    await page.waitForTimeout(500); await fits(`question ${i + 1}`);
    ok(new Set(await page.locator(".options button").evaluateAll((l) => l.map((x) => x.offsetHeight))).size === 1, `finder ${name}: uneven choices, question ${i + 1}`);
    ok(await page.locator(".options li").last().evaluate((x) => x.getBoundingClientRect().bottom <= innerHeight), `finder ${name}: choices below the screen, question ${i + 1}`);
    await page.screenshot({ path: `${out}/finder-${name}-${i + 1}.png` }); await tap(pick);
  }
  await page.locator(".found").waitFor(); ok(hash() === "#daily.yes.season.both.none", `finder ${name}: address ${hash()}`);
  ok(await page.evaluate(() => document.activeElement.tagName === "H1"), `finder ${name}: focus not on the result`);
  await page.waitForTimeout(900); await page.screenshot({ path: `${out}/finder-${name}-result.png`, fullPage: true });
  await page.goBack(); ok(await page.locator(".options").count() === 1 && hash() === "#daily.yes.season.both", `finder ${name}: phone back button`);
  await tap(0); await page.locator(".wants button").nth(2).click(); ok(await page.locator(".options [aria-pressed=true]").count() === 1, `finder ${name}: old answer not marked`);
  await tap(2); ok(hash() === "#daily.yes.year.both.none" && await page.locator(".found").count() === 1, `finder ${name}: changing one answer, ${hash()}`);
  await page.reload({ waitUntil: "networkidle" }); ok(await page.locator(".found").count() === 1, `finder ${name}: sent link`);
  await page.locator(".again button").click(); ok(await page.locator(".options li").count() === 4 && !hash(), `finder ${name}: start again`);
  let near = 0; await page.waitForTimeout(400); // the router settles the address after a tap
  for (const set of sets) {
    await page.evaluate((h) => { location.hash = h; }, set.join(".")); await page.waitForFunction((n) => document.querySelectorAll(".wants button").length === n, set.length, { timeout: 5000 }).catch(() => {});
    if (!await page.locator(".found").count()) { bad.push(`finder ${name}: no result for ${set.join(".")}, address ${hash()}`); continue; }
    await page.waitForTimeout(70); /* Chrome drops address changes past 200 in 10 seconds */ await fits(set.join("."));
    const got = await page.evaluate(() => ({ who: document.querySelector(".found .side").className, miss: document.querySelectorAll(".wants .miss").length, tagged: !!document.querySelector(".found em.win"), list: document.querySelectorAll(".choices")[0]?.querySelectorAll("tbody tr").length ?? 0 }));
    const s = set[set.length === 3 ? 2 : 3]; near += got.miss > 0;
    ok(got.tagged === !got.miss && got.list > 0 && (s === "both" || got.who.includes(s)), `finder ${name} ${set.join(".")}: ${JSON.stringify(got)}`);
  }
  console.log(`finder ${name}: ${sets.length} sets of answers, ${near} without an exact plan`);
}));
// Computer: the picture is saved.
const desk = await browser.newContext({ viewport: { width: 1440, height: 900 }, acceptDownloads: true });
for (const [name, to] of [["hi", "/"], ["en", "/en"], ["plan", "/plans/airtel-1849"], ["check", "/check-my-recharge"], ["finder", "/find-my-plan#daily.no.month.jio.netflix"]]) {
  const page = await desk.newPage(), res = await page.goto(base + to, { waitUntil: "networkidle" });
  if (res.status() !== 200) { bad.push(`${to} ${res.status()}`); continue; }
  if (name === "hi") ok(await page.locator(".send").first().evaluate((x) => x.getBoundingClientRect().bottom <= 900), "share button below the first screen");
  const [file] = await Promise.all([page.waitForEvent("download"), page.locator(".send").first().click()]);
  await file.saveAs(`${out}/card-${name}.png`);
}
// Without JavaScript the answer is still there.
const plain = await (await browser.newContext({ javaScriptEnabled: false })).newPage(); await plain.goto(base);
ok(/₹\d/.test(await plain.locator(".fight").first().innerText()), "no JavaScript: no answer");
await browser.close();

for (const to of ["/nope", "/en/nope", "/plans/jio-1", "/en/plans/airtel-1", "/a/b/c"]) { const r = await fetch(base + to); ok(r.status === 404, `${to} gave ${r.status}`); }
// The open API: everything is there, filters filter, and nonsense is refused politely.
const ask = async (q) => { const r = await fetch(`${base}/api/plans${q}`); return { status: r.status, cors: r.headers.get("access-control-allow-origin"), ...(await r.json()) }; };
const every = await ask(""); ok(every.cors === "*" && every.count === every.total && every.total > 150, `api: ${every.count} of ${every.total}`);
ok(new Set(every.plans.map((p) => p.id)).size === every.total, "api: two packs share an id"); console.log("api", every.total, every.groups);
for (const [q, test] of [["?operator=airtel", (p) => p.operator === "airtel"], ["?group=roaming,in-flight", (p) => /roaming|in-flight/.test(p.group)], ["?min_days=300&data=none", (p) => p.days >= 300 && p.data === "none"], ["?max_price=100", (p) => p.price <= 100], ["?q=saudi", (p) => /saudi/i.test(JSON.stringify(p))], ["?five_g=true", (p) => p.fiveG]]) { const r = await ask(q); ok(r.status === 200 && r.count > 0 && r.plans.every(test), `api ${q}: ${r.count}`); }
const cheap = await ask("?group=plan&sort=cost&limit=5"); ok(cheap.count === 5 && cheap.plans.every((p, i, l) => !i || p.costPer28Days >= l[i - 1].costPer28Days), "api: sort by cost");
for (const q of ["?operator=bsnl", "?max_price=abc", "?nope=1"]) { const r = await ask(q); ok(r.status === 400 && r.error, `api ${q} gave ${r.status}`); }
const map = await (await fetch(`${base}/sitemap.xml`)).text(), urls = [...new Set([...map.matchAll(/<loc>([^<]+)/g)].map((m) => new URL(m[1]).pathname))], titles = new Map();
const queue = [...urls], read = async (to) => {
  const r = await fetch(base + to), html = await r.text(), title = html.match(/<title>([^<]*)/)?.[1] ?? "", text = html.match(/name="description" content="([^"]*)/)?.[1] ?? "";
  ok(r.status === 200, `${to} ${r.status}`); ok(title.length > 10 && title.length <= 60, `${to} title ${title.length}: ${title}`); ok(text.length >= 120 && text.length <= 158, `${to} description ${text.length}: ${text}`);
  ok(!titles.has(title), `${to} same title as ${titles.get(title)}`); titles.set(title, to);
};
await Promise.all(Array.from({ length: 16 }, async () => { while (queue.length) await read(queue.shift()); }));
console.log(`${urls.length} pages read`); console.log(bad.length ? `PROBLEMS\n${bad.join("\n")}` : "ALL GOOD"); process.exit(bad.length ? 1 : 0);
