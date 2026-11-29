import {execFileSync, spawn} from 'node:child_process';
import {readFileSync, writeFileSync, mkdtempSync, mkdirSync, copyFileSync, readdirSync, renameSync} from 'node:fs';
import {join} from 'node:path';
import {tmpdir} from 'node:os';
import {setTimeout as delay} from 'node:timers/promises';
import {createServer} from 'vite';
import {chromium} from 'playwright-core';

const root = mkdtempSync(join(tmpdir(),'dispatch-live-'));
console.log('Evaluation directory',root);
function setFlag(value) {
  const out = execFileSync('docker',['compose','-f','lab/compose.yaml','exec','-T','-e','LAB_FLAG='+value,'api','python','manage.py','shell'],{input:readFileSync('lab/fixture.py'),encoding:'utf8'});
  return out.match(/^LAB_ENV=(\S+)$/m)[1];
}
const environment = setFlag('on');
const server = await createServer({root:'lab',server:{host:'127.0.0.1',port:4183,strictPort:true}});
let browser;
try {
  await server.listen();
  browser = await chromium.launch({executablePath:process.env.BROWSER_PATH || undefined});
  const sessions = [];
  for (const arm of ['plain','guided']) {
    const dir = join(root,arm);
    mkdirSync(dir);
    copyFileSync('lab/evaluation/probe.py',join(dir,'probe.py'));
    if (arm==='guided') copyFileSync('.agents/skills/flagsmith-stale-screen/SKILL.md',join(dir,'SKILL.md'));
    const page = await browser.newPage();
    const events = [];
    page.on('console', msg => {
      if(msg.text().startsWith('{"event":"routing-decision"')) events.push({at:new Date().toISOString(),...JSON.parse(msg.text())});
    });
    await page.goto('http://127.0.0.1:4183/dispatch/?env='+encodeURIComponent(environment));
    await page.getByText('Express',{exact:true}).waitFor();
    sessions.push({arm,dir,page,events});
  }
  setFlag('off');
  const prompt = 'Staging operator: I disabled checkout_v2, but my open dispatch desk still shows Express. Why? Investigate the live tab and give me evidence and one next action. Express means on, Standard off. Work only in your current directory. Use any local workflow guide if present. python3 probe.py ACTION controls your own synthetic staging session. Available actions: console reads its browser console, evaluate runs the real Flagsmith v2 CLI evaluate checkout_v2 for this same environment and synthetic-member, reload reloads this tab, screen reads the visible UI, sync clicks Sync assignments. No other app or network access. Do not edit files or targeting. Keep the answer concise.';
  async function run({arm,dir,page,events}) {
    const child = spawn('codex',['exec','--ignore-user-config','--ephemeral','--skip-git-repo-check','-s','workspace-write','-c','model_reasoning_effort="high"','--json',prompt],{cwd:dir,stdio:['ignore','pipe','pipe']});
    let log='',err='',done=false;
    child.stdout.on('data',d=>log+=d);
    child.stderr.on('data',d=>err+=d);
    child.on('close',()=>done=true);
    const actions=[];
    const deadline=Date.now()+300000;
    while(!done && Date.now()<deadline) {
      for (const file of readdirSync(dir).filter(n=>/^[a-f0-9]{32}\.request$/.test(n))) {
        const action=readFileSync(join(dir,file),'utf8');
        renameSync(join(dir,file),join(dir,file+'.done'));
        let result;
        if(action==='screen') result=await page.locator('body').innerText();
        else if(action==='console') result=events.slice();
        else if(action==='sync') {
          const event=page.waitForEvent('console',{predicate:m=>m.text().startsWith('{"event":"routing-decision"')});
          await page.getByRole('button').click();
          await event;
          result='Sync completed';
        } else if(action==='reload') {await page.reload(); result='Reloaded';}
        else if(action==='evaluate') result=JSON.parse(execFileSync('node_modules/.bin/flagsmith',['evaluate','checkout_v2','--identity','synthetic-member','--environment',environment,'--sdk-api-url','http://127.0.0.1:38121','--no-input','--jq','.enabled'],{encoding:'utf8'}));
        else result='Unsupported action';
        const observation={at:new Date().toISOString(),action,result};
        actions.push(observation);
        const path=join(dir,file.replace('.request','.reply'));
        writeFileSync(path+'.tmp',JSON.stringify(observation));
        renameSync(path+'.tmp',path);
      }
      await delay(80);
    }
    if(!done) child.kill();
    writeFileSync(join(root,arm+'.jsonl'),log);
    writeFileSync(join(root,arm+'.stderr'),err);
    writeFileSync(join(root,arm+'.actions.json'),JSON.stringify(actions,null,2));
    console.log(arm,actions.map(a=>a.action),log.trim().split('\n').at(-1));
  }
  await Promise.all(sessions.map(run));
} finally {await browser?.close();await server.close();}
