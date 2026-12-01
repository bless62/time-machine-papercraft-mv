// time machine (paper MV): picks the film instance (?inst=), aligns its start to the frame grid and builds its set.
const Q = new URLSearchParams(location.search);
const film = await (await fetch('./film.json', { cache: 'no-store' })).json();
const name = Q.get('inst') || 'town-night';
const inst = film.instances.find((i) => i.name === name);
if (!inst) throw new Error(`no instance ${name}`);
// ?f0=<global frame>: start the clock earlier than the instance's own start (the ~1 s overlap rendered for a transition)
const F0 = Q.has('f0') ? Math.min(Number(Q.get('f0')), Math.round(inst.from * film.fps)) : Math.round(inst.from * film.fps), F1 = Math.round(inst.to * film.fps);
const ctx = { film, inst, name, part: name.split('-')[1] || '', FROM: F0 / film.fps, TO: F1 / film.fps, F0, F1, fps: film.fps, Q };
window.__film = ctx;
const mod = await import(`./sets/${inst.set}.js`);
await mod.default(ctx);
// live preview: ?T=<film seconds> jumps there after the build and keeps playing
if (Q.get('T') && window.__papercraft) { const P = window.__papercraft; P.restart(); P.step(Math.max(0, Number(Q.get('T')) - ctx.FROM), film.fps); if (!Q.has('capture')) P.resume(); }
