// scribe · write: the line, as Bitcoin will hold it
(() => {
  const t = $("#t"); let P = null;
  const fx = BlockFX.mount($("#fc"), { chain: false, layout: (W, H) => ({ cx: W * .5, cy: H * .44, s: Math.min(W, H) * .3 }) });
  const LINK = /(https?:\/\/|www\.|\b[a-z0-9-]+\.(com|io|xyz|fun|net|org|app|gg|co)\b)/i;
  const esc = s => s.replace(/[&<>]/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;" }[c]));
  function draw(){ const v = LINE.clean(t.value.replace(/\n/g, " ")); if (v !== t.value) t.value = v; const n = LINE.bytes(v), over = n > LINE.MAX;
    $("#mB").textContent = n + (n === 1 ? " byte" : " bytes"); $("#mBar").style.width = Math.min(100, n / LINE.MAX * 100) + "%"; $("#mt").classList.toggle("over", over);
    fx.st.text = v || " ";
    const ck = [["Not empty", v.trim().length > 0], ["80 bytes or less", !over, n + " / 80"], ["No links", !LINK.test(v)], ["Printable text only", !/[\u0000-\u001f\u007f]/.test(v)]];
    $("#ck").innerHTML = ck.map(([k, ok, s]) => `<div class="chk${ok ? "" : " no"}"><i></i><div>${k}</div><span>${s || (ok ? "ok" : "fix")}</span></div>`).join("");
    const vb = LINE.vsize(Math.min(n, 80)); $("#kB").textContent = n + " / 80"; $("#kV").textContent = vb + " vB";
    $("#cd").innerHTML = `<span class="k1">hex</span>\n<span class="k3">${LINE.hex(v) || "—"}</span>\n\n<span class="k1">script</span>\n<span class="k2">OP_RETURN</span> ${n <= 75 ? "OP_PUSHBYTES_" + n : "OP_PUSHDATA1 " + n}\n<span class="k3">${esc(v) || "—"}</span>`;
    $("#px").href = "https://x.com/intent/tweet?text=" + encodeURIComponent("my line for Bitcoin, forever: \"" + (v || "gm, bitcoin") + "\"\n\n" + location.origin + "/write");
    const f = P && P.fees, s = f ? f.fastest * vb : null; $("#kF").textContent = s != null ? F.num(s) + " sats" : "—"; $("#kU").textContent = s != null && P.price ? "$" + (s / 1e8 * P.price).toFixed(2) : "—"; }
  $("#cp").onclick = async () => { try { await navigator.clipboard.writeText(t.value); $("#cp").textContent = "Copied"; setTimeout(() => $("#cp").textContent = "Copy", 1400); } catch (e) {} };
  t.addEventListener("input", draw); $$(".ex .tab").forEach(b => b.onclick = () => { t.value = b.dataset.v; draw(); t.focus(); });
  onPulse(p => { P = p; draw(); }); pulse(); setInterval(pulse, 30000); draw();
})();
