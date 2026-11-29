// Consistency report on the computer commanders' decisions in a batch. Tov Binyamin Brog, 28 November 2026.
// node tools/decision-report.js <dir with *.dec.jsonl> [out.md]
// Reads the decision logs written by tools/scenario-overlord.js with F44_DECLOG=1 (tools/declog.js) and measures:
//   1. Flip-flops: a division sent from A to B and back to A within 48 hours (theater commander), or a corps given objective A, then B,
//      then A again within 72 hours (army AI). Also moves that come within 24 hours of the last one.
//   2. Same situation, same call: each decision point's situation is put in a bin (pressure, distance, strength and so on). Within each
//      bin seen at least 5 times across the batch, the share of decisions that took the bin's usual choice. 100 percent means the
//      situation as binned decides the choice; a lower share means something outside the bin (a cooldown, a cap, the seed) decided it.
//   3. Outcome by choice: what followed a day later (pressure on the sector, the division's strength, the objective retaken or taken).
// The bins are report settings below; they decide what counts as the same situation.
const fs = require('fs'), path = require('path');
const dir = process.argv[2], out = process.argv[3];
const files = fs.readdirSync(dir).filter(f => f.endsWith('.dec.jsonl')).sort();
const runs = files.map(f => ({ seed: (f.match(/(\d+)\.dec\.jsonl$/) || [])[1] || f, recs: fs.readFileSync(path.join(dir, f), 'utf8').split('\n').filter(Boolean).map(l => JSON.parse(l)) }));
const bin = (v, edges) => { if (v == null) return '-'; let i = 0; while (i < edges.length && v >= edges[i]) i++; return i === 0 ? '<' + edges[0] : i === edges.length ? '>=' + edges[i - 1] : edges[i - 1] + '-' + edges[i]; };
const NEED = [.3, 1, 2, 3], KM = [10, 25, 50], STR = [.4, .6, .8];
const BINS = {   // decision point -> situation key
  arrive: x => ['home ' + bin(x.home, NEED), 'best ' + bin(x.best, NEED), x.mob ? 'mobile' : 'foot', 'reserves ' + bin(x.res, [2])].join(', '),
  reserve: x => ['pressure ' + bin(x.maxN, NEED), 'km ' + bin(x.dist, KM), 'home ' + bin(x.homeN, [.6]), 'str ' + bin(x.str, STR), 'rested ' + bin(x.restH, [24])].join(', '),
  lend: x => 'worst ' + bin(x.worstN, [3, 5, 8]),
  ca: x => ['targets ' + bin(x.cands, [2]), 'odds ' + bin(x.odds, [.4, .8, 1.5]), 'str ' + bin(x.str, STR)].join(', '),
  hca: x => ['targets ' + bin(x.cands, [2]), 'odds ' + bin(x.odds, [.4, .8, 1.5]), 'str ' + bin(x.str, STR)].join(', '),   // rule 13, a sector holder's counterattack
  step: x => ['behind ' + bin(x.eb, [5, 10, 20]), 'ratio ' + bin(x.eb / (x.ob + .1), [1, 2, 4])].join(', '),
  corps: x => ['supply ' + bin(x.sup, [.3, .6]), 'km ' + bin(x.d, [10, 25, 50, 90]), 'divisions ' + bin(x.kids, [3])].join(', ')
};
const pct = (a, b) => b ? Math.round(100 * a / b) + '%' : '-';
const r2 = v => v == null ? '-' : (Math.round(v * 100) / 100).toString();
let md = '# Decision consistency, ' + runs.length + ' runs\n\nAuthor: Tov Binyamin Brog. Built by `tools/decision-report.js` from the decision logs (`F44_DECLOG=1`). Seeds: ' + runs.map(r => r.seed).join(', ') + '.\n\n';

