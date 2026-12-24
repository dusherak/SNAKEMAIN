
import { chromium } from 'playwright';
import os from 'os';
let fails = 0; const assert = (c, m) => { console.log(c ? 'ok  ' : 'FAIL', m); if (!c) fails++; };
const url = new URL('../index.html', import.meta.url).href;
const out = os.tmpdir() + '/';
const b = await chromium.launch();
const ctxB = await b.newContext({ viewport: { width: 1000, height: 1000 } });
const p = await ctxB.newPage();
const errs = []; p.on('pageerror', e => errs.push(e.message));
// old save from v1: 20 fruit, no xp -> should become level 2 with Tiger unlocked; streak from yesterday
const y = new Date(); y.setDate(y.getDate() - 1); const yd = y.getFullYear() * 10000 + (y.getMonth() + 1) * 100 + y.getDate();
await p.addInitScript(([yd]) => { if (!sessionStorage.seeded) { localStorage.setItem('snakeRush.v1', JSON.stringify({ best: { classic: [{ n: 'OLD', s: 9 }] }, fruit: 20, skin: 1, muted: true, name: 'ROM', lastDay: yd, streak: 2 })); sessionStorage.seeded = 1; } }, [yd]);
await p.goto(url); await p.waitForTimeout(4000);
const S = f => p.evaluate(f);
assert((await p.textContent('#plLvl')) === 'Level 2', 'old save migrated to level 2: ' + await p.textContent('#plLvl'));
assert(await p.isEnabled('[data-skin="1"]') && !(await p.isEnabled('[data-skin="2"]')), 'Tiger unlocked, Ocean locked');
assert((await p.$$('#missions li')).length === 3, '3 daily missions listed');
const demo = await S(() => { const s = __snakeState(); return { mode: s.mode, demo: s.demo, len: s.snakes[0].body.length, worlds: new Set(s.items.map(i => i.w)).size }; });
assert(demo.demo && demo.mode === 'rift' && demo.len > 4 && demo.worlds === 2, 'demo plays rift and eats: ' + JSON.stringify(demo));
await p.screenshot({ path: out + 'v2-menu.png', fullPage: true });

// ---- Rift ----
await p.click('[data-mode=rift]'); await p.waitForTimeout(100);
assert(await S(() => JSON.parse(localStorage.getItem('snakeRush.v1')).streak) === 3, 'streak went 2 -> 3');
await S(() => { const s = __snakeState(); s.wait = 0; s.walls = [new Set(), new Set()]; s.items = []; });
await p.keyboard.press('Shift'); await p.waitForTimeout(250);
let r = await S(() => { const s = __snakeState().snakes[0]; return { w: s.w, ch: s.charges, ws: s.body.map(b => b.w).join('') }; });
assert(r.w === 1 && r.ch === 2 && r.ws.startsWith('1') && r.ws.endsWith('0'), 'Shift jumps to Shadow, uses a charge, body spans worlds: ' + JSON.stringify(r));
await p.screenshot({ path: out + 'v2-rift.png' });
// cross own tail: put the whole snake in world 0 in a hook so the next cell is its own body, then phase
await S(() => { const S_ = __snakeState(), s = S_.snakes[0]; s.w = 0; s.body = [{ x: 10, y: 10, w: 0 }, { x: 10, y: 11, w: 0 }, { x: 11, y: 11, w: 0 }, { x: 12, y: 11, w: 0 }, { x: 12, y: 10, w: 0 }, { x: 11, y: 9, w: 0 }, { x: 12, y: 9, w: 0 }]; s.q = []; s.prev = null; s.dir = { x: 1, y: 0 }; s.body.splice(5, 0, { x: 11, y: 10, w: 0 }); s.charges = 3; s.phase = true; S_.acc = 0; });
await p.waitForTimeout(300);
r = await S(() => { const S_ = __snakeState(), s = S_.snakes[0]; return { alive: s.alive, state: S_.state, w: s.w }; });
assert(r.alive && r.state === 'play' && r.w === 1, 'phasing lets you pass over your own body: ' + JSON.stringify(r));
// shadow fruit scores double
await S(() => { const S_ = __snakeState(), s = S_.snakes[0], h = s.body[0]; s.combo = 1; s.lastEat = -1e9; S_.items = [{ type: 'apple', x: h.x + s.dir.x, y: h.y + s.dir.y, w: s.w, born: S_.time }]; s.score = 0; });
await p.waitForTimeout(220);
r = await S(() => __snakeState().snakes[0].score);
assert(r === 2, 'shadow apple worth 2: ' + r);
// no energy -> refused
await S(() => { const s = __snakeState().snakes[0]; s.charges = 0; s.phase = false; });
await p.keyboard.press('e'); r = await S(() => __snakeState().snakes[0].phase);
assert(r === false, 'no rift energy: jump refused');
// phase into a wall in the other world = crash
await S(() => { const S_ = __snakeState(), s = S_.snakes[0], h = s.body[0]; s.charges = 1; s.shield = false; s.ghost = 0; const nx = h.x + s.dir.x, ny = h.y + s.dir.y, w = 1 - s.w; S_.walls[w] = new Set([w * 432 + ny * 24 + nx]); s.phase = true; });
await p.waitForTimeout(1200);
r = await S(() => __snakeState().state);
assert(r === 'over', 'jumping into a Shadow wall crashes');
await p.waitForTimeout(800);
assert(await p.isVisible('#over') && /XP/.test(await p.textContent('#ovXpTxt')), 'game over shows XP gained: ' + await p.textContent('#ovXpTxt'));
await p.screenshot({ path: out + 'v2-over.png' });
await p.keyboard.press('Escape'); // leave initials box alone
await p.evaluate(() => document.activeElement.blur());
await p.keyboard.press('r'); await p.waitForTimeout(100);
r = await S(() => __snakeState().state);
assert(r === 'play', 'R restarts instantly');

