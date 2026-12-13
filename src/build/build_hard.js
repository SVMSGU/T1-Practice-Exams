// node build_hard.js in.json out.pptx   (Hard Practice Set deck)
const fs = require("fs");
const pptxgen = require("pptxgenjs");
const E = JSON.parse(fs.readFileSync(process.argv[2], "utf8"));
const NAVY = "14294B", TEAL = "1F7A8C", AQUA = "E8F4F6", INK = "16202E", MUTED = "4F5D6E", WHITE = "FFFFFF", RULE = "C9D6DD", GREEN = "2E7D4F", GREENBG = "E7F3EC", REDBG = "FBECEA", RED = "B8392F";
const F = "Cambria", LET = ["A", "B", "C", "D", "E"], W = 13.333;
const FOOT = "Question design framework by Dr. R. Azziz, Board Review Strategist, SGU SVM";
const pres = new pptxgen(); pres.layout = "LAYOUT_WIDE"; pres.author = "Dr. Renae Azziz"; pres.company = "SGU SVM"; pres.title = E.title; pres.subject = E.title;
pres.theme = { headFontFace: F, bodyFontFace: F };
for (const [name, bg, fc] of [["LIGHT", WHITE, MUTED], ["DARK", NAVY, "C9D6E8"]])
  pres.defineSlideMaster({ title: name, background: { color: bg }, objects: [{ text: { text: FOOT, options: { x: 0.5, y: 6.95, w: 10.5, h: 0.4, fontFace: F, fontSize: 16, color: fc, margin: 0 } } }],
    slideNumber: { x: 11.9, y: 6.95, w: 0.9, h: 0.4, fontFace: F, fontSize: 16, color: fc, align: "right" } });
const T = (s, text, o) => s.addText(text, Object.assign({ fontFace: F, color: INK, isTextBox: true, valign: "top", margin: 0.05 }, o));
const circle = (s, x, y, d, l, fill, color) => { s.addShape(pres.shapes.OVAL, { x, y, w: d, h: d, fill: { color: fill }, line: { color: fill } }); T(s, l, { x, y, w: d, h: d, fontSize: 18, bold: true, color, align: "center", valign: "middle", margin: 0 }); };
const linesFor = (t, w, cw) => { const cpl = Math.floor(w / cw); let l = 1, cur = 0; t.split(/\s+/).forEach(word => { if (cur + word.length + (cur ? 1 : 0) > cpl) { l++; cur = word.length; } else cur += word.length + (cur ? 1 : 0); }); return l; };
// title
{ const s = pres.addSlide({ masterName: "DARK" });
  T(s, E.title, { x: 0.8, y: 2.2, w: W - 1.6, h: 1.4, fontSize: 44, bold: true, color: WHITE, align: "center", valign: "middle" });
  T(s, E.subtitle, { x: 0.8, y: 3.7, w: W - 1.6, h: 1.2, fontSize: 24, color: "C9E6EC", align: "center" }); }
