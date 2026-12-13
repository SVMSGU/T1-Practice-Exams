// Exam Mode deck builder. Usage: node build_deck.js exam.json out.pptx
const fs = require("fs");
const pptxgen = require("pptxgenjs");
const E = JSON.parse(fs.readFileSync(process.argv[2], "utf8"));
const OUT = process.argv[3];
const NAVY = "14294B", TEAL = "1F7A8C", AQUA = "E8F4F6", INK = "16202E", MUTED = "4F5D6E", WHITE = "FFFFFF", RULE = "C9D6DD", GREEN = "2E7D4F", GREENBG = "E7F3EC", REDBG = "FBECEA", RED = "B8392F";
const F = "Cambria", LET = ["A", "B", "C", "D", "E"];
const FOOT = "Question design framework by Dr. R. Azziz, Board Review Strategist, SGU SVM";

const pres = new pptxgen();
pres.layout = "LAYOUT_WIDE"; // 13.333 x 7.5
pres.author = "Dr. Renae Azziz"; pres.company = "SGU SVM"; pres.title = E.title; pres.subject = E.title;
pres.theme = { headFontFace: F, bodyFontFace: F };
const W = 13.333, H = 7.5;

pres.defineSlideMaster({ title: "LIGHT", background: { color: WHITE },
  objects: [{ text: { text: FOOT, options: { x: 0.5, y: 6.95, w: 10.5, h: 0.4, fontFace: F, fontSize: 16, color: MUTED, margin: 0 } } }],
  slideNumber: { x: 11.9, y: 6.95, w: 0.9, h: 0.4, fontFace: F, fontSize: 16, color: MUTED, align: "right" } });
pres.defineSlideMaster({ title: "DARK", background: { color: NAVY },
  objects: [{ text: { text: FOOT, options: { x: 0.5, y: 6.95, w: 10.5, h: 0.4, fontFace: F, fontSize: 16, color: "C9D6E8", margin: 0 } } }],
  slideNumber: { x: 11.9, y: 6.95, w: 0.9, h: 0.4, fontFace: F, fontSize: 16, color: "C9D6E8", align: "right" } });

const T = (s, text, o) => s.addText(text, Object.assign({ fontFace: F, color: INK, isTextBox: true, valign: "top", margin: 0.05 }, o));
function title(s, text, o = {}) { T(s, text, Object.assign({ x: 0.6, y: 0.4, w: W - 1.2, h: 0.8, fontSize: 32, bold: true, color: NAVY, valign: "middle" }, o)); }
function dark(t1, t2) {
  const s = pres.addSlide({ masterName: "DARK" });
  T(s, t1, { x: 0.8, y: 2.3, w: W - 1.6, h: 1.3, fontSize: 44, bold: true, color: WHITE, align: "center", valign: "middle" });
  if (t2) T(s, t2, { x: 0.8, y: 3.7, w: W - 1.6, h: 1.3, fontSize: 24, color: "C9E6EC", align: "center", valign: "top" });
  return s;
}
function circle(s, x, y, d, letter, fill, color) {
  s.addShape(pres.shapes.OVAL, { x, y, w: d, h: d, fill: { color: fill }, line: { color: fill } });
  T(s, letter, { x, y, w: d, h: d, fontSize: 18, bold: true, color, align: "center", valign: "middle", margin: 0 });
}
const N = E.items.length;

// Title
dark(E.title, E.subtitle);
// Before you start
{ const s = pres.addSlide({ masterName: "LIGHT" }); title(s, "Before You Start");
  const b = E.before.map((t, i) => ({ text: t, options: { bullet: true, breakLine: i < E.before.length - 1 } }));
  T(s, b, { x: 0.8, y: 1.4, w: W - 1.6, h: 5.2, fontSize: 22, paraSpaceAfter: 12 }); }
// Answer sheet
{ const per = 60, pages = Math.ceil(N / per);
  for (let p = 0; p < pages; p++) {
    const s = pres.addSlide({ masterName: "LIGHT" }); title(s, "Answer Sheet" + (pages > 1 ? ` (${p + 1} of ${pages})` : ""));
    const start = p * per, cnt = Math.min(per, N - start), cols = 6, rows = 10;
    for (let k = 0; k < cnt; k++) {
      const c = Math.floor(k / rows), r = k % rows, x = 0.7 + c * 2.0, y = 1.45 + r * 0.53;
      T(s, `${start + k + 1}.  ______`, { x, y, w: 1.9, h: 0.45, fontSize: 18 });
    }
  } }
