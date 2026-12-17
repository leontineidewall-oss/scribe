// scribe · the hero block, alive: the line types itself, the cursor blinks, glyphs stream off into the chain
const BlockFX = (() => {
  const SPR = {}; const sprite = (ch, px) => { const k = ch + px; if (SPR[k]) return SPR[k]; const c = document.createElement("canvas"), z = Math.ceil(px * 3); c.width = c.height = z; const x = c.getContext("2d");
    x.font = `500 ${px}px JB, monospace`; x.textAlign = "center"; x.textBaseline = "middle"; x.shadowColor = "rgba(255,148,40,1)"; x.shadowBlur = px * .8; x.fillStyle = "rgba(255,214,150,1)"; x.fillText(ch, z / 2, z / 2); return SPR[k] = c; };
  const DOT = (() => { const c = document.createElement("canvas"); c.width = c.height = 32; const x = c.getContext("2d"), g = x.createRadialGradient(16, 16, 0, 16, 16, 16); g.addColorStop(0, "rgba(255,214,170,1)"); g.addColorStop(1, "rgba(255,214,170,0)"); x.fillStyle = g; x.fillRect(0, 0, 32, 32); return c; })();
  function mount(cv, o){ o = Object.assign({ lines: ["gm, bitcoin"], chain: true }, o);
    const x = cv.getContext("2d"); let W, H, dpr, L, room, body, G, parts = [], dust = [], raf = 0, vis = false, t0 = performance.now(), last = t0;
    const st = { text: null, lit: 1, flash: 0 }; let ox = 0, oy = 0, tx = 0, ty = 0;
    if (o.parallax) addEventListener("pointermove", e => { const r = cv.getBoundingClientRect(); if (e.clientY > r.bottom) return; tx = ((e.clientX - r.left) / r.width - .5) * o.parallax; ty = ((e.clientY - r.top) / r.height - .5) * o.parallax * .6; }, { passive: true }); const cache = { c: document.createElement("canvas"), txt: null, u: 9 };
    function size(){ dpr = Math.min(2, devicePixelRatio || 1); const b = cv.getBoundingClientRect(); W = b.width; H = b.height; if (!W || !H) return; cv.width = W * dpr; cv.height = H * dpr;
      L = o.layout(W, H); const { cx, cy, s } = L; G = K.geo(cx, cy, s); const fy = G.M2[1] + 1;
      room = document.createElement("canvas"); room.width = W * dpr; room.height = H * dpr; const r = room.getContext("2d"); r.scale(dpr, dpr);
      K.bg(r, W, H, cx, cy, fy);
      if (o.chain) { r.save(); r.filter = `blur(${Math.max(1, s * .012)}px)`; const n = Math.ceil(W / (s * 1.9)) + 1;
        for (let k = n; k >= 1; k--) for (const sg of [-1, 1]) { const d = k / (n + 1), px = cx + sg * k * s * 1.85, sc = .5 - d * .12; if (px < -s || px > W + s) continue; K.block(r, px, cy - s * .32, s * sc, { lit: 0, alpha: .5 * (1 - d * .75), seed: 31 + k * 7 + (sg > 0 ? 3 : 0), rows: 8, fs: 7 }); }
        r.restore(); const th = r.createLinearGradient(0, 0, W, 0); th.addColorStop(0, "rgba(255,200,150,0)"); th.addColorStop(.5, "rgba(255,200,150,.14)"); th.addColorStop(1, "rgba(255,200,150,0)"); r.fillStyle = th; r.fillRect(0, cy - s * .04, W, .8); }
      K.pool(r, G.M2[0] + s * .15, fy, s, 1.1);
      K.reflect(r, y => K.block(y, cx, cy, s, { lit: .7, rows: 10, fs: 7.4, line: 5, noText: 1 }), W, H, fy, dpr, .24);
      K.vig(r, W, H, .5); r.setTransform(1, 0, 0, 1, 0, 0); K.grain(r, room.width, room.height, .03);
      body = document.createElement("canvas"); body.width = W * dpr; body.height = H * dpr; const bx = body.getContext("2d"); bx.scale(dpr, dpr); K.block(bx, cx, cy, s, { lit: 1, rows: 10, fs: 7.4, line: 5, noText: 1 });
      cache.c.width = W * dpr; cache.c.height = H * dpr; cache.txt = null;
      dust = Array.from({ length: 70 }, () => ({ x: cx + (Math.random() - .5) * W * .9, y: cy + (Math.random() - .5) * H * .8, v: 3 + Math.random() * 8, s: .4 + Math.random(), a: .2 + Math.random() * .5, ph: Math.random() * 6 })); }
    // typing loop
    let li = 0, typed = 0, phase = 0, pt = 0;
    function typeStep(dt){ const line = st.text != null ? st.text : o.lines[li % o.lines.length]; if (st.text != null) { typed = line.length; return line; }
      pt += dt; if (phase === 0) { if (pt > .075) { pt = 0; typed++; if (typed >= line.length) { phase = 1; } } }
      else if (phase === 1) { if (pt > 3.2 && o.lines.length > 1) { phase = 2; pt = 0; } }
      else if (phase === 2) { if (pt > .03) { pt = 0; typed--; if (typed <= 0) { typed = 0; phase = 0; li++; } } }
      return line.slice(0, typed); }
    function frame(now){ raf = 0; if (!W) return; const dt = Math.min(.05, (now - last) / 1000); last = now; const t = (now - t0) / 1000; const { s } = L;
      ox += (tx - ox) * Math.min(1, dt * 4); oy += (ty - oy) * Math.min(1, dt * 4); st.flash = Math.max(0, st.flash - dt * .6);
      x.setTransform(1, 0, 0, 1, 0, 0); x.drawImage(room, 0, 0); x.drawImage(body, ox * dpr, oy * dpr); x.setTransform(dpr, 0, 0, dpr, ox * dpr, oy * dpr);
      if (st.flash > 0) { x.save(); x.globalCompositeOperation = "lighter"; K.glow(x, L.cx, L.cy, s * 3.2, [[0, `rgba(255,170,80,${.35 * st.flash})`], [1, "rgba(255,148,40,0)"]]); x.restore(); }
      const txt = typeStep(dt), rows = 10, y = 8 + 5 * (86 / (rows - 1)), fs = 7.4, big = fs * 1.35; let curU = 9;
      if (txt !== cache.txt) { cache.txt = txt; const c = cache.c, cx3 = c.getContext("2d"); cx3.setTransform(1, 0, 0, 1, 0, 0); cx3.clearRect(0, 0, c.width, c.height); cx3.setTransform(dpr, 0, 0, dpr, 0, 0);
        K.onFace(cx3, G.M, G.R, G.V, () => { cx3.font = `500 ${big}px JB, monospace`; cx3.textBaseline = "middle"; const fit = Math.min(1, 84 / Math.max(1, cx3.measureText(txt).width));
          cx3.save(); cx3.translate(7, y); cx3.scale(fit, 1); cx3.shadowColor = "rgba(255,148,40,1)"; cx3.shadowBlur = 8; cx3.fillStyle = "rgba(255,214,160,1)"; cx3.fillText(txt, 0, 0); cx3.restore(); cache.u = 9 + cx3.measureText(txt).width * fit; }); }
      curU = cache.u; x.save(); x.setTransform(1, 0, 0, 1, 0, 0); x.globalCompositeOperation = "lighter"; x.drawImage(cache.c, ox * dpr, oy * dpr); x.restore();
      if (Math.floor(t * 1.8) % 2 === 0 || phase !== 1) K.onFace(x, G.M, G.R, G.V, () => { x.save(); x.globalCompositeOperation = "lighter"; x.fillStyle = "rgba(255,176,90,1)"; x.fillRect(curU, y - big * .6, big * .55, big * 1.2); x.restore(); });
      // glyphs leave from the cursor
      const p0 = K.add(K.add(G.M, G.V, y / 100), G.R, (curU + 4) / 100);
      if (!RM && Math.random() < dt * 14) parts.push({ t: 0, v: .18 + Math.random() * .12, j: (Math.random() - .5) * .1, ch: "0123456789abcdef"[Math.random() * 16 | 0], x0: p0[0], y0: p0[1] });
      x.save(); x.globalCompositeOperation = "lighter"; x.textAlign = "center"; x.textBaseline = "middle";
      for (let i = parts.length - 1; i >= 0; i--) { const p = parts[i]; p.t += p.v * dt; if (p.t >= 1) { parts.splice(i, 1); continue; } const k = p.t;
        const px = p.x0 + s * (.18 + .55 * Math.sin(k * 2.4) + p.j * (1 + k * 2)), py = p.y0 - s * (.05 + 1.75 * k), a = Math.pow(1 - k, 1.1) * (k < .06 ? k / .06 : 1) * .9, fz = s * (.085 - .045 * k);
        const sp = sprite(p.ch, Math.round(s * .085)), z = sp.width * (fz / (s * .085)); x.globalAlpha = a; x.drawImage(sp, px - z / 2, py - z / 2, z, z); }
      x.globalAlpha = 1;
      x.shadowBlur = 0; for (const d of dust) { d.y -= d.v * dt; d.x += Math.sin(t * .4 + d.ph) * 2 * dt; if (d.y < -4) { d.y = H + 4; d.x = L.cx + (Math.random() - .5) * W * .9; } const k = Math.max(0, 1 - Math.hypot(d.x - L.cx, d.y - L.cy) / (Math.max(W, H) * .6)); if (k <= 0) continue;
        x.globalAlpha = d.a * k * (.6 + .4 * Math.sin(t + d.ph)); const z = d.s * 5.2; x.drawImage(DOT, d.x - z / 2, d.y - z / 2, z, z); } x.globalAlpha = 1;
      // breathing light through the top
      K.glow(x, L.cx, L.cy - s * .2, s * 2.2 * (1 + Math.sin(t * 1.2) * .04), [[0, "rgba(255,148,40,.06)"], [1, "rgba(255,148,40,0)"]]); x.restore();
      if (o.over) o.over(x, { G, s, t, dt, W, H });
      if (vis && !RM) raf = requestAnimationFrame(frame); }
    const go = () => { if (!raf) raf = requestAnimationFrame(frame); };
    let ready = false, sized = false; const fit = () => { if (ready && vis) { size(); sized = true; go(); } };
    document.fonts.load("500 10px JB").then(() => { ready = true; setTimeout(fit, 60); });
    new ResizeObserver(() => { sized = false; fit(); }).observe(cv);
    new IntersectionObserver(es => { vis = es[0].isIntersecting; if (vis) { last = performance.now(); if (!sized) fit(); else go(); } }, { rootMargin: "200px" }).observe(cv);
    return { st, go, get geo(){ return { G, L, W, H }; } }; }
  return { mount };
})();
