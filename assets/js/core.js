// scribe · shared: formatting, api, nav, reveals, and what a line is in bytes
const $ = (s, r) => (r || document).querySelector(s), $$ = (s, r) => [...(r || document).querySelectorAll(s)];
const RM = matchMedia("(prefers-reduced-motion: reduce)").matches;
const F = {
  num: (v, d = 0) => v == null || !isFinite(v) ? "—" : (+v).toLocaleString("en-US", { maximumFractionDigits: d, minimumFractionDigits: d }),
  usd(v){ if (v == null || !isFinite(v)) return "—"; const a = Math.abs(v); if (a >= 1e9) return "$" + +(v / 1e9).toFixed(2) + "B"; if (a >= 1e6) return "$" + +(v / 1e6).toFixed(2) + "M"; if (a >= 1e3) return "$" + +(v / 1e3).toFixed(1) + "K"; if (a >= 1) return "$" + F.num(v, 2); return "$" + F.tiny(v); },
  tiny(v){ if (v == null || !isFinite(v)) return "—"; if (v >= .01) return (+v).toFixed(4).replace(/0+$/, "").replace(/\.$/, ""); const z = Math.floor(-Math.log10(v)), d = Math.round(v * 10 ** (z + 3)); return "0.0" + String(z - 1).split("").map(c => "₀₁₂₃₄₅₆₇₈₉"[c]).join("") + d; },
  pct: (v, d = 1) => v == null || !isFinite(v) ? "—" : (v > 0 ? "+" : "") + (+v).toFixed(d) + "%",
  sol: (v, d = 3) => v == null || !isFinite(v) ? "—" : (+v).toFixed(d).replace(/\.?0+$/, "") + " SOL",
  age(h){ if (h == null) return "—"; if (h < 1) return Math.round(h * 60) + " min"; if (h < 48) return Math.round(h) + " h"; return Math.round(h / 24) + " d"; },
  short: m => m ? m.slice(0, 4) + "…" + m.slice(-4) : "—",
  cls: v => v == null ? "" : v > 0 ? "up" : v < 0 ? "dn" : "",
};
const API = async (a, p) => { const u = "/api/scribe?a=" + a + (p ? "&" + new URLSearchParams(p) : ""); const r = await fetch(u); const j = await r.json().catch(() => ({})); if (!r.ok) throw new Error(j.error || "unavailable"); return j; };
// glide a number to a new value
function glide(el, to, fmt, ms = 900){ if (!el) return; const from = +el.dataset.v; el.dataset.v = to; if (to == null || !isFinite(to)) { el.textContent = fmt(null); return; }
  if (RM || !isFinite(from)) { el.textContent = fmt(to); return; } const t0 = performance.now();
  const f = t => { const k = Math.min(1, (t - t0) / ms), e = 1 - Math.pow(1 - k, 3); el.textContent = fmt(from + (to - from) * e); if (k < 1) requestAnimationFrame(f); }; requestAnimationFrame(f); }
// a line, as Bitcoin sees it: UTF-8 bytes in an OP_RETURN output of a small transaction
const LINE = {
  MAX: 80,
  bytes: t => new TextEncoder().encode(t).length,
  hex: t => [...new TextEncoder().encode(t)].map(b => b.toString(16).padStart(2, "0")).join(""),
  clean: t => t.replace(/[\u0000-\u001f\u007f]/g, ""),
  // one segwit input, one change output, one OP_RETURN output carrying n bytes
  vsize: n => Math.ceil(10.5 + 68 + 31 + 8 + 1 + 1 + (n <= 75 ? 1 : 2) + n),
  asm: t => { const n = LINE.bytes(t); return "OP_RETURN " + (n <= 75 ? "OP_PUSHBYTES_" + n : "OP_PUSHDATA1 " + n) + " " + LINE.hex(t); },
};
const ago = s => { if (!s) return "—"; const d = Math.max(0, Date.now() / 1000 - s); if (d < 60) return Math.round(d) + " s ago"; if (d < 3600) return Math.round(d / 60) + " min ago"; return Math.round(d / 3600) + " h ago"; };
const sats = v => v == null || !isFinite(v) ? "—" : F.num(Math.round(v)) + " sats";
const GENESIS = { height: 0, hash: "000000000019d6689c085ae165831e934ff763ae46a2a6c172b3f1b60a8ce26f", time: 1231006505,
  coinbase: "04ffff001d0104455468652054696d65732030332f4a616e2f32303039204368616e63656c6c6f72206f6e206272696e6b206f66207365636f6e64206261696c6f757420666f722062616e6b73",
  msg: "The Times 03/Jan/2009 Chancellor on brink of second bailout for banks" };
