// The four main stories and the side stories (docs/proposals/FOUR_AND_SIDE.md), in the running game: node scripts/story_checks.cjs [url] [picdir]
// What must stay true: the main threads wake by chapter, a high throw ends nothing, each ending opens without any side story, and a side
// story played to its end changes nothing at the Table. (That nothing is tied on paper: npm run workshop:story.)
const { chromium } = require('playwright'); const URL = process.argv[2] || 'http://127.0.0.1:5173', PIC = process.argv[3]; let bad = 0;
const rec = (ok, t, x = '') => { if (!ok) bad++; console.log(`${ok ? 'PASS' : 'FAIL'}  ${t}  ${ok ? '' : JSON.stringify(x)}`); };
(async () => {
  const b = await chromium.launch({ executablePath: '/opt/pw-browsers/chromium', args: ['--no-sandbox', '--use-gl=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'] });
  const p = await b.newPage({ viewport: { width: 1100, height: 700 }, deviceScaleFactor: PIC ? 2 : 1 }), errs = []; p.on('pageerror', (e) => errs.push(e.message));
  const snap = async (n) => { if (PIC) await p.screenshot({ path: `${PIC}/${n}.png` }); };
  await p.goto(`${URL}/?autostart=1&fresh=1&shot=1&nomate=1&time=0.42`); await p.waitForFunction(() => window.__game && __game.world.islands.has('0,-1'), null, { timeout: 60000 });
  await p.evaluate(async () => {
    const W = window, I = (f) => import(`/src/${f}`); W.G = __game; W.st = G.state; [W.T, W.C, W.K, W.ST, W.SL, W.R, W.L, W.SE, W.CH, W.RT] = await Promise.all(['table.js', 'clues.js', 'systems/conduct.js', 'stories.js', 'systems/sidelog.js', 'systems/raiders.js', 'harbourlife.js', 'seats.js', 'systems/charter.js', 'core/runtime.js'].map(I));
    W.th = RT.G.threads; W.toGoal = (id) => { while (G.objectives.current && G.objectives.current.id !== id) G.logbook.d.skipGoal(); }; W.opts = () => T.tableOptions(st).map((o) => o.id);
  });
  const E = (f, a) => p.evaluate(f, a);
  let r = await E(() => { const on = () => ['bell', 'coin', 'colour', 'hollow', 'music', 'house', 'captain'].filter((t) => th.awake(t)).join(); const o = [on()]; toGoal('writes'); o.push(on()); toGoal('left'); o.push(on()); toGoal('street'); o.push(on()); return o; });
  rec(!r[0] && !r[1] && r[2] === 'bell,music,captain' && r[3] === 'bell,colour,music,captain', 'the four main threads wake with chapters V and VI, the other three never', r);
  r = await E(() => { toGoal('table'); st.hut = st.hut || { rolls: [], wins: 0, fails: 0, lastDay: -1, visits: 0 }; if (!st.hut.rolls.length) st.hut.rolls.push({ n: 12, day: 0 }); st.story.seen = {}; const o = [C.tableOpen(st), opts().join()]; for (const c of ['CL-K-a', 'CL-R1-a']) st.story.seen[c] = 1; o.push(opts().join()); st.story.seen['CL-F1-a'] = 1; o.push(opts().join()); return [...o, SE.PEOPLE.length]; });
  rec(r[0] && r[1] === 'throw,mara' && r[2].includes('sit') && r[3].includes('tune'), 'with no side story at all: the throw, the seat and the tune open at the Table', r);
  r = await E(() => { const o = []; st.story.seats = {}; SE.SEAT_IDS.forEach((id, i) => { if (i === 5) o.push(opts().includes('errand')); st.story.seats[id] = { step: 3 }; }); o.push(opts().includes('errand')); st.story.seats = {}; return o; });
  rec(!r[0] && r[1], 'the last errand opens with the sixth of the six, and needs no side story', r);
  // a high throw: nothing ends
  await E(() => { window.W0 = Math.random; Math.random = () => 0.69; G.openTable ? G.openTable(true) : RT.G.openTable(true); });
  const go = async (re) => { for (let i = 0; i < 8; i++) { const t = await E(() => [...document.querySelectorAll('#cardChoices button')].map((x) => x.innerText)); const k = t.findIndex((x) => re.test(x)); if (k >= 0) { await E((n) => document.querySelectorAll('#cardChoices button')[n].click(), k); return true; } await E(() => { const q = document.querySelector('#cardChoices button'); if (q) q.click(); }); await p.waitForTimeout(300); } return false; };
  await p.waitForTimeout(400); const thrown = await go(/Throw the die/); await p.waitForTimeout(500); await snap('table_high');
  r = await E(() => ({ out: document.getElementById('cardOut').textContent, end: st.story.ending || null, opt: opts() })); rec(thrown && !r.end && /Your chair stays/.test(r.out) && !r.opt.includes('throw'), 'a high throw is written down and ends nothing; no second throw that day', r);
  await E(() => { document.getElementById('cardDone').click(); }); await p.waitForTimeout(500);
  r = await E(() => { const o = { modal: RT.rt.modal, ending: document.getElementById('ending').classList.contains('show'), open: C.tableOpen(st) && !st.story.ending }; st.dayN++; o.again = opts().includes('throw'); return o; }); rec(!r.modal && !r.ending && r.open && r.again, 'you sail on, and tomorrow the die is there again', r);
  // walking away
  await E(() => RT.G.openTable(true)); await p.waitForTimeout(400); await E(() => document.getElementById('cardDone').click()); await p.waitForTimeout(400); r = await E(() => [st.story.ending || null, st.story.unseen || null]); rec(!r[0] && !r[1], 'going back to the boat ends nothing', r);
  // the side stories, each to its end: the Table does not notice
  r = await E(() => {
    const page = () => JSON.stringify([K.reading(st), K.conductWeight(st), C.levels(st), T.bookWeight(st), opts()]), a = page(); const before = SL.sideStories().length;
    st.story.fogh = { given: 0, food: 30, hands: ['A', 'B', 'C'], met: true, gone: false, goneAt: null, note: false, beats: {}, warned: false, works: { quay: 1, glass: 1, bell: 1 } };
    st.story.crews = { beggars: { met: 3, beat: 3, helped: 3, day: 0 }, wolves: { met: 1, beat: 1, day: 0 } };
    const L = L0(); L.arcs['0,-1'] = { arc: 'bakers', step: 4, day: 1, done: true, homeName: 'Tama', partnerName: 'X', partner: '-2,-1' };
    const good = page(); st.story.fogh.gone = true; st.story.crews.beggars = { met: 2, refused: 2, day: 0 }; const ill = page(); st.story.fogh.gone = false; st.story.crews.beggars = { met: 3, beat: 3, helped: 3, day: 0 };
    return { same: a === good && a === ill, before, now: SL.sideStories().map((s) => [s.id, s.done]) };
    function L0() { return (st.life = st.life || { arcs: {}, ate: {}, played: {}, frags: [], fragAt: {}, news: [], told: {}, keep: [], meal: null }); }
  }); rec(r.same && r.before === 0 && r.now.length === 3, 'side stories done well or badly change nothing at the Table, and are listed only once met', r);
  await E(() => { G.closeModal(true); G.openModal('chart'); G.logbook.open('orders'); }); await p.waitForTimeout(400); await snap('orders'); const ord = await E(() => document.querySelector('#chart').innerText); await E(() => G.logbook.open('book')); await p.waitForTimeout(400); await snap('book'); const bk = await E(() => document.querySelector('#chart').innerText);
  if (PIC) { await E(() => { const q = [...document.querySelectorAll('#logBody h3')].find((x) => /Other people/.test(x.textContent)), n = document.getElementById('pgNext'); for (let i = 0; i < 8 && q && n && (q.getBoundingClientRect().left > innerWidth || q.getBoundingClientRect().left < 0); i++) n.click(); }); await p.waitForTimeout(400); await snap('book_side'); }
  rec(/The voyage/i.test(ord) && /Other people/i.test(ord) && /Red Widow/.test(ord) && !/Haven Hesk/.test(ord) && /Haven Hesk/.test(bk) && /Two names/.test(bk), 'the log keeps the voyage and other people\'s business apart', [ord.slice(0, 400), bk.slice(0, 400)]);
  r = await E(() => { const crown = [...G.world.islands.values()].map((i) => i.desc).find((d) => d.type === 'harbour') || {}; return [CH.charterRows({ ...crown, region: 'crown', fogHaven: false }), L.fragmentAt(st, crown, true), ['edge', 'ghosts', 'diver', 'toll', 'quiet'].some(ST.storyOn)]; }); rec(r[0] === '' && r[1] === null && !r[2], 'what is off does not come up', r);
  // a low throw is still the end
  await E(() => { G.closeModal(true); Math.random = () => 0.02; RT.G.openTable(true); }); await p.waitForTimeout(400); await go(/Throw the die/); await p.waitForTimeout(400); await E(() => { document.getElementById('cardDone').click(); Math.random = W0; }); await p.waitForTimeout(500);
  r = await E(() => st.story.ending); rec(r && r.id === 'rises', 'a low throw is She Rises', r);
  rec(!errs.length, 'no console errors', errs.slice(0, 3)); await b.close(); console.log(bad ? `${bad} FAILED` : 'PASSED'); process.exit(bad ? 1 : 0);
})();