// what was logged
const all = runs.flatMap(r => r.recs.map(o => Object.assign({ seed: r.seed }, o)));
const byKind = {}; for (const o of all) { const k = o.src + ' / ' + o.kind; (byKind[k] = byKind[k] || {})[o.act] = (byKind[k][o.act] || 0) + 1; }
md += '## Decisions logged\n\n| Commander / decision point | Choices (count) |\n| --- | --- |\n';
for (const k of Object.keys(byKind).sort()) md += '| ' + k + ' | ' + Object.entries(byKind[k]).sort((a, b) => b[1] - a[1]).map(([a, n]) => a + ' ' + n).join(', ') + ' |\n';

// 1. flip-flops
function flips(seqs, winH) { let moves = 0, quick = 0, rev = 0; const who = {};
  for (const [key, seq] of seqs) for (let i = 1; i < seq.length; i++) { const a = seq[i - 1], b = seq[i]; if (a.st === b.st) continue; moves++; if (b.t - a.t < 24) quick++;
    for (let j = i - 2; j >= 0 && b.t - seq[j].t <= winH; j--) if (seq[j].st === b.st && seq[j + 1].st !== b.st) { rev++; who[key.split('|')[1]] = (who[key.split('|')[1]] || 0) + 1; break; } }
  return { moves, quick, rev, who }; }
const th = new Map(), ar = new Map();
for (const o of all) { if (o.src === 'theater' && o.kind === 'assign') { const k = o.seed + '|' + o.f; if (!th.has(k)) th.set(k, []); th.get(k).push({ t: o.t, st: o.act + ':' + o.tgt }); }
  if (o.src === 'army' && (o.act === 'attack' || o.act === 'main')) { const k = o.seed + '|' + o.f; if (!ar.has(k)) ar.set(k, []); ar.get(k).push({ t: o.t, st: o.tgt }); } }
const F1 = flips(th, 48), F2 = flips(ar, 72), top = w => Object.entries(w).sort((a, b) => b[1] - a[1]).slice(0, 4).map(([n, c]) => n + ' (' + c + ')').join(', ') || 'none';
md += '\n## Flip-flops\n\n| Commander | Changes of task | Within 24 h of the last | Back to an earlier task (theater 48 h, army 72 h) | Per run |\n| --- | --- | --- | --- | --- |\n';
md += '| Theater commander, division tasks | ' + F1.moves + ' | ' + F1.quick + ' (' + pct(F1.quick, F1.moves) + ') | ' + F1.rev + ' (' + pct(F1.rev, F1.moves) + ') | ' + r2(F1.rev / (runs.length || 1)) + ' |\n';
md += '| Army AI, corps objectives | ' + F2.moves + ' | ' + F2.quick + ' (' + pct(F2.quick, F2.moves) + ') | ' + F2.rev + ' (' + pct(F2.rev, F2.moves) + ') | ' + r2(F2.rev / (runs.length || 1)) + ' |\n';
md += '\nMost reversals, theater: ' + top(F1.who) + '. Army: ' + top(F2.who) + '.\n';

