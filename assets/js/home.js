// scribe · home
(() => {
  const mob = () => innerWidth < 760;
  const LINES = ["gm, bitcoin", "we were here", "hello, future"];
  const HERO = BlockFX.mount($("#hc"), { lines: LINES, parallax: 26, layout: (W, H) => W < 760 ? { cx: W * .5, cy: H * .24, s: W * .2 } : { cx: W * .79, cy: H * .45, s: Math.min(W, H) * .135 } });

  // live strip, cost, chain
  let P = null;
  const tick = () => { if (P && P.blocks[0]) $("#pA").textContent = ago(P.blocks[0].time); };
  setInterval(tick, 1000);
  onPulse(p => { P = p; if (!p) { ["#pH", "#pA", "#pF", "#pP"].forEach(s => $(s).textContent = "—"); $("#strip").innerHTML = '<div class="empty" style="flex:1">Bitcoin explorers aren\'t answering right now. Try again in a minute.</div>'; return; }
    glide($("#pH"), p.height, v => F.num(v)); tick(); $("#pF").textContent = p.fees ? p.fees.fastest + " sat/vB" : "—"; glide($("#pP"), p.price, v => F.usd(v));
    $("#sNext").textContent = p.height ? "next block #" + F.num(p.height + 1) : "next block —";
    if (p.height) { glide($("#gB"), p.height, v => F.num(v)); $("#gL").textContent = F.num(p.height); }
    cost(); strip(); vitals(); });
  addEventListener("newblock", () => { HERO.st.flash = 1; });
  pulse(); setInterval(pulse, 15000);

  // block 0, decoded for real from its coinbase bytes
  const gd = new Date(GENESIS.time * 1000); $("#gT").textContent = gd.toUTCString().slice(5, 16);
  $("#gA").textContent = ((Date.now() / 1000 - GENESIS.time) / 31557600).toFixed(1) + " years"; $("#gH").textContent = GENESIS.hash.slice(0, 10) + "…" + GENESIS.hash.slice(-6);
  const mh = [...new TextEncoder().encode(GENESIS.msg)].map(b => b.toString(16).padStart(2, "0")).join(""), at = GENESIS.coinbase.indexOf(mh);
  $("#gX").innerHTML = `<span>${GENESIS.coinbase.slice(0, at)}</span><span class="msg">${mh}</span><div style="margin-top:18px;font-size:15px;line-height:1.6" class="msg" id="gDec">&nbsp;</div>`;
  $("#wG").textContent = GENESIS.msg;
  new IntersectionObserver((es, o) => { if (!es[0].isIntersecting) return; o.disconnect(); const out = $("#gDec"), T = GENESIS.msg; let i = 0;
    const step = () => { i++; const done = T.slice(0, i), rest = T.slice(i, i + 6).replace(/./g, () => "0123456789abcdef"[Math.random() * 16 | 0]); out.textContent = "→ " + done + rest; if (i < T.length) setTimeout(step, RM ? 0 : 22); else out.textContent = "→ " + T; };
    setTimeout(step, 500); }, { threshold: .2 }).observe($("#gX"));

  // story: buy the hour → write → into the next block
  const story = $("#story"), sts = $$(".story .st"), dots = $$(".story .dots i");
  let SP = 0; const sm = (a, b, v) => { const k = Math.max(0, Math.min(1, (v - a) / (b - a))); return k * k * (3 - 2 * k); };
  const vis = i => sm(.35, .1, Math.abs(SP - (i + .5)) - .25);
  const minute = () => { const d = new Date(); return d.getUTCMinutes() + d.getUTCSeconds() / 60; };
  BlockFX.mount($("#sc"), { lines: LINES, layout: (W, H) => W < 980 ? { cx: W * .5, cy: H * .26, s: Math.min(W * .2, H * .12) } : { cx: W * .31, cy: H * .5, s: Math.min(W, H) * .14 },
    over(x, g){ const { G, s, t } = g, cx = (G.M[0] + G.D[0] + G.B[0]) / 3 + s * .05, cy = G.M[1] + s * .2; const v0 = vis(0), v2 = vis(2);
      x.save(); x.globalCompositeOperation = "lighter";
      if (v0 > .01) { const R = s * 1.75, m = minute(); x.globalAlpha = v0;
        for (let i = 0; i < 60; i++) { const a = -Math.PI / 2 + i / 60 * Math.PI * 2, on = i < m, l = i % 5 === 0 ? s * .12 : s * .06; x.strokeStyle = on ? "rgba(255,170,90,.9)" : "rgba(243,236,225,.18)"; x.lineWidth = i % 5 === 0 ? 1.6 : 1;
          x.beginPath(); x.moveTo(cx + Math.cos(a) * R, cy + Math.sin(a) * R); x.lineTo(cx + Math.cos(a) * (R - l), cy + Math.sin(a) * (R - l)); x.stroke(); }
        const a = -Math.PI / 2 + m / 60 * Math.PI * 2; K.glow(x, cx + Math.cos(a) * (R + s * .08), cy + Math.sin(a) * (R + s * .08), s * .14, [[0, "rgba(255,170,90,.95)"], [1, "rgba(255,148,40,0)"]]); }
      if (v2 > .01) { x.globalAlpha = v2; const ph = (t * .5) % 1; x.strokeStyle = `rgba(255,170,90,${(1 - ph) * .5})`; x.lineWidth = 1.2; x.beginPath(); x.ellipse(cx, G.M2[1] + 2, s * (1 + ph * 2.2), s * (1 + ph * 2.2) * .22, 0, 0, 7); x.stroke();
        x.font = `500 ${Math.max(11, s * .13)}px JB, monospace`; x.textAlign = "center"; x.fillStyle = "rgba(255,205,120,.95)"; x.shadowColor = "rgba(255,148,40,.9)"; x.shadowBlur = 10;
        x.fillText(P && P.height ? "block #" + F.num(P.height + 1) : "the next block", cx, G.A[1] - s * .55); }
      x.restore(); } });
  const onStory = () => { const r = story.getBoundingClientRect(), tot = r.height - innerHeight; SP = Math.max(0, Math.min(2.999, -r.top / tot * 3)); const i = Math.floor(SP);
    sts.forEach((s, k) => s.classList.toggle("on", k === i)); dots.forEach((d, k) => d.classList.toggle("on", k === i)); };
  addEventListener("scroll", onStory, { passive: true }); onStory();

  // the hour clock, real UTC
  const clk = $("#clk"), cx2 = clk.getContext("2d");
  const drawClock = () => { const d = Math.min(2, devicePixelRatio || 1), b = clk.getBoundingClientRect(); if (!b.width) return; if (clk.width !== Math.round(b.width * d)) { clk.width = b.width * d; clk.height = b.height * d; }
    const W = b.width, x = cx2; x.setTransform(d, 0, 0, d, 0, 0); x.clearRect(0, 0, W, W); const c = W / 2, R = W * .46, m = minute();
    for (let i = 0; i < 120; i++) { const a = -Math.PI / 2 + i / 120 * Math.PI * 2, on = i / 2 < m, big = i % 10 === 0; x.strokeStyle = on ? `rgba(255,${150 + (i / 120) * 60 | 0},70,${.55 + .45 * (i / 120)})` : "rgba(243,236,225,.13)"; x.lineWidth = big ? 2 : 1;
      x.beginPath(); x.moveTo(c + Math.cos(a) * R, c + Math.sin(a) * R); x.lineTo(c + Math.cos(a) * (R - (big ? 16 : 8)), c + Math.sin(a) * (R - (big ? 16 : 8))); x.stroke(); }
    const a = -Math.PI / 2 + m / 60 * Math.PI * 2; x.save(); x.globalCompositeOperation = "lighter"; K.glow(x, c + Math.cos(a) * R, c + Math.sin(a) * R, 18, [[0, "rgba(255,180,100,1)"], [1, "rgba(255,148,40,0)"]]); x.restore();
    const left = 3600 - (Date.now() / 1000 % 3600), mm = Math.floor(left / 60), ss = Math.floor(left % 60); $("#cd").textContent = String(mm).padStart(2, "0") + ":" + String(ss).padStart(2, "0");
    $("#sClock").textContent = "this hour closes in " + mm + " min"; };
  drawClock(); setInterval(drawClock, 1000);

  // what a line costs
  let VB = LINE.vsize(80); $("#vb").textContent = VB; const SAMPLE = "Your words, written into Bitcoin. Forever. One line, every hour, from now on....";
  const ln = $("#ln"); const len = () => { const n = +ln.value; VB = LINE.vsize(n); $("#lnO").textContent = n + (n === 1 ? " byte" : " bytes") + " · " + VB + " vB"; $("#lnD").innerHTML = SAMPLE.slice(0, n).replace(/&/g, "&amp;").replace(/</g, "&lt;") + "<i></i>"; cost(); };
  ln.addEventListener("input", len);
  function cost(){ const f = P && P.fees, pr = P && P.price; $$(".feeT .row[data-k]").forEach(r => { const rate = f ? f[r.dataset.k] : null, s = rate != null ? rate * VB : null;
      $(".r", r).textContent = rate != null ? rate + " sat/vB" : "—"; $$(".m", r)[2].textContent = VB + " vB"; $("#vb").textContent = VB; $(".s", r).textContent = sats(s); $(".u", r).textContent = s != null && pr ? "$" + (s / 1e8 * pr).toFixed(2) : "—"; });
    $("#fsrc").textContent = f ? "fees from " + f.src + " · BTC " + F.usd(pr) + " · updated " + new Date().toLocaleTimeString() : ""; }

  // the chain strip
  let lastH = null;
  function strip(){ const box = $("#strip"); if (!P.blocks.length) return; const nx = P.mempool && P.mempool.next && P.mempool.next[0];
    const card = (b, cls) => { const d = document.createElement("div"); d.className = "blk " + (cls || "");
      d.innerHTML = cls && cls.includes("next") ? `<div class="h">next</div><div class="t">~10 min · forming</div><dl><dt>Tx</dt><dd>${F.num(nx.tx)}</dd><dt>Size</dt><dd>${(nx.vsize / 1e6).toFixed(2)} vMB</dd><dt>Fee</dt><dd>${nx.median != null ? (+nx.median).toFixed(1) : "—"} sat/vB</dd></dl>`
        : `<div class="h">${F.num(b.height)}</div><div class="t">${ago(b.time)}</div><dl><dt>Tx</dt><dd>${F.num(b.tx)}</dd><dt>Size</dt><dd>${(b.size / 1e6).toFixed(2)} MB</dd><dt>Fee</dt><dd>${b.median != null ? (+b.median).toFixed(1) + " sat/vB" : "—"}</dd></dl>`; return d; };
    box.innerHTML = ""; if (nx) box.appendChild(card(null, "next")); P.blocks.slice(0, 8).forEach((b, i) => box.appendChild(card(b, i === 0 && lastH != null && b.height !== lastH ? "new" : ""))); lastH = P.blocks[0].height; }
  function vitals(){ const m = P.mempool, d = P.diff, h = P.hash;
    $("#vM").textContent = m ? F.num(m.count) : "—"; $("#vMs").textContent = m ? "transactions · " + (m.vsize / 1e6).toFixed(1) + " vMB" : "—";
    $("#vD").textContent = d ? F.pct(d.change, 2) : "—"; $("#vDs").textContent = d ? "in " + F.num(d.remaining) + " blocks · " + new Date(d.eta).toUTCString().slice(5, 11) : "—"; if (d) $("#vDb").style.width = d.progress + "%";
    $("#vHr").textContent = h && h.hashrate ? F.num(h.hashrate / 1e18) : "—";
    const left = P.height ? 1050000 - P.height : null; $("#vHv").textContent = left != null ? F.num(left) : "—"; $("#vHvs").textContent = left != null ? "blocks · about " + F.num(left * 10 / 1440) + " days" : "blocks to go"; }

  len();
  BlockFX.mount($("#ec"), { lines: ["say something forever"], layout: (W, H) => ({ cx: W * .5, cy: H * .28, s: Math.min(W, H) * (W < 760 ? .17 : .11) }) });
})();