E.items.forEach((q, i) => {
  // question
  let s = pres.addSlide({ masterName: "LIGHT" });
  T(s, `Question ${i + 1}`, { x: 0.6, y: 0.3, w: 5, h: 0.5, fontSize: 20, bold: true, color: TEAL });
  T(s, q.stem, { x: 0.6, y: 0.85, w: W - 1.2, h: 2.75, fontSize: 20 });
  q.options.forEach((o, k) => { const y = 3.75 + k * 0.62; circle(s, 0.75, y + 0.04, 0.46, LET[k], AQUA, NAVY); T(s, o, { x: 1.4, y, w: W - 2.2, h: 0.55, fontSize: 20, valign: "middle" }); });
  // answer
  s = pres.addSlide({ masterName: "LIGHT" });
  T(s, `Question ${i + 1}: Answer`, { x: 0.6, y: 0.3, w: 8, h: 0.5, fontSize: 20, bold: true, color: TEAL });
  const whyFs = linesFor(q.why, W - 1.8, 0.112) > 9 ? 18 : 20;
  const boxH = Math.min(5.75, Math.max(3.0, 1.55 + linesFor(q.why, W - 1.8, whyFs === 18 ? 0.1 : 0.11) * (whyFs === 18 ? 0.3 : 0.33) + 0.3));
  s.addShape(pres.shapes.ROUNDED_RECTANGLE, { x: 0.6, y: 0.95, w: W - 1.2, h: boxH, fill: { color: GREENBG }, line: { color: GREEN, width: 1.25 }, rectRadius: 0.08 });
  circle(s, 0.85, 1.15, 0.55, LET[q.correct], GREEN, WHITE);
  T(s, q.options[q.correct], { x: 1.6, y: 1.12, w: W - 2.5, h: 0.6, fontSize: 24, bold: true, color: GREEN, valign: "middle" });
  T(s, "Topic: " + q.topic, { x: 1.6, y: 1.75, w: W - 2.5, h: 0.45, fontSize: 18, italic: true, color: MUTED });
  T(s, q.why, { x: 0.9, y: 2.35, w: W - 1.8, h: 4.2, fontSize: whyFs });
  s.addNotes(q.notes);
  // why others miss
  s = pres.addSlide({ masterName: "LIGHT" });
  T(s, `Question ${i + 1}: Why the Other Options Miss`, { x: 0.6, y: 0.3, w: W - 1.2, h: 0.55, fontSize: 24, bold: true, color: NAVY });
  const wr = [0, 1, 2, 3, 4].filter(k => k !== q.correct);
  const maxL = Math.max(...wr.map(k => linesFor(q.options[k] + ": " + q.wrongBy[k], 5.25, 0.1)));
  const fs_ = maxL > 8 ? 16 : 17;
  wr.forEach((k, j) => { const x = 0.6 + (j % 2) * 6.12, y = 1.05 + Math.floor(j / 2) * 2.9;
    s.addShape(pres.shapes.ROUNDED_RECTANGLE, { x, y, w: 6.0, h: 2.75, fill: { color: "F6F8FA" }, line: { color: RULE, width: 1 }, rectRadius: 0.06 });
    circle(s, x + 0.12, y + 0.14, 0.45, LET[k], REDBG, RED);
    T(s, [{ text: q.options[k] + ": ", options: { bold: true } }, { text: q.wrongBy[k] }], { x: x + 0.68, y: y + 0.1, w: 5.22, h: 2.55, fontSize: fs_ });
  });
  if (maxL > 9) console.error("CHECK wrong card q" + (i + 1) + " lines " + maxL);
});
// key terms
const per = 7, pages = Math.ceil(E.keyterms.length / per);
for (let p = 0; p < pages; p++) {
  const s = pres.addSlide({ masterName: "LIGHT" });
  T(s, "Key Terms Quick Reference" + (pages > 1 ? ` (${p + 1} of ${pages})` : ""), { x: 0.6, y: 0.35, w: W - 1.2, h: 0.7, fontSize: 30, bold: true, color: NAVY, valign: "middle" });
  const rows = [[{ text: "Term", options: { bold: true, color: WHITE, fill: { color: NAVY } } }, { text: "What the slides say", options: { bold: true, color: WHITE, fill: { color: NAVY } } }],
    ...E.keyterms.slice(p * per, (p + 1) * per).map((t, k) => [{ text: t.term, options: { bold: true, color: NAVY, fill: { color: k % 2 ? WHITE : "F4F8FA" } } }, { text: t.def, options: { fill: { color: k % 2 ? WHITE : "F4F8FA" } } }])];
  s.addTable(rows, { x: 0.6, y: 1.25, w: W - 1.2, colW: [3.3, W - 4.5], fontFace: F, fontSize: 16, color: INK, border: { type: "solid", pt: 0.5, color: RULE }, valign: "middle", margin: [0.04, 0.08, 0.04, 0.08] });
}
pres.writeFile({ fileName: process.argv[3] });
