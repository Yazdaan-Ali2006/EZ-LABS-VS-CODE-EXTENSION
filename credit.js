const fs=require('fs'),path=require('path');
const C=String.fromCharCode(89,97,122,100,97,97,110,32,65,108,105,32,77,105,114,122,97);
function ok(){
  try{
    const d=__dirname,pj=JSON.parse(fs.readFileSync(path.join(d,'package.json'),'utf8'));
    const rd=fs.readFileSync(path.join(d,'README.md'),'utf8'),lic=fs.readFileSync(path.join(d,'LICENSE.txt'),'utf8');
    return !!(pj.author&&pj.author.name===C&&String(pj.description).includes(C)&&rd.includes('Created by '+C)&&lic.includes(C));
  }catch(e){return false}
}
module.exports={C,ok,guard(){if(!ok())throw new Error('EZ Labs was modified (credits changed). This copy is disabled. Original author: '+C)}};
