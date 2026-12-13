import json,re,subprocess,sys
sys.path.insert(0,'./t1/build'); from outputs import clean_office
MOD={1:'VF',2:'I&I',3:'CVR'}
how=["Work in a group of 3 to 5. Rotate who reads each question aloud and leads the discussion.","Answer out loud and without notes first. Explain why, not just what.","Spend about 5 minutes per question, then ask the Follow-up.","When the group is stuck, check the lecture slides together, then try again.","Write down anything the group cannot settle and take it to the course faculty.","Finish with the group case at the end. Make one decision per stage before you read the next stage."]
for w in map(int,sys.argv[1:]):
    m=1 if w<=4 else (2 if w<=11 else 3)
    d=json.load(open('./t1/reviewed/W%02d.json'%w))['socratic']
    wl="Weeks 12 and 13" if w==12 else "Week %d"%w
    lecs=[{'lec':re.sub(r'^W\d+:\s*','',L['lec']),'outcomes':L.get('outcomes',[]),'questions':L['questions']} for L in d['lectures']]
    D={'title':f"{wl} Socratic Study Questions",'subtitle':f"Systems 1 {MOD[m]}  ·  Student Version",'how':how,'lectures':lecs,'case':d.get('case')}
    t=json.dumps(D,ensure_ascii=False).replace('—',', ').replace('–',' to ')
    j='./t1/out/socratic/w%d.json'%w; open(j,'w').write(t)
    name=f"{wl} Socratic Study Questions Student Version.docx"; out='./t1/out/socratic/'+name
    subprocess.run(['node','./t1/build/build_socratic.js',j,out],check=True); clean_office(out,'')
    subprocess.run(['soffice','--headless','--convert-to','pdf','--outdir','./t1/out/socratic',out],capture_output=True,timeout=200)
    from pypdf import PdfReader,PdfWriter
    pdf=out[:-5]+'.pdf'; r=PdfReader(pdf); wr=PdfWriter()
    for pg in r.pages: wr.add_page(pg)
    wr.add_metadata({"/Author":"Dr. Renae Azziz","/Creator":"Dr. Renae Azziz","/Producer":"Dr. Renae Azziz","/Title":name[:-5]}); wr.write(pdf)
    site='./t1/site/'+("week-12-13" if w==12 else f"week-{w}")+"-socratic.pdf"
    import shutil; shutil.copy(pdf,site); shutil.copy(out,'/mnt/user-data/outputs/T1/socratic/'+name); shutil.copy(site,'/mnt/user-data/outputs/T1/site/')
    print('rebuilt',w)