// ---- Brain ----
await S(() => document.querySelector('#quit1').click()).catch(() => {});
await S(() => { const s = __snakeState(); s.state = 'over'; document.querySelector('#quit2').click(); });
await p.waitForTimeout(200);
await p.click('[data-mode=brain]'); await p.click('[data-topic=auto]'); await p.click('#brainGo'); await S(() => { __snakeState().wait = 0; });
r = await S(() => { const s = __snakeState(); return { q: s.q, n: s.items.filter(i => i.type === 'ans').map(i => i.v) }; });
assert(r.n.length === 3 && r.n.includes(r.q.ans) && new Set(r.n).size === 3, 'brain spawns 3 distinct answers incl. right one: ' + JSON.stringify(r));
await S(() => { const S_ = __snakeState(), s = S_.snakes[0], h = s.body[0], it = S_.items.find(i => i.v === S_.q.ans); it.x = h.x + 1; it.y = h.y; S_.acc = 0; });
await p.waitForTimeout(220);
r = await S(() => { const S_ = __snakeState(); return { score: S_.snakes[0].score, right: S_.right, q: S_.q.text }; });
assert(r.score === 5 && r.right === 1, 'right answer +5: ' + JSON.stringify(r));
await p.screenshot({ path: out + 'v2-brain.png' });
await S(() => { const S_ = __snakeState(), s = S_.snakes[0], h = s.body[0], it = S_.items.find(i => i.v !== S_.q.ans); s.body.push({ ...s.body.at(-1) }, { ...s.body.at(-1) }, { ...s.body.at(-1) }); it.x = h.x + 1; it.y = h.y; S_.acc = 0; S_.wrongLen = s.body.length; });
await p.waitForTimeout(220);
r = await S(() => { const S_ = __snakeState(); return { len: S_.snakes[0].body.length, was: S_.wrongLen, alive: S_.snakes[0].alive }; });
assert(r.len <= r.was - 2 && r.alive, 'wrong answer shrinks snake: ' + JSON.stringify(r));

// ---- Missions + XP ----
const m = await S(() => { const s = JSON.parse(localStorage.getItem('snakeRush.v1')); return s.ms; });
assert(m && m.list.length === 3, 'missions saved for today');
// ---- other modes still run ----
for (const mode of ['classic', 'maze', 'zen', 'duel', 'daily']) {
  await S(() => { const s = __snakeState(); s.state = 'over'; document.querySelector('#quit2').click(); });
  await p.waitForTimeout(150);
  await p.click(`[data-mode=${mode}]`); await p.waitForTimeout(1600);
  const st = await S(() => { const s = __snakeState(); return s.state + ':' + s.snakes.length; });
  assert(st.startsWith('play') || st.startsWith('over'), mode + ' runs: ' + st);
}
// phone
const mp = await b.newPage({ viewport: { width: 375, height: 800 }, hasTouch: true, isMobile: true });
mp.on('pageerror', e => errs.push(e.message));
await mp.goto(url); await mp.waitForTimeout(1500);
assert(await mp.evaluate(() => document.documentElement.scrollWidth) <= 375, 'no sideways scroll on phone');
await mp.click('[data-mode=rift]'); await mp.waitForTimeout(1400);
await mp.tap('#board'); await mp.waitForTimeout(250);
assert(await mp.evaluate(() => __snakeState().snakes[0].w) === 1, 'tap on board jumps worlds on touch');
await mp.screenshot({ path: out + 'v2-phone.png', fullPage: true });
assert(errs.length === 0, 'no page errors ' + errs.join(' | '));
await b.close();
console.log(fails ? fails + ' FAILED' : 'ALL PASSED');
