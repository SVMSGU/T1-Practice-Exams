import sys,os,shutil,json,zipfile,re
w=int(sys.argv[1]); NN="%02d"%w
m=1 if w<=4 else (2 if w<=11 else 3)
src="./t1/wout/W%s"%NN; dst="/mnt/user-data/outputs/T1/weekly/W%s"%NN
os.makedirs(dst,exist_ok=True); files=[]
for f in sorted(os.listdir(src)):
    if f.endswith(('.pptx','.docx')):
        z=zipfile.ZipFile(os.path.join(src,f)); txt=b''.join(z.read(n) for n in z.namelist() if n.endswith('.xml')).decode('utf8','ignore')
        bad=[k for k in ['—','–','PptxGenJS','pptxgenjs','Claude','Anthropic'] if k in txt]
        core=z.read('docProps/core.xml').decode()
        assert 'Dr. Renae Azziz' in core, f
        if bad: print('WARN',f,bad)
        shutil.copy(os.path.join(src,f),dst)
        files.append({"devicePath":"/Users/vec/Desktop/T1/Module %d/Week %d/%s"%(m,w,f),"stagedPath":os.path.join(dst,f)})
print(json.dumps(files))
