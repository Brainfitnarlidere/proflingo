global.window={};require(process.cwd()+'/js/content.js');
const C=window.CHAPTER_DATA;for(let n=1;n<=60;n++){const c=C[n];if(!c){console.log(n,'-');continue;}if(c.isReview){console.log(n,'REVIEW');continue;}
const it=c.items||{};console.log(n+': '+Object.values(it).map(v=>v.word+(v.sentence&&v.sentence!==v.word?' | '+v.sentence:'')).join(' ; '));}
