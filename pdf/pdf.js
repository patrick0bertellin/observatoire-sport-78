// Fabrique le PDF de la fiche dans le navigateur, sans passer par la fenêtre d'impression.
// La fiche est copiée dans un cadre caché à la largeur d'une page A4, avec les règles
// d'impression de fiche.css. Chaque texte, trait et image est ensuite reporté dans le PDF
// à la position calculée par le navigateur : le texte reste net et sélectionnable.
(() => {
const DOSSIER = new URL('.', document.currentScript.src).href;
const MM = 96 / 25.4, PT = .75, MARGE = 12 * MM, LARGEUR = 186 * MM, HAUTEUR = 272 * MM, ECART = 4 * MM;
const GRAISSES = [400, 500, 600, 700, 800], MONTANTE = 968 / 1219; // métriques de Montserrat
const MOT = /[^\s\u00a0\u202f\u2009]+/g; // les espaces ne sont pas écrites : chaque mot a sa position
let outils;

const lire = async (u, delai) => { const r = await fetch(u, delai ? { signal: AbortSignal.timeout(delai) } : {}); if (!r.ok) throw Error(u + ' ' + r.status); return r.arrayBuffer(); };
const base64 = b => { const o = new Uint8Array(b); let s = ''; for (let i = 0; i < o.length; i += 32768) s += String.fromCharCode(...o.subarray(i, i + 32768)); return btoa(s); };
const charger = () => outils ||= Promise.all([
  new Promise((ok, non) => { const s = document.createElement('script'); s.src = DOSSIER + 'jspdf.umd.min.js'; s.onload = ok; s.onerror = () => non(Error('jspdf')); document.head.append(s); }),
  ...GRAISSES.map(g => lire(`${DOSSIER}montserrat-${g}.ttf`)),
]).then(([, ...polices]) => polices).catch(e => { outils = null; throw e; });

// Couleur calculée : [r, v, b, opacité], ou null si elle est invisible.
const couleur = (c, o = 1) => { const m = /^rgba?\(([^)]+)\)/.exec(c); if (!m) return null; const v = m[1].split(/[\s,/]+/).map(Number), a = (v[3] ?? 1) * o; return a > 0 ? [v[0], v[1], v[2], a] : null; };

// Copie de la fiche, mise en page comme à l'impression.
async function cadre(fiche, polices) {
  const f = document.createElement('iframe');
  f.setAttribute('aria-hidden', 'true'); f.tabIndex = -1;
  f.style.cssText = `position:absolute;left:-9999px;top:0;width:${LARGEUR}px;height:1000px;border:0;visibility:hidden`;
  const css = document.querySelector('link[href^="fiche.css"]').href;
  const pret = new Promise(ok => { f.onload = ok; });
  f.srcdoc = `<!DOCTYPE html><html lang="fr"><head><base href="${document.baseURI.replace(/"/g, '%22')}"><link rel="stylesheet" href="${css}"></head><body></body></html>`;
  document.body.append(f); await pret;
  const d = f.contentDocument, w = f.contentWindow;
  for (const s of d.styleSheets) for (const r of s.cssRules) if (r.media) r.media.mediaText = r.media.mediaText.includes('print') ? 'all' : 'not all';
  await Promise.all(polices.map((b, i) => new w.FontFace('Montserrat', b.slice(0), { weight: String(GRAISSES[i]) }).load().then(p => d.fonts.add(p))));
  d.body.innerHTML = fiche.outerHTML;
  await Promise.all([...d.images].map(i => i.decode().catch(() => {})));
  return f;
}

// Fond OpenStreetMap : les tuiles de la carte, relues dans le cache du navigateur.
async function tuiles(d) {
  const T = new Map();
  await Promise.all([...d.querySelectorAll('svg.carte')].map(async s => {
    if (!s.getClientRects().length) return;
    const L = await Promise.all([...s.querySelectorAll('image')].map(i => lire(i.getAttribute('href') || `https://tile.openstreetmap.org/${i.dataset.t}.png`, 8000).then(b => { T.set(i, new Uint8Array(b)); return 1; }).catch(() => 0)));
    s.classList.toggle('osm', L.includes(1));
  }));
  return T;
}

// Image du document (logos), en JPEG sur fond blanc.
function image(i, l, h) {
  const c = document.createElement('canvas'); c.width = Math.round(l * 4); c.height = Math.round(h * 4);
  const x = c.getContext('2d'); x.fillStyle = '#fff'; x.fillRect(0, 0, c.width, c.height); x.drawImage(i, 0, 0, c.width, c.height);
  return c.toDataURL('image/jpeg', .93);
}

// Tracé SVG réduit à des segments et des courbes, en coordonnées de la page.
function trace(d, P) {
  const J = d.match(/[a-z]|-?(?:\d+\.?\d*|\.\d+)(?:e-?\d+)?/gi) || [], S = [];
  let i = 0, c = '', x = 0, y = 0, dx = 0, dy = 0; const nb = () => +J[i++];
  while (i < J.length) {
    if (/[a-z]/i.test(J[i])) c = J[i++];
    const r = c == c.toLowerCase(), C = c.toUpperCase(), X = () => nb() + (r ? x : 0), Y = () => nb() + (r ? y : 0);
    if (C == 'Z') { S.push(['Z']); x = dx; y = dy; continue; }
    if (C == 'M') { const a = X(), b = Y(); x = dx = a; y = dy = b; S.push(['M', ...P(x, y)]); c = r ? 'l' : 'L'; }
    else if (C == 'L') { const a = X(), b = Y(); x = a; y = b; S.push(['L', ...P(x, y)]); }
    else if (C == 'H') { x = X(); S.push(['L', ...P(x, y)]); }
    else if (C == 'V') { y = Y(); S.push(['L', ...P(x, y)]); }
    else if (C == 'Q') { const a = X(), b = Y(), e = X(), g = Y(); S.push(['C', ...P(x + (a - x) * 2 / 3, y + (b - y) * 2 / 3), ...P(e + (a - e) * 2 / 3, g + (b - g) * 2 / 3), ...P(e, g)]); x = e; y = g; }
    else throw Error('tracé ' + c);
  }
  return S;
}
const K = .5523;
const ellipse = (x, y, r) => [['M', x + r, y], ['C', x + r, y + K * r, x + K * r, y + r, x, y + r], ['C', x - K * r, y + r, x - r, y + K * r, x - r, y], ['C', x - r, y - K * r, x - K * r, y - r, x, y - r], ['C', x + K * r, y - r, x + r, y - K * r, x + r, y], ['Z']];
function boite(x, y, l, h, R = [0, 0, 0, 0]) {
  const [a, b, c, d] = R.map(r => Math.min(r, l / 2, h / 2)), k = 1 - K;
  return [['M', x + a, y], ['L', x + l - b, y], ['C', x + l - b * k, y, x + l, y + b * k, x + l, y + b], ['L', x + l, y + h - c], ['C', x + l, y + h - c * k, x + l - c * k, y + h, x + l - c, y + h], ['L', x + d, y + h], ['C', x + d * k, y + h, x, y + h - d * k, x, y + h - d], ['L', x, y + a], ['C', x, y + a * k, x + a * k, y, x + a, y], ['Z']];
}

// Relève tout ce qui est visible dans une page de la fiche, dans l'ordre d'affichage.
function relever(pg, T) {
  const w = pg.ownerDocument.defaultView, O = [], haut = pg.getBoundingClientRect().top + w.scrollY, tete = pg.querySelector('header');
  const st = e => w.getComputedStyle(e), graisse = s => GRAISSES.reduce((a, g) => Math.abs(g - s.fontWeight) < Math.abs(a - s.fontWeight) ? g : a);
  const rect = r => ({ x: r.left, y: r.top + w.scrollY - haut, l: r.width, h: r.height });
  let ctx;
  const mettre = o => O.push(Object.assign(o, ctx));

  function dessin(svg) {
    const b = rect(svg.getBoundingClientRect()), D = [];
    for (const e of svg.querySelectorAll('image,path,rect,circle,line,polyline,text')) {
      if (!e.getClientRects().length && e.tagName != 'line') continue;
      const m = e.getScreenCTM(), P = (x, y) => [m.a * x + m.e, m.d * y + m.f + w.scrollY - haut], v = a => +(e.getAttribute(a) || 0), s = st(e);
      if (s.display == 'none') continue;
      if (e.tagName == 'image') { if (T.has(e)) { const [x, y] = P(v('x'), v('y')); D.push({ g: 'image', x, y, l: m.a * v('width'), h: m.d * v('height'), src: T.get(e), f: 'PNG' }); } continue; }
      const plein = couleur(s.fill, +s.fillOpacity), trait = couleur(s.stroke, +s.strokeOpacity), ep = parseFloat(s.strokeWidth) * m.a;
      if (e.tagName == 'text') {
        const t = e.textContent; if (!t.trim()) continue;
        const halo = s.paintOrder.startsWith('stroke') && trait, mots = [...t.matchAll(MOT)].map(q => {
          const p = e.getStartPositionOfChar(q.index), [x, y] = P(p.x, p.y);
          return { g: 'texte', t: q[0], x, y, l: e.getSubStringLength(q.index, q[0].length) * m.a, c: parseFloat(s.fontSize) * m.a, w: graisse(s), plein };
        });
        // tous les contours d'abord, pour qu'aucun ne recouvre le mot voisin
        if (halo) mots.forEach(q => D.push({ ...q, plein: null, halo, ep }));
        D.push(...mots);
        continue;
      }
      let S;
      if (e.tagName == 'path') S = trace(e.getAttribute('d'), P);
      else if (e.tagName == 'rect') { const [x, y] = P(v('x'), v('y')); S = boite(x, y, m.a * v('width'), m.d * v('height')); }
      else if (e.tagName == 'circle') { const [x, y] = P(v('cx'), v('cy')); S = ellipse(x, y, v('r') * m.a); }
      else if (e.tagName == 'line') S = [['M', ...P(v('x1'), v('y1'))], ['L', ...P(v('x2'), v('y2'))]];
      else { const q = e.getAttribute('points').trim().split(/[\s,]+/).map(Number); S = []; for (let i = 0; i < q.length; i += 2) S.push([i ? 'L' : 'M', ...P(q[i], q[i + 1])]); }
      if (plein || trait) D.push({ g: 'trace', S, plein, trait: ep ? trait : null, ep });
    }
    mettre({ g: 'svg', ...b, D, coupe: svg.classList.contains('carte') });
  }

  function texte(n) {
    const e = n.parentElement, s = st(e), c = parseFloat(s.fontSize), plein = couleur(s.color), r = n.ownerDocument.createRange();
    const num = tete.contains(e) && e.tagName == 'U';
    for (const m of n.data.matchAll(MOT)) {
      // un mot coupé en fin de ligne donne plusieurs morceaux
      let M = null; const fin = () => { if (M && M.t) mettre({ g: 'texte', ...M, c, w: graisse(s), plein, num }); M = null; };
      for (let i = m.index; i < m.index + m[0].length; i++) {
        r.setStart(n, i); r.setEnd(n, i + 1); const q = r.getClientRects(); if (!q.length) continue;
        const b = rect(q[q.length - 1]), y = b.y + b.h * MONTANTE; let t = n.data[i];
        if (t == '\u00ad') { if (b.l < .5) continue; t = '-'; }
        if (M && Math.abs(M.y - y) > 2) fin();
        if (!M) M = { t: '', x: b.x, y, l: 0 };
        M.t += t; M.l = b.x + b.l - M.x;
      }
      fin();
    }
  }

  (function parcourir(e) {
    const s = st(e); if (s.display == 'none') return;
    const avant = ctx; ctx = { ...ctx, tete: tete.contains(e) };
    if (e.tagName == 'TR') ctx.tr = e;
    if (e.tagName.toLowerCase() == 'svg') { dessin(e); ctx = avant; return; }
    const b = rect(e.getBoundingClientRect()), fond = couleur(s.backgroundColor);
    if (fond && b.l && b.h) mettre({ g: 'boite', ...b, plein: fond, R: ['TopLeft', 'TopRight', 'BottomRight', 'BottomLeft'].map(k => parseFloat(s[`border${k}Radius`]) || 0) });
    for (const [k, x, y, l, h] of [['Top', b.x, b.y, b.l, 0], ['Bottom', b.x, b.y + b.h, b.l, 0], ['Left', b.x, b.y, 0, b.h], ['Right', b.x + b.l, b.y, 0, b.h]]) {
      const ep = parseFloat(s[`border${k}Width`]), c = ep && s[`border${k}Style`] == 'solid' && couleur(s[`border${k}Color`]); if (!c) continue;
      mettre({ g: 'boite', x: k == 'Right' ? x - ep : x, y: k == 'Bottom' ? y - ep : y, l: l || ep, h: h || ep, plein: c, R: [0, 0, 0, 0] });
    }
    if (e.tagName == 'LI') { const c = parseFloat(s.fontSize); mettre({ g: 'puce', x: b.x - c * .85, y: b.y + parseFloat(s.paddingTop) + parseFloat(s.lineHeight) / 2, r: c * .17, plein: couleur(s.color) }); }
    if (e.tagName == 'IMG' && e.naturalWidth && b.l) {
      let { x, y, l, h } = b; const k = Math.min(l / e.naturalWidth, h / e.naturalHeight), L = e.naturalWidth * k, H = e.naturalHeight * k;
      const m = parseFloat(s.paddingLeft) || 0; x += (l - L) / 2 + m; y += (h - H) / 2; mettre({ g: 'image', x, y, l: L, h: H, src: image(e, L, H), f: 'JPEG' });
    }
    if (e.tagName == 'A' && /^https?:/.test(e.href)) for (const r of e.getClientRects()) mettre({ g: 'lien', ...rect(r), url: e.href });
    for (const n of e.childNodes) if (n.nodeType == 3) texte(n); else if (n.nodeType == 1) parcourir(n);
    ctx = avant;
  })(pg);

  // Coupures : ne jamais trancher une section qui tient sur une page, une ligne ou un titre.
  const h0 = rect(tete.getBoundingClientRect()).h, main = pg.querySelector('main'), debut = h0 + ECART, place = HAUTEUR - debut, B = [];
  let bas = 0;
  for (const e of main.querySelectorAll('*')) {
    if (e.closest('svg') && e.tagName != 'svg' || !e.getClientRects().length) continue;
    const b = rect(e.getBoundingClientRect()); bas = Math.max(bas, b.y + b.h);
    if (/^(TR|LI|P|H2|H3|svg)$/.test(e.tagName) || e.matches('.k,.r,.g,.leg') || e.matches('section,details,.two') && b.h <= place) B.push([b.y, b.y + b.h]);
    if (/^(H2|H3)$/.test(e.tagName) && e.nextElementSibling) B.push([b.y, rect(e.nextElementSibling.getBoundingClientRect()).y + 60]);
  }
  const L = []; let y = debut;
  for (;;) {
    const page = { de: y, tr: null, dec: 0 };
    // un tableau coupé reprend sa ligne de titres
    if (L.length) for (const t of main.querySelectorAll('table')) {
      const b = rect(t.getBoundingClientRect()), l = t.rows[0]; if (b.y < y - 1 && b.y + b.h > y + 1 && l?.querySelector('th[scope=col]') && l.getClientRects().length && !t.closest('.two')) { page.tr = l; page.dec = l.getBoundingClientRect().height; }
    }
    let a = y + place - page.dec;
    if (a >= bas - 1) { page.a = Infinity; L.push(page); break; }
    const limite = a;
    for (let bouge = true; bouge;) { bouge = false; for (const [h, b] of B) if (h < a - .5 && b > a + .5 && h > y + 1) { a = h; bouge = true; } }
    if (a <= y + 1) a = limite;
    page.a = a; L.push(page); y = a;
  }
  return { O, L, debut };
}

// Écrit les éléments relevés dans le PDF.
function ecrire(pdf, R) {
  const total = R.reduce((s, r) => s + r.L.length, 0); let numero = 0;
  const X = x => (x + MARGE) * PT, etats = new Map();
  const opacite = (f, t) => { const k = f + '/' + t; if (!etats.has(k)) etats.set(k, new pdf.GState({ opacity: f, 'stroke-opacity': t })); pdf.setGState(etats.get(k)); };
  const dessiner = (o, Y) => {
    if (o.g == 'image') pdf.addImage(o.src, o.f, X(o.x), Y(o.y), o.l * PT, o.h * PT, undefined, 'FAST');
    else if (o.g == 'trace') {
      for (const [c, ...v] of o.S) {
        const p = v.map((z, i) => i % 2 ? Y(z) : X(z));
        if (c == 'M') pdf.moveTo(...p); else if (c == 'L') pdf.lineTo(...p); else if (c == 'C') pdf.curveTo(...p); else pdf.close();
      }
      opacite(o.plein?.[3] ?? 1, o.trait?.[3] ?? 1);
      if (o.plein) pdf.setFillColor(...o.plein.slice(0, 3));
      if (o.trait) { pdf.setDrawColor(...o.trait.slice(0, 3)); pdf.setLineWidth(o.ep * PT); }
      if (o.plein && o.trait) pdf.fillStrokeEvenOdd(); else if (o.plein) pdf.fillEvenOdd(); else pdf.stroke();
      opacite(1, 1);
    } else if (o.g == 'texte') {
      let t = o.t, x = o.x; pdf.setFont('Montserrat', 'normal', o.w); pdf.setFontSize(o.c * PT);
      const large = pdf.getTextWidth(t);
      if (o.num) { x = o.x + o.l - pdf.getTextWidth(t = `${numero}/${total}`) / PT; }
      const charSpace = o.num || t.length < 2 ? 0 : (o.l * PT - large) / t.length;
      if (o.halo) { pdf.setDrawColor(...o.halo.slice(0, 3)); pdf.setLineWidth(o.ep * PT); pdf.text(t, X(x), Y(o.y), { charSpace, renderingMode: 'stroke' }); }
      if (o.plein) { pdf.setTextColor(...o.plein.slice(0, 3)); pdf.text(t, X(x), Y(o.y), { charSpace, renderingMode: 'fill' }); }
    }
  };
  for (const { O, L, debut } of R) for (const page of L) {
    if (numero++) pdf.addPage();
    pdf.setLineJoin('round');
    const corps = debut + page.dec, bas = Math.min(page.a, page.de + HAUTEUR - corps);
    const poser = (o, dy, h = -1e9, b = 1e9) => {
      const Y = y => (y + dy + MARGE) * PT;
      if (o.g == 'boite') { const y = Math.max(o.y, h), f = Math.min(o.y + o.h, b); if (f > y) dessiner({ g: 'trace', S: boite(o.x, y, o.l, f - y, o.R), plein: o.plein }, Y); }
      else if (o.g == 'puce') dessiner({ g: 'trace', S: ellipse(o.x, o.y, o.r), plein: o.plein }, Y);
      else if (o.g == 'lien') pdf.link(X(o.x), Y(o.y), o.l * PT, o.h * PT, { url: o.url });
      else if (o.g == 'svg') {
        if (o.coupe) { pdf.saveGraphicsState(); pdf.rect(X(o.x), Y(o.y), o.l * PT, o.h * PT, null); pdf.clip(); pdf.discardPath(); }
        o.D.forEach(q => dessiner(q, Y));
        if (o.coupe) pdf.restoreGraphicsState();
      } else dessiner(o, Y);
    };
    for (const o of O) if (o.tete) poser(o, 0);
    if (page.tr) for (const o of O) if (o.tr == page.tr) poser(o, debut - page.trY);
    for (const o of O) {
      if (o.tete) continue;
      const dans = o.g == 'boite' ? o.y < page.a - .1 && o.y + o.h > page.de + .1 : o.y >= page.de - .5 && o.y < page.a - .5;
      if (dans) poser(o, corps - page.de, page.de, page.a == Infinity ? 1e9 : bas);
    }
  }
}

window.telechargerFiche = async () => {
  const fiche = document.getElementById('out'), titre = fiche.querySelector('h1').textContent.trim();
  const polices = await charger(), f = await cadre(fiche, polices);
  try {
    const d = f.contentDocument, T = await tuiles(d);
    const R = [...d.querySelectorAll('.pg')].map(pg => { const r = relever(pg, T), h = pg.getBoundingClientRect().top; r.L.forEach(p => { if (p.tr) p.trY = p.tr.getBoundingClientRect().top - h; }); return r; });
    const pdf = new window.jspdf.jsPDF({ unit: 'pt', format: 'a4', compress: true, putOnlyUsedFonts: true });
    polices.forEach((b, i) => { const n = `montserrat-${GRAISSES[i]}.ttf`; pdf.addFileToVFS(n, base64(b)); pdf.addFont(n, 'Montserrat', 'normal', GRAISSES[i], 'Identity-H'); });
    pdf.setProperties({ title: document.title, author: 'CDOS 78', subject: 'Atlas du sport en Yvelines' }); pdf.setLanguage('fr-FR');
    ecrire(pdf, R);
    const nom = titre.normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/œ/gi, 'oe').toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');
    await pdf.save(`${bouton.dataset.nom || 'fiche'}-${nom}.pdf`, { returnPromise: true });
  } finally { f.remove(); }
};

// Bouton « Télécharger la fiche »
const bouton = document.getElementById('imp');
bouton.onclick = async () => {
  const texte = bouton.textContent, av = document.getElementById('av');
  bouton.disabled = true; bouton.textContent = 'Préparation du PDF…'; bouton.setAttribute('aria-busy', 'true');
  try { await window.telechargerFiche(); if (av.dataset.pdf) { av.textContent = ''; delete av.dataset.pdf; } }
  catch (e) { console.error(e); av.dataset.pdf = 1; av.textContent = 'Le PDF n’a pas pu être créé. Vérifiez votre connexion et réessayez.'; }
  bouton.disabled = false; bouton.textContent = texte; bouton.removeAttribute('aria-busy');
};
})();