// Questions
E.items.forEach((q, i) => {
  if (i % E.setSize === 0) { const a = i + 1, b = Math.min(i + E.setSize, N);
    dark(`${E.setWord || "Set"} ${Math.floor(i / E.setSize) + 1}`, `Questions ${a} to ${b}  ·  about ${Math.round((b - a + 1) * E.minPerQ)} minutes`); }
  const s = pres.addSlide({ masterName: "LIGHT" });
  T(s, `Question ${i + 1}`, { x: 0.6, y: 0.3, w: 5, h: 0.5, fontSize: 20, bold: true, color: TEAL });
  const words = q.stem.split(/\s+/).length; const fs_ = words > 70 ? 19 : 20;
  T(s, q.stem, { x: 0.6, y: 0.85, w: W - 1.2, h: 2.75, fontSize: fs_, lineSpacingMultiple: 1.05 });
  q.options.forEach((o, k) => { const y = 3.75 + k * 0.62;
    circle(s, 0.75, y + 0.04, 0.46, LET[k], AQUA, NAVY);
    T(s, o, { x: 1.4, y, w: W - 2.2, h: 0.55, fontSize: 20, valign: "middle" }); });
});
// Stop
dark("Stop: Answers Follow", "Finish every question and record your answers before you go on.");
// Answer key
{ const per = 16, pages = Math.ceil(N / per);
  for (let p = 0; p < pages; p++) {
    const s = pres.addSlide({ masterName: "LIGHT" }); title(s, `Answer Key (${p + 1} of ${pages})`);
    const rows = [[{ text: "#", options: { bold: true, color: WHITE, fill: { color: NAVY } } }, { text: "Answer", options: { bold: true, color: WHITE, fill: { color: NAVY } } }, { text: E.keyCol, options: { bold: true, color: WHITE, fill: { color: NAVY } } }, { text: "Lecture", options: { bold: true, color: WHITE, fill: { color: NAVY } } }]];
    for (let k = p * per; k < Math.min(N, (p + 1) * per); k++) { const q = E.items[k];
      rows.push([String(k + 1), LET[q.correct], q.keyLabel, q.lecShort].map((t, j) => ({ text: t, options: { fill: { color: k % 2 ? "F4F8FA" : WHITE } } }))); }
    // two columns of 10
    const left = [rows[0], ...rows.slice(1, 9)], right = [rows[0], ...rows.slice(9)];
    const cw = [0.5, 0.95, 1.55, 2.95];
    s.addTable(left, { x: 0.5, y: 1.3, w: 5.95, colW: cw, fontFace: F, fontSize: 16, color: INK, border: { type: "solid", pt: 0.5, color: RULE }, rowH: 0.6, valign: "middle", margin: [0.03, 0.08, 0.03, 0.08] });
    if (right.length > 1) s.addTable(right, { x: 6.85, y: 1.3, w: 5.95, colW: cw, fontFace: F, fontSize: 16, color: INK, border: { type: "solid", pt: 0.5, color: RULE }, rowH: 0.6, valign: "middle", margin: [0.03, 0.08, 0.03, 0.08] });
  } }
// Score tables
for (const st of E.scoreTables) {
  const per = 10, pages = Math.ceil(st.rows.length / per);
  for (let p = 0; p < pages; p++) {
    const s = pres.addSlide({ masterName: "LIGHT" }); title(s, st.title + (pages > 1 ? ` (${p + 1} of ${pages})` : ""));
    const hdr = st.head.map(t => ({ text: t, options: { bold: true, color: WHITE, fill: { color: NAVY } } }));
    const body = st.rows.slice(p * per, (p + 1) * per).map((r, k) => r.map(t => ({ text: String(t), options: { fill: { color: k % 2 ? "F4F8FA" : WHITE } } })));
    s.addTable([hdr, ...body], { x: 0.6, y: 1.3, w: W - 1.2, colW: st.colW, fontFace: F, fontSize: 16, color: INK, border: { type: "solid", pt: 0.5, color: RULE }, rowH: 0.45, valign: "middle", margin: [0.03, 0.08, 0.03, 0.08] });
    if (st.note && p === pages - 1) T(s, st.note, { x: 0.6, y: 6.35, w: W - 1.2, h: 0.5, fontSize: 16, color: MUTED, italic: true });
  } }
