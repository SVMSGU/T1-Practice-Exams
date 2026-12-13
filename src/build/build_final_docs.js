// node build_final_docs.js in.json questions|key out.docx
const fs = require("fs");
const { Document, Packer, Paragraph, TextRun, Footer, AlignmentType, PageNumber, Table, TableRow, TableCell, WidthType, BorderStyle, ShadingType, LevelFormat } = require("docx");
const D = JSON.parse(fs.readFileSync(process.argv[2], "utf8"));
const MODE = process.argv[3];
const F = "Cambria", NAVY = "14294B", TEAL = "1F7A8C", INK = "16202E", MUTED = "4F5D6E", LET = "ABCDE";
const run = (t, o = {}) => new TextRun(Object.assign({ text: t, font: F, size: 24, color: INK }, o));
const P = (children, o = {}) => new Paragraph(Object.assign({ children, spacing: { after: 100 } }, o));
const H = (t, o = {}) => new Paragraph(Object.assign({ keepNext: true, spacing: { before: 120, after: 160 }, children: [run(t, { size: 32, bold: true, color: NAVY })] }, o));
const border = { style: BorderStyle.SINGLE, size: 4, color: "C9D6DD" };
const borders = { top: border, bottom: border, left: border, right: border };
const TW = 9720;
function table(head, rows, widths) {
  const cell = (t, w, hdr, alt) => new TableCell({ borders, width: { size: w, type: WidthType.DXA },
    shading: hdr ? { fill: NAVY, type: ShadingType.CLEAR, color: "auto" } : (alt ? { fill: "F4F8FA", type: ShadingType.CLEAR, color: "auto" } : undefined),
    margins: { top: 60, bottom: 60, left: 100, right: 100 },
    children: [new Paragraph({ children: [run(String(t), hdr ? { bold: true, color: "FFFFFF" } : {})] })] });
  return new Table({ width: { size: TW, type: WidthType.DXA }, columnWidths: widths,
    rows: [new TableRow({ tableHeader: true, children: head.map((h, i) => cell(h, widths[i], true)) }),
           ...rows.map((r, k) => new TableRow({ cantSplit: true, children: r.map((t, i) => cell(t, widths[i], false, k % 2)) }))] });
}
const kids = [];
kids.push(P([run(D.title, { size: 40, bold: true, color: NAVY })], { spacing: { after: 80 } }));
kids.push(P([run(MODE === "key" ? "Answer Key, Score Tables and Explanations" : D.subtitle, { size: 26, color: TEAL })], { spacing: { after: 240 } }));
if (MODE === "questions") {
  D.before.forEach(t => kids.push(new Paragraph({ numbering: { reference: "bul", level: 0 }, spacing: { after: 80 }, children: [run(t)] })));
  D.blocks.forEach((B, bi) => {
    kids.push(H(`Block ${bi + 1}: Questions ${B.start} to ${B.start + B.items.length - 1}`, { pageBreakBefore: true }));
    kids.push(P([run(`About ${B.minutes} minutes. Closed notes.`, { italics: true, color: MUTED })]));
    B.items.forEach((q, k) => {
      const n = B.start + k;
      kids.push(new Paragraph({ keepNext: true, keepLines: true, spacing: { before: 240, after: 100 }, children: [run(`${n}. `, { bold: true, color: NAVY }), run(q.stem)] }));
      q.options.forEach((o, j) => kids.push(new Paragraph({ keepNext: j < 4, keepLines: true, indent: { left: 540, hanging: 360 }, spacing: { after: 40 }, children: [run(LET[j] + ".  ", { bold: true }), run(o)] })));
    });
  });
  // answer sheet
  kids.push(H("Answer Sheet", { pageBreakBefore: true }));
  kids.push(P([run("Name: ______________________________     Date: ______________", {})], { spacing: { after: 200 } }));
  const N = D.total, per = Math.ceil(N / 3), rows = [];
  for (let r = 0; r < per; r++) { const row = [];
    for (let c = 0; c < 3; c++) { const n = c * per + r + 1; row.push(n <= N ? `${n}.   A    B    C    D    E` : ""); }
    rows.push(row); }
  kids.push(table(["Questions 1 to " + per, `Questions ${per + 1} to ${2 * per}`, `Questions ${2 * per + 1} to ${N}`], rows, [3240, 3240, 3240]));
} else {
  kids.push(H("Answer Table"));
  kids.push(table(["#", "Answer", "Module", "Lecture"], D.key.map(r => [r.n, r.letter, r.mod, r.lec]), [700, 1250, 1700, 6070]));
  D.scoreTables.forEach(st => { kids.push(H(st.title, { pageBreakBefore: true }));
    kids.push(table(st.head, st.rows, st.widths));
    if (st.note) kids.push(P([run(st.note, { italics: true, color: MUTED })], { spacing: { before: 120 } })); });
  kids.push(H("Explanations", { pageBreakBefore: true }));
  D.expl.forEach(q => {
    kids.push(new Paragraph({ keepNext: true, keepLines: true, spacing: { before: 280, after: 80 }, children: [run(`${q.n}. ${q.letter}. ${q.answer}`, { bold: true, color: NAVY }), run(`   (${q.label})`, { color: MUTED })] }));
    kids.push(new Paragraph({ keepNext: true, spacing: { after: 80 }, children: [run(q.why)] }));
    q.wrong.forEach((w, i) => kids.push(new Paragraph({ keepNext: i < q.wrong.length - 1, indent: { left: 360 }, spacing: { after: 40 }, children: [run(w.letter + ". " + w.opt + ": ", { bold: true }), run(w.why)] })));
  });
}
const doc = new Document({
  creator: "Dr. Renae Azziz", lastModifiedBy: "Dr. Renae Azziz", title: D.title, description: "",
  styles: { default: { document: { run: { font: F, size: 24 } } } },
  numbering: { config: [{ reference: "bul", levels: [{ level: 0, format: LevelFormat.BULLET, text: "•", alignment: AlignmentType.LEFT, style: { paragraph: { indent: { left: 540, hanging: 270 } } } }] }] },
  sections: [{ properties: { page: { size: { width: 12240, height: 15840 }, margin: { top: 1260, bottom: 1260, left: 1260, right: 1260 } } },
    footers: { default: new Footer({ children: [new Paragraph({ alignment: AlignmentType.CENTER, children: [run("Question design framework by Dr. R. Azziz, Board Review Strategist, SGU SVM  |  Page ", { color: MUTED }), new TextRun({ children: [PageNumber.CURRENT], font: F, size: 24, color: MUTED })] })] }) },
    children: kids }]
});
Packer.toBuffer(doc).then(b => fs.writeFileSync(process.argv[4], b));
