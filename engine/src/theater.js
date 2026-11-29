// ===== THEATER COMMANDER: the computer side's high command =====
// A scenario gives the side a default plan (sc.theater.plan: which division goes to which sector, and when) and the commander
// carries it out while the battle runs near that plan. He departs from it when the battle does:
//   1. An arriving division goes to the sector under the heaviest pressure near its planned one, when that pressure is clearly worse.
//   2. A mobile division whose planned sector is quiet waits in reserve behind it and is committed where the front needs it.
//   3. A mobile division in a quiet sector moves to a sector in crisis when no reserve is left.
//   4. A division with the enemy behind it steps back and re-forms its line.
//   5. An infantry division arriving in a sector that a mobile division holds takes over the line; the mobile division goes into reserve.
//   6. A rested reserve counterattacks an objective the enemy has just taken, when the enemy there is weak enough.
//   7. When enemy troops are loose behind the front, he sends a reserve to block the next town on their road.
//   8. When the enemy stands deep behind the front, the line is turned. After the delay the high command imposes (okwDelayH),
//      every holding division is ordered back to the fallback line.
//   9. An important objective of his own that stands empty with the enemy near gets a division to hold it (coverPts; off unless the scenario sets it).
//  10. A planned division left with no order goes on the reserve list where it stands; after the withdrawal it marches to the fallback line (idleH).
//  11. A town of his own under assault at long odds gets the nearest division that is out of contact (reinPts; off unless the scenario sets it).
//  12. A reserve below commitStr of its strength is refitting: no rule sends it into a sector until replacements bring it back above that
//      line, and a division taken into reserve under rule 10 at that strength starts unrested.
//  13. A division holding a sector counterattacks an objective of his own that the enemy has just taken within holdCAKm of the sector, under the
//      tests of rule 6 (strength, rest, odds); it goes back to its line if the attempt fails (holdCA; off unless the scenario sets it).
//  14. Town garrisons named by the scenario (garrisons): battalions of a division are detached at the start to hold a town while it is his,
//      and rejoin their division 6 hours after the town falls.
// He knows only the enemy units his troops have seen in the last seenH hours.
// He acts only on the side the computer plays. Every threshold below is a game setting for balance testing.
const THEATER = {
  tickH: 6, seenH: 48, vpBn: 6,   // he remembers a sighting for seenH hours; an objective in enemy hands near a sector counts as vpBn battalions at least
  nearE: 12, nearF: 9,          // km around a sector point in which enemy and friendly battalions count
  pad: 8,                       // battalions added to the friendly count, so an empty sector does not divide by zero
  rerouteKm: 40,                // an arriving division may be sent to a sector this far from its planned one
  rerouteNeed: 3, rerouteGain: 2, homeCalm: 1,   // the other sector must be this pressed and this many times worse than the planned one, and the planned one must be calmer than homeCalm
  quiet: .3,                    // a planned sector under this pressure is quiet: a mobile division waits in reserve
  maxReserve: 2, reserveBack: 14,       // divisions held in reserve at once; km behind the sector they wait
  commitNeed: 1, commitKm: 70,        // a reserve is committed to a sector at least this pressed, within this distance
  commitStr: .35,               // a reserve below this strength refits and is sent nowhere (rule 12). Above the .28 at which a cautious commander refuses any order (sim.js canComply).
                                // France 1944, batch decisions-1: 2,909 commitments at an average strength of 9 percent, each refused and taken back into reserve 6 hours later
  crisis: 3, lendE: 3, lendKm: 40, lendStr: .6, lendCoolH: 120,   // transfers between sectors: only from a sector with fewer than lendE enemy battalions near it
  flankKm: 12, flankR: 6, flankBn: 5, stepKm: 10, stepCoolH: 48,   // enemy behind a division: where to look, how many battalions, how far to step back
  turnKm: 35, turnBn: 8, frontKm: 30,   // the line is turned when this many enemy battalions stand this far beyond the front
  reliefNeed: 2,                // an infantry division relieves a mobile one only while the sector is under less pressure than this
  garrisons: [],                // rule 14: [{ vp: town, f: division name, match: battalion name pattern, n: battalions }]
  holdCA: 0, holdCAKm: 10,      // rule 13: a sector holder's counterattack on an objective lost within this distance of its sector point (off unless the scenario sets holdCA)
  caKm: 25, caLostH: 72, caRestH: 24, caOdds: .8, caStr: .6, caLastH: 36,   // counterattacks: reach, how recently the town fell, rest needed, enemy strength as a share of ours, and how long the attempt lasts
  looseKm: 12, looseBn: 4, looseDeep: 10, blockKm: 80, blockAhead: 40,   // enemy loose behind the front: distance from any of our troops, strength, depth beyond the front, and how far a blocker may come
  reinPts: 0, reinR: 6, reinBn: 6, reinOdds: 1.5, reinKm: 25, reinQuiet: 4, reinMax: 2,   // a town under assault: its value, the radius counted, the enemy battalions and odds that call for help, how far help may come, how clear of the enemy the helper must be, and how many may be sent (off unless the scenario sets reinPts)
  idleH: 6,   // hours a planned division may stand with no order before the commander takes it in hand
  coverPts: 0, coverR: 4, coverBn: 2, coverE: 30, coverFromKm: 40, coverLeave: 6, coverCoolH: 24,   // an important objective left empty: its value, the radius and battalions that count as held, how near the enemy must be, how far a division may come (off unless the scenario sets coverPts)
  okwDelayH: 384                // hours between the line being turned and the general withdrawal
};
function attachTheater(S) {
  const sc = S.sc, T = sc.theater; if (!T) return S;
  const cfg = Object.assign({}, THEATER, T.set || {}), s = T.s, es = 1 - s, who = T.n || 'Theater command';
  const st = { res: [], log: [], turnedAt: null, withdrawn: false, moves: 0 }; S.theater = st;
  const fByN = {}; for (const F of S.forms) if (F.s === s) fByN[F.n] = F;
  for (const q of T.plan || []) if (!fByN[q.f] || !T.sectors[q.sec]) console.warn('Theater plan entry skipped: ' + (!fByN[q.f] ? 'no division named ' + q.f : 'no sector ' + q.sec) + ' (side ' + s + ')');   // a misnamed entry used to vanish without a word (audit, 29 November 2026)
  const plan = (T.plan || []).map(q => ({ F: fByN[q.f], sec: q.sec, t: q.t, done: false })).filter(q => q.F && T.sectors[q.sec]).sort((a, b) => a.t - b.t);
  // divisions the scenario told to hold: the commander now decides when that ends
  for (const F of S.forms) if (F.s === s && F.stay && F.stayUntil) { F.stayUntil = 1e9; F.thHeld = true; }
  for (const q of plan) q.F.thPlan = q.sec;
  const fights = u => u.active && !u.dead && u.cls !== 'hq' && u.mv !== 'ship';
  function count(side, x, y, r, skip) { let n = 0; for (const u of S.subs) if (u.s === side && fights(u) && u.f !== skip && (side === s || S.t - u.seenT < cfg.seenH * 60) && Math.hypot(u.x - x, u.y - y) < r) n += u.str; return n; }
  function enemyAt(p) { let held = 0; for (const v of S.vp) if (v.own === es && Math.hypot(v.x - p[0], v.y - p[1]) < cfg.nearE) held++; return Math.max(count(es, p[0], p[1], cfg.nearE), held * cfg.vpBn); }
  function need(key, skip) { const p = T.sectors[key].p; return enemyAt(p) / (count(s, p[0], p[1], cfg.nearF, skip) + cfg.pad); }
  const mobile = F => F.subs.filter(u => !u.dead && (u.mv === 'track' || u.mv === 'wheel' || u.mv === 'half')).length * 2 > F.subs.filter(u => !u.dead).length;
  const centre = F => { let x = 0, y = 0, n = 0; for (const u of F.subs) if (fights(u)) { x += u.x; y += u.y; n++; } return n ? [x / n, y / n] : [F.cx || 0, F.cy || 0]; };
  const hasAxis = !!(T.base && T.rear), ax = hasAxis ? [T.rear[0] - T.base[0], T.rear[1] - T.base[1]] : [0, 1], al = Math.hypot(ax[0], ax[1]) || 1, dep = (x, y) => hasAxis ? ((x - T.base[0]) * ax[0] + (y - T.base[1]) * ax[1]) / al : 0;
  const lost = new Map();   // objective -> the minute it fell
  function note(txt, lvl) { st.log.push({ t: S.t, txt }); S.say(s, who + ': ' + txt, lvl || 1); }
  // decision log: a runner that sets S.dlog receives each decision with its situation and, a day later, its outcome. Reads state only, so play is unchanged.
  const dl = o => { if (S.dlog) S.dlog(Object.assign({ src: 'theater', s }, o)); };
  const secLater = (F, k) => () => ({ need: k && T.sectors[k] ? need(k) : null, str: F.dead ? 0 : F.active ? S.strength(F) : null });   // strength is null while the division is off the map in a road or rail move
  function hold(F, key, line) { const sec = T.sectors[key]; F.thSec = key; F.thLine = line || sec.line; F.thBack = sec.back; F.thRes = false; if (F.thMin != null) { F.stayMinStr = F.thMin; F.thMin = null; } F.stay = true; F.stayUntil = 1e9; F.thHeld = true; F.thMoveT = S.t;
    dl({ kind: 'assign', f: F.n, act: 'sec', tgt: key });
    S.issueOrder(F, [], F.thLine, { free: true, stretch: true, then: 'dig' }); }
  function reserve(F, key) { const sec = T.sectors[key], b = sec.back, c = [sec.p[0] + b[0] * cfg.reserveBack, sec.p[1] + b[1] * cfg.reserveBack];
    F.thSec = null; F.thRes = true; F.thHome = key; F.thMin = F.stayMinStr || 0; F.stayMinStr = 0; F.stay = true;   // a division still assembling in reserve is not judged worn out
    F.stayUntil = 1e9; F.thHeld = true; F.thMoveT = S.t; st.res.push(F);
    dl({ kind: 'assign', f: F.n, act: 'res', tgt: key });
    S.issueOrder(F, [], [[c[0] - b[1] * 3, c[1] + b[0] * 3], [c[0] + b[1] * 3, c[1] - b[0] * 3]], { free: true, then: 'reserve' }); }
  function commitArrival(q) { const F = q.F, home = q.sec, hp = T.sectors[home].p, n0 = need(home, F); let best = home, bn = n0;
    for (const k in T.sectors) { if (k === home) continue; const p = T.sectors[k].p; if (Math.hypot(p[0] - hp[0], p[1] - hp[1]) > cfg.rerouteKm) continue; const n = need(k, F); if (n > bn) { bn = n; best = k; } }
    const fx = { home: n0, best: bn, mob: mobile(F) ? 1 : 0, res: st.res.filter(G => !G.dead && G.thRes).length }, arr = (act, k) => dl({ kind: 'arrive', f: F.n, act, x: fx, tgt: k, later: secLater(F, k) });
    if (best !== home && n0 < cfg.homeCalm && bn >= cfg.rerouteNeed && bn > cfg.rerouteGain * n0 + .3) { arr('reroute', best); hold(F, best); st.moves++; note(F.n + ' goes to the ' + T.sectors[best].n + ' sector, where the front is hardest pressed, in place of ' + T.sectors[home].n + '.'); return; }
    st.res = st.res.filter(G => !G.dead && G.thRes);
    if (n0 < cfg.quiet && mobile(F) && st.res.length < cfg.maxReserve) { arr('reserve', home); reserve(F, home); note(F.n + ' waits in reserve behind the ' + T.sectors[home].n + ' sector.', 0); return; }
    if (!mobile(F) && n0 < cfg.reliefNeed && st.res.length < cfg.maxReserve) { const G = S.forms.find(G => G.s === s && G !== F && !G.dead && G.thSec === home && G.stay && !G.thRelief && mobile(G)); if (G) { G.thRelief = F; note(F.n + ' will take over the ' + T.sectors[home].n + ' sector from ' + G.n + '.', 0); arr('relieve', home); hold(F, home); return; } }
    arr('hold', home); hold(F, home); }
  // march a division to the nearest point of the fallback line
  function fallBack(F) { if (!(T.back && T.back.length > 1)) return; const c = centre(F); let bp = null, bd = 1e9;
    for (let i = 1; i < T.back.length; i++) { const a = T.back[i - 1], b = T.back[i], dx = b[0] - a[0], dy = b[1] - a[1], l2 = dx * dx + dy * dy || 1, t = Math.max(0, Math.min(1, ((c[0] - a[0]) * dx + (c[1] - a[1]) * dy) / l2)), p = [a[0] + dx * t, a[1] + dy * t], d = Math.hypot(p[0] - c[0], p[1] - c[1]); if (d < bd) { bd = d; const l = Math.sqrt(l2); bp = [p, [dx / l, dy / l]]; } }
    if (bp && bd > 6) dl({ kind: 'assign', f: F.n, act: 'back', tgt: T.backN || 'fallback' });
    if (bp && bd > 6) S.issueOrder(F, [], [[bp[0][0] - bp[1][0] * 5, bp[0][1] - bp[1][1] * 5], [bp[0][0] + bp[1][0] * 5, bp[0][1] + bp[1][1] * 5]], { free: true, stretch: true, then: 'hold' }); }
  const fit = F => S.strength(F) >= cfg.commitStr;   // rule 12
  function tick() {
    // rule 14: town garrisons from the scenario
    if (!st.gar) st.gar = (cfg.garrisons || []).map(g => Object.assign({}, g));
    for (const g of st.gar) { const v = S.vp.find(q => q.n === g.vp); if (!v || g.out) continue;
      if (!g.F) { const F = fByN[g.f]; if (!F || F.dead || !F.active || v.own !== s) continue; const re = new RegExp(g.match || '.'), idx = [];
        F.subs.forEach((u, i) => { if (idx.length < (g.n || 2) && u.active && !u.dead && u.cls !== 'hq' && re.test(u.n)) idx.push(i); });
        if (S.detach(F, idx, v.x, v.y)) { g.F = F; g.idx = idx; dl({ kind: 'event', act: 'garrison', f: F.n, tgt: v.n, x: { bn: idx.length } }); note(F.n + ' puts ' + idx.length + ' battalions into ' + v.n + ' as its garrison.', 0); } continue; }
      if (v.own === s) { g.lostT = 0; continue; } if (!g.lostT) g.lostT = S.t;
      if (S.t - g.lostT >= 360) { g.out = true; if (!g.F.dead) S.rejoin(g.F, g.idx); dl({ kind: 'event', act: 'garrisonOut', f: g.F.n, tgt: v.n }); note('The garrison of ' + v.n + ' rejoins ' + g.F.n + '.', 0); } }
    const live = S.forms.filter(F => F.s === s && F.active && !F.dead && F.thHeld && F.stay);
    // reserves: commit where the front needs them
    st.res = st.res.filter(G => !G.dead && G.thRes && G.stay);   // a division on a road or rail move is inactive for the moment and stays on the list
    for (const F of st.res.slice()) { if (!F.active) continue; const c = centre(F); let best = null, bn = -1e9, mx = 0, md = null;   // the nearer of two pressed sectors wins unless the farther is much worse
      for (const k in T.sectors) { const p = T.sectors[k].p; if (Math.hypot(p[0] - c[0], p[1] - c[1]) > cfg.commitKm) continue; const n = need(k, F); if (n > mx) { mx = n; md = Math.hypot(p[0] - c[0], p[1] - c[1]); } if (n < cfg.commitNeed) continue; const sc0 = n - Math.hypot(p[0] - c[0], p[1] - c[1]) / cfg.commitKm; if (sc0 > bn) { bn = sc0; best = k; } }
      const home0 = F.thHome && T.sectors[F.thHome] ? need(F.thHome, F) : 0, weak = !fit(F); if (weak) best = null; const committed = !!best;
      if (!best && !weak && need(F.thHome, F) >= cfg.quiet * 2) best = F.thHome;
      dl({ kind: 'reserve', f: F.n, act: committed ? 'commit' : best ? 'home' : weak ? 'refit' : 'wait', tgt: best || F.thHome, x: { maxN: mx, dist: md, homeN: home0, str: S.strength(F), restH: Math.min(240, (S.t - (F.thMoveT || 0)) / 60) }, later: secLater(F, best || F.thHome) });
      if (best) { st.res = st.res.filter(G => G !== F); hold(F, best); st.moves++; note(F.n + ' is committed from reserve to the ' + T.sectors[best].n + ' sector.'); } }
    // a sector in crisis and no reserve: lend a mobile division from a quiet sector
    if (!st.res.length) { let worst = null, wn = cfg.crisis; for (const k in T.sectors) { const n = need(k); if (n >= wn) { wn = n; worst = k; } }
      if (worst) { const wp = T.sectors[worst].p; let pick = null, pd = cfg.lendKm;
        for (const F of live) { if (!F.thSec || F.thSec === worst || !mobile(F) || S.strength(F) < cfg.lendStr || S.t - (F.thMoveT || 0) < cfg.lendCoolH * 60 || enemyAt(T.sectors[F.thSec].p) >= cfg.lendE) continue; const c = centre(F), d = Math.hypot(c[0] - wp[0], c[1] - wp[1]); if (d < pd) { pd = d; pick = F; } }
        dl({ kind: 'lend', f: pick ? pick.n : null, act: pick ? 'lend' : 'none', tgt: worst, x: { worstN: wn }, later: () => ({ need: need(worst) }) });
        if (pick) { const from = T.sectors[pick.thSec].n; hold(pick, worst); st.moves++; note(pick.n + ' leaves the quiet ' + from + ' sector for ' + T.sectors[worst].n + '.'); } } }
    // reliefs: once the infantry is on the line, the mobile division pulls out into reserve
    for (const G of live) { const F = G.thRelief; if (!F) continue; if (F.dead || !F.stay || F.thSec !== G.thSec) { G.thRelief = null; continue; } if (!F.active || !F.thLine) continue;
      const c = centre(F), L = F.thLine, m = [(L[0][0] + L[1][0]) / 2, (L[0][1] + L[1][1]) / 2]; if (Math.hypot(c[0] - m[0], c[1] - m[1]) > 6) continue;
      G.thRelief = null; if (st.res.length >= cfg.maxReserve) continue; const key = G.thSec; reserve(G, key); st.moves++; note(G.n + ' is relieved by ' + F.n + ' and goes into reserve behind the ' + T.sectors[key].n + ' sector.'); }
    // counterattacks: a rested reserve retakes an objective that has just fallen
    for (const v of S.vp) { if (v.orig === s && v.own === es) { if (!lost.has(v)) lost.set(v, S.t); } else lost.delete(v); }
    for (const F of S.forms) { if (F.s !== s || !F.thCA) continue; const q = F.thCA;   // attempts in progress
      if (F.dead) { F.thCA = null; continue; } if (q.v.own === s || S.t - q.t > cfg.caLastH * 60 || S.strength(F) < .4) { const won = q.v.own === s; F.thCA = null; if (!F.stay) continue;
        if (won) { const key = 'ca:' + q.v.n; if (!T.sectors[key]) { const b = F.thBackCA || [ax[0] / al, ax[1] / al]; T.sectors[key] = { n: q.v.n, p: [q.v.x, q.v.y], line: [[q.v.x - b[1] * 6, q.v.y + b[0] * 6], [q.v.x + b[1] * 6, q.v.y - b[0] * 6]], back: b }; } hold(F, key); note(F.n + ' has retaken ' + q.v.n + ' and holds it.', 2); }
        else if (q.held && T.sectors[q.home]) { hold(F, q.home); note(F.n + ' breaks off the counterattack on ' + q.v.n + ' and returns to its line.'); }
        else { reserve(F, q.home); note(F.n + ' breaks off the counterattack on ' + q.v.n + '.'); } } }
    for (const F of st.res.slice()) { if (!F.active || S.strength(F) < cfg.caStr || S.t - (F.thMoveT || 0) < cfg.caRestH * 60) continue; const c = centre(F), mine = F.subs.filter(fights).reduce((a, u) => a + u.str, 0); let best = null, bs = 0, nc = 0, odds = null;
      for (const [v, t0] of lost) { if (S.t - t0 > cfg.caLostH * 60) continue; const d = Math.hypot(v.x - c[0], v.y - c[1]); if (d > cfg.caKm) continue; const ce = count(es, v.x, v.y, 5), od = ce / Math.max(.1, mine); nc++; if (odds == null || od < odds) odds = od; if (ce > mine * cfg.caOdds) continue; const sc0 = v.pts - d * .3; if (sc0 > bs) { bs = sc0; best = v; } }
      const caGo = !!(best && S.autoOrder(F, best.x, best.y, true));
      if (nc) { const v0 = best; dl({ kind: 'ca', f: F.n, act: caGo ? 'attack' : best ? 'fail' : 'none', tgt: best ? best.n : null, x: { cands: nc, odds, str: S.strength(F) }, later: () => ({ retaken: v0 ? (v0.own === s ? 1 : 0) : null, str: F.dead ? 0 : F.active ? S.strength(F) : null }) }); }
      if (caGo) { st.res = st.res.filter(G => G !== F); F.thRes = false; F.thCA = { v: best, t: S.t, home: F.thHome }; F.thBackCA = T.sectors[F.thHome].back; F.thMoveT = S.t; st.moves++; note(F.n + ' counterattacks to retake ' + best.n + '.', 2); } }
    // rule 13: a sector holder retakes an objective lost close to its own sector, under the same tests as a reserve
    if (cfg.holdCA) for (const F of S.forms) { if (F.s !== s || F.dead || !F.active || !F.thHeld || !F.stay || F.thRes || F.thCA || F.fortress || !F.thSec || !T.sectors[F.thSec]) continue;
      if (S.strength(F) < cfg.caStr || S.t - (F.thMoveT || 0) < cfg.caRestH * 60) continue; const sp = T.sectors[F.thSec].p, mine = F.subs.filter(fights).reduce((a, u) => a + u.str, 0); let best = null, bs = 0, nc = 0, odds = null;
      for (const [v, t0] of lost) { if (S.t - t0 > cfg.caLostH * 60 || Math.hypot(v.x - sp[0], v.y - sp[1]) > cfg.holdCAKm) continue; if (S.forms.some(G => G.thCA && G.thCA.v === v)) continue;
        const ce = count(es, v.x, v.y, 5), od = ce / Math.max(.1, mine); nc++; if (odds == null || od < odds) odds = od; if (ce > mine * cfg.caOdds) continue; const sc0 = v.pts - Math.hypot(v.x - sp[0], v.y - sp[1]) * .3; if (sc0 > bs) { bs = sc0; best = v; } }
      if (!nc) continue; const go = !!(best && S.autoOrder(F, best.x, best.y, true)), v0 = best;
      dl({ kind: 'hca', f: F.n, act: go ? 'attack' : best ? 'fail' : 'none', tgt: best ? best.n : null, x: { cands: nc, odds, str: S.strength(F) }, later: () => ({ retaken: v0 ? (v0.own === s ? 1 : 0) : null, str: F.dead ? 0 : F.active ? S.strength(F) : null }) });
      if (go) { F.thCA = { v: best, t: S.t, home: F.thSec, held: 1 }; F.thBackCA = T.sectors[F.thSec].back; F.thMoveT = S.t; st.moves++; note(F.n + ' leaves its line to retake ' + best.n + '.', 2); } }
    // enemy loose behind the front: block the next town on his road
    if (hasAxis) { const ours = S.subs.filter(u => u.s === s && fights(u)); let lead = null, ld = -1e9;
      const fr = live.filter(F => F.thSec).map(F => centre(F)).map(c => dep(c[0], c[1])).sort((a, b) => a - b), dG = fr.length ? fr[Math.floor(fr.length / 2)] : null;
      if (dG != null) for (const u of S.subs) { if (u.s !== es || !fights(u) || !(S.t - u.seenT < cfg.seenH * 60)) continue; const d = dep(u.x, u.y); if (d < dG + cfg.looseDeep || d <= ld) continue; let near = false; for (const o of ours) if (Math.hypot(o.x - u.x, o.y - u.y) < cfg.looseKm) { near = true; break; } if (!near) { ld = d; lead = u; } }
      if (lead && count(es, lead.x, lead.y, 8) >= cfg.looseBn) { let tv = null, ts = 0;
        for (const v of S.vp) { if (v.own !== s || T.sectors['blk:' + v.n]) continue; const d = Math.hypot(v.x - lead.x, v.y - lead.y); if (d > cfg.blockAhead || d < 4 || dep(v.x, v.y) < ld - 5) continue; if (count(s, v.x, v.y, 6) >= 6) continue; const sc0 = v.pts * 2 - d; if (!tv || sc0 > ts) { ts = sc0; tv = v; } }
        if (tv) { let pick = null, pd = cfg.blockKm; for (const F of st.res) { if (!F.active || !fit(F)) continue; const c = centre(F), d = Math.hypot(c[0] - tv.x, c[1] - tv.y); if (d < pd) { pd = d; pick = F; } }
          if (!pick) for (const F of live) { if (!F.thSec || !mobile(F) || S.strength(F) < cfg.lendStr || S.t - (F.thMoveT || 0) < cfg.lendCoolH * 60 || enemyAt(T.sectors[F.thSec].p) >= cfg.lendE) continue; const c = centre(F), d = Math.hypot(c[0] - tv.x, c[1] - tv.y); if (d < pd) { pd = d; pick = F; } }
          if (pick) { const dx = tv.x - lead.x, dy = tv.y - lead.y, l = Math.hypot(dx, dy) || 1, b = [dx / l, dy / l], key = 'blk:' + tv.n;
            T.sectors[key] = { n: tv.n, p: [tv.x, tv.y], line: [[tv.x - b[1] * 6, tv.y + b[0] * 6], [tv.x + b[1] * 6, tv.y - b[0] * 6]], back: b };
            st.res = st.res.filter(G => G !== pick); hold(pick, key); st.moves++; note('The enemy is loose behind the front near ' + (S.nearTown ? S.nearTown(lead.x, lead.y).replace(/^near /, '') : tv.n) + '. ' + pick.n + ' moves to block at ' + tv.n + '.', 2); } } } }
    // an important objective with nobody in it: while the enemy is within coverE km, a division goes to hold it. A reserve goes first; failing that the nearest division
    // whose sector keeps coverLeave battalions of other formations. One objective a tick. (coverPts 0 switches the rule off.)
    if (cfg.coverPts) for (const v of S.vp) { const key = 'cov:' + v.n; if (v.own !== s || v.pts < cfg.coverPts || count(s, v.x, v.y, cfg.coverR) >= cfg.coverBn) continue;
      if (S.forms.some(F => F.s === s && !F.dead && F.thSec === key && F.stay)) continue;   // one is on its way
      let ne = null, nd = cfg.coverE; for (const u of S.subs) { if (u.s !== es || !fights(u) || !(S.t - u.seenT < cfg.seenH * 60)) continue; const d = Math.hypot(u.x - v.x, u.y - v.y); if (d < nd) { nd = d; ne = u; } } if (!ne) continue;
      let pick = null, pd = cfg.coverFromKm; for (const F of st.res) { if (!F.active || !fit(F)) continue; const c = centre(F), d = Math.hypot(c[0] - v.x, c[1] - v.y); if (d < pd) { pd = d; pick = F; } }
      if (!pick) for (const F of live) { if (!F.thSec || F.fortress || F.thSec.indexOf('cov:') === 0 || S.strength(F) < cfg.lendStr || S.t - (F.thMoveT || 0) < cfg.coverCoolH * 60) continue; const c = centre(F), d = Math.hypot(c[0] - v.x, c[1] - v.y); if (d >= pd) continue;
        if (count(es, c[0], c[1], cfg.reinQuiet) > 0 && count(s, T.sectors[F.thSec].p[0], T.sectors[F.thSec].p[1], cfg.nearF, F) < cfg.coverLeave) continue;   // a division in contact goes only if its sector keeps coverLeave battalions of others; one out of contact may always go
        pd = d; pick = F; }
      if (!pick) continue; const dx = v.x - ne.x, dy = v.y - ne.y, l = Math.hypot(dx, dy) || 1, b = [dx / l, dy / l];
      T.sectors[key] = { n: v.n, p: [v.x, v.y], line: [[v.x - b[1] * 4, v.y + b[0] * 4], [v.x + b[1] * 4, v.y - b[0] * 4]], back: b };
      st.res = st.res.filter(G => G !== pick); hold(pick, key); st.moves++; note(v.n + ' stands empty with the enemy ' + Math.round(nd) + ' km away. ' + pick.n + ' moves in to hold it.', 2); break; }
    // a town of his own under assault by more than its defenders can hold: the nearest division that is out of contact marches to it. A reserve goes first.
    // At most reinMax divisions are sent to one town, one order a tick. (reinPts 0 switches the rule off.)
    if (cfg.reinPts) for (const v of S.vp) { if (v.own !== s || v.pts < cfg.reinPts) continue; const eb = count(es, v.x, v.y, cfg.reinR), mb = count(s, v.x, v.y, cfg.reinR); if (eb < cfg.reinBn || mb <= 0 || eb < mb * cfg.reinOdds) continue;
      const key = 'rein:' + v.n; if (S.forms.filter(F => F.s === s && !F.dead && F.thSec === key && F.stay).length >= cfg.reinMax) continue;
      let pick = null, pd = cfg.reinKm; for (const F of st.res) { if (!F.active || !fit(F)) continue; const c = centre(F), d = Math.hypot(c[0] - v.x, c[1] - v.y); if (d < pd) { pd = d; pick = F; } }
      if (!pick) for (const F of live) { if (!F.thSec || F.thSec === key || F.fortress || S.strength(F) < cfg.lendStr || S.t - (F.thMoveT || 0) < cfg.lendCoolH * 60) continue; const c = centre(F), d = Math.hypot(c[0] - v.x, c[1] - v.y); if (d < cfg.reinR || d >= pd || count(es, c[0], c[1], cfg.reinQuiet) > 0) continue; pd = d; pick = F; }
      if (!pick) continue; let ex = 0, ey = 0, en = 0; for (const u of S.subs) if (u.s === es && fights(u) && S.t - u.seenT < cfg.seenH * 60 && Math.hypot(u.x - v.x, u.y - v.y) < cfg.reinR) { ex += u.x; ey += u.y; en++; } if (!en) continue;
      const dx = v.x - ex / en, dy = v.y - ey / en, l = Math.hypot(dx, dy) || 1, b = [dx / l, dy / l];
      T.sectors[key] = { n: v.n, p: [v.x, v.y], line: [[v.x - b[1] * 4, v.y + b[0] * 4], [v.x + b[1] * 4, v.y - b[0] * 4]], back: b };
      st.res = st.res.filter(G => G !== pick); hold(pick, key); st.moves++; note(v.n + ' is under assault by ' + Math.round(eb) + ' battalions against ' + Math.round(mb) + '. ' + pick.n + ' marches to its support.', 2); break; }
    // enemy behind a division: step back and re-form
    for (const F of live) { if (!F.thSec || !F.thLine || S.t - (F.thMoveT || 0) < cfg.stepCoolH * 60) continue; const c = centre(F), b = F.thBack, L = F.thLine, m = [(L[0][0] + L[1][0]) / 2, (L[0][1] + L[1][1]) / 2];
      if (Math.hypot(c[0] - m[0], c[1] - m[1]) > 12) continue;   // still on the march to its line
      const rx = c[0] + b[0] * cfg.flankKm, ry = c[1] + b[1] * cfg.flankKm, eb = count(es, rx, ry, cfg.flankR), ob = eb > 0 && S.dlog ? count(s, rx, ry, cfg.flankR, F) : 0, go = !(eb < cfg.flankBn || eb < 2 * count(s, rx, ry, cfg.flankR, F));
      if (eb > 0) dl({ kind: 'step', f: F.n, act: go ? 'step' : 'stay', tgt: F.thSec, x: { eb, ob }, later: secLater(F, F.thSec) }); if (!go) continue;   // the enemy must outweigh our own troops there
      const nl = L.map(p => [Math.max(1, Math.min(S.map.w - 1, p[0] + b[0] * cfg.stepKm)), Math.max(1, Math.min(S.map.h - 1, p[1] + b[1] * cfg.stepKm))]);
      hold(F, F.thSec, nl); st.moves++; note(F.n + ' has the enemy behind it and steps back ' + cfg.stepKm + ' km.'); }
    // the front as a whole
    if (st.turnedAt == null && hasAxis) {
      const D = live.filter(F => F.thSec).map(F => centre(F)).filter(c => count(es, c[0], c[1], cfg.frontKm) > 0).map(c => dep(c[0], c[1])).sort((a, b) => a - b);
      if (D.length >= 3) { const dG = D[Math.floor(D.length / 2)]; let n = 0; for (const u of S.subs) if (u.s === es && fights(u) && dep(u.x, u.y) > dG + cfg.turnKm) n += u.str;
        if (n >= cfg.turnBn) { st.turnedAt = S.t; dl({ kind: 'event', act: 'turned', x: { bn: n } }); note('The enemy is behind the front in strength. The line is turned. The high command still forbids a withdrawal.', 2); } } }
    if (st.turnedAt != null && !st.withdrawn && S.t >= st.turnedAt + cfg.okwDelayH * 60) { st.withdrawn = true; dl({ kind: 'event', act: 'withdraw' }); note('General withdrawal ordered' + (T.backN ? ' to ' + T.backN : '') + '.', 2);
      for (const F of S.forms) { if (F.s !== s || !F.thHeld || !F.stay || !F.active || F.dead) continue; F.stay = false; F.stayUntil = 0; F.thRes = false; F.thSec = null; F.thCA = null; F.thRelief = null;
        fallBack(F); }
      st.res = []; }
  }
  let nextT = 0; const prevHook = S.cmdHook;
  S.cmdHook = function () { if (prevHook) prevHook(); if (!S.ai[s]) return;
    for (const q of plan) { if (q.done || S.t < q.t * 60) continue; if (!q.F.active || q.F.dead) { if (q.F.dead) q.done = true; continue; } q.done = true; if (st.withdrawn) { fallBack(q.F); note(q.F.n + ' arrives after the withdrawal and marches to ' + (T.backN || 'the fallback line') + '.', 0); continue; } commitArrival(q); }
    // a division of the plan standing with no order and out of contact for idleH hours: its order was lost or refused. Before the withdrawal it goes on the reserve list where it stands,
    // so the reserve rules can use it; after the withdrawal it marches to the fallback line. (France 1944: 363rd Division arrived on 27 July and stood at the map edge for the rest of the game.)
    for (const F of S.forms) { if (F.s !== s || !F.active || F.dead || F.fortress || !(F.thPlan || F.thHeld) || F.order || F.contact || F.thRes) { if (F.s === s) F.thIdleT = null; continue; }
      if (F.thIdleT == null) { F.thIdleT = S.t; continue; } if (S.t - F.thIdleT < cfg.idleH * 60) continue; F.thIdleT = null;
      if (st.withdrawn) { fallBack(F); continue; }
      const c = centre(F); let home = null, hd = 1e9; for (const k in T.sectors) { if (k.indexOf(':') >= 0) continue; const p = T.sectors[k].p, d = Math.hypot(p[0] - c[0], p[1] - c[1]); if (d < hd) { hd = d; home = k; } } if (!home) continue;
      F.thSec = null; F.thRes = true; F.thHome = home; F.thMin = F.stayMinStr || 0; F.stayMinStr = 0; F.stay = true; F.stayUntil = 1e9; F.thHeld = true; const weak = !fit(F); F.thMoveT = weak ? S.t : S.t - 1e6; st.res.push(F); dl({ kind: 'assign', f: F.n, act: 'res', tgt: home, x: { str: S.strength(F), idle: 1 } });
      note(F.n + ' stands without orders and is taken into reserve where it is' + (weak ? ' to refit.' : '.'), 0); }
    if (S.t >= nextT) { nextT = S.t + cfg.tickH * 60; tick(); } };
  return S;
}
if (typeof module !== 'undefined') module.exports = { attachTheater, THEATER };
