/* Base comum dos 6 estilos: tempo, legenda karaokê, título, pílula "Comenta X", transição, player. NÃO EDITAR nos estilos.
   A página define window.V; o arquivo do estilo chama ESTILO({...}) (contrato no BRIEF.md). Tudo é função pura do tempo t. */
(() => {
const cl = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x)), mix = (a, b, p) => a + (b - a) * p, io = p => (p = cl(p), p * p * (3 - 2 * p)), out = p => 1 - Math.pow(1 - cl(p), 3);
const mola = p => { p = cl(p); return p === 1 ? 1 : p === 0 ? 0 : 1 - Math.pow(2, -9 * p) * Math.cos(p * 7.5); }, f = n => (+n).toFixed(4), RAD = Math.PI / 180;
const pol = (cx, cy, r, a) => [cx + r * Math.cos(a * RAD), cy + r * Math.sin(a * RAD)], rnd = s => () => { s = (s * 16807) % 2147483647; return s / 2147483647; };
const g = (x, y, s, r, o, c) => o <= 0.004 ? '' : `<g transform="translate(${f(x)} ${f(y)}) rotate(${f(r)}) scale(${f(Math.max(.001, s))})" opacity="${f(o)}">${c}</g>`;
const est = (x, y, r, c, o = 1, k = .2, n = 4) => { let p = ''; for (let i = 0; i < 2 * n; i++) { const q = pol(x, y, i % 2 ? r * k : r, i * 180 / n - 90); p += f(q[0]) + ',' + f(q[1]) + ' '; } return `<polygon points="${p}" fill="${c}" opacity="${f(o)}"/>`; };
const lg = (i, cs, xy = 'x2="0" y2="1"') => `<linearGradient id="${i}" x1="0" y1="0" ${xy}>${cs.map((c, j) => `<stop offset="${j / (cs.length - 1)}" stop-color="${c}"/>`).join('')}</linearGradient>`;
const rg = (i, cs, at = 'cx=".36" cy=".3" r=".8"') => `<radialGradient id="${i}" ${at}>${cs.map((c, j) => `<stop offset="${j / (cs.length - 1)}" stop-color="${c}"/>`).join('')}</radialGradient>`;
const GL = {
 aries: 'M50 88V40C50 18 38 12 28 16C16 21 17 40 30 42M50 40C50 18 62 12 72 16C84 21 83 40 70 42', touro: 'M22 14C28 34 40 38 50 38C60 38 72 34 78 14M50 38A24 24 0 1 0 50.1 38',
 gemeos: 'M20 14Q50 28 80 14M20 86Q50 72 80 86M36 20V80M64 20V80', cancer: 'M84 32C64 12 32 14 18 34M16 68C36 88 68 86 82 66M30 26A10 10 0 1 0 30.1 26M70 54A10 10 0 1 0 70.1 54',
 leao: 'M30 50A12 12 0 1 0 30.1 50M40 54C32 38 28 14 52 14C76 14 72 38 64 54C56 70 54 86 68 88C76 89 81 84 82 78', virgem: 'M16 20C24 20 26 26 26 34V74M26 34C28 20 44 20 44 34V74M44 34C46 20 62 20 62 34V70C62 82 70 88 80 88M62 46C70 34 84 40 80 54C76 70 60 80 50 88',
 libra: 'M14 84H86M14 66H38C26 54 28 26 50 26C72 26 74 54 62 66H86', escorpiao: 'M14 20C22 20 24 26 24 34V74M24 34C26 20 42 20 42 34V74M42 34C44 20 60 20 60 34V72C60 84 72 86 84 76M84 76L82 64M84 76L72 76',
 sagitario: 'M20 82L80 20M52 18H82V48M28 50L52 74', capricornio: 'M16 20C26 20 30 30 30 42V68M30 42C32 20 54 18 54 38V66C54 82 46 90 36 86M54 62C56 46 82 46 82 62C82 78 60 80 54 62',
 aquario: 'M12 44L28 28L44 44L60 28L76 44L88 32M12 72L28 56L44 72L60 56L76 72L88 60', peixes: 'M24 12C40 34 40 66 24 88M76 12C60 34 60 66 76 88M18 50H82' };
