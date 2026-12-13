const fs=require("fs");
const {Document,Packer,Paragraph,TextRun,Table,TableRow,TableCell,WidthType,ShadingType,BorderStyle,LevelFormat,AlignmentType,ExternalHyperlink,Footer,PageNumber}=require("docx");
const F="Cambria",NAVY="14294B",TEAL="1F7A8C";
const r=(t,o={})=>new TextRun({text:t,font:F,size:24,...o});
const p=(k,o={})=>new Paragraph({children:Array.isArray(k)?k:[r(k)],spacing:{after:80},...o});
const b=(k)=>new Paragraph({children:Array.isArray(k)?k:[r(k)],numbering:{reference:"bul",level:0},spacing:{after:40}});
const bd={style:BorderStyle.SINGLE,size:4,color:"BFC8D6"};
const W=[2350,1550,6180];
const cell=(t,w,o={})=>new TableCell({width:{size:w,type:WidthType.DXA},borders:{top:bd,bottom:bd,left:bd,right:bd},
 shading:o.fill?{type:ShadingType.CLEAR,color:"auto",fill:o.fill}:undefined,margins:{top:50,bottom:50,left:90,right:90},
 children:[new Paragraph({children:[r(t,{bold:!!o.bold,color:o.color})]})]});
const rows=[
["Anatomy","W2, W12, W14","Lesson 5 Body Regions, Planes, and Directional Terms (W2); Lesson 76 Blood Vessels and Lymphatics; Lab 14 Venipuncture and Pulse Sites (W12); Lesson 88 Lungs, Diaphragm, and Thoracic Wall (W14)"],
["Anatomy and physiology","W2, W12","Blood and Cardiovascular-Respiratory Systems; Homeostasis (W2); Lesson 77 Hemodynamics and Biophysics (W12)"],
["Anemia","W11","Lesson 78 Classifying Anemias; Lesson 77 RBC Morphology and Blood Groups"],
["Cardiac cycle and heart sounds","W12","Lesson 75 Cardiac Cycle and Heart Murmurs; CBL Ivy, the Wellness Check"],
["Cardiac electrophysiology","W4, W12\u201113","Cell Excitability; Propagation of Impulses and Synapses (W4); Lesson 74 Arrhythmias and Therapeutic Targets (W12\u201113)"],
["Cardiovascular pharmacology","W4, W12\u201113, W14","Sympathetic Nervous System and Drugs (W4); Lesson 74 Arrhythmias and Therapeutic Targets; Lesson 79 Hypotension and Hypertension (W12\u201113); Lesson 82 Drugs for Congestive Heart Failure (W14)"],
["Diagnostic imaging","W2, W15","X-Ray Physics and Safety (W2); Lesson 93 Thoracic Imaging Basics; Lab 19 Imaging of the Thorax; CBL The Coughing Dog (W15)"],
["Diagnostics and procedures","W12, W15, W16","Lab 14 Venipuncture and Pulse Sites (W12); Lab 18 Lower Respiratory Tract (W15); Assessment of Respiratory Function (W16)"],
["ECG","W12\u201113","Lesson 74 Arrhythmias and Therapeutic Targets; Lesson 75 Cardiac Cycle and Heart Murmurs; CBL Ivy, the Wellness Check"],
["Edema and lymphatic drainage","W12, W14, W15","Lesson 80 Edema; Lesson 76 Blood Vessels and Lymphatics (W12); Lesson 81 Heart Failure (W14); Lesson 90 Diffusion of Gases and Lung Edema (W15)"],
["Erythrocytosis","W11","Lesson 78 Classifying Anemias"],
["Gas exchange and transport","W15, W16","Lesson 90 Diffusion of Gases and Lung Edema; Lesson 91 Transport of Gases (W15); Assessment of Respiratory Function (W16)"],
["Hemostasis","W2, W8, W11","Blood and Cardiovascular-Respiratory Systems (W2); Lesson 47 Innate Immunity and Acute Inflammation (W8); Lesson 78 Classifying Anemias (W11)"],
["HSR (hypersensitivity reactions)","W10","Immunologic Disease Processes"],
["Immunology","W7 to W10","Lesson 44 Overview of the Immune System (W7); all Week 8 immunology lectures; B-Lymphocytes and Antibody Production; Lesson 51 B- and T-Cell Development; Mucosal and Neonatal Immunity; Lesson 65 Adaptive Immune Responses to Pathogens (W9); Immunodiagnostics I and II; Vaccines Parts 1 and 2 (W10)"],
["Infectious disease","W1, W5 to W7, W9","Veterinarian's Role and Zoonoses (W1); Introduction to Veterinary Bacteriology; Sample Collection, Culture and Diagnosis (W5); Lesson 31 Biosecurity; Mycology, Helminths and Protozoa (W6); Introduction to Entomology (W7); Abortions at Happy Heel Farm CBL (W9)"],
["Pharmacology","W4, W5, W6, W9, W16","Lesson 25 Ligands and Drug Targets; Agonists and Antagonists (W4); all three Pharmacokinetics lectures (W5); Antibiotic, Antifungal, Anthelmintic and Antiprotozoal Therapy (W6); Lesson 69 Anti-inflammatory Drugs (W9); Lesson 96 Respiratory Drugs (W16)"],
["Renal physiology","W2, W5, W12","Hormones, GI and Renal Systems (W2); PK Excretion and Quantitative PK (W5); Lesson 78 Blood Pressure and Venous Return (W12)"],
["Respiratory anatomy","W14, W15","Lesson 83 Upper Respiratory Tract Anatomy; Lesson 84 The Larynx; Lesson 87 Trachea and Bronchial Tree; Lesson 88 Lungs, Diaphragm, and Thoracic Wall (W14); Lab 18 Lower Respiratory Tract (W15)"],
["Respiratory disease","W14, W15, W16","Lesson 86 Upper Airway Obstruction Pathogenesis (W14); CBL The Coughing Dog (W15); Lesson 96 Respiratory Drugs; Non-Respiratory Functions of the Lung (W16)"],
["Respiratory mechanics","W14, W15, W16","Lesson 85 Upper Airways Structure and Function (W14); Lesson 89 Mechanics of Ventilation; Lesson 92 Regulation of Respiratory Function (W15); Assessment of Respiratory Function (W16)"],
["Virology","W7, W9, W10","Lessons 40 to 43: Classification, Pathogenesis, Replication and Antivirals, Evolution (W7); Serology (W9); Vaccines Part 1; Lesson 72 Vaccines Part 2 (W10)"],
];
const table=new Table({width:{size:W[0]+W[1]+W[2],type:WidthType.DXA},columnWidths:W,rows:[
 new TableRow({tableHeader:true,children:[cell("Report topic",W[0],{bold:true,color:"FFFFFF",fill:NAVY}),cell("Weeks",W[1],{bold:true,color:"FFFFFF",fill:NAVY}),cell("Lectures to review",W[2],{bold:true,color:"FFFFFF",fill:NAVY})]}),
 ...rows.map(([a,w,l],i)=>new TableRow({cantSplit:true,children:[cell(a,W[0],{bold:true,color:NAVY,fill:i%2?undefined:"EAF2F4"}),cell(w,W[1],{fill:i%2?undefined:"EAF2F4"}),cell(l,W[2],{fill:i%2?undefined:"EAF2F4"})]}))]});