// 2. same situation, same call
md += '\n## Same situation, same call\n\nA bin needs 5 decisions to count. Coverage is the share of decisions that fall in such bins.\n\n| Decision point | Decisions | Coverage | Usual choice taken | Runs agreeing on each bin\'s usual choice | Least settled bin (choices) |\n| --- | --- | --- | --- | --- | --- |\n';
const idle = o => o.kind === 'reserve' && o.act === 'wait' && !o.x.maxN && o.x.dist == null;   // a reserve with no sector inside commitKm has no choice to make
for (const kind of Object.keys(BINS)) { const recs = all.filter(o => o.kind === kind && o.x && !idle(o)); if (!recs.length) continue; const B = {};
  for (const o of recs) { const k = BINS[kind](o.x); (B[k] = B[k] || []).push(o); }
  let cov = 0, maj = 0, seedAgree = 0, seedBins = 0, worst = null, ws = 2;
  for (const [k, os] of Object.entries(B)) { if (os.length < 5) continue; cov += os.length; const c = {}; for (const o of os) c[o.act] = (c[o.act] || 0) + 1; const [ma, mn] = Object.entries(c).sort((a, b) => b[1] - a[1])[0]; maj += mn;
    const share = mn / os.length; if (share < ws) { ws = share; worst = k + ' (' + Object.entries(c).map(([a, n]) => a + ' ' + n).join(', ') + ')'; }
    const seeds = {}; for (const o of os) { const q = seeds[o.seed] = seeds[o.seed] || {}; q[o.act] = (q[o.act] || 0) + 1; }   // each run's own usual choice in this bin
    const sk = Object.values(seeds).map(q => Object.entries(q).sort((a, b) => b[1] - a[1])[0][0]); if (sk.length > 1) { seedBins++; seedAgree += sk.filter(a => a === ma).length / sk.length; } }
  md += '| ' + kind + ' | ' + recs.length + ' | ' + pct(cov, recs.length) + ' | ' + pct(maj, cov) + ' | ' + (seedBins ? pct(seedAgree, seedBins) : '-') + ' | ' + (!cov ? '-' : worst && ws < 1 ? worst + ', ' + pct(ws * 100, 100) : 'all bins settled') + ' |\n'; }

const idl = all.filter(o => o.kind === 'reserve' && o.x && idle(o)), idW = {}; for (const o of idl) idW[o.f] = (idW[o.f] || 0) + 6;
md += '\nReserve checks left out above because no sector lay within reach (`commitKm`): ' + idl.length + ', about ' + Math.round(idl.length * 6 / (runs.length || 1)) + ' division-hours a run. Most: ' + Object.entries(idW).sort((a, b) => b[1] - a[1]).slice(0, 4).map(([n, h]) => n + ' (' + Math.round(h / (runs.length || 1)) + ' h a run)').join(', ') + '.\n';

// 3. outcome by choice
md += '\n## Outcome by choice\n\nA day after the decision (72 hours for corps objectives). Pressure is enemy battalions near the sector over our own; strength counts only divisions on the map.\n\n| Decision point | Choice | Decisions | Pressure then | Pressure after | Strength then | Strength after | Objective held or taken after |\n| --- | --- | --- | --- | --- | --- | --- | --- |\n';
const mean = a => { const b = a.filter(v => v != null && isFinite(v)); return b.length ? b.reduce((s, v) => s + v, 0) / b.length : null; };
const then = o => { const x = o.x || {};   // pressure at the decision on the sector the outcome is read from
  if (o.kind === 'reserve') return o.act === 'commit' ? x.maxN : x.homeN; if (o.kind === 'arrive') return o.act === 'reroute' ? x.best : x.home; if (o.kind === 'lend') return x.worstN; return null; };
const groups = {}; for (const o of all) { if (!o.out || o.kind === 'assign' || o.kind === 'event') continue; const k = o.kind + '|' + o.act; (groups[k] = groups[k] || []).push(o); }
for (const k of Object.keys(groups).sort()) { const os = groups[k], [kind, act] = k.split('|');
  const nThen = mean(os.map(then)), nAfter = mean(os.map(o => o.out.need));
  const sThen = mean(os.map(o => o.x && o.x.str)), sAfter = mean(os.map(o => o.out.str)), got = mean(os.map(o => o.out.retaken != null ? o.out.retaken : o.out.taken));
  md += '| ' + kind + ' | ' + act + ' | ' + os.length + ' | ' + r2(nThen) + ' | ' + r2(nAfter) + ' | ' + r2(sThen) + ' | ' + r2(sAfter) + ' | ' + (got == null ? '-' : pct(got * 100, 100)) + ' |\n'; }
md += '\nThe bins and windows are report settings (inference), chosen to make the measure readable; the decisions themselves come from the engine rules in `engine/src/theater.js` and `engine/src/command.js`.\n';
if (out) fs.writeFileSync(out, md); console.log(md);
