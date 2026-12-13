const fs=require("fs");
const {Document,Packer,Paragraph,TextRun,Table,TableRow,TableCell,WidthType,BorderStyle,LevelFormat,AlignmentType}=require("docx");
const F="Cambria",NAVY="14294B",TEAL="1F7A8C",INK="16202E";
const r=(t,o={})=>new TextRun(Object.assign({text:t,font:F,size:24,color:INK},o));
const H=t=>new Paragraph({spacing:{before:140,after:60},keepNext:true,children:[r(t,{bold:true,color:NAVY,size:26})]});
const B=(parts,lvl=0)=>new Paragraph({numbering:{reference:"b",level:lvl},spacing:{after:30},children:(Array.isArray(parts)?parts:[r(parts)])});
const P=(parts,o={})=>new Paragraph(Object.assign({spacing:{after:60},children:Array.isArray(parts)?parts:[r(parts)]},o));
const nb={style:BorderStyle.NONE,size:0,color:"FFFFFF"};const bd={top:nb,bottom:nb,left:nb,right:nb};
const row=(a,b)=>new TableRow({children:[new TableCell({borders:bd,width:{size:1900,type:WidthType.DXA},margins:{top:20,bottom:20,left:0,right:100},children:[P([r(a,{bold:true,color:TEAL})],{spacing:{after:0}})]}),new TableCell({borders:bd,width:{size:8180,type:WidthType.DXA},margins:{top:20,bottom:20,left:100,right:0},children:[P(b,{spacing:{after:0}})]})]});
const URL="svmsgu.github.io/T1-Practice-Exams";
const kids=[
 P([r("Resit Overview Sheet: Systems 1",{bold:true,size:34,color:NAVY})],{spacing:{after:20}}),
 P([r("Dr. Renae Azziz, Board Review Strategist, SGU SVM",{color:TEAL})],{spacing:{after:100}}),
 P("The goal of this plan is to support you with targeted focus to strengthen concepts you’ve learned across Term 1: VF, I&I and CVR."),
 H("1. Test first with the module exams, then target your gaps."),
 B("Start with the module you scored lowest on."),
 B([r("Take its Module Practice Exam timed: "),r(URL,{bold:true})],1),
 B("Use your score by week and by lecture. Reread the lectures where you missed questions, then answer that week’s Socratic Study Questions out loud without notes. Skim the rest."),
 B("Then repeat with the next lowest module."),
 H("2. Your daily routine"),
 new Table({width:{size:10080,type:WidthType.DXA},columnWidths:[1900,8180],rows:[
  row("Morning","Timed application practice: one block of a module exam (20 questions, about 1.5 minutes each)."),
  row("Late morning","Fix your misses. Find the slide, then write one line on why your answer lost."),
  row("Afternoon","Reread only the lectures your score flagged and talk through that week’s Socratic questions."),
  row("Evening","Light recall only: flashcards, your notes, lab lists. Save the hard questions for the morning."),
  row("Before bed","Pick three misses from today to check first thing tomorrow.")]}),
 H("3. On every question"),
 B("Read the last line of the stem first, then cover the options and predict the answer."),
 B("Down to two? Name the one word in the stem that breaks the tie."),
 B("If the stem describes a blood smear, histology section, Gram stain, parasite stage, murmur, ECG or radiograph, sketch it before you look at the options."),
 B("Keep your first answer unless a specific clue in the stem proves it wrong. Star every answer you change."),
 H("4. Keep a miss log"),
 P("Tag every miss. After two days, the biggest pile shows where to spend your time."),
 B("Didn’t know it: reread that lecture."),
 B("Misread it: read the last line first."),
 B("Picked second best: use the step 3 tie-breaker and that lecture’s Socratic questions."),
 B("Changed my answer: keep your first answer unless the stem proves it wrong."),
 H("5. Mix it up at the end"),
 P([r("In the last few days, take the Final Mock Exam (two timed blocks of 65, covering all three modules). It and the Socratic questions are on the same site: "),r(URL,{bold:true}),r(". The night before, review lightly and sleep.")]),
 H("Take care of yourself"),
 P("This week is hard. Eat, sleep, and take a short break every 90 minutes. If you need to talk it through, stop by my office. SGU’s counseling services are there for you too.")];
const doc=new Document({creator:"Dr. Renae Azziz",lastModifiedBy:"Dr. Renae Azziz",title:"Resit Overview Sheet: Systems 1",description:"",
 styles:{default:{document:{run:{font:F,size:24}}}},
 numbering:{config:[{reference:"b",levels:[{level:0,format:LevelFormat.BULLET,text:"•",alignment:AlignmentType.LEFT,style:{paragraph:{indent:{left:360,hanging:240}}}},{level:1,format:LevelFormat.BULLET,text:"o",alignment:AlignmentType.LEFT,style:{paragraph:{indent:{left:720,hanging:240}}}}]}]},
 sections:[{properties:{page:{size:{width:12240,height:15840},margin:{top:860,bottom:860,left:1080,right:1080}}},children:kids}]});
Packer.toBuffer(doc).then(b=>fs.writeFileSync("Resit Overview Sheet.docx",b));
