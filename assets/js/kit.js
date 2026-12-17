// SCRIBE art kit v2: a lit glass block in two-point view, engraved hex, a glowing inscription,
// glyphs drifting off the cursor, reflections on a dark floor
const K = {}; K.onFace = (...a) => onFace(...a); K.add = (...a) => add(...a);
K.R = seed => () => (seed = (seed * 48271) % 2147483647) / 2147483647;
K.OR = "255,148,40";
K.glow = (x, cx, cy, r, st) => { if (r <= 0) return; const g = x.createRadialGradient(cx, cy, 0, cx, cy, r); st.forEach(([o, c]) => g.addColorStop(o, c)); x.fillStyle = g; x.beginPath(); x.arc(cx, cy, r, 0, 7); x.fill(); };
K.bg = (x, W, H, cx, cy, fy, a = 1) => {
  const g = x.createLinearGradient(0, 0, 0, H); g.addColorStop(0, "#060504"); g.addColorStop(1, "#0a0806"); x.fillStyle = g; x.fillRect(0, 0, W, H);
  x.save(); x.globalCompositeOperation = "lighter";
  K.glow(x, cx, cy, Math.max(W, H) * .6, [[0, `rgba(${K.OR},${.085 * a})`], [.3, `rgba(${K.OR},${.03 * a})`], [1, "rgba(255,148,40,0)"]]);
  x.restore();
  if (fy != null) { const f = x.createLinearGradient(0, fy, 0, H); f.addColorStop(0, "rgba(40,30,22,.45)"); f.addColorStop(1, "rgba(8,6,5,0)"); x.fillStyle = f; x.fillRect(0, fy, W, H - fy);
    const h = x.createLinearGradient(cx - W * .5, 0, cx + W * .5, 0); h.addColorStop(0, "rgba(255,200,150,0)"); h.addColorStop(.5, "rgba(255,200,150,.16)"); h.addColorStop(1, "rgba(255,200,150,0)"); x.fillStyle = h; x.fillRect(0, fy - .5, W, 1); }
};
K.vig = (x, W, H, a) => { const v = x.createRadialGradient(W / 2, H * .45, Math.min(W, H) * .22, W / 2, H / 2, Math.max(W, H) * .75); v.addColorStop(0, "rgba(0,0,0,0)"); v.addColorStop(1, `rgba(0,0,0,${a})`); x.fillStyle = v; x.fillRect(0, 0, W, H); };
K.grain = (x, W, H, a) => { const d = x.getImageData(0, 0, W, H), p = d.data; for (let i = 0; i < p.length; i += 4) { const n = (Math.random() - .5) * 255 * a; p[i] += n; p[i + 1] += n; p[i + 2] += n; } x.putImageData(d, 0, 0); };
const HEX = "0123456789abcdef";
const add = (p, q, k = 1) => [p[0] + q[0] * k, p[1] + q[1] * k];
function onFace(x, o, u, v, fn){ x.save(); x.transform(u[0] / 100, u[1] / 100, v[0] / 100, v[1] / 100, o[0], o[1]); x.beginPath(); x.rect(0, 0, 100, 100); x.clip(); fn(); x.restore(); }
// geometry: M = top front corner. R/L = edges going back-right/back-left, V = height
K.geo = (cx, cy, s) => { const R = [s * .96, -s * .34], L = [-s * .68, -s * .4], V = [0, s * 1.02];
  const M0 = [cx - (R[0] + L[0]) / 2, cy - (R[1] + L[1] + V[1]) / 2 + s * .02]; const M = M0, B = add(M, R), D = add(M, L), A = add(B, L);
  return { M, B, D, A, M2: add(M, V), B2: add(B, V), D2: add(D, V), R, L, V }; };
