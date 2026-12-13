// node build_socratic.js in.json out.docx
const fs = require("fs");
const { Document, Packer, Paragraph, TextRun, Footer, AlignmentType, PageNumber, HeadingLevel, PageBreak, LevelFormat, BorderStyle } = require("docx");
const D = JSON.parse(fs.readFileSync(process.argv[2], "utf8"));
const F = "Cambria", NAVY = "14294B", TEAL = "1F7A8C", INK = "16202E";
const run = (t, o = {}) => new TextRun(Object.assign({ text: t, font: F, size: 24, color: INK }, o));
const P = (children, o = {}) => new Paragraph(Object.assign({ children, spacing: { after: 120 } }, o));
const kids = [];
kids.push(P([run(D.title, { size: 36, bold: true, color: NAVY })], { spacing: { after: 80 } }));
kids.push(P([run(D.subtitle, { size: 26, color: TEAL })], { spacing: { after: 240 } }));
kids.push(P([run(D.facilitator ? "How to Run a Session" : "How to Use These Questions", { size: 28, bold: true, color: NAVY })], { keepNext: true }));
D.how.forEach(t => kids.push(new Paragraph({ numbering: { reference: "bul", level: 0 }, spacing: { after: 80 }, children: [run(t)] })));
let qn = 0;
D.lectures.forEach((L, li) => {
  kids.push(new Paragraph({ pageBreakBefore: true, keepNext: true, spacing: { after: 120 }, children: [run(L.lec, { size: 30, bold: true, color: NAVY })] }));
  if (L.outcomes && L.outcomes.length) {
    kids.push(P([run("Learning outcomes", { bold: true, color: TEAL })], { keepNext: true, spacing: { after: 60 } }));
    L.outcomes.forEach(o => kids.push(new Paragraph({ numbering: { reference: "bul", level: 0 }, spacing: { after: 40 }, keepNext: false, children: [run(o)] })));
  }
  L.questions.forEach(q => {
    qn++;
    kids.push(new Paragraph({ keepNext: true, keepLines: true, spacing: { before: 240, after: 80 }, children: [run(`Question ${qn}. `, { bold: true, color: NAVY }), run(q.q)] }));
    const lines = D.facilitator ? [["Hint", q.hint], ["A strong answer includes", q.strong], ["Follow-up", q.followup], ["Push further", q.push]] : [["Follow-up", q.followup]];
    lines.filter(l => l[1]).forEach((l, k, a) => kids.push(new Paragraph({ keepLines: true, keepNext: k < a.length - 1, indent: { left: 360 }, spacing: { after: 80 }, children: [run(l[0] + ": ", { bold: true, color: TEAL }), run(l[1])] })));
  });
});
if (D.case) {
  kids.push(new Paragraph({ pageBreakBefore: true, keepNext: true, spacing: { after: 120 }, children: [run("Putting It All Together: " + D.case.title, { size: 30, bold: true, color: NAVY })] }));
  kids.push(P([run(D.case.intro)]));
  D.case.stages.forEach((s, i) => {
    kids.push(new Paragraph({ keepNext: true, keepLines: true, spacing: { before: 200, after: 80 }, children: [run(`Stage ${i + 1}. `, { bold: true, color: NAVY }), run(s.prompt)] }));
    const lines = D.facilitator ? [["Follow-up", s.followup], ["Facilitator guide", s.guide]] : [["Follow-up", s.followup]];
    lines.filter(l => l[1]).forEach((l, k, a) => kids.push(new Paragraph({ keepLines: true, keepNext: k < a.length - 1, indent: { left: 360 }, spacing: { after: 80 }, children: [run(l[0] + ": ", { bold: true, color: TEAL }), run(l[1])] })));
  });
}
const doc = new Document({
  creator: "Dr. Renae Azziz", lastModifiedBy: "Dr. Renae Azziz", title: D.title, description: "",
  styles: { default: { document: { run: { font: F, size: 24 } } } },
  numbering: { config: [{ reference: "bul", levels: [{ level: 0, format: LevelFormat.BULLET, text: "•", alignment: AlignmentType.LEFT, style: { paragraph: { indent: { left: 540, hanging: 270 } } } }] }] },
  sections: [{
    properties: { page: { size: { width: 12240, height: 15840 }, margin: { top: 1260, bottom: 1260, left: 1260, right: 1260 } } },
    footers: { default: new Footer({ children: [new Paragraph({ alignment: AlignmentType.CENTER, children: [run("Socratic review framework by Dr. R. Azziz, Board Review Strategist, SGU SVM  |  Page ", { size: 24, color: "4F5D6E" }), new TextRun({ children: [PageNumber.CURRENT], font: F, size: 24, color: "4F5D6E" })] })] }) },
    children: kids }]
});
Packer.toBuffer(doc).then(b => fs.writeFileSync(process.argv[3], b));
