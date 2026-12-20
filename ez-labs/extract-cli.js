console.log=console.warn=console.error=()=>{};
const fs=require('fs');
(async()=>{
  const pdfjs=require('pdfjs-dist/legacy/build/pdf.js');
  pdfjs.GlobalWorkerOptions.workerSrc=require.resolve('pdfjs-dist/legacy/build/pdf.worker.js');
  const doc=await pdfjs.getDocument({data:new Uint8Array(fs.readFileSync(process.argv[2])),verbosity:0}).promise;let all='';
  for(let i=1;i<=doc.numPages;i++){const c=await (await doc.getPage(i)).getTextContent();let y=null;
    for(const t of c.items){const ny=t.transform[5];if(y!==null&&Math.abs(ny-y)>2)all+='\n';else if(y!==null&&all&&!/\s$/.test(all))all+=' ';all+=t.str;y=ny;}
    all+='\n';}
  process.stdout.write(all);
})().catch(e=>{process.stderr.write('ERR: '+(e&&e.message||e));process.exit(1)});