K.block = (x, cx, cy, s, o = {}) => {
  const G = K.geo(cx, cy, s), { M, B, D, A, M2, B2, D2, R, L, V } = G, lit = o.lit ?? 1, r = K.R(o.seed || 5), al = o.alpha ?? 1;
  const poly = (pts, fill) => { x.beginPath(); x.moveTo(...pts[0]); pts.slice(1).forEach(p => x.lineTo(...p)); x.closePath(); x.fillStyle = fill; x.fill(); };
  x.save(); x.globalAlpha = al;
  if (lit > 0) { x.save(); x.globalCompositeOperation = "lighter"; K.glow(x, M2[0] + R[0] * .3, M[1] + s * .45, s * 2.8, [[0, `rgba(${K.OR},${.16 * lit})`], [.4, `rgba(${K.OR},${.05 * lit})`], [1, "rgba(255,148,40,0)"]]); x.restore(); }
  // faces
  let g = x.createLinearGradient(D[0], D[1], M2[0], M2[1]); g.addColorStop(0, "#120f0c"); g.addColorStop(1, "#0a0807"); poly([D, M, M2, D2], g);
  g = x.createLinearGradient(M[0], M[1], B2[0], B2[1]); g.addColorStop(0, "#1f1914"); g.addColorStop(1, "#0f0c0a"); poly([M, B, B2, M2], g);
  g = x.createLinearGradient(D[0], D[1], B[0], B[1]); g.addColorStop(0, "#2a221b"); g.addColorStop(1, "#3c3026"); poly([A, B, M, D], g);
  // engraving on the left face
  const rows = o.rows || 10, fs = o.fs || 7.2;
  onFace(x, D, R.map((v, i) => [M[0] - D[0], M[1] - D[1]][i]), V, () => { x.font = `400 ${fs}px JB, monospace`; x.textBaseline = "middle";
    for (let i = 0; i < rows; i++) { let str = ""; for (let k = 0; k < 24; k++) str += HEX[r() * 16 | 0]; x.fillStyle = `rgba(242,226,204,${.035 + .05 * r()})`; x.fillText(str, 6, 8 + i * (86 / (rows - 1))); } });
  // the inscription face
  const li = o.line ?? Math.floor(rows / 2), txt = o.text || "gm, bitcoin";
  onFace(x, M, R, V, () => { x.font = `500 ${fs}px JB, monospace`; x.textBaseline = "middle";
    for (let i = 0; i < rows; i++) { if (i === li && lit > 0) continue; let str = ""; for (let k = 0; k < 24; k++) str += HEX[r() * 16 | 0]; x.fillStyle = `rgba(242,226,204,${.05 + .07 * r()})`; x.fillText(str, 7, 8 + i * (86 / (rows - 1))); }
    if (lit > 0) { const y = 8 + li * (86 / (rows - 1)); x.save(); x.globalCompositeOperation = "lighter";
      const big = fs * 1.35; x.font = `500 ${big}px JB, monospace`; const w = x.measureText(txt).width;
      // light pooling behind the line
      const lg = x.createLinearGradient(0, y - big * 2, 0, y + big * 2); lg.addColorStop(0, "rgba(255,148,40,0)"); lg.addColorStop(.5, `rgba(255,148,40,${.18 * lit})`); lg.addColorStop(1, "rgba(255,148,40,0)"); x.fillStyle = lg; x.fillRect(0, y - big * 2, 100, big * 4);
      if (!o.noText) { x.shadowColor = `rgba(${K.OR},1)`; x.shadowBlur = 8; x.fillStyle = `rgba(255,214,160,${lit})`; x.fillText(txt, 7, y);
      x.fillStyle = `rgba(255,176,90,${lit})`; x.fillRect(9 + w, y - big * .6, big * .55, big * 1.2); } x.restore(); }
  });
  // inner light through the top glass
  if (lit > 0) { x.save(); x.globalCompositeOperation = "lighter"; x.beginPath(); x.moveTo(...A); x.lineTo(...B); x.lineTo(...M); x.lineTo(...D); x.closePath(); x.clip();
    const tc = [(A[0] + M[0]) / 2, (A[1] + M[1]) / 2]; K.glow(x, tc[0], tc[1], s * .85, [[0, `rgba(${K.OR},${.34 * lit})`], [.6, `rgba(${K.OR},${.08 * lit})`], [1, "rgba(255,148,40,0)"]]); x.restore(); }
  // bevelled edges: bright where light catches, dim behind
  x.lineCap = "round"; const lw = Math.max(.6, s / 120);
  const edge = (p, q, a0, a1, w = 1) => { const gg = x.createLinearGradient(p[0], p[1], q[0], q[1]); gg.addColorStop(0, `rgba(255,236,214,${a0})`); gg.addColorStop(1, `rgba(255,236,214,${a1})`); x.strokeStyle = gg; x.lineWidth = lw * w; x.beginPath(); x.moveTo(...p); x.lineTo(...q); x.stroke(); };
  edge(M, M2, .75, .25, 1.4); edge(M, B, .6, .3, 1.2); edge(M, D, .55, .25, 1.1); edge(A, B, .3, .45); edge(A, D, .28, .2); edge(B, B2, .35, .1); edge(D, D2, .25, .08); edge(M2, B2, .3, .08); edge(M2, D2, .25, .06);
  if (lit > 0) { x.save(); x.globalCompositeOperation = "lighter"; K.glow(x, M[0], M[1], s * .06, [[0, "rgba(255,240,220,.35)"], [1, "rgba(255,240,220,0)"]]); x.restore(); }
  x.restore(); return G;
};
// glyphs drifting off the cursor, up and to the right
K.glyphs = (x, G, s, n, o = {}) => { const r = K.R(o.seed || 21); const { M, R, V } = G, li = o.li ?? .46;
  const start = add(add(M, V, .08 + li * .86), R, o.at ?? .78); x.save(); x.globalCompositeOperation = "lighter"; x.textBaseline = "middle";
  for (let i = 0; i < n; i++) { const t = .06 + .94 * Math.pow(r(), .65), sw = Math.sin(t * 4 + r()) * s * .12, px = start[0] + s * .1 + t * s * (.55 + r() * .5) + sw, py = start[1] - s * .04 - t * s * (1.1 + r() * .7);
    const a = Math.pow(1 - t, 1.3) * .8 * (.35 + .65 * r()), fsz = s * (.05 + .045 * (1 - t)); x.font = `500 ${fsz}px JB, monospace`; x.fillStyle = `rgba(255,${190 + 50 * t | 0},${120 + 90 * t | 0},${a})`; x.fillText(HEX[r() * 16 | 0], px, py); }
  x.restore(); };
