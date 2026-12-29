/* SAFE ZONE REELS: grade de referência sobre o vídeo (cópia da referencias-fixas/safezone_reels.png)
   Liga e desliga com a tecla S ou com o botão "Safe zone" no canto. Começa DESLIGADA e nunca aparece em render
   (navegador automatizado ou ?render na URL). Funciona abrindo o HTML direto do disco (file://).
   Medidas (1080x1920): topo 220 · base 420 · laterais 35 → área segura x 35–1045, y 220–1500 (1010 x 1280).
   Alvo: elemento com [data-safezone]; senão window.SAFEZONE_ALVO (seletor); senão o maior canvas/vídeo/palco 9:16.
   */
(function () {
  if (window.__safezone) return; window.__safezone = true;
  const RENDER = navigator.webdriver || /[?&]render\b/.test(location.search);
  const VERDE = '#c8d62b', ESCURO = 'rgba(52,52,52,.78)', BR = '#fff';
  const ico = {
    camera: '<rect x="-30" y="-20" width="60" height="44" rx="10" fill="none" stroke="#fff" stroke-width="5"/><circle cx="0" cy="2" r="12" fill="none" stroke="#fff" stroke-width="5"/><path d="M-12 -20 l6 -10 h12 l6 10" fill="none" stroke="#fff" stroke-width="5"/>',
    coracao: '<path d="M0 22 C-40 -6 -32 -34 -14 -34 C-6 -34 0 -26 0 -22 C0 -26 6 -34 14 -34 C32 -34 40 -6 0 22Z" fill="none" stroke="#fff" stroke-width="5" stroke-linejoin="round"/>',
    balao: '<path d="M22 14 A26 24 0 1 0 12 22 L28 28 Z" fill="none" stroke="#fff" stroke-width="5" stroke-linejoin="round"/>',
    enviar: '<path d="M-28 -24 L30 -24 L-4 30 L-10 -4 Z M-10 -4 L30 -24" fill="none" stroke="#fff" stroke-width="5" stroke-linejoin="round"/>',
    pontos: '<circle cx="-14" r="5" fill="#fff"/><circle r="5" fill="#fff"/><circle cx="14" r="5" fill="#fff"/>',
    casa: '<path d="M-26 -2 L0 -26 L26 -2 V26 H8 V8 H-8 V26 H-26 Z" fill="none" stroke="#fff" stroke-width="5" stroke-linejoin="round"/>',
    lupa: '<circle cx="-5" cy="-5" r="20" fill="none" stroke="#fff" stroke-width="5"/><path d="M10 10 L26 26" stroke="#fff" stroke-width="6" stroke-linecap="round"/>',
    reels: '<rect x="-26" y="-26" width="52" height="52" rx="10" fill="none" stroke="#fff" stroke-width="5"/><path d="M-8 -12 L12 0 L-8 12Z" fill="#fff"/>',
    sacola: '<path d="M-24 -8 H24 L20 28 H-20 Z M-12 -8 V-16 A12 12 0 0 1 12 -16 V-8" fill="none" stroke="#fff" stroke-width="5" stroke-linejoin="round"/>',
    perfil: '<circle r="28" fill="none" stroke="#fff" stroke-width="5"/>'
  };
  const g = (n, x, y) => `<g transform="translate(${x} ${y})">${ico[n]}</g>`;
  const rotulo = (x, y, txt, vertical) => vertical
    ? `<g transform="translate(${x} ${y}) rotate(-90)"><rect x="-74" y="-25" width="148" height="50" rx="8" fill="${VERDE}"/><text x="0" y="11" text-anchor="middle" font-size="30" font-weight="800" fill="#111">${txt}</text></g>`
    : `<g transform="translate(${x} ${y})"><rect x="-80" y="-25" width="160" height="50" rx="8" fill="${VERDE}"/><text x="0" y="11" text-anchor="middle" font-size="30" font-weight="800" fill="#111">${txt}</text></g>`;
  const SVG = `<svg viewBox="0 0 1080 1920" preserveAspectRatio="none" width="100%" height="100%" font-family="Segoe UI,Arial,sans-serif" xmlns="http://www.w3.org/2000/svg">
    <path fill="${ESCURO}" fill-rule="evenodd" d="M0 0H1080V1920H0Z M35 220V1500H1045V220Z"/>
    <rect x="35" y="220" width="1010" height="1280" fill="none" stroke="rgba(255,255,255,.55)" stroke-width="3"/>
    <text x="80" y="172" font-size="50" font-weight="700" fill="${BR}">Reels</text>${g('camera', 982, 158)}
    <line x1="780" y1="0" x2="780" y2="220" stroke="${VERDE}" stroke-width="3"/>${rotulo(780, 118, '220 px', true)}
    <line x1="166" y1="220" x2="166" y2="1500" stroke="${VERDE}" stroke-width="3" opacity=".8"/>${rotulo(166, 1110, '1280 px', true)}
    <line x1="35" y1="1290" x2="1045" y2="1290" stroke="${VERDE}" stroke-width="3" opacity=".8"/>${rotulo(584, 1290, '1010 px')}
    <line x1="840" y1="1500" x2="840" y2="1920" stroke="${VERDE}" stroke-width="3"/>${rotulo(840, 1675, '420 px', true)}
    ${g('perfil', 125, 1525)}<text x="188" y="1542" font-size="48" font-weight="700" fill="${BR}">seuperfil</text>
    <text x="70" y="1635" font-size="28" fill="${BR}">Descrição     #Hashtags     ...mais</text>
    <text x="70" y="1710" font-size="28" fill="${BR}">♫ Áudio original</text>
    ${g('coracao', 1013, 1408)}${g('balao', 1013, 1515)}${g('enviar', 1013, 1625)}${g('pontos', 1013, 1712)}
    ${g('casa', 130, 1850)}${g('lupa', 335, 1850)}${g('reels', 538, 1850)}${g('sacola', 740, 1850)}${g('perfil', 950, 1850)}
  </svg>`;

  let ligado = false, alvo = null, cam = null, btn = null, ultimo = '';
  function achaAlvo() {
    const marcado = document.querySelector('[data-safezone]') || (window.SAFEZONE_ALVO && document.querySelector(window.SAFEZONE_ALVO));
    if (marcado) return marcado;
    let melhor = null, area = 0;
    for (const el of document.querySelectorAll('canvas, video, #stage, #palco, #cena, #tela, #quadro, #video, .stage, .palco')) {
      const r = el.getBoundingClientRect(); if (r.width < 40 || r.height < 40) continue;
      const nove16 = Math.abs(r.width / r.height - 9 / 16) < .06, a = r.width * r.height * (nove16 ? 4 : 1);
      if (a > area) { area = a; melhor = el; }
    }
    return melhor;
  }
  function alinha() {
    if (!ligado) return;
    if (!alvo || !alvo.isConnected) alvo = achaAlvo();
    if (alvo) {
      const r = alvo.getBoundingClientRect(), k = `${r.left},${r.top},${r.width},${r.height}`;
      if (k !== ultimo) { ultimo = k; Object.assign(cam.style, { left: r.left + 'px', top: r.top + 'px', width: r.width + 'px', height: r.height + 'px' }); }
    }
    requestAnimationFrame(alinha);
  }
  function mostrar(v) {
    if (RENDER) v = false;
    ligado = v;
    if (v && !cam) {
      cam = document.createElement('div'); cam.id = 'safezone-grade'; cam.innerHTML = SVG;
      Object.assign(cam.style, { position: 'fixed', pointerEvents: 'none', zIndex: 2147483646 });
      document.body.appendChild(cam);
    }
    if (cam) cam.style.display = v ? 'block' : 'none';
    if (btn) { btn.style.background = v ? VERDE : 'rgba(20,20,20,.75)'; btn.style.color = v ? '#111' : '#fff'; }
    ultimo = ''; if (v) { alvo = achaAlvo(); requestAnimationFrame(alinha); }
  }
  window.safezone = { mostrar, alternar: () => mostrar(!ligado), get ligada() { return ligado; } };
  addEventListener('keydown', e => {
    if (e.code !== 'KeyS' || e.ctrlKey || e.metaKey || e.altKey) return;
    const t = e.target; if (t && (t.isContentEditable || /^(INPUT|TEXTAREA|SELECT)$/.test(t.tagName))) return;
    e.preventDefault(); e.stopImmediatePropagation(); mostrar(!ligado);
  }, true);
  function botao() {
    if (RENDER || btn) return;
    btn = document.createElement('button'); btn.textContent = 'Safe zone (S)'; btn.title = 'Mostrar/ocultar a safe zone do Reels';
    Object.assign(btn.style, { position: 'fixed', left: '10px', bottom: '10px', zIndex: 2147483647, padding: '6px 12px', border: '0', borderRadius: '8px',
      font: '600 13px Segoe UI,Arial,sans-serif', background: 'rgba(20,20,20,.75)', color: '#fff', cursor: 'pointer', opacity: '.85' });
    btn.onclick = () => mostrar(!ligado); document.body.appendChild(btn);
  }
  if (document.body) botao(); else addEventListener('DOMContentLoaded', botao);
})();
