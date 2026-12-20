const vscode=require('vscode'),fs=require('fs'),path=require('path'),cp=require('child_process');
const {extract,split,header,detectLang}=require('./parse'),{generate}=require('./report'),CR=require('./credit'),{LANGS,W}=require('./langs');
let S=null,root=null,panel=null,out=null,tree=null;
const SF=()=>path.join(root,'session.json'),QF=n=>path.join(root,`q${n}.${LG().ext}`),RF=n=>path.join(root,'records',`q${n}.json`);
const TF=n=>path.join(root,`q${n}.txt`),AF=q=>q.type==='text'?TF(q.n):QF(q.n);
const LG=()=>LANGS[S&&S.lang]||LANGS.cpp,tpl=()=>LG().tpl;
const save=()=>fs.writeFileSync(SF(),JSON.stringify(S,null,2));
function load(r){try{root=r;S=JSON.parse(fs.readFileSync(SF(),'utf8'));fs.mkdirSync(path.join(root,'records'),{recursive:true});tree&&tree.fire();return true}catch{S=null;return false}}
function cur(){const f=vscode.window.activeTextEditor?.document.fileName||'';const m=path.basename(f).match(/^q(\d+)\.\w+$/);
  const n=m?+m[1]:S?.current;return S?.questions.find(q=>q.n===n);}
const need=()=>{if(!S){vscode.window.showWarningMessage('No lab session open. Run "Lab: Create New Lab Session".');return false}return true};
function plan(src,n){const L=LG(),exe=path.join(root,`q${n}${W?'.exe':''}`);
  if(L.special==='java'){const code=fs.readFileSync(src,'utf8'),m=/public\s+class\s+(\w+)/.exec(code)||/class\s+(\w+)/.exec(code),cn=m?m[1]:'Main',dir=path.join(root,'.build');
    fs.mkdirSync(dir,{recursive:true});const f=path.join(dir,cn+'.java');fs.copyFileSync(src,f);return {compile:['javac',['-d',dir,f]],run:['java',['-cp',dir,cn]]};}
  return {compile:L.compile?L.compile(src,exe):null,run:L.run(src,exe)};}
