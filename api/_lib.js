// scribe · the server: Bitcoin, live, from public mempool explorers. Nothing here is filled in by hand.
const MP = "https://mempool.space/api", BS = "https://blockstream.info/api";
const sleep = ms => new Promise(r => setTimeout(r, ms));
async function http(url, o, ms){ const ctl = new AbortController(), to = setTimeout(() => ctl.abort(), ms || 8000);
  try { const r = await fetch(url, Object.assign({ signal: ctl.signal, headers: { accept: "application/json", "content-type": "application/json" } }, o || {})); const j = await r.json().catch(() => null); if (!r.ok) { const e = new Error((j && (j.error || j.message)) || "http " + r.status); e.status = r.status; throw e; } return j; } finally { clearTimeout(to); } }
let rid = 0;
async function rpc(urls, method, params){ let last; for (const u of urls) for (let i = 0; i < 2; i++) { try { const j = await http(u, { method: "POST", body: JSON.stringify({ jsonrpc: "2.0", id: ++rid, method, params: params || [] }) }, 6000); if (j && j.error) throw new Error(j.error.message || "rpc error"); return j.result; } catch (e) { last = e; await sleep(200 * (i + 1)); } } throw last || new Error("can't reach " + method); }
const memo = new Map();
async function cached(k, ms, fn){ const m = memo.get(k); if (m && Date.now() - m.t < ms) return m.v; if (m && m.p) return m.p; const p = fn(); memo.set(k, Object.assign(m || {}, { p }));
  try { const v = await p; memo.set(k, { t: Date.now(), v }); return v; } catch (e) { if (m && m.v !== undefined) { memo.set(k, m); delete m.p; return m.v; } memo.delete(k); throw e; } }
const blk = b => ({ height: b.height, hash: b.id, time: b.timestamp, tx: b.tx_count, size: b.size, weight: b.weight,
  median: b.extras && b.extras.medianFee != null ? +b.extras.medianFee : null, fees: b.extras && b.extras.totalFees != null ? b.extras.totalFees : null,
  reward: b.extras && b.extras.reward != null ? b.extras.reward : null, pool: b.extras && b.extras.pool ? b.extras.pool.name : null });
async function blocks(){ return cached("blocks", 15e3, async () => { try { const l = await http(MP + "/v1/blocks"); if (Array.isArray(l) && l.length) return l.map(blk); } catch (e) {}
  const l = await http(BS + "/blocks"); if (!Array.isArray(l) || !l.length) throw new Error("can't reach Bitcoin right now"); return l.map(blk); }); }
async function fees(){ return cached("fees", 15e3, async () => { try { const f = await http(MP + "/v1/fees/recommended"); if (f && f.fastestFee) return { fastest: f.fastestFee, halfHour: f.halfHourFee, hour: f.hourFee, economy: f.economyFee, min: f.minimumFee, src: "mempool.space" }; } catch (e) {}
  const e = await http(BS + "/fee-estimates"); return { fastest: Math.ceil(e["1"]), halfHour: Math.ceil(e["3"]), hour: Math.ceil(e["6"]), economy: Math.ceil(e["144"]), min: Math.ceil(e["1008"] || 1), src: "blockstream.info" }; }); }
async function price(){ return cached("price", 30e3, async () => { try { const p = await http(MP + "/v1/prices"); if (p && p.USD) return +p.USD; } catch (e) {}
  const c = await http("https://api.coinbase.com/v2/prices/BTC-USD/spot"); return +c.data.amount; }); }
async function mempool(){ return cached("mempool", 15e3, async () => { const [m, nb] = await Promise.all([http(MP + "/mempool"), http(MP + "/v1/fees/mempool-blocks").catch(() => [])]);
  return { count: m.count, vsize: m.vsize, fees: m.total_fee, next: (nb || []).slice(0, 8).map(b => ({ vsize: b.blockVSize, tx: b.nTx, median: b.medianFee, range: b.feeRange && b.feeRange.length ? [b.feeRange[0], b.feeRange[b.feeRange.length - 1]] : null })) }; }); }
async function diff(){ return cached("diff", 60e3, async () => { const d = await http(MP + "/v1/difficulty-adjustment"); return { progress: d.progressPercent, change: d.difficultyChange, remaining: d.remainingBlocks, eta: d.estimatedRetargetDate, avg: d.timeAvg }; }); }
async function hashrate(){ return cached("hash", 300e3, async () => { const h = await http(MP + "/v1/mining/hashrate/3d"); return { hashrate: h.currentHashrate, difficulty: h.currentDifficulty }; }); }
const val = r => r.status === "fulfilled" ? r.value : null;
async function pulse(){ const [b, f, p, m, d, h] = await Promise.allSettled([blocks(), fees(), price(), mempool(), diff(), hashrate()]);
  const B = val(b); if (!B && !val(f)) throw new Error("can't reach Bitcoin right now");
  return { height: B ? B[0].height : null, blocks: B ? B.slice(0, 15) : [], fees: val(f), price: val(p), mempool: val(m), diff: val(d), hash: val(h), at: Date.now() }; }
module.exports = { pulse, blocks, fees, price, mempool, diff, hashrate, http, memo };
