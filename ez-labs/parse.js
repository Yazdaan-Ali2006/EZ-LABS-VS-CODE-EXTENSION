const fs=require('fs');
function extract(file){
  require('./credit').guard();
  return new Promise((ok,bad)=>{
    const p=require('child_process').spawn(process.execPath,[require('path').join(__dirname,'extract-cli.js'),file],{env:{...process.env,ELECTRON_RUN_AS_NODE:'1'}});
    let o='',e='';p.stdout.on('data',d=>o+=d);p.stderr.on('data',d=>e+=d);
    p.on('error',bad);p.on('close',c=>c===0?ok(o):bad(new Error(e.split('\n').filter(l=>l.startsWith('ERR')).join(' ')||'PDF read failed')));
  });}
function reflow(t){
  const out=[];
  for(const l of t.split('\n').map(x=>x.trim()).filter(Boolean)){
    if(!out.length||/^(\(?[a-zA-Z]\)|\(?[ivxIVX]+[.)]|\d+[.)]|[-•●▪])\s/.test(l))out.push(l);else out[out.length-1]+=' '+l;
  }
  return out.join('\n');
}
function detectType(t){return /\b(code|coding|implement|program|c\+\+|driver|output|run)\b/i.test(t)?'code':'text';}
function split(text){
  const re=/^[ \t]*(?:question|q|task|exercise|problem)[ \t]*(?:no\.?|#)?[ \t]*\d+[ \t]*[:.)\-–]?/gim;
  const m=[...text.matchAll(re)];
  const mk=(n,t)=>{t=reflow(t);return {n,text:t,done:false,type:detectType(t)}};
  if(!m.length) return [mk(1,text)];
  return m.map((x,i)=>mk(i+1,text.slice(x.index,i+1<m.length?m[i+1].index:undefined)));
}
function header(text){
  const re=/^[ \t]*(?:question|q|task|exercise|problem)[ \t]*(?:no\.?|#)?[ \t]*\d+[ \t]*[:.)\-–]?/im;
  const m=re.exec(text); if(!m) return '';
  return text.slice(0,m.index).split('\n').map(l=>l.trim()).filter(Boolean).slice(0,3).join('\n');
}
function detectLang(t){
  const c=(re)=>(t.match(re)||[]).length;
  const S={cpp:c(/c\+\+|\bcpp\b|\bcout\b|\bcin\b|iostream|#include/gi),
    c:c(/\bC (?:language|program|programming)\b|\bin C\b(?!\+)|\bprintf\b|\bscanf\b|stdio\.h/g),
    java:c(/\bjava\b|System\.out|\bJVM\b/gi),python:c(/\bpython\b|\.py\b/gi),
    javascript:c(/javascript|node\.?js|console\.log/gi),go:c(/\bgolang\b|\bgoroutine/gi),
    rust:c(/\brust\b|\bcargo\b/gi),php:c(/\bphp\b/gi),ruby:c(/\bruby\b/gi)};
  const a=Object.entries(S).sort((x,y)=>y[1]-x[1]);
  return a[0][1]>0&&(a[1][1]===0||a[0][1]>=2*a[1][1])?a[0][0]:null;
}
module.exports={extract,split,header,reflow,detectType,detectLang};