// nav, progress, reveals, menu
function chrome(){
  const top = $(".top"), prog = $("#prog");
  const on = () => { const h = document.documentElement, p = h.scrollTop / Math.max(1, h.scrollHeight - innerHeight); if (prog) prog.style.width = (p * 100) + "%"; if (top) top.classList.toggle("s", scrollY > 30); };
  addEventListener("scroll", on, { passive: true }); on();
  const here = location.pathname.replace(/\/$/, "") || "/"; $$(".top nav a").forEach(a => { if (a.getAttribute("href") === here) a.classList.add("on"); });
  const b = $(".burger"), m = $(".menu"); if (b && m) { b.onclick = () => m.classList.toggle("o"); $$("a", m).forEach(a => a.onclick = () => m.classList.remove("o")); }
  // split headings into words that rise
  $$("[data-split]").forEach(h => { const walk = n => { [...n.childNodes].forEach(c => { if (c.nodeType === 3) { const f = document.createDocumentFragment(); c.textContent.split(/(\s+)/).forEach(w => { if (!w) return; if (/^\s+$/.test(w)) { f.appendChild(document.createTextNode(w)); return; } const o = document.createElement("span"); o.className = "sw"; const i = document.createElement("span"); i.textContent = w; o.appendChild(i); f.appendChild(o); }); c.replaceWith(f); } else if (c.nodeType === 1 && !c.classList.contains("sw")) walk(c); }); }; walk(h);
    $$(".sw>span", h).forEach((s, i) => s.style.transitionDelay = (i * 0.06 + (+h.dataset.split || 0)) + "s"); });
  const io = new IntersectionObserver(es => es.forEach(e => { if (e.isIntersecting) { e.target.classList.add("in"); io.unobserve(e.target); } }), { rootMargin: "0px 0px -8% 0px" });
  $$(".rv,[data-split]").forEach(el => io.observe(el));
  // buttons that only exist once the coin is live
  const C = window.SCRIBE_CONFIG || {}; $$("[data-cfg]").forEach(a => { const v = C[a.dataset.cfg]; if (v) { a.href = v; a.hidden = false; } else a.hidden = true; });
}
let PULSE = null, LASTH = null; const PL = [];
async function pulse(){ try { PULSE = await API("pulse"); } catch (e) { PULSE = PULSE || null; } PL.forEach(f => f(PULSE));
  if (PULSE && PULSE.height) { if (LASTH != null && PULSE.height > LASTH) newBlock(PULSE.blocks[0]); LASTH = PULSE.height; } return PULSE; }
// a new Bitcoin block just landed: say so, briefly
function newBlock(b){ const t = $("#toast"); if (!t || !b) return; t.innerHTML = `<i></i><span>New Bitcoin block</span><b>#${F.num(b.height)}</b><em>${F.num(b.tx)} tx</em>`; t.classList.add("on"); clearTimeout(newBlock.t); newBlock.t = setTimeout(() => t.classList.remove("on"), 6000); window.dispatchEvent(new CustomEvent("newblock", { detail: b })); }
const onPulse = f => { PL.push(f); if (PULSE) f(PULSE); };
if (document.readyState === "loading") window.addEventListener("DOMContentLoaded", chrome); else chrome();
