const PDFDocument=require('pdfkit'),fs=require('fs'),{LANGS}=require('./langs');
const COL={kw:'#569CD6',str:'#CE9178',com:'#6A9955',num:'#B5CEA8',pp:'#C586C0',txt:'#D4D4D4'};
const esc=s=>s.replace(/[.*+?^${}()|[\]\\\/]/g,'\\$&'),cache={};
function rx(L){
  if(cache[L.ext])return cache[L.ext];
  const com=esc(L.line)+String.raw`[^\n]*`+(L.block?String.raw`|\/\*[\s\S]*?\*\/`:'');
  const str=String.raw`"""[\s\S]*?"""|'''[\s\S]*?'''|"(?:\\.|[^"\\\n])*"|'(?:\\.|[^'\\\n])*'|`+'`[^`]*`';
  const pp=L.pp?String.raw`#[ \t]*\w+`:'(?!)';
  return cache[L.ext]={re:new RegExp(`(${com})|(${str})|(${pp})|\\b(\\d+\\.?\\d*)\\b|\\b([A-Za-z_]\\w*)\\b`,'g'),kw:new Set(L.kw)};
}
function tokens(code,L){
  const {re,kw}=rx(L);re.lastIndex=0;const out=[];let last=0,m;
  while((m=re.exec(code))){ if(m.index>last)out.push([code.slice(last,m.index),'txt']);
    out.push([m[0],m[1]?'com':m[2]?'str':m[3]?'pp':m[4]?'num':kw.has(m[5])?'kw':'txt']); last=re.lastIndex;}
  if(last<code.length)out.push([code.slice(last),'txt']); return out;
}
function lines(code,L){
  const W=88,res=[[]];
  for(const [t,c] of tokens(String(code||'').replace(/\r/g,'').replace(/\t/g,'    ').replace(/\s+$/,''),L)){
    t.split('\n').forEach((part,i)=>{ if(i>0)res.push([]);
      while(part.length){const cur=res[res.length-1],len=cur.reduce((a,s)=>a+s[0].length,0),room=W-len;
        if(room<=0){res.push([]);continue;} const tx=part.slice(0,room),lastSeg=cur[cur.length-1]; if(lastSeg&&lastSeg[1]===c)lastSeg[0]+=tx; else cur.push([tx,c]);part=part.slice(room); if(part.length)res.push([]);}});
  } return res;
}
function generate(file,meta,items){
  require('./credit').guard();
  const Z=require('zlib'),od=Z.deflateSync;Z.deflateSync=(b,o)=>od(b,Object.assign({},o,{level:9,memLevel:9}));
  return new Promise((ok,bad)=>{
    const d=new PDFDocument({size:'A4',margin:50,bufferPages:true,compress:true,info:{Title:meta.lab||'Lab Report'}});
    const s=fs.createWriteStream(file);d.pipe(s);s.on('finish',()=>{Z.deflateSync=od;ok()});s.on('error',bad);
    const L=50,Wd=d.page.width-100,LH=11.5,bottom=()=>d.page.height-60;
    const lg=it=>LANGS[it.lang]||LANGS.cpp;
    // draws one dark background rect per page chunk (smaller file), then the text lines
    const block=(ls,bg,colf)=>{
      d.font('Courier').fontSize(8.5);let i=0;
      while(i<ls.length){
        let n=Math.floor((bottom()-d.y)/LH); if(n<1){d.addPage();n=Math.floor((bottom()-d.y)/LH);d.font('Courier').fontSize(8.5);}
        const chunk=ls.slice(i,i+n),y0=d.y; d.rect(L,y0-1,Wd,chunk.length*LH+1).fill(bg);
        chunk.forEach((segs,k)=>{const y=y0+k*LH;
          segs.forEach((sg,j)=>{d.fillColor(colf(sg));const o={continued:j<segs.length-1,lineBreak:false};j?d.text(sg[0],o):d.text(sg[0],L+4,y,o);});});
        d.y=y0+chunk.length*LH; i+=chunk.length;
      }};
    const clean=s=>String(s||'').replace(/\r\n?/g,'\n').replace(/\t/g,'    ').replace(/→/g,'->').replace(/←/g,'<-').replace(/≤/g,'<=').replace(/≥/g,'>=').replace(/≠/g,'!=').replace(/[^\n\x20-\x7E\xA0-\xFF“”‘’–—•…]/g,'?');
    const PRE=/^(?:question|q|task|exercise|problem)[ \t]*(?:no\.?|#)?[ \t]*\d+[ \t]*[:.)\-–]?/i;
    const qText=t=>{t=clean(t).trim();const m=PRE.exec(t),lab=m?m[0]:'',rest=t.slice(lab.length);
      if(lab){d.font('Times-Bold').fontSize(12.5).fillColor('#111').text(lab,L,d.y,{width:Wd,continued:!!rest});}
      if(rest||!lab){d.font('Times-Roman').fontSize(12.5).fillColor('#111');lab?d.text(rest,{width:Wd}):d.text(rest,L,d.y,{width:Wd});}};
    const outOf=it=>it.output&&it.output.trim()?it.output:'(no output recorded - run the program first)';
    const est=it=>{d.font('Times-Roman').fontSize(12.5);let h=d.heightOfString(clean(it.text),{width:Wd})+16;
      if(it.type==='text'){d.fontSize(12);return h+30+d.heightOfString(clean(it.answer)||'x',{width:Wd});}
      return h+60+(lines(it.code,lg(it)).length+lines(outOf(it),lg(it)).length)*LH;};
    let first=true;
    for(const it of items){
      const H=est(it),avail=bottom()-d.y,full=bottom()-50;
      if(first){ if(meta.title&&meta.title.trim()){d.font('Times-Bold').fontSize(20).fillColor('#111').text(clean(meta.title).trim(),L,50,{width:Wd,align:'center'});d.moveDown(.8);} first=false; }
      else if((H<=full&&H>avail)||(H>full&&avail<140)) d.addPage();
      else {d.moveDown(.6);d.moveTo(L,d.y).lineTo(L+Wd,d.y).lineWidth(.5).strokeColor('#BBBBBB').stroke();d.moveDown(.8);}
      qText(it.text);
      d.moveDown(.6).font('Times-Bold').fontSize(13).fillColor('#111').text(it.type==='text'?'Answer':'Source Code',L,d.y);d.moveDown(.3);
      if(it.type==='text'){d.font('Times-Roman').fontSize(12).text(clean(it.answer).trim()||'(no answer written)',L,d.y,{width:Wd,align:'left'});continue;}
      block(lines(it.code,lg(it)),'#1E1E1E',sg=>COL[sg[1]]);
      d.moveDown(.8); if(d.y+60>bottom())d.addPage();
      d.font('Times-Bold').fontSize(13).fillColor('#111').text('Program Output',L,d.y); d.moveDown(.3);
      block(lines(outOf(it),{ext:'out',line:'\u0000',block:false,kw:[]}),'#0C0C0C',()=>'#CCCCCC');
    }
    const r=d.bufferedPageRange(); for(let i=0;i<r.count;i++){d.switchToPage(r.start+i);d.page.margins.bottom=0;
      d.font('Times-Roman').fontSize(9).fillColor('#666').text('Page '+(i+1),0,d.page.height-35,{align:'center',width:d.page.width,lineBreak:false});}
    d.end();
  });
}
module.exports={generate};
