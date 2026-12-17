// scribe · chain: the latest blocks, the ones forming, the big clocks
(() => {
  let lastH = null;
  onPulse(P => { if (!P) { $("#bt").innerHTML = '<div class="empty">Bitcoin explorers aren\'t answering right now. Try again in a minute.</div>'; return; }
    const b0 = P.blocks[0], m = P.mempool, d = P.diff;
    $("#vL").textContent = b0 ? F.num(b0.height) : "—"; $("#vLs").textContent = b0 ? ago(b0.time) + " · " + F.num(b0.tx) + " tx" : "—";
    $("#vM").textContent = m ? F.num(m.count) : "—"; $("#vMs").textContent = m ? "transactions · " + (m.vsize / 1e6).toFixed(1) + " vMB" : "—";
    $("#vD").textContent = d ? F.pct(d.change, 2) : "—"; $("#vDs").textContent = d ? "in " + F.num(d.remaining) + " blocks · " + new Date(d.eta).toUTCString().slice(5, 11) : "—"; if (d) $("#vDb").style.width = d.progress + "%";
    const left = P.height ? 1050000 - P.height : null; $("#vHv").textContent = left != null ? F.num(left) : "—"; $("#vHvs").textContent = left != null ? "blocks · about " + F.num(left * 10 / 1440) + " days" : "—";
    const nx = (m && m.next) || []; $("#nx").innerHTML = nx.length ? nx.map((b, i) => `<div class="blk next"><div class="h">+${i + 1}</div><div class="t">~${(i + 1) * 10} min</div><dl><dt>Tx</dt><dd>${F.num(b.tx)}</dd><dt>Size</dt><dd>${(b.vsize / 1e6).toFixed(2)} vMB</dd><dt>Median</dt><dd>${b.median != null ? (+b.median).toFixed(1) : "—"} sat/vB</dd><dt>Range</dt><dd>${b.range ? Math.round(b.range[0]) + "–" + Math.round(b.range[1]) : "—"}</dd></dl></div>`).join("") : '<div class="empty" style="flex:1">—</div>';
    const rows = P.blocks.map((b, i) => `<div class="row${i === 0 && lastH != null && b.height !== lastH ? " hot" : ""}"><div><b>${F.num(b.height)}</b></div><div class="m">${ago(b.time)}</div><div class="m">${F.num(b.tx)} tx</div><div class="m">${(b.size / 1e6).toFixed(2)} MB · ${b.median != null ? (+b.median).toFixed(1) + " sat/vB" : "—"}</div><div class="m dim">${b.pool ? b.pool.replace(/[<>&]/g, "") : "—"}</div></div>`).join("");
    $("#bt").innerHTML = `<div class="row"><div>Block</div><div>Mined</div><div>Transactions</div><div>Size · median fee</div><div>Pool</div></div>` + rows;
    lastH = b0 ? b0.height : lastH; $("#up").textContent = "updated " + new Date().toLocaleTimeString() + " · every 15 s"; });
  pulse(); setInterval(pulse, 15000);
})();
