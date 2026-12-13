import json,sys
w=int(sys.argv[1]); p='./t1/reviewed/W%02d.json'%w
D=json.load(open(p)); R=D['socratic']; F=json.load(open('./t1/wreviewed/W%02d-sets.json'%w))['facilitator']
ch=0
for L,FL in zip(R['lectures'],F['lectures']):
    for a,b in zip(L['questions'],FL['questions']):
        if a['q'].strip()!=b['q'].strip(): a['q']=b['q']; ch+=1
for a,b in zip(R['case']['stages'],F['case']['stages']):
    if a['prompt'].strip()!=b['prompt'].strip(): a['prompt']=b['prompt']; ch+=1
if ch: json.dump(D,open(p,'w'),ensure_ascii=False,indent=1)
print(w,ch)
