// scribe · status: every source a line needs, asked right now
(async () => {
  async function run(){ const t0 = performance.now(); let p = null; try { p = await API("pulse"); } catch (e) {} const ms = Math.round(performance.now() - t0);
    const S = [["Latest blocks", p && p.blocks.length ? "#" + F.num(p.height) : null], ["Fee estimates", p && p.fees ? p.fees.fastest + " sat/vB · " + p.fees.src : null], ["BTC price", p && p.price ? F.usd(p.price) : null],
      ["Mempool", p && p.mempool ? F.num(p.mempool.count) + " tx" : null], ["Difficulty", p && p.diff ? F.pct(p.diff.change, 2) : null], ["Scribe API", p ? ms + " ms" : null]];
    const bad = S.filter(s => !s[1]).length; $("#svc").innerHTML = "";
    S.forEach(([n, v]) => { const d = document.createElement("div"); d.className = "card svc " + (v ? "ok" : "bad"); const i = document.createElement("i"), b = document.createElement("b"), s = document.createElement("span"); b.textContent = n; s.textContent = v || "not answering"; d.append(i, b, s); $("#svc").appendChild(d); });
    $("#sum").textContent = bad ? bad + " not answering." : "Everything answering."; $("#xu").textContent = "checked " + new Date().toLocaleTimeString() + " · every 15 s"; }
  run(); setInterval(run, 15000);
})();
