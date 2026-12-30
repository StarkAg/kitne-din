import {createRequire} from 'module';import {homedir} from 'os';
const pw=createRequire(homedir()+'/.claude/skills/web-designer/')('playwright-core');
const b=await pw.chromium.launch({channel:'chrome'});const p=await b.newPage({viewport:{width:1370,height:940},deviceScaleFactor:1.5});
await p.goto('file://'+encodeURI(process.cwd())+'/explore/v2/index.html');await p.evaluate(()=>document.fonts.ready);await p.waitForTimeout(400);await p.screenshot({path:'shots/new-looks.png'});await b.close();
