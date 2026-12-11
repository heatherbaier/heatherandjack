// Shared drawing for the wedding site: watercolor Blue Ridge headers, and static maps
// drawn from storymap-data.json (Census outlines in Albers USA, scale 1300).
(() => {
  const css = (n) => getComputedStyle(document.documentElement).getPropertyValue(n).trim();
  const dprOf = (cap = 2) => Math.min(window.devicePixelRatio || 1, cap);
  function rand(seed) { let s = (seed * 2654435761) >>> 0; return () => ((s = (s * 1664525 + 1013904223) >>> 0) / 4294967296); }

  // ---------- Watercolor ridges ----------
  function valueNoise(seed) {
    const r = rand(seed), v = Array.from({ length: 1024 }, r);
    return (x) => { const i = Math.floor(x), f = x - i, u = f * f * (3 - 2 * f); const a = v[i & 1023], b = v[(i + 1) & 1023]; return a + (b - a) * u; };
  }
  function ridgeHeight(n, x) {
    let s = 0, amp = 1, freq = 1, norm = 0;
    for (let o = 0; o < 5; o++) { s += amp * (1 - Math.abs(n(x * freq + o * 31.7) * 2 - 1)); norm += amp; amp *= 0.5; freq *= 2.05; }
    const broad = n(x * 0.35 + 400);
    return 0.55 * broad + 0.45 * (s / norm);
  }
  const hex = (h) => [1, 3, 5].map(i => parseInt(h.slice(i, i + 2), 16));
  const rgba = (c, a) => `rgba(${c[0]},${c[1]},${c[2]},${a})`;
  const mix = (a, b, t) => a.map((v, i) => Math.round(v + (b[i] - v) * t));

  let grain = null;
  function grainPattern(ctx) {
    if (!grain) {
      grain = document.createElement('canvas'); grain.width = grain.height = 160;
      const g = grain.getContext('2d'), img = g.createImageData(160, 160), r = rand(99);
      for (let i = 0; i < img.data.length; i += 4) { const v = 120 + r() * 135; img.data[i] = img.data[i + 1] = img.data[i + 2] = v; img.data[i + 3] = 255; }
      g.putImageData(img, 0, 0);
    }
    return ctx.createPattern(grain, 'repeat');
  }

  const RIDGES = ['#D3DEE6', '#B4C7D5', '#8FA9BE', '#6B88A2', '#4B6883', '#2F4A62'];
  const FALL = ['#B5653A', '#C99A45', '#8E3A2E', '#A4532B'];

  function paintWatercolor(canvas) {
    const box = canvas.getBoundingClientRect();
    if (!box.width || !box.height) return;
    const W = box.width, H = box.height, dpr = dprOf(1.5);
    canvas.width = Math.round(W * dpr); canvas.height = Math.round(H * dpr);
    const ctx = canvas.getContext('2d');
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    ctx.clearRect(0, 0, W, H);
    const seed = Number(canvas.dataset.seed || 3);
    const horizon = Number(canvas.dataset.horizon || 0.5);
    const r = rand(seed), n = valueNoise(seed);
    const blur = (px) => { ctx.filter = px ? `blur(${px}px)` : 'none'; };
    const paper = hex(css('--paper') || '#F4F2ED');
    const span = 1 - horizon;

    // Sky: a faint cool wash fading down to the ridges.
    const sky = ctx.createLinearGradient(0, 0, 0, H * horizon);
    sky.addColorStop(0, 'rgba(206,220,229,0.55)'); sky.addColorStop(1, 'rgba(206,220,229,0)');
    ctx.fillStyle = sky; ctx.fillRect(0, 0, W, H * horizon);

    const cloud = (cx, cy, rx, ry, a) => {
      ctx.save(); ctx.translate(cx, cy); ctx.scale(1, ry / rx);
      const g = ctx.createRadialGradient(0, 0, 0, 0, 0, rx);
      g.addColorStop(0, `rgba(250,250,248,${a})`); g.addColorStop(1, 'rgba(250,250,248,0)');
      ctx.fillStyle = g; ctx.beginPath(); ctx.arc(0, 0, rx, 0, Math.PI * 2); ctx.fill(); ctx.restore();
    };

    RIDGES.forEach((col, li) => {
      const c = hex(col);
      const t = li / (RIDGES.length - 1);
      const base = H * (horizon + span * (0.1 + 0.8 * t));
      const amp = H * span * (0.42 - 0.18 * t);
      const freq = 1 / (620 - 300 * t);
      const off = li * 97.3;
      const ys = [];
      for (let x = -20; x <= W + 20; x += 4) ys.push([x, base - amp * ridgeHeight(n, x * freq + off)]);
      const top = Math.min(...ys.map(p => p[1]));
      const ridgePath = () => {
        ctx.beginPath(); ctx.moveTo(-20, H + 20);
        ys.forEach(([x, y]) => ctx.lineTo(x, y));
        ctx.lineTo(W + 20, H + 20); ctx.closePath();
      };
      // Layered translucent passes with small offsets read as a wet wash.
      const grad = ctx.createLinearGradient(0, top, 0, base + amp * 0.6);
      grad.addColorStop(0, rgba(c, 1)); grad.addColorStop(1, rgba(mix(c, paper, 0.45), 1));
      for (let p = 0; p < 5; p++) {
        ctx.save(); ctx.translate((r() - 0.5) * 7, (r() - 0.5) * 5);
        ctx.globalAlpha = 0.24; blur(1.5 + r() * 2); ctx.fillStyle = grad; ridgePath(); ctx.fill(); ctx.restore();
      }
      // Pigment pools along the crest.
      ctx.save(); blur(1.4); ctx.globalAlpha = 0.35; ctx.strokeStyle = rgba(mix(c, [20, 35, 50], 0.25), 1); ctx.lineWidth = 2.2;
      ctx.beginPath(); ys.forEach(([x, y], i) => i ? ctx.lineTo(x, y + 1) : ctx.moveTo(x, y + 1)); ctx.stroke(); ctx.restore();
      blur(0);

      // Autumn color on the two nearest ridges.
      if (li >= RIDGES.length - 2) {
        const dabs = Math.round(W / (li === RIDGES.length - 1 ? 16 : 24));
        for (let d = 0; d < dabs; d++) {
          const x = r() * W, i = Math.max(0, Math.min(ys.length - 1, Math.round((x + 20) / 4)));
          const y = ys[i][1] + 6 + Math.pow(r(), 1.6) * amp * 0.9;
          ctx.save(); blur(2 + r() * 3); ctx.globalAlpha = 0.16 + r() * 0.2;
          ctx.fillStyle = FALL[Math.floor(r() * FALL.length)];
          ctx.beginPath(); ctx.ellipse(x, y, 3 + r() * 9, 2 + r() * 5, r() * 3, 0, Math.PI * 2); ctx.fill(); ctx.restore();
        }
      }
      // Mist settling in the valley in front of each ridge, and cloud caught on the far ones.
      if (li < RIDGES.length - 1) {
        const m = ctx.createLinearGradient(0, base - amp * 0.15, 0, base + amp * 0.35);
        m.addColorStop(0, rgba(paper, 0)); m.addColorStop(0.6, rgba(paper, 0.5)); m.addColorStop(1, rgba(paper, 0));
        ctx.fillStyle = m; ctx.fillRect(0, base - amp * 0.15, W, amp * 0.5);
      }
      if (li <= 1) {
        for (let k = 0; k < 5; k++) cloud(r() * W, top + amp * (0.15 + r() * 0.3), 120 + r() * 220, 26 + r() * 30, 0.55);
      }
    });
    blur(0);

    // Paper grain on the paint only.
    ctx.save(); ctx.globalCompositeOperation = 'source-atop'; ctx.globalAlpha = 0.07; ctx.fillStyle = grainPattern(ctx); ctx.fillRect(0, 0, W, H); ctx.restore();

    // Ragged bottom edge where the wash dries into the paper.
    ctx.save(); ctx.globalCompositeOperation = 'destination-out'; blur(5);
    ctx.beginPath(); ctx.moveTo(-20, H + 20);
    for (let x = -20; x <= W + 20; x += 8) ctx.lineTo(x, H - 14 - n(x * 0.02 + 700) * 30);
    ctx.lineTo(W + 20, H + 20); ctx.closePath(); ctx.fillStyle = '#000'; ctx.fill(); ctx.restore();
    blur(0);
  }

  // ---------- Map data ----------
  let dataPromise = null;
  function mapData() {
    if (!dataPromise) {
      dataPromise = fetch('storymap-data.json').then(r => r.json()).then(d => ({
        nation: new Path2D(d.nation), states: new Path2D(d.states), va: new Path2D(d.va), counties: new Path2D(d.counties)
      }));
    }
    return dataPromise;
  }

  // ---------- Static map ----------
  // spec: { center: [x, y] in map units, span: map units across the canvas width,
  //         points: [{ xy, label, kind: 'venue'|'stop'|'airport'|'town'|'park', dx, dy }],
  //         route: [[[x, y], [x, y]], ...] }
  function staticMap(canvas, spec) {
    const ctx = canvas.getContext('2d');
    let paths = null;
    const C = {
      water: css('--water'), land: css('--land'), landHi: css('--land-hi'), ink: css('--ink'), paper: css('--paper'),
      blue: css('--blue'), copper: css('--copper'), pine: css('--pine'), body: css('--body'), mono: css('--mono')
    };
    function draw() {
      const box = canvas.getBoundingClientRect();
      if (!box.width) return;
      const dpr = dprOf();
      canvas.width = Math.round(box.width * dpr); canvas.height = Math.round(box.height * dpr);
      const k = box.width / spec.span;
      const ox = box.width / 2 - spec.center[0] * k, oy = box.height / 2 - spec.center[1] * k;
      const S = (xy) => [ox + xy[0] * k, oy + xy[1] * k];
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      ctx.fillStyle = C.water; ctx.fillRect(0, 0, box.width, box.height);
      if (!paths) return;
      ctx.setTransform(dpr * k, 0, 0, dpr * k, dpr * ox, dpr * oy);
      ctx.lineJoin = 'round';
      ctx.fillStyle = C.land; ctx.fill(paths.nation);
      if (spec.highlightVA) { ctx.fillStyle = C.landHi; ctx.fill(paths.va); }
      if (k > 6) { ctx.strokeStyle = '#B9C4C6'; ctx.lineWidth = 0.8 / k; ctx.setLineDash([4 / k, 3 / k]); ctx.stroke(paths.counties); ctx.setLineDash([]); }
      ctx.strokeStyle = '#FFFFFF'; ctx.lineWidth = 1.4 / k; ctx.stroke(paths.states);
      ctx.strokeStyle = '#9FB2BC'; ctx.lineWidth = 0.9 / k; ctx.stroke(paths.nation);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

      if (spec.route && spec.route.length) {
        ctx.strokeStyle = C.copper; ctx.globalAlpha = 0.9; ctx.lineWidth = 1.6; ctx.setLineDash([6, 5]);
        ctx.beginPath();
        spec.route.forEach((seg) => {
          const [a, b] = [S(seg[0]), S(seg[1])];
          const dx = b[0] - a[0], dy = b[1] - a[1];
          const cx = (a[0] + b[0]) / 2 + dy * 0.2 * (dx > 0 ? -1 : 1), cy = (a[1] + b[1]) / 2 - Math.abs(dx) * 0.2;
          ctx.moveTo(a[0], a[1]); ctx.quadraticCurveTo(cx, cy, b[0], b[1]);
        });
        ctx.stroke(); ctx.setLineDash([]); ctx.globalAlpha = 1;
      }

      ctx.textBaseline = 'middle';
      for (const p of spec.points || []) {
        const [x, y] = S(p.xy);
        const dx = p.dx ?? 9, dy = p.dy ?? 0;
        if (p.kind === 'park') {
          ctx.font = `italic 15px ${C.body}`; ctx.fillStyle = C.pine; ctx.textAlign = 'center'; ctx.fillText(p.label, x, y); continue;
        }
        if (p.kind === 'venue') {
          ctx.fillStyle = 'rgba(164,83,43,.18)'; ctx.beginPath(); ctx.arc(x, y, 15, 0, 7); ctx.fill();
          ctx.fillStyle = C.copper; ctx.beginPath(); ctx.arc(x, y, 7, 0, 7); ctx.fill();
          ctx.strokeStyle = C.paper; ctx.lineWidth = 2; ctx.stroke();
          ctx.font = `italic 17px ${C.body}`;
        } else if (p.kind === 'airport') {
          ctx.fillStyle = C.ink; ctx.fillRect(x - 4, y - 4, 8, 8);
          ctx.font = `500 12px ${C.mono}`;
        } else if (p.kind === 'stop') {
          ctx.fillStyle = C.blue; ctx.beginPath(); ctx.arc(x, y, 4.5, 0, 7); ctx.fill();
          ctx.strokeStyle = C.paper; ctx.lineWidth = 1.5; ctx.stroke();
          ctx.font = `15px ${C.body}`;
        } else {
          ctx.fillStyle = '#5B6873'; ctx.beginPath(); ctx.arc(x, y, 2.5, 0, 7); ctx.fill();
          ctx.font = `15px ${C.body}`;
        }
        ctx.fillStyle = C.ink;
        ctx.textAlign = dx < 0 ? 'right' : 'left';
        ctx.lineWidth = 4; ctx.strokeStyle = 'rgba(238,235,227,.85)'; ctx.strokeText(p.label, x + dx, y + dy);
        ctx.fillText(p.label, x + dx, y + dy);
      }
    }
    mapData().then(p => { paths = p; draw(); }).catch(() => {
      const box = canvas.getBoundingClientRect();
      ctx.setTransform(dprOf(), 0, 0, dprOf(), 0, 0);
      ctx.fillStyle = C.ink; ctx.font = `16px ${C.body}`; ctx.fillText('The map could not load. Reload the page to try again.', 16, box.height / 2);
    });
    new ResizeObserver(draw).observe(canvas);
    if (document.fonts && document.fonts.ready) document.fonts.ready.then(draw);
  }

  // ---------- Page text from content.md ----------
  // "## key" starts a block, "### heading" an item inside it; "Field: value" lines at the
  // top of a block or item are fields; the rest is Markdown body.
  const esc = (s) => s.replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
  const safeUrl = (u) => (/^(https?:\/\/|mailto:|#)/i.test(u) || /^[\w./#-]+$/.test(u)) ? u : '#';
  function inline(s) {
    return esc(s)
      .replace(/\[([^\]]+)\]\(([^)\s]+)\)/g, (m, t, u) => `<a href="${safeUrl(u)}">${t}</a>`)
      .replace(/\*\*([^*]+)\*\*/g, '<strong>$1</strong>')
      .replace(/\*([^*]+)\*/g, '<em>$1</em>');
  }
  function markdown(text) {
    return text.trim().split(/\n\s*\n/).filter(Boolean).map((para) => {
      const lines = para.split('\n').map((l) => l.trim());
      if (lines.every((l) => /^[-*]\s/.test(l))) return '<ul>' + lines.map((l) => `<li>${inline(l.slice(2))}</li>`).join('') + '</ul>';
      return `<p>${inline(lines.join(' '))}</p>`;
    }).join('');
  }
  function parseContent(src) {
    src = src.replace(/<!--[\s\S]*?-->/g, '');
    const blocks = {};
    let cur = null, item = null, m;
    for (const raw of src.split('\n')) {
      const line = raw.replace(/\s+$/, '');
      if ((m = line.match(/^##\s+(\S+)\s*$/))) { cur = { fields: {}, lines: [], items: [] }; blocks[m[1]] = cur; item = null; continue; }
      if (!cur) continue;
      if ((m = line.match(/^###\s+(.+)$/))) { item = { heading: m[1].trim(), fields: {}, lines: [] }; cur.items.push(item); continue; }
      if (/^#(\s|$)/.test(line)) continue;
      const t = item || cur;
      if (!t.lines.some((l) => l.trim()) && (m = line.match(/^([A-Za-z][A-Za-z0-9 ’'&-]{0,30}):(?:\s+(.*))?$/))) { t.fields[m[1].trim()] = (m[2] || '').trim(); continue; }
      t.lines.push(line);
    }
    const finish = (t) => { t.body = t.lines.join('\n').trim(); t.html = t.body ? markdown(t.body) : ''; };
    Object.values(blocks).forEach((b) => { finish(b); b.items.forEach(finish); });
    return blocks;
  }

  function fillItem(frag, it) {
    frag.querySelectorAll('[data-i-if]').forEach((el) => { if (!it.fields[el.dataset.iIf]) el.remove(); });
    frag.querySelectorAll('[data-i-unless]').forEach((el) => { if (it.fields[el.dataset.iUnless]) el.remove(); });
    frag.querySelectorAll('[data-i]').forEach((el) => {
      const f = el.dataset.i, v = f === '@heading' ? it.heading : it.fields[f];
      if (v != null) el.textContent = v;
    });
    frag.querySelectorAll('[data-i-md]').forEach((el) => { if (it.html) el.innerHTML = it.html; else el.remove(); });
    frag.querySelectorAll('[data-i-href]').forEach((el) => { const v = it.fields[el.dataset.iHref]; if (v) el.setAttribute('href', safeUrl(v)); });
    frag.querySelectorAll('[data-i-photo]').forEach((el) => {
      const v = it.fields[el.dataset.iPhoto];
      if (!v) return;
      const img = new Image(); img.src = photoUrl(v); img.alt = it.heading; img.loading = 'lazy';
      img.style.cssText = 'display:block;width:100%;height:100%;object-fit:cover';
      el.textContent = ''; el.style.padding = '0'; el.appendChild(img);
    });
  }

  function applyContent(c, root = document) {
    const field = (spec) => { const [k, f] = spec.split('|'); const b = c[k]; return b ? b.fields[f] : undefined; };
    root.querySelectorAll('[data-c]').forEach((el) => { const v = field(el.dataset.c); if (v != null) el.textContent = v; });
    root.querySelectorAll('[data-c-href]').forEach((el) => { const v = field(el.dataset.cHref); if (v) el.setAttribute('href', safeUrl(v)); });
    root.querySelectorAll('[data-c-md]').forEach((el) => { const b = c[el.dataset.cMd]; if (b && b.html) el.innerHTML = b.html; });
    root.querySelectorAll('[data-c-each]').forEach((el) => {
      const b = c[el.dataset.cEach], tpl = el.querySelector(':scope > template');
      if (!b || !tpl) return;
      [...el.children].forEach((ch) => { if (ch !== tpl) ch.remove(); });
      b.items.forEach((it) => { const frag = tpl.content.cloneNode(true); fillItem(frag, it); el.appendChild(frag); });
    });
    // Story-map cards: a step names its block; the card's parts are found by class.
    root.querySelectorAll('[data-c-card]').forEach((el) => {
      const b = c[el.dataset.cCard];
      if (!b) return;
      const set = (sel, v) => { const n = el.querySelector(sel); if (n && v != null) n.textContent = v; };
      set('.kicker', b.fields.Kicker); set('h2', b.fields.Title); set('.meta', b.fields.Meta); set('.ph em', b.fields['Photo caption']);
      const body = el.querySelector('.body');
      if (body && b.html) body.innerHTML = b.html;
    });
  }

  let contentPromise = null;
  function content() {
    if (!contentPromise) contentPromise = fetch('content.md', { cache: 'no-cache' }).then((r) => { if (!r.ok) throw new Error(r.status); return r.text(); }).then(parseContent);
    return contentPromise;
  }

  // ---------- Photos ----------
  // Accepts a path in this repo ("photos/story/midland.jpg") or a GitHub link to a file in it
  // (github.com/<user>/<repo>/blob/<branch>/<path>), which is turned into a direct image link.
  function photoUrl(v) {
    v = (v || '').trim();
    if (!v) return '';
    const m = v.match(/^https?:\/\/github\.com\/([^/]+)\/([^/]+)\/(?:blob|raw)\/([^/]+)\/(.+)$/i);
    if (m) return `https://raw.githubusercontent.com/${m[1]}/${m[2]}/${m[3]}/${m[4].replace(/\?.*$/, '')}`;
    if (/^https?:\/\//i.test(v)) return v;
    return encodeURI(v.replace(/^\.?\//, ''));
  }

  // <div data-photo-base="photos/engagement/eng1"> tries eng1.jpg, .jpeg, .png, .webp (any case);
  // if none exist the slot hides, and a [data-photo-group] whose slots all hide goes too.
  const EXTS = ['jpg', 'jpeg', 'png', 'webp', 'JPG', 'JPEG', 'PNG', 'WEBP'];
  function loadPhotoSlots() {
    document.querySelectorAll('[data-photo-base]').forEach((slot) => {
      const base = slot.dataset.photoBase;
      let i = 0;
      const img = new Image();
      img.alt = slot.dataset.photoAlt || '';
      img.style.cssText = 'display:block;width:100%;height:100%;object-fit:cover';
      img.onload = () => { slot.textContent = ''; slot.style.padding = '0'; slot.appendChild(img); };
      img.onerror = () => {
        if (++i < EXTS.length) { img.src = encodeURI(`${base}.${EXTS[i]}`); return; }
        slot.hidden = true;
        const group = slot.closest('[data-photo-group]');
        if (group && [...group.querySelectorAll('[data-photo-base]')].every((s) => s.hidden)) group.hidden = true;
      };
      img.src = encodeURI(`${base}.${EXTS[0]}`);
    });
  }

  // ---------- CSV ----------
  // Spreadsheet-style CSV: quoted fields may hold commas, line breaks and "" for a quote mark.
  // Returns one object per row, keyed by the header names.
  function parseCSV(text) {
    const rows = [];
    let row = [], f = '', q = false;
    text = text.replace(/^﻿/, '');
    for (let i = 0; i < text.length; i++) {
      const ch = text[i];
      if (q) {
        if (ch === '"') { if (text[i + 1] === '"') { f += '"'; i++; } else q = false; }
        else f += ch;
      } else if (ch === '"') q = true;
      else if (ch === ',') { row.push(f); f = ''; }
      else if (ch === '\n' || ch === '\r') {
        if (ch === '\r' && text[i + 1] === '\n') i++;
        row.push(f); f = ''; rows.push(row); row = [];
      } else f += ch;
    }
    if (f !== '' || row.length) { row.push(f); rows.push(row); }
    const head = (rows.shift() || []).map((h) => h.trim());
    return rows.filter((r) => r.some((c) => c.trim())).map((r) => Object.fromEntries(head.map((h, i) => [h, (r[i] || '').trim()])));
  }

  function init() {
    content().then((c) => { applyContent(c); document.documentElement.classList.add('content-ready'); })
      .catch(() => { document.documentElement.classList.add('content-failed'); });
    loadPhotoSlots();
    document.querySelectorAll('canvas.watercolor').forEach((c) => {
      let lastW = 0, timer = 0;
      const go = () => { const b = c.getBoundingClientRect(), key = Math.round(b.width) + 'x' + Math.round(b.height); if (key !== lastW) { lastW = key; paintWatercolor(c); } };
      go();
      new ResizeObserver(() => { clearTimeout(timer); timer = setTimeout(go, 150); }).observe(c);
    });
  }
  window.Site = { staticMap, content, applyContent, parseCSV, photoUrl, markdown };
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init); else init();
})();
