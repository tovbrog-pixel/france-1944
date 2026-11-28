// Decision log for AI-vs-AI runs. Tov Binyamin Brog, 28 November 2026.
// attachDecLog(S) sets S.dlog, which the theater commander (engine/src/theater.js) and the army AI (engine/src/command.js) call at each decision.
// Each record holds the game hour, the side, the decision point (kind), the formation, the choice (act), its target and the situation (x).
// A record that carries a 'later' function gets its outcome (out) filled in 24 hours on (or laterH hours). The hooks only read the game state,
// so a run plays the same with the log on or off. write(path) saves one JSON record per line.
const fs = require('fs');
const r3 = v => typeof v === 'number' ? Math.round(v * 1000) / 1000 : v;
const tidy = o => { if (!o) return o; const q = {}; for (const k in o) q[k] = r3(o[k]); return q; };
module.exports = function attachDecLog(S) {
  const recs = [], pend = [];
  S.dlog = r => { const o = { t: Math.round(S.t / 6) / 10, src: r.src, s: r.s, kind: r.kind, f: r.f || null, act: r.act, tgt: r.tgt == null ? null : r.tgt };
    if (r.a) o.a = r.a; if (r.x) o.x = tidy(r.x); if (r.later) pend.push({ due: S.t + (r.laterH || 24) * 60, o, fn: r.later }); recs.push(o); };
  let last = -1e9; const prev = S.cmdHook;
  S.cmdHook = function () { if (prev) prev(); if (S.t - last < 60) return; last = S.t;
    for (let i = pend.length - 1; i >= 0; i--) { const q = pend[i]; if (q.due > S.t) continue; q.o.out = tidy(q.fn()); pend.splice(i, 1); } };
  return { recs, write(path) { for (const q of pend) q.o.out = null; fs.writeFileSync(path, recs.map(o => JSON.stringify(o)).join('\n') + '\n'); return recs.length; } };
};