// Feedback
dark("Feedback", "For every miss, write a one-line reason: didn't know it, misread it, or changed my answer.");
const linesFor = (t, w) => { const cpl = Math.floor(w / 0.100); let n = 0; t.split("\n").forEach(par => { let cur = 0, l = 1; par.split(/\s+/).forEach(word => { if (cur + word.length + (cur ? 1 : 0) > cpl) { l++; cur = word.length; } else cur += word.length + (cur ? 1 : 0); }); n += l; }); return n; };
const LH = 0.275;
E.items.forEach((q, i) => {
  const s = pres.addSlide({ masterName: "LIGHT" });
  T(s, `Question ${i + 1}  ·  ${q.fbLabel}`, { x: 0.6, y: 0.25, w: W - 1.2, h: 0.5, fontSize: 18, bold: true, color: TEAL });
  const whyL = linesFor(q.why, W - 1.8), whyH = whyL * LH + 0.15, boxH = 0.7 + whyH + 0.1;
  s.addShape(pres.shapes.ROUNDED_RECTANGLE, { x: 0.6, y: 0.85, w: W - 1.2, h: boxH, fill: { color: GREENBG }, line: { color: GREEN, width: 1.25 }, rectRadius: 0.08 });
  circle(s, 0.8, 1.0, 0.5, LET[q.correct], GREEN, WHITE);
  T(s, q.options[q.correct], { x: 1.45, y: 0.98, w: W - 2.3, h: 0.55, fontSize: 20, bold: true, color: GREEN, valign: "middle" });
  T(s, q.why, { x: 0.85, y: 1.58, w: W - 1.7, h: whyH, fontSize: 16 });
  const wr = [0, 1, 2, 3, 4].filter(k => k !== q.correct);
  const cardH = wr.map(k => linesFor(q.options[k] + ": " + q.wrongBy[k], 5.15) * LH + 0.25);
  const top = 0.85 + boxH + 0.15, gap = 0.12;
  const rowH = [Math.max(cardH[0], cardH[1], 1.0), Math.max(cardH[2], cardH[3], 1.0)];
  const avail = 6.85 - top - gap;
  if (rowH[0] + rowH[1] > avail) { console.error("OVERFLOW q" + (i + 1) + " need " + (rowH[0] + rowH[1]).toFixed(2) + " have " + avail.toFixed(2)); }
  const scale = Math.min(1, avail / (rowH[0] + rowH[1])) ;
  wr.forEach((k, j) => { const c = j % 2, r = Math.floor(j / 2), x = 0.6 + c * 6.12, y = top + (r ? rowH[0] * scale + gap : 0), h = rowH[r] * scale;
    s.addShape(pres.shapes.ROUNDED_RECTANGLE, { x, y, w: 6.0, h, fill: { color: "F6F8FA" }, line: { color: RULE, width: 1 }, rectRadius: 0.06 });
    circle(s, x + 0.12, y + 0.12, 0.42, LET[k], REDBG, RED);
    T(s, [{ text: q.options[k] + ": ", options: { bold: true } }, { text: q.wrongBy[k] }], { x: x + 0.65, y: y + 0.07, w: 5.25, h: h - 0.1, fontSize: 16 });
  });
  s.addNotes(q.notes);
});
// Closing
{ const s = pres.addSlide({ masterName: "LIGHT" }); title(s, "Group Your Misses, Then Fix Them");
  const cards = [["Didn't know it", "Brain Dump that lecture, then answer its Socratic Study Questions out loud."], ["Misread it", "Read the last line of the stem first, then the case."], ["Changed my answer", "Keep your first answer unless the case proves it wrong."]];
  cards.forEach(([h, b], j) => { const x = 0.6 + j * 4.1;
    s.addShape(pres.shapes.ROUNDED_RECTANGLE, { x, y: 1.5, w: 3.9, h: 3.2, fill: { color: AQUA }, line: { color: TEAL, width: 1 }, rectRadius: 0.08 });
    T(s, h, { x: x + 0.25, y: 1.7, w: 3.4, h: 0.6, fontSize: 24, bold: true, color: NAVY });
    T(s, b, { x: x + 0.25, y: 2.4, w: 3.4, h: 2.2, fontSize: 20 }); });
  T(s, E.closing, { x: 0.6, y: 5.05, w: W - 1.2, h: 1.0, fontSize: 22, bold: true, color: TEAL, valign: "middle" }); }

pres.writeFile({ fileName: OUT }).then(() => console.log("wrote", OUT, pres.slides ? "" : ""));