// floor reflection: draw a block into an offscreen canvas, flip, fade
K.reflect = (x, drawFn, W, H, fy, dpr, a) => { const c = document.createElement("canvas"); c.width = W * dpr; c.height = H * dpr; const y = c.getContext("2d"); y.scale(dpr, dpr); drawFn(y);
  const m = document.createElement("canvas"); m.width = c.width; m.height = c.height; const z = m.getContext("2d"); z.setTransform(dpr, 0, 0, -dpr, 0, 2 * fy * dpr); z.drawImage(c, 0, 0, W, H);
  z.setTransform(dpr, 0, 0, dpr, 0, 0); z.globalCompositeOperation = "destination-in"; const g = z.createLinearGradient(0, fy, 0, fy + (H - fy) * .7); g.addColorStop(0, `rgba(0,0,0,${a})`); g.addColorStop(1, "rgba(0,0,0,0)"); z.fillStyle = g; z.fillRect(0, fy, W, H - fy); z.clearRect(0, 0, W, fy);
  x.save(); x.setTransform(1, 0, 0, 1, 0, 0); x.filter = "blur(1.5px)"; x.drawImage(m, 0, 0); x.restore(); };
K.pool = (x, cx, fy, s, a) => { x.save(); x.globalCompositeOperation = "lighter"; x.translate(cx, fy); x.scale(1, .18); K.glow(x, 0, 0, s * 2.6, [[0, `rgba(${K.OR},${.28 * a})`], [.35, `rgba(${K.OR},${.09 * a})`], [1, "rgba(255,148,40,0)"]]); x.restore(); };
// v4 additions: a graceful glyph stream, floating dust, a blurred chain far behind
K.stream = (x, G, s, n, o = {}) => { const r = K.R(o.seed || 77); const { M, R, V } = G, li = o.li ?? .5;
  const p0 = add(add(M, V, .08 + li * .86), R, o.at ?? .78); x.save(); x.globalCompositeOperation = "lighter"; x.textBaseline = "middle"; x.textAlign = "center";
  for (let i = 0; i < n; i++) { const t = Math.pow(i / n + r() * .04, .9), k = Math.min(1, t);
    // S-curve: out to the right, then up and back over the block
    const cx = p0[0] + s * (.18 + .55 * Math.sin(k * 2.4)) + (r() - .5) * s * .06 * (1 + k * 2), cy = p0[1] - s * (.05 + 1.75 * k) + (r() - .5) * s * .05;
    const a = Math.pow(1 - k, 1.1) * (.55 + .45 * r()) * (k < .06 ? k / .06 : 1), fsz = s * (.085 - .045 * k);
    x.font = `500 ${fsz}px JB, monospace`; x.shadowColor = `rgba(${K.OR},${a})`; x.shadowBlur = fsz * .8;
    x.fillStyle = `rgba(255,${200 + 40 * k | 0},${130 + 80 * k | 0},${a})`; x.fillText(HEX[r() * 16 | 0], cx, cy); }
  x.restore(); };
K.dust = (x, W, H, n, cx, cy, rad, a, seed = 5) => { const r = K.R(seed); x.save(); x.globalCompositeOperation = "lighter";
  for (let i = 0; i < n; i++) { const ang = r() * 6.283, d = Math.pow(r(), .6) * rad, px = cx + Math.cos(ang) * d * 1.5, py = cy + Math.sin(ang) * d * .8; const k = 1 - d / rad, sz = .4 + r() * 1.1, al = a * k * (.3 + .7 * r());
    K.glow(x, px, py, sz * 2.6, [[0, `rgba(255,214,170,${al})`], [1, "rgba(255,214,170,0)"]]); } x.restore(); };
