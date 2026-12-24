
import { chromium } from 'playwright';
import os from 'os';
let fails = 0; const assert = (c, m) => { console.log(c ? 'ok  ' : 'FAIL', m); if (!c) fails++; };
const b = await chromium.launch(); const p = await b.newPage({ viewport: { width: 1000, height: 1000 } });
const errs = []; p.on('pageerror', e => errs.push(e.message));
await p.goto(new URL('../index.html', import.meta.url).href); await p.waitForTimeout(800);
await p.click('[data-mode=brain]');
assert(await p.isVisible('#brainPick'), 'Brain opens topic picker');
assert(await p.isDisabled('#tbl'), 'table picker off for Climb');
await p.click('[data-topic=times]'); await p.selectOption('#tbl', '7');
await p.screenshot({ path: os.tmpdir() + '/v3-pick.png' });
await p.click('#brainGo'); await p.evaluate(() => { __snakeState().wait = 0; __snakeState().snakes[0].ghost = 1e12; }); await p.waitForTimeout(100);
// every question in 7-times mode uses 7
let ok = true;
for (let i = 0; i < 40; i++) {
  const q = await p.evaluate(() => { const S = __snakeState(); S.items = S.items.filter(i => i.type !== 'ans'); S.q = null; return null; });
  await p.waitForTimeout(260);
  const t = await p.evaluate(() => __snakeState().q && __snakeState().q.text);
  if (!t || !/\b7\b/.test(t) || !t.includes('×')) { ok = false; console.log('bad', t); break; }
}
assert(ok, '7 times table: every question uses ×7');
assert(/7 times table/.test(await p.textContent('#lblM')), 'HUD shows topic: ' + await p.textContent('#lblM'));
// generator checks across topics, run in page
// force game over and try a rude initial
await p.evaluate(() => { const S = __snakeState(); S.snakes[0].ghost = 0; S.snakes[0].score = 50; S.snakes[0].body[0] = { x: -5, y: 0, w: 0 }; });
await p.evaluate(() => { const S = __snakeState(); S.snakes[0].dir = { x: -1, y: 0 }; S.snakes[0].body = [{ x: 0, y: 5, w: 0 }, { x: 1, y: 5, w: 0 }, { x: 2, y: 5, w: 0 }]; S.snakes[0].q = []; S.wait = 0; });
await p.waitForTimeout(1600);
assert(await p.isVisible('#nameForm'), 'initials box shows after a high score');
await p.fill('#nm', 'ass'); await p.click('#nameForm .go');
const top = await p.textContent('#scores');
assert(/\?\?\?/.test(top) && !/ASS/.test(top), 'rude initials replaced: ' + top);
const key = await p.evaluate(() => Object.keys(JSON.parse(localStorage.getItem('snakeRush.v1')).best));
assert(key.includes('brain-times7'), 'brain best saved per topic: ' + key);
assert(errs.length === 0, 'no page errors ' + errs.join(' | '));
await b.close(); console.log(fails ? fails + ' FAILED' : 'ALL PASSED');
