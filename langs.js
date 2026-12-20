const cp=require('child_process'),W=process.platform==='win32';
const kw=s=>s.split(' ');
const PY=()=>{try{if(cp.spawnSync('python',['--version']).status===0)return 'python'}catch(e){}return W?'py':'python3'};
const CK='if else for while do switch case break continue return goto sizeof typedef struct union enum static const extern volatile register void int char short long float double signed unsigned';
const LANGS={
 cpp:{name:'C++',ext:'cpp',line:'//',block:true,pp:true,kw:kw(CK+' class public private protected virtual override new delete using namespace template typename true false nullptr auto bool string vector this try catch throw include define inline operator friend final explicit constexpr cout cin endl'),
  tpl:'#include <iostream>\nusing namespace std;\n\nint main() {\n    \n    return 0;\n}\n',compile:(s,e)=>['g++',['-std=c++17','-g',s,'-o',e]],run:(s,e)=>[e,[]]},
 c:{name:'C',ext:'c',line:'//',block:true,pp:true,kw:kw(CK+' true false include define'),
  tpl:'#include <stdio.h>\n#include <stdlib.h>\n#include <string.h>\n\nint main() {\n    \n    return 0;\n}\n',compile:(s,e)=>['gcc',['-g',s,'-o',e]],run:(s,e)=>[e,[]]},
 python:{name:'Python',ext:'py',line:'#',block:false,kw:kw('and as assert async await break class continue def del elif else except finally for from global if import in is lambda None nonlocal not or pass raise return try while with yield True False print input range len self'),
  tpl:'def main():\n    pass  # write your code here\n\n\nif __name__ == \"__main__\":\n    main()\n',run:s=>[PY(),['-u',s]]},
 java:{name:'Java',ext:'java',line:'//',block:true,special:'java',kw:kw('abstract boolean break byte case catch char class continue default do double else enum extends final finally float for if implements import instanceof int interface long new package private protected public return short static super switch this throw throws try void while true false null String System out println Scanner'),
  tpl:'import java.util.Scanner;\n\npublic class Main {\n    public static void main(String[] args) {\n        Scanner sc = new Scanner(System.in);\n        \n    }\n}\n'},
 javascript:{name:'JavaScript',ext:'js',line:'//',block:true,kw:kw('async await break case catch class const continue default delete do else export extends finally for function if import in instanceof let new of return static super switch this throw try typeof var void while yield true false null undefined console require'),
  tpl:'const readline = require(\"readline\");\nconst rl = readline.createInterface({ input: process.stdin, output: process.stdout });\n\nfunction main() {\n    \n    rl.close();\n}\n\nmain();\n',run:s=>['node',[s]]},
 go:{name:'Go',ext:'go',line:'//',block:true,kw:kw('break case chan const continue default defer else fallthrough for func go goto if import interface map package range return select struct switch type var true false nil fmt'),
  tpl:'package main\n\nimport "fmt"\n\nfunc main() {\n    fmt.Print()\n}\n',run:s=>['go',['run',s]]},
 rust:{name:'Rust',ext:'rs',line:'//',block:true,kw:kw('as break const continue crate else enum extern false fn for if impl in let loop match mod move mut pub ref return self Self static struct super trait true type unsafe use where while println'),
  tpl:'use std::io;\n\nfn main() {\n    \n}\n',compile:(s,e)=>['rustc',[s,'-o',e]],run:(s,e)=>[e,[]]},
 php:{name:'PHP',ext:'php',line:'//',block:true,kw:kw('abstract and array as break case catch class const continue default do echo else elseif extends false final for foreach function global if implements include interface new null or private protected public require return static switch this throw true try use var while'),
  tpl:'<?php\n\nfunction main() {\n    \n}\n\nmain();\n',run:s=>['php',[s]]},
 ruby:{name:'Ruby',ext:'rb',line:'#',block:false,kw:kw('alias and begin break case class def defined do else elsif end ensure false for if in module next nil not or redo rescue retry return self super then true undef unless until when while yield puts gets'),
  tpl:'def main\n  \nend\n\nmain\n',run:s=>['ruby',[s]]}
};
module.exports={LANGS,W};
