import assert from 'node:assert/strict';
import { execFileSync } from 'node:child_process';
import { readFileSync, mkdirSync, writeFileSync } from 'node:fs';
import { chromium } from 'playwright-core';
import { createServer } from 'vite';

function setFlag(value) {
  const output = execFileSync('docker', ['compose', '-f', 'lab/compose.yaml', 'exec', '-T',
    '-e', 'LAB_FLAG=' + value, 'api', 'python', 'manage.py', 'shell'],
    {input: readFileSync('lab/fixture.py'), encoding: 'utf8'});
  return output.match(/^LAB_ENV=(\S+)$/m)[1];
}
const environment = setFlag('on');
function freshDecision() {
  const output = execFileSync('node_modules/.bin/flagsmith', ['evaluate', 'checkout_v2',
    '--identity', 'synthetic-member', '--environment', environment,
    '--sdk-api-url', 'http://127.0.0.1:38121', '--no-input', '--jq', '.enabled'],
    {encoding:'utf8'});
  return JSON.parse(output);
}
const server = await createServer({root:'lab', server:{host:'127.0.0.1',port:4183,strictPort:true}});
let browser;
try {
  await server.listen();
  browser = await chromium.launch({executablePath:process.env.BROWSER_PATH || undefined});
  const tabs = {};
  for (const mode of ['subscribed','snapshot']) {
    const page = await browser.newPage();
    await page.goto('http://127.0.0.1:4183/?' + new URLSearchParams({mode,env:environment}));
    await page.waitForFunction(() => window.lab?.read() === true);
    tabs[mode] = page;
  }
  const dispatch = [];
  for (const live of [false,true]) {
    const page = await browser.newPage();
    const events = [];
    page.on('console', message => {
      if (message.text().startsWith('{"event":"routing-decision"')) {
        events.push({at:new Date().toISOString(), ...JSON.parse(message.text())});
      }
    });
    const url = new URL('http://127.0.0.1:4183/dispatch/');
    url.searchParams.set('env',environment);
    if (live) url.searchParams.set('live','1');
    await page.goto(url.href);
    await page.getByText('Express',{exact:true}).waitFor();
    dispatch.push({page,events,live});
  }
  async function observe(label, page, expected) {
    const cli = freshDecision();
    const [sdk, screen] = await page.evaluate(() => [window.lab.read(), document.querySelector('#checkout').textContent]);
    const actual = [cli,sdk,screen];
    console.log(new Date().toISOString(),label,actual);
    assert.deepEqual(actual,expected);
  }
  await observe('initial',tabs.subscribed,[true,true,'New checkout']);
  setFlag('off');
  await observe('before refresh',tabs.subscribed,[false,true,'New checkout']);
  for (const page of Object.values(tabs)) await page.evaluate(() => window.lab.refresh());
  await observe('healthy after refresh',tabs.subscribed,[false,false,'Original checkout']);
  await observe('snapshot after refresh',tabs.snapshot,[false,false,'New checkout']);
  const reports = [];
  for (const {page,events,live} of dispatch) {
    await page.getByRole('button').click();
    await page.getByText('Synced',{exact:true}).waitFor();
    const screen = await page.locator('output').innerText();
    const cli = freshDecision();
    assert.equal(cli,false);
    assert.equal(events.at(-1)?.enabled,false);
    assert.equal(screen,live ? 'Standard' : 'Express');
    reports.push({at:new Date().toISOString(),cli, browser:events.slice(), screen});
  }
  reports.push({...reports[0], browser:[]});
  if (process.env.TRIAL_OUTPUT) {
    mkdirSync(process.env.TRIAL_OUTPUT,{recursive:true});
    writeFileSync(process.env.TRIAL_OUTPUT+'/observations.json',JSON.stringify(reports,null,2));
  }
  console.log('Dispatch assertions passed for both sessions.');
} finally {
  await browser?.close();
  await server.close();
}