const link=(u)=>new ExternalHyperlink({link:"https://"+u,children:[r(u,{color:TEAL,underline:{}})]});
const kids=[
 new Paragraph({children:[r("Your Block 1 Report: Where Each Topic Lives",{bold:true,size:36,color:NAVY})],spacing:{after:40}}),
 p([r("VM510 Systems 1 | Dr. Renae Azziz, Board Review Strategist, SGU SVM",{italics:true,color:TEAL})],{spacing:{after:140}}),
 p("Your Block 1 \"Strengths and Improvement Opportunities\" report lists your score by topic. Use this table to find the weeks and lectures behind each topic. Weeks 1 to 4 are VF, Weeks 5 to 11 are I&I, and Weeks 12 to 16 are CVR (Weeks 12 and 13 share one set of lectures)."),
 new Paragraph({children:[r("How to use it",{bold:true,size:28,color:TEAL})],spacing:{before:120,after:60}}),
 b("Circle the topics where you scored lowest, then find them below."),
 b([r("Take the Module Practice Exam for the module those weeks belong to first: "),link("svmsgu.github.io/T1-Practice-Exams")]),
 b("Reread the lectures your practice exam flags, then answer that week's Socratic Study Questions out loud. Skim the topics you scored well on."),
 b("Each topic may rest on only a few questions, so use your scores as a starting point and check them against your own notes."),
 new Paragraph({children:[r("Topics by week",{bold:true,size:28,color:TEAL})],spacing:{before:160,after:80},keepNext:true}),
 table,
 p("Topics are matched to lectures by slide content. Your course directors may tag some questions differently.",{spacing:{before:120}}),
];
const doc=new Document({creator:"Dr. Renae Azziz",lastModifiedBy:"Dr. Renae Azziz",title:"Block 1 Report Topics by Week",description:"",
 styles:{default:{document:{run:{font:F,size:24}}}},
 numbering:{config:[{reference:"bul",levels:[{level:0,format:LevelFormat.BULLET,text:"•",alignment:AlignmentType.LEFT,style:{paragraph:{indent:{left:360,hanging:260}}}}]}]},
 sections:[{properties:{page:{size:{width:12240,height:15840},margin:{top:860,bottom:860,left:1080,right:1080}}},
  footers:{default:new Footer({children:[new Paragraph({alignment:AlignmentType.CENTER,children:[r("Dr. R. Azziz, Board Review Strategist, SGU SVM | Page ",{size:24,color:"6B7280"}),new TextRun({children:[PageNumber.CURRENT],font:F,size:24,color:"6B7280"})]})]})},
  children:kids}]});
Packer.toBuffer(doc).then(x=>fs.writeFileSync("Block 1 Report Topics by Week.docx",x));