function activate(ctx){
  if(!CR.ok()){vscode.window.showErrorMessage('EZ Labs was modified (credits changed), so this copy is disabled. Original author: '+CR.C);return}
  out=vscode.window.createOutputChannel('Lab Compiler');tree=new vscode.EventEmitter();
  const diag=vscode.languages.createDiagnosticCollection('lab');
  const ws=vscode.workspace.workspaceFolders?.[0]?.uri.fsPath; if(ws)load(ws);
  vscode.window.registerTreeDataProvider('labQuestions',{onDidChangeTreeData:tree.event,getTreeItem:e=>e,
    getChildren:()=>[Object.assign(new vscode.TreeItem('Created by '+CR.C),{iconPath:new vscode.ThemeIcon('heart')})].concat(!S?[]:S.questions.map(q=>{const t=new vscode.TreeItem(`Question ${q.n}`+(q.done?'  (done)':'  (pending)'));
      t.description=(q.type==='text'?'[text] ':'')+q.text.replace(/\s+/g,' ').slice(0,40);t.iconPath=new vscode.ThemeIcon(q.done?'pass-filled':'circle-large-outline');
      t.command={command:'lab.open',title:'Open',arguments:[q.n]};return t}))});
  const bar=(t,c,p)=>{const b=vscode.window.createStatusBarItem(vscode.StatusBarAlignment.Left,p);b.text=t;b.command=c;b.show();ctx.subscriptions.push(b)};
  bar('$(play) Run','lab.run',100);bar('$(check) Complete','lab.complete',99);bar('$(file-pdf) Report','lab.pdf',98);
  const reg=(c,f)=>ctx.subscriptions.push(vscode.commands.registerCommand(c,f));
  reg('lab.new',async()=>{
    const f=await vscode.window.showOpenDialog({filters:{PDF:['pdf']},openLabel:'Select Lab PDF'});if(!f)return;
    let text;try{text=await extract(f[0].fsPath)}catch(e){return vscode.window.showErrorMessage('Could not read PDF: '+e.message)}
    let key=detectLang(text);
    if(key)vscode.window.showInformationMessage(`Detected ${LANGS[key].name} from the lab sheet. (Wrong? Run "Lab: Change Programming Language")`);
    else{const last=ctx.globalState.get('lastLang');const items=Object.entries(LANGS).map(([k,v])=>({label:v.name,k})).sort((a,b)=>(b.k===last)-(a.k===last));
      const pick=await vscode.window.showQuickPick(items,{placeHolder:'The sheet does not mention a language. Choose one:'});if(!pick)return;key=pick.k;}
    ctx.globalState.update('lastLang',key);
    const name=path.basename(f[0].fsPath,'.pdf').replace(/[^\w\- ]/g,'_');
    const base=path.join(require('os').homedir(),'LabReports',name+'_'+Date.now().toString().slice(-5));
    fs.mkdirSync(path.join(base,'records'),{recursive:true});
    const qs=split(text);
    S={meta:{title:header(text),lab:name},questions:qs,current:1,lang:key};
    root=base;save();fs.copyFileSync(f[0].fsPath,path.join(base,'lab.pdf'));
    for(const q of qs)fs.writeFileSync(AF(q),q.type==='text'?'':tpl());
    fs.writeFileSync(path.join(base,'questions.json'),JSON.stringify(qs,null,2));
    vscode.window.showInformationMessage(`${qs.length} question(s) found. Opening session folder...`);
    await vscode.commands.executeCommand('vscode.openFolder',vscode.Uri.file(base));});
  reg('lab.open',async n=>{if(!need())return;S.current=n;save();const q=S.questions.find(x=>x.n===n);if(!q)return;
    if(!fs.existsSync(AF(q)))fs.writeFileSync(AF(q),q.type==='text'?'':tpl());
    await vscode.window.showTextDocument(vscode.Uri.file(AF(q)),{viewColumn:vscode.ViewColumn.One});
    if(q.type==='text'&&!fs.readFileSync(AF(q),'utf8').trim())draft(q);
    if(!panel){panel=vscode.window.createWebviewPanel('labq','Question',{viewColumn:vscode.ViewColumn.Beside,preserveFocus:true});panel.onDidDispose(()=>panel=null)}
    const esc=s=>s.replace(/[&<>]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;'}[c]));
    panel.title=`Question ${n}`;panel.webview.html=`<body style="font-family:sans-serif;padding:12px;line-height:1.5"><h3>Question ${n}${q.done?' (completed)':''}</h3><pre style="white-space:pre-wrap;font-family:inherit">${esc(q.text)}</pre>`;});
  reg('lab.run',async()=>{if(!need())return;const q=cur();if(!q)return vscode.window.showWarningMessage('Open a question first.');
    if(q.type==='text')return vscode.window.showInformationMessage(`Question ${q.n} is a text-answer question. Write the answer in q${q.n}.txt, then click Complete. (Wrong type? Run "Lab: Switch Question Type")`);
    await vscode.workspace.saveAll(false);const src=AF(q),P=plan(src,q.n);out.clear();out.show(true);diag.clear();
    const launch=()=>{let proc,rec='',line='',done=false,t;const em=new vscode.EventEmitter(),w=s=>em.fire(s.replace(/\r?\n/g,'\r\n'));
      const pty={onDidWrite:em.event,
        open(){proc=cp.spawn(P.run[0],P.run[1],{cwd:root,env:Object.assign({},process.env,{PYTHONIOENCODING:'utf-8'})});
          t=setTimeout(()=>{if(!done){proc.kill();w('\n[Stopped: 60 second time limit]\n')}},60000);
          proc.on('error',er=>{done=true;clearTimeout(t);w(`\n[Could not start "${P.run[0]}": ${er.code==='ENOENT'?'not installed or not in PATH':er.message}]\n`)});
          proc.stdout.on('data',d=>{rec+=d;w(d.toString())});proc.stderr.on('data',d=>{rec+=d;w(d.toString())});
          proc.on('close',code=>{done=true;clearTimeout(t);w(`\n[Program exited with code ${code}]\n`);
            if(code===0){fs.writeFileSync(RF(q.n),JSON.stringify({output:rec,time:new Date().toISOString()}));vscode.window.setStatusBarMessage(`Output of Question ${q.n} captured`,3000)}
            else vscode.window.showWarningMessage('Program did not exit cleanly; output not saved for report.')});},
        close(){try{proc&&proc.kill()}catch{}},
        handleInput(d){for(const ch of d){if(ch==='\r'){w('\n');rec+='\n';proc.stdin.write(line+'\n');line=''}
          else if(ch==='\x7f'){if(line){line=line.slice(0,-1);rec=rec.slice(0,-1);em.fire('\b \b')}}
          else if(ch>=' '){line+=ch;rec+=ch;em.fire(ch)}}}};
      vscode.window.createTerminal({name:`Question ${q.n} Run`,pty}).show();};
    if(!P.compile){out.appendLine('Running '+path.basename(src)+' ...');return launch();}
    out.appendLine('Compiling '+path.basename(src)+' ...');
    cp.execFile(P.compile[0],P.compile[1],{cwd:root,timeout:60000},(err,so,se)=>{
      if(err){out.appendLine(se||so||String(err.message));
        if(err.code==='ENOENT')return vscode.window.showErrorMessage(`"${P.compile[0]}" not found. Install it and add it to PATH.`);
        const ds=[];for(const m of (se||'').matchAll(/\bq\d+\.\w+:(\d+):(?:(\d+):)? (error|warning): (.*)/g))
          ds.push(new vscode.Diagnostic(new vscode.Range(+m[1]-1,(+m[2]||1)-1,+m[1]-1,200),m[4],m[3]==='error'?0:1));
        diag.set(vscode.Uri.file(src),ds);return vscode.window.showErrorMessage('Compilation failed. See "Lab Compiler" output.');}
      out.appendLine('Compiled OK. Running...');if(se)out.appendLine(se);launch();});});
  reg('lab.complete',()=>{if(!need())return;const q=cur();if(!q)return;
    if(q.type==='text'){if(!fs.existsSync(TF(q.n))||!fs.readFileSync(TF(q.n),'utf8').trim())return vscode.window.showWarningMessage(`Write your answer in q${q.n}.txt first.`);}
    else if(!fs.existsSync(RF(q.n)))return vscode.window.showWarningMessage('Run the program successfully first, so its output can be captured.');
    q.done=true;save();tree.fire();vscode.window.showInformationMessage(`Question ${q.n} marked complete.`);});
  reg('lab.settings',async()=>{if(!need())return;
    const v=await vscode.window.showInputBox({prompt:'Main heading for the PDF (e.g. Lab Session 2). Leave empty for no heading.',value:S.meta.title||''});
    if(v===undefined)return;S.meta.title=v;save();vscode.window.showInformationMessage(v?'Heading saved.':'No heading will be added.');});
  reg('lab.editQ',async()=>{if(!need())return;const p=path.join(root,'questions.json');fs.writeFileSync(p,JSON.stringify(S.questions,null,2));
    const d=await vscode.window.showTextDocument(vscode.Uri.file(p));
    const sub=vscode.workspace.onDidSaveTextDocument(doc=>{if(doc.fileName!==p)return;try{const a=JSON.parse(doc.getText());
      S.questions=a.map((q,i)=>({n:q.n??i+1,text:q.text,done:!!q.done,type:q.type}));save();tree.fire();vscode.window.showInformationMessage('Questions updated.')}catch{vscode.window.showErrorMessage('Invalid JSON')}});ctx.subscriptions.push(sub);});
  reg('lab.pdf',async()=>{if(!need())return;
    const items=S.questions.map(q=>({n:q.n,text:q.text,type:q.type,lang:S.lang||'cpp',answer:fs.existsSync(TF(q.n))?fs.readFileSync(TF(q.n),'utf8'):'',code:fs.existsSync(QF(q.n))?fs.readFileSync(QF(q.n),'utf8'):'',
      output:fs.existsSync(RF(q.n))?JSON.parse(fs.readFileSync(RF(q.n),'utf8')).output:''}));
    const pend=S.questions.filter(q=>!q.done).map(q=>q.n);
    if(pend.length){const a=await vscode.window.showWarningMessage(`Not completed: Q${pend.join(', Q')}. Generate anyway?`,'Generate','Cancel');if(a!=='Generate')return}
    const u=await vscode.window.showSaveDialog({defaultUri:vscode.Uri.file(path.join(root,'LabReport.pdf')),filters:{PDF:['pdf']}});if(!u)return;
    try{await generate(u.fsPath,S.meta,items);const a=await vscode.window.showInformationMessage('Report created.','Open PDF');if(a)vscode.env.openExternal(u)}
    catch(e){vscode.window.showErrorMessage('PDF failed: '+e.message)}});
  async function draft(q){
    const key=vscode.workspace.getConfiguration('lab').get('apiKey');
    if(!key)return vscode.window.showInformationMessage(`Question ${q.n}: type your answer in q${q.n}.txt. (Optional: set "lab.apiKey" in Settings to auto-write answers.)`);
    await vscode.window.withProgress({location:vscode.ProgressLocation.Notification,title:`Writing answer for Question ${q.n}...`},async()=>{
      try{const r=await fetch('https://api.anthropic.com/v1/messages',{method:'POST',headers:{'content-type':'application/json','x-api-key':key,'anthropic-version':'2023-06-01'},
        body:JSON.stringify({model:'claude-sonnet-5-5',max_tokens:1500,messages:[{role:'user',content:'A university student needs the answer to this lab question. Write it as a clear algorithm in simple English: short numbered steps, inputs and outputs first. Plain text only (no markdown symbols like ** or #). Question:\n'+q.text}]})});
        const j=await r.json();if(!r.ok)throw new Error(j.error?.message||r.status);
        fs.writeFileSync(TF(q.n),j.content.map(c=>c.text||'').join('').trim()+'\n');
      }catch(err){vscode.window.showErrorMessage('Auto-write failed: '+err.message)}});
  }
  reg('lab.draft',async()=>{if(!need())return;const q=cur();if(q)await draft(q)});
  reg('lab.draftAll',async()=>{if(!need())return;for(const q of S.questions.filter(x=>x.type==='text'))await draft(q)});
  reg('lab.type',async()=>{if(!need())return;const q=cur();if(!q)return;q.type=q.type==='text'?'code':'text';
    if(!fs.existsSync(AF(q)))fs.writeFileSync(AF(q),q.type==='text'?'':tpl());save();tree.fire();
    vscode.window.showInformationMessage(`Question ${q.n} is now a ${q.type==='text'?'TEXT-answer':'CODE'} question.`);
    vscode.commands.executeCommand('lab.open',q.n)});
  reg('lab.about',()=>vscode.window.showInformationMessage('EZ Labs - created by '+CR.C+', NED University of Engineering and Technology.'));
  reg('lab.lang',async()=>{if(!need())return;const p=await vscode.window.showQuickPick(Object.entries(LANGS).map(([k,v])=>({label:v.name,k})),{placeHolder:'Language for this session'});if(!p)return;S.lang=p.k;save();vscode.window.showInformationMessage(`Language set to ${LANGS[p.k].name}. Open a question to create its new file (old files are kept).`)});
  reg('lab.zip',async()=>{if(!need())return;const Z=require('adm-zip'),z=new Z();
    for(const q of S.questions)if(fs.existsSync(AF(q)))z.addLocalFile(AF(q));
    const u=await vscode.window.showSaveDialog({defaultUri:vscode.Uri.file(path.join(root,'cpp_files.zip')),filters:{ZIP:['zip']}});if(u){z.writeZip(u.fsPath);vscode.window.showInformationMessage('ZIP saved.')}});
}
exports.activate=activate;exports.deactivate=()=>{};
