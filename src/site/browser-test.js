const { chromium } = require("/opt/npm-tools/node_modules/playwright");
const BASE = "file://./t1/site2/";
const PAGES = [["week-1-set-1.html", "t1w1s1"], ["week-9-set-2.html", "t1w9s2"], ["week-16-set-1.html", "t1w16s1"]];
const MOCK = `(() => { const R = Date; const T = new R("2027-05-15T12:00:00-04:00").getTime(); function D(...a) { return a.length ? new R(...a) : new R(T); } D.prototype = R.prototype; D.now = () => T; D.UTC = R.UTC; D.parse = R.parse; window.Date = D; })();`;
let bad = 0;
const fail = (m) => { bad++; console.log("FAIL", m); };
const overflow = (page) => page.evaluate(() => document.documentElement.scrollWidth > window.innerWidth);
(async () => {
  const browser = await chromium.launch({ executablePath: "/usr/bin/google-chrome", args: ["--no-sandbox"] });
  for (const scheme of ["light", "dark"]) {
    const ctx = await browser.newContext({ viewport: { width: 390, height: 844 }, colorScheme: scheme });
    await ctx.route(/^https?:|^\/\//, (r) => r.abort());
    await ctx.addInitScript(MOCK); await ctx.addInitScript(() => { window.__ev = []; window.goatcounter = { count: (o) => window.__ev.push(o.path) }; window.alert = () => {}; window.confirm = () => true; });
    const page = await ctx.newPage();
    const errs = [];
    page.on("pageerror", (e) => errs.push(e.message));
    page.on("console", (m) => { if (m.type() === "error" && !/ERR_FAILED|net::|Failed to load resource/.test(m.text())) errs.push(m.text()); });
    // index
    await page.goto(BASE + "index.html");
    const sets = await page.$$eval("a.set", (as) => as.map((a) => a.getAttribute("href")));
    if (sets.length !== 45 || sets[0] !== "week-1-set-1.html" || sets[44] !== "week-16-socratic.pdf") fail("index links " + sets.length);
    const weeks = await page.$$eval(".week b", (b) => b.map((x) => x.textContent));
    if (weeks[0] !== "Week 1 Systems 1 VF" || weeks[4] !== "Week 5 Systems 1 I&I" || weeks[11] !== "Weeks 12 and 13 Systems 1 CVR" || weeks[14] !== "Week 16 Systems 1 CVR") fail("index week names " + weeks);
    if (await overflow(page)) fail("index overflow " + scheme);
    if (scheme === "light") await page.screenshot({ path: "/tmp/t1shots/index.png", fullPage: true });
    if (scheme === "dark") await page.screenshot({ path: "/tmp/t1shots/index-dark.png" });
    await page.evaluate(() => { document.querySelector('a[data-ev="t1-open-w9s2"]').addEventListener("click", (e) => e.preventDefault()); });
    await page.click('a[data-ev="t1-open-w9s2"]');
    const iev = await page.evaluate(() => window.__ev);
    if (JSON.stringify(iev) !== '["t1-open-w9s2"]') fail("index event " + iev);

    for (const [file, id] of PAGES) {
      await page.goto(BASE + file);
      await page.evaluate(() => { try { localStorage.clear(); } catch (e) {} });
      await page.reload();
      if ((await page.textContent("h2")) !== "Before you start") fail(file + " first screen");
      if (!(await page.isDisabled("#cont"))) fail(file + " continue enabled before checkbox");
      await page.click("#cont", { force: true }).catch(() => {});
      if ((await page.textContent("h2")) !== "Before you start") fail(file + " gating bypassed");
      await page.check("#agree");
      await page.click("#cont");
      const QS = await page.evaluate(() => QS.map((q) => ({ c: q.correct, lec: q.lec })));
      // miss questions 2, 5, 9 (indices 1,4,8) and 12 (index 11)
      const missIdx = [1, 4, 8, 11];
      for (let i = 0; i < 15; i++) {
        const head = await page.textContent(".qnum");
        if (head !== `Question ${i + 1} of 15`) fail(file + " order " + head);
        if (!(await page.isDisabled("#check"))) fail(file + " check enabled with no pick");
        if (await page.$("#lec")) fail(file + " lecture shown before answering");
        const pick = missIdx.includes(i) ? (QS[i].c + 1) % 5 : QS[i].c;
        await page.click(`[data-opt="${pick}"]`);
        await page.click("#check");
        const verdict = await page.textContent("#verdict");
        const ok = !missIdx.includes(i);
        if (ok !== verdict.startsWith("Correct.")) fail(file + " verdict q" + (i + 1));
        if ((await page.textContent("#lec")) !== QS[i].lec) fail(file + " lecture name q" + (i + 1));
        if ((await page.$$(".opt.correct")).length !== 1) fail(file + " correct highlight q" + (i + 1));
        if ((await page.$$(".pick")).length !== (ok ? 0 : 1) || (await page.$$(".opt.wrongpick")).length !== (ok ? 0 : 1)) fail(file + " wrong feedback q" + (i + 1));
        if (await page.isVisible("#others p")) fail(file + " others visible before toggle");
        if (i === 1) {
          await page.click("#others summary");
          if ((await page.$$eval("#others p", (p) => p.filter((x) => x.offsetParent !== null).length)) !== 4) fail(file + " toggle shows 4");
          if (scheme === "light" && id === "t1w9s2") await page.screenshot({ path: "/tmp/t1shots/feedback.png", fullPage: true });
          if (scheme === "dark" && id === "t1w9s2") await page.screenshot({ path: "/tmp/t1shots/feedback-dark.png", fullPage: true });
        }
        const gridCls = await page.getAttribute(`[data-go="${i}"]`, "class");
        if (!gridCls.includes(ok ? "r-ok" : "r-bad")) fail(file + " navigator q" + (i + 1) + " " + gridCls);
        if (await overflow(page)) fail(file + " overflow q" + (i + 1) + " " + scheme);
        const ev = await page.evaluate(() => window.__ev);
        if (i === 0 && JSON.stringify(ev) !== JSON.stringify([id + "-disclaimer-ok", id + "-start"])) fail(file + " early events " + ev);
        if (i < 14) {
          // navigator jump back and forward on q4
          if (i === 3) { await page.click('[data-go="0"]'); if ((await page.textContent(".qnum")) !== "Question 1 of 15" || !(await page.$("#verdict"))) fail(file + " nav jump"); await page.click("#next"); if ((await page.textContent(".qnum")) !== "Question 5 of 15") fail(file + " next after jump " + (await page.textContent(".qnum"))); continue; }
          await page.click("#next");
        } else await page.click("#finish");
        if (i === 3) {}
      }
      // after the jump on i==3 we skipped clicking next from q4; q5 is shown and loop continues at i=4
      const score = await page.textContent("#score");
      if (!score.startsWith("11 of 15")) fail(file + " score " + score);
      const rows = await page.$$eval("#bylec tr", (t) => t.slice(1).map((r) => [r.cells[0].textContent, r.cells[1].textContent]));
      const exp = {}; QS.forEach((q, i) => { exp[q.lec] = exp[q.lec] || [0, 0]; exp[q.lec][1]++; if (!missIdx.includes(i)) exp[q.lec][0]++; });
      if (rows.length !== Object.keys(exp).length) fail(file + " lecture rows");
      rows.forEach(([l, sc]) => { if (!exp[l] || sc !== exp[l][0] + " / " + exp[l][1]) fail(file + " lecture row " + l + " " + sc); });
      const review = await page.$$eval("#review li", (l) => l.length);
      const expReview = Object.values(exp).filter((v) => v[0] < v[1]).length;
      if (review !== expReview) fail(file + " review lectures " + review + " vs " + expReview);
      const links = await page.$$eval(".links a", (a) => a.map((x) => x.getAttribute("href")));
      const other = file.replace(/set-(\d)/, (m, d) => "set-" + (d === "1" ? 2 : 1));
      if (links[0] !== other || links[1] !== "index.html") fail(file + " links " + links);
      if (await overflow(page)) fail(file + " results overflow " + scheme);
      if (scheme === "light" && id === "t1w9s2") await page.screenshot({ path: "/tmp/t1shots/results.png", fullPage: true });
      if (scheme === "dark" && id === "t1w15s1") await page.screenshot({ path: "/tmp/t1shots/results-dark.png", fullPage: true });
      let ev = await page.evaluate(() => window.__ev);
      const want = [id + "-disclaimer-ok", id + "-start", id + "-complete", id + "-score-70-84"];
      if (JSON.stringify(ev) !== JSON.stringify(want)) fail(file + " events " + JSON.stringify(ev));
      // retry missed: should cycle exactly the 4 missed questions
      await page.click("#retry");
      const seen = [];
      for (let k = 0; k < 4; k++) {
        seen.push(await page.textContent(".qnum"));
        const qi = +(/Question (\d+)/.exec(seen[k])[1]) - 1;
        await page.click(`[data-opt="${QS[qi].c}"]`);
        await page.click("#check");
        if (k < 3) await page.click("#next"); else await page.click("#finish");
      }
      if (seen.join() !== missIdx.map((i) => `Question ${i + 1} of 15`).join()) fail(file + " retry order " + seen);
      const meta = await page.textContent(".sheet .meta");
      if (!(await page.textContent("#score")).startsWith("11 of 15") || !meta.includes("15 of 15")) fail(file + " after retry " + meta);
      if (await page.$("#retry")) fail(file + " retry button still shown with no misses");
      ev = await page.evaluate(() => window.__ev);
      if (ev.length !== 4) fail(file + " retry fired events " + ev);
      // reload: disclaimer again then resume offers results; start over fires new attempt events
      await page.reload(); await page.check("#agree"); await page.click("#cont");
      if ((await page.textContent("#resume")) !== "See your results") fail(file + " resume text");
      await page.click("#fresh");
      ev = await page.evaluate(() => window.__ev);
      if (JSON.stringify(ev) !== JSON.stringify([id + "-disclaimer-ok", id + "-start"])) fail(file + " start over events " + ev);
      if ((await page.textContent(".qnum")) !== "Question 1 of 15") fail(file + " start over q1");
      // mid-attempt resume
      await page.click('[data-opt="0"]'); await page.click("#check"); await page.click("#next");
      await page.reload(); await page.check("#agree"); await page.click("#cont"); await page.click("#resume");
      if ((await page.textContent(".qnum")) !== "Question 2 of 15") fail(file + " mid resume " + (await page.textContent(".qnum")));
      ev = await page.evaluate(() => window.__ev);
      if (JSON.stringify(ev) !== JSON.stringify([id + "-disclaimer-ok"])) fail(file + " resume refired " + ev);
      if (scheme === "light" && id === "t1w1s1") { await page.goto(BASE + file); await page.screenshot({ path: "/tmp/t1shots/disclaimer.png", fullPage: true }); await page.check("#agree"); await page.click("#cont"); await page.click("#resume"); await page.click('[data-opt="2"]'); await page.screenshot({ path: "/tmp/t1shots/question.png", fullPage: true }); }
      console.log(scheme, file, "score", score.trim(), "review lectures", review, "events", want.join(" "));
    }
    if (errs.length) fail("console/page errors " + scheme + ": " + errs.join(" | "));
    await ctx.close();
  }
  // localStorage blocked: page still works
  const ctx = await browser.newContext({ viewport: { width: 390, height: 844 } });
  await ctx.route(/^https?:|^\/\//, (r) => r.abort());
  await ctx.addInitScript(MOCK);
  await ctx.addInitScript(() => { Object.defineProperty(window, "localStorage", { get() { throw new Error("blocked"); } }); });
  const p = await ctx.newPage(); const e2 = []; p.on("pageerror", (e) => e2.push(e.message));
  await p.goto(BASE + "week-1-set-1.html"); await p.check("#agree"); await p.click("#cont"); await p.click('[data-opt="1"]'); await p.click("#check");
  if (!(await p.$("#verdict")) || e2.length) fail("blocked storage " + e2);
  await browser.close();
  console.log(bad ? "BROWSER FAILURES " + bad : "BROWSER CHECKS PASS");
})();