const gl = (n, x, y, s, c, w = 6, o = 1) => `<g transform="translate(${f(x - s / 2)} ${f(y - s / 2)}) scale(${f(s / 100)})" fill="none" stroke="${c}" stroke-width="${w}" stroke-linecap="round" stroke-linejoin="round" opacity="${f(o)}"><path d="${GL[n]}"/></g>`;
window.U = { cl, mix, io, out, mola, f, RAD, pol, rnd, g, est, lg, rg, GL, gl };
window.ESTILO = E => {
  const K = window.V, D = window.DADOS[K], Q = E.videos[K], DUR = D.dur, N = D.cenas.length, CY = E.centro || 858;
  const BL = []; D.pal.forEach(p => { const b = BL[BL.length - 1]; if (!b || b.c !== p.c || b.fim || b.n + p.w.length > (E.letras || 21) || b.p.length === 4) BL.push({ c: p.c, p: [p], n: p.w.length }); else { b.p.push(p); b.n += p.w.length + 1; } BL[BL.length - 1].fim = /[.,:?!]$/.test(p.w); });
  for (let i = BL.length - 1; i > 0; i--) if (BL[i].p.length === 1 && BL[i].n < 5 && BL[i - 1].c === BL[i].c && !BL[i - 1].fim) { BL[i - 1].p.push(...BL[i].p); BL.splice(i, 1); }
  for (let i = 1; i < BL.length; i++) { const a = BL[i - 1], b = BL[i]; if (b.p.length === 1 && b.c === a.c && !a.fim && a.p.length > 1) b.p.unshift(a.p.pop()); }
  const ini = D.cenas.map((c, i) => i ? c - .28 : 0), fim = i => i < N - 1 ? ini[i + 1] : DUR, nl = s => s.toLowerCase().replace(/[.,?!:]/g, '');
  const FR = D.cenas.map((_, c) => { const ps = D.pal.filter(p => p.c === c), s = [ps[0].a]; ps.forEach((p, i) => { if (/[.:?!]$/.test(p.w) && ps[i + 1]) s.push(ps[i + 1].a); }); const F = n => (s[n] ?? s[s.length - 1]) - ini[c]; F.w = (w, k = 0) => { const p = ps.filter(p => nl(p.w) === nl(w))[k]; if (!p) throw Error(`palavra não achada: ${w} | vídeo ${K} cena ${c}`); return p.a - ini[c]; }; return F; });
  const css = document.createElement('style'); css.textContent = `html,body,svg text{font-variant-numeric:lining-nums}html,body{margin:0;background:#0b0b0d;height:100%;overflow:hidden}#pal{position:absolute;left:0;top:0;width:1080px;height:1920px;overflow:hidden;transform-origin:0 0}#pal svg.m{position:absolute;inset:0}
.hd,.tt,.cap,.cta{position:absolute;left:70px;right:70px;text-align:center}.hd{top:236px}.tt{top:290px}.cap{top:1196px;height:150px;display:flex;align-items:center;justify-content:center;flex-wrap:wrap;gap:0 18px}.cap b{font-weight:inherit;opacity:.42}.cap b.s,.cap b.a{opacity:1}.cta{top:1384px;height:88px}.cta span{display:inline-block;padding:0 46px;line-height:86px}` + E.css; document.head.appendChild(css);
  const pal = document.createElement('div'); pal.id = 'pal'; pal.dataset.safezone = ''; pal.innerHTML = `<svg class="m" width="1080" height="1920" viewBox="0 0 1080 1920"><defs>${E.defs || ''}</defs><g id="fu"></g><g id="cen"></g><g id="fr"></g></svg><div class="hd"></div><div class="tt"></div><div class="cap"></div><div class="cta"><span></span></div>`; document.body.appendChild(pal);
  const $ = s => pal.querySelector(s); $('.cta span').textContent = E.cta ? E.cta(Q.palavra) : (window.ROT[K].pil || 'Comenta ' + Q.palavra); let ca = '', ta = '', fa = '', ra = '';
  window.DURACAO = DUR; window.INICIOS = ini;
  const sai = E.transicao || ((a, b, p) => (p < 1 ? `<g opacity="${f(1 - cl(p * 1.7))}">${a}</g>` : '') + `<g opacity="${f(cl(p * 1.7 - .7))}">${b}</g>`), X = E.troca || .5;
  window.render = t => {
    t = cl(t, 0, DUR - .001); let i = N - 1; while (i && t < ini[i]) i--;
    const u = t - ini[i], p = i ? cl(u / X) : 1, info = { i, u, d: fim(i) - ini[i], n: N, dur: DUR, video: K, p };
    const h1 = E.fundo(t, info); if (h1 !== fa) $('#fu').innerHTML = fa = h1; const h2 = E.frente ? E.frente(t, info) : ''; if (h2 !== ra) $('#fr').innerHTML = ra = h2;
    const cena = j => { const v = t - ini[j], d = fim(j) - ini[j]; return `<g transform="translate(${f(540 + 8 * Math.sin(t * .5))} ${f(CY + 6 * Math.cos(t * .43))}) scale(1.02)">${Q.cenas[j](v, d, FR[j], t)}</g>`; };
    $('#cen').innerHTML = p < 1 ? sai(cena(i - 1), cena(i), io(p), info) : cena(i);
    let q = Q.titulos[i], a = i ? cl((u - .2) / .35) : 1; // [linha, título] ou [linha, título, linha2, título2, nº da frase em que troca]
    if (q.length > 2) { const v = FR[i](q[4] ?? 1) - .15; if (u > v) { q = [q[2], q[3]]; a = cl((u - v) / .35); } else a = Math.min(a, cl((v - u) / .25)); }
    if (i < N - 1) a = Math.min(a, cl((fim(i) - t) / .22)); const c = q[0] + '|' + q[1]; if (c !== ta) { ta = c; $('.hd').innerHTML = q[0]; $('.tt').innerHTML = q[1]; }
    for (const e of ['.hd', '.tt']) { $(e).style.opacity = f(io(a)); $(e).style.transform = `translateY(${f(16 * (1 - out(a)))}px)`; }
    let b = null; for (let k = 0; k < BL.length; k++) { const x = BL[k], z = BL[k + 1]; if (t >= x.p[0].a - .08 && (!z || t < z.p[0].a - .08)) b = x; } if (b && t > b.p[b.p.length - 1].b + .45) b = null;
    const h = b ? b.p.map((w, k) => { const nx = b.p[k + 1]; return `<b class="${t >= w.a - .04 ? (!nx || t < nx.a - .04 ? 'a' : 's') : ''}">${w.w.replace(/[.,]$/, '')}</b>`; }).join('') : ''; if (h !== ca) { ca = h; $('.cap').innerHTML = h; } $('.cap').style.opacity = b ? f(cl((t - b.p[0].a + .08) / .14)) : 0;
    const m = mola((t - 2.8) / .8), ul = i === N - 1 ? 1.1 : 1; $('.cta').style.opacity = f(cl((t - 2.8) * 4)); $('.cta').style.transform = `scale(${f(Math.max(.01, m) * mix(1, ul, i === N - 1 ? io(u / .6) : 0))})`;
  };
  const q = new URLSearchParams(location.search), RD = q.has('render');
  const cabe = () => { const k = RD ? 1 : Math.min(innerWidth / 1080, innerHeight / 1920); pal.style.transform = `translate(${RD ? 0 : (innerWidth - 1080 * k) / 2}px,0) scale(${k})`; }; cabe(); addEventListener('resize', cabe);
  Promise.all([...document.fonts].map(x => x.load().catch(() => 0))).then(() => {
    render(+q.get('t') || 0); window.__pronto = true; if (RD || q.has('t')) return;
    const au = new Audio(window.AUDIO || `voz/${K}.mp3`), av = document.createElement('div'); av.textContent = '▶'; av.style.cssText = 'position:fixed;left:50%;top:46%;transform:translate(-50%,-50%);width:96px;height:96px;border-radius:50%;background:#000a;color:#fff;font:42px/96px system-ui;text-align:center;text-indent:8px;pointer-events:none'; document.body.appendChild(av);
    const vai = () => au.paused ? au.play() : au.pause(); au.onplay = () => av.style.display = 'none'; au.onpause = () => av.style.display = ''; document.body.style.cursor = 'pointer'; document.body.onclick = vai; au.onended = () => parent !== window && parent.postMessage('fim', '*'); if (q.has('auto')) Promise.resolve(vai()).catch(() => 0);
    addEventListener('keydown', e => { if (e.code === 'Space') { e.preventDefault(); vai(); } if (e.key === 'ArrowRight') au.currentTime += 1; if (e.key === 'ArrowLeft') au.currentTime -= 1; });
    (function passo() { render(au.currentTime); requestAnimationFrame(passo); })();
  });
};
})();
