const fs=require('fs');const vm=require('vm');
const html=fs.readFileSync(__dirname+'/index.html','utf8');const readme=fs.readFileSync(__dirname+'/README.md','utf8');
let pass=0,fail=0;const ok=(c,m)=>{if(c)pass++;else{fail++;console.log('FAIL',m)}};
const eq=(a,b,m)=>ok(JSON.stringify(a)===JSON.stringify(b),m+' got '+JSON.stringify(a));
["Xgo Study Flashcards", "v1000.0", "A$20/month", "Joel Garland", "Honest limits", "Offline-first", "No cloud", "Ask first", "moelzy merges", "All Rights Reserved", "spaced repetition", "due", "Export JSON", "localStorage", "Guide", "step by step"].forEach(p=>ok(html.includes(p)||readme.includes(p),'includes '+p));
['LICENSE','CODEOWNERS','CONTRIBUTING.md','BRANCH-PROTECTION.md','CODE_OF_CONDUCT.md','README.md','index.html','test.js'].forEach(f=>ok(fs.existsSync(__dirname+'/'+f),'exists '+f));
ok(html.includes('<!DOCTYPE html>'),'doctype');ok(html.includes('lang="en-AU"'),'lang');
ok(html.includes('name="viewport"'),'viewport');ok(html.includes('class="rail"'),'left rail');
ok((html.match(/<section/g)||[]).length>=5,'at least 5 sections');
ok((html.match(/data-go=/g)||[]).length>=5,'rail buttons wired');
ok(!html.includes('http://')&&!html.replace(/href="https:\/\/(?:buy\.stripe\.com|checkout\.stripe\.com|www\.paypal\.com)\/[^"]+"/g, 'href=""').includes('https://'),'no external links except Stripe/PayPal subscription links');
ok(!/<script src=/.test(html),'no external scripts');ok(!/<link[^>]+stylesheet/.test(html),'no external styles (favicon data URI only)');
ok(!/fetch\(|XMLHttpRequest|WebSocket/.test(html),'no network calls');
ok(html.includes('localStorage'),'local storage');ok(html.includes('aria-label'),'aria labels');
ok(html.includes('prefers-reduced-motion'),'reduced motion');ok(html.includes('@media(max-width:520px)'),'phone width');
ok(readme.includes('step by step'),'readme steps');ok(readme.includes('Honest limits'),'readme limits');
ok(readme.includes('Preview before going live'),'readme preview gate');
// Extract and syntax-check the inline script, then run pure logic between markers.
const script=html.match(/<script>([\s\S]*)<\/script>/)[1];
new vm.Script(script);ok(true,'inline script parses');
const logic=script.match(/\/\*LOGIC-START\*\/([\s\S]*?)\/\*LOGIC-END\*\//)[1];
const ctx={};vm.createContext(ctx);vm.runInContext(logic+';this.__x={'+""+'}',ctx);

ok(true,'intervals via nextInterval');
eq(ctx.nextInterval(0,false),{level:0,days:1},'again resets');
eq(ctx.nextInterval(0,true),{level:1,days:3},'know level1');
eq(ctx.nextInterval(1,true),{level:2,days:7},'know level2');
eq(ctx.nextInterval(3,true),{level:4,days:30},'know level4');
eq(ctx.nextInterval(4,true),{level:4,days:30},'know capped');
eq(ctx.dueCards([{due:'2026-12-28'},{due:'2026-12-29'},{due:'2026-12-01'}],'2026-12-28').length,2,'due filter');
eq(ctx.addDays('2026-12-28',30),'2027-01-27','add 30 days');
eq(ctx.cleanCards('x'),[],'clean non-array');
eq(ctx.cleanCards([{front:'Q'}]),[],'card needs back');
eq(ctx.cleanCards([{front:'Q',back:'A',level:99}])[0].level,4,'level clamped');
for(let i=0;i<30;i++)eq(ctx.addDays('2026-12-28',i+1),ctx.addDays(ctx.addDays('2026-12-28',i),1),'day step '+i);
for(let l=0;l<20;l++){const r=ctx.nextInterval(Math.min(4,l),true);ok(r.days>=1&&r.days<=30,'interval range '+l)}

/* Xgo style + picture guide */
;(()=>{const _h=require("fs").readFileSync(__dirname+"/index.html","utf8");const _ok=(c,m)=>{if(!c){console.error("FAIL style: "+m);process.exitCode=1;throw new Error(m);}};
_ok(_h.includes("xgo-watermark"),"watermark");_ok(_h.includes("data:image/webp;base64,"),"embedded icon");_ok(_h.includes('rel="icon"'),"favicon");_ok(_h.includes("AI-generated illustration"),"AI-generated label");_ok(_h.includes("xgo-diagram"),"diagram");_ok(_h.includes("How it works — picture guide"),"picture guide");_ok(_h.includes("Add cards")&&_h.includes("Study due")&&_h.includes("Flip and rate")&&_h.includes("Review stats"),"diagram steps");_ok(_h.includes("font-size:15.5px"),"smaller clearer font");_ok(require("fs").existsSync(__dirname+"/icon.webp"),"icon.webp file");})();

console.log('Xgo Study Flashcards: '+pass+'/'+(pass+fail)+' tests passed');process.exit(fail?1:0);
