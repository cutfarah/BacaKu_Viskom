'use strict';
const TESS = 'https://cdn.jsdelivr.net/npm/tesseract.js@5.1.1/dist/tesseract.min.js';
const HBASE = 'https://cdn.jsdelivr.net/npm/@mediapipe/hands@0.4.1675469240';
const DWELL = 600; // ms jari ditahan pada satu kata sebelum dibacakan
const $ = s => document.querySelector(s);
const esc = s => String(s == null ? '' : s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const S = { user: null, token: null, books: [], users: [], view: 'auth', tab: 'login', book: null, q: '', err: '', cover: '', atab: 'books' };
try { S.token = localStorage.getItem('bk_token'); } catch (e) {}
let set = { rate: 0.9, pitch: 1, vol: 1, voice: '', guide: true, contrast: false, size: 1, mode: 'kata' };
try { Object.assign(set, JSON.parse(localStorage.getItem('bk_set') || '{}')); } catch (e) {}
const saveSet = () => { try { localStorage.setItem('bk_set', JSON.stringify(set)); } catch (e) {} };
const applySet = () => { document.body.classList.toggle('hc', !!set.contrast); document.documentElement.style.setProperty('--fs', set.size); };
const live = t => { $('#live').textContent = ''; setTimeout(() => { $('#live').textContent = t; }, 30); };

async function api(p, o = {}) {
  const h = { 'Content-Type': 'application/json' }; if (S.token) h.Authorization = 'Bearer ' + S.token;
  let r; try { r = await fetch(p, { method: o.method || 'GET', headers: h, body: o.body ? JSON.stringify(o.body) : undefined }); }
  catch (e) { throw new Error('Server tidak terjangkau. Pastikan "node server.js" sedang berjalan.'); }
  let d = {}; try { d = await r.json(); } catch (e) {}
  if (!r.ok) throw new Error(d.error || 'Permintaan gagal.');
  return d;
}

/* ===== Suara (TTS) ===== */
let rt = 0;
const TTS = {
  list: [], voice: null,
  init() { if (!('speechSynthesis' in window)) return; const p = () => { const all = speechSynthesis.getVoices(); TTS.list = all.filter(v => /^id[-_]/i.test(v.lang)); TTS.voice = TTS.list.find(v => v.name === set.voice) || TTS.list.find(v => /natural|online|google/i.test(v.name)) || TTS.list[0] || null; }; p(); speechSynthesis.onvoiceschanged = p; },
  say(t, o = {}) {
    if (!t || !('speechSynthesis' in window)) return null;
    if (o.interrupt !== false) speechSynthesis.cancel();
    const u = new SpeechSynthesisUtterance(t); u.lang = 'id-ID'; if (TTS.voice) u.voice = TTS.voice;
    u.rate = set.rate; u.pitch = set.pitch; u.volume = set.vol;
    if (o.onend) { u.onend = o.onend; u.onerror = o.onend; }
    if (o.onboundary) u.onboundary = o.onboundary;
    speechSynthesis.speak(u); return u;
  },
  guide(t) { if (set.guide) TTS.say(t); }
};
function stopRead() { rt++; if ('speechSynthesis' in window) speechSynthesis.cancel(); }
function readSeq(items, step, done, bnd) { // potongan kecil agar suara tidak terputus
  stopRead(); const my = rt; let i = 0;
  (function next() { if (my !== rt) return; if (i >= items.length) { done && done(); return; } const k = i++; step(k); TTS.say(items[k], { interrupt: false, onboundary: bnd ? e => { if (my === rt) bnd(k, e); } : null, onend: () => { if (my === rt) next(); } }); })();
}

/* ===== Kamera: OCR + pelacakan jari (waktu nyata) ===== */
const CAM = { facing: 'environment', onScan: null, on: false, words: [], hover: -1, since: 0, fired: false, active: null, tip: null, lastHand: 0, busy: false, ref: null, prev: null, lastWarn: 0, reading: false };
let HANDS = null, WORKER = null, STREAM = null, timer = null;
const loadScript = u => new Promise((ok, no) => { if (document.querySelector('script[src="' + u + '"]')) return ok(); const s = document.createElement('script'); s.src = u; s.crossOrigin = 'anonymous'; s.onload = ok; s.onerror = () => no(new Error('Gagal memuat pustaka. Periksa koneksi internet.')); document.head.appendChild(s); });
function status(t, speak) { const e = $('#stat'); if (e) e.textContent = t; if (speak) TTS.guide(t); }
const friendly = e => e && e.name === 'NotAllowedError' ? 'Izin kamera ditolak. Izinkan kamera pada pengaturan browser lalu coba lagi.' : e && e.name === 'NotFoundError' ? 'Kamera tidak ditemukan pada perangkat ini.' : 'Gagal memulai kamera. ' + (e && e.message || '');

async function camStart() {
  if (CAM.on) return;
  if (!navigator.mediaDevices || !navigator.mediaDevices.getUserMedia) return status('Browser tidak mendukung kamera. Gunakan Chrome atau Edge lewat http://localhost:3000.', true);
  try {
    status('Memuat model pendeteksi tangan dan pembaca teks. Mohon tunggu.', true);
    await Promise.all([loadScript(TESS), loadScript(HBASE + '/hands.js')]);
    if (!HANDS) { HANDS = new Hands({ locateFile: f => HBASE + '/' + f }); HANDS.setOptions({ maxNumHands: 1, modelComplexity: /Mobi|Android/i.test(navigator.userAgent) ? 0 : 1, minDetectionConfidence: 0.6, minTrackingConfidence: 0.5 }); }
    HANDS.onResults(onHand);
    if (!WORKER) { WORKER = await Tesseract.createWorker('ind'); await WORKER.setParameters({ tessedit_pageseg_mode: '6', preserve_interword_spaces: '1' }); }
    STREAM = await navigator.mediaDevices.getUserMedia({ video: { facingMode: CAM.facing, width: { ideal: 1920 }, height: { ideal: 1080 } }, audio: false });
  } catch (e) { return status(friendly(e), true); }
  if (S.view !== 'cam') { STREAM.getTracks().forEach(t => t.stop()); return; }
  const v = $('#vid'); v.srcObject = STREAM; await v.play();
  const ov = $('#ov'); ov.width = v.videoWidth; ov.height = v.videoHeight; $('#camwrap').style.aspectRatio = v.videoWidth + '/' + v.videoHeight;
  Object.assign(CAM, { on: true, words: [], ref: null, prev: null, active: null, hover: -1, lastHand: performance.now() });
  status('Kamera aktif. Letakkan buku di depan kamera dengan cahaya cukup dan jauhkan tangan. Halaman akan dibaca otomatis.', true);
  loop(); timer = setInterval(autoScan, 700);
}
function camStop() {
  CAM.on = false; clearInterval(timer); if (STREAM) { STREAM.getTracks().forEach(t => t.stop()); STREAM = null; }
  stopRead(); CAM.reading = false; CAM.words = []; CAM.tip = null;
  const v = $('#vid'); if (v) v.srcObject = null; draw(); status('Kamera dihentikan.');
}
async function loop() { while (CAM.on) { const v = $('#vid'); if (v && v.readyState >= 2) { try { await HANDS.send({ image: v }); } catch (e) {} } await new Promise(r => requestAnimationFrame(r)); } }

function onHand(r) {
  const lm = r.multiHandLandmarks && r.multiHandLandmarks[0], now = performance.now();
  if (lm) { const t = lm[8]; CAM.tip = CAM.tip ? { x: CAM.tip.x * 0.5 + t.x * 0.5, y: CAM.tip.y * 0.5 + t.y * 0.5 } : { x: t.x, y: t.y }; CAM.lastHand = now; } else CAM.tip = null;
  const target = CAM.tip ? findWord(CAM.tip) : -1;
  if (target >= 0 && target === CAM.hover) { if (!CAM.fired && now - CAM.since >= DWELL) { CAM.fired = true; speakTarget(target); } }
  else { CAM.hover = target; CAM.since = now; CAM.fired = false; }
  draw();
}
function findWord(p) { // kata terdekat dari ujung jari (toleransi lebih besar di bawah teks)
  let best = -1, bd = 0.035;
  CAM.words.forEach((w, i) => { const dx = p.x < w.x0 ? w.x0 - p.x : p.x > w.x1 ? p.x - w.x1 : 0, dy = p.y < w.y0 ? w.y0 - p.y : p.y > w.y1 + 0.02 ? p.y - w.y1 - 0.02 : 0, d = Math.hypot(dx, dy); if (d < bd) { bd = d; best = i; } });
  return best;
}
const lineText = l => CAM.words.filter(w => w.l === l).map(w => w.t).join(' ');
function speakTarget(i) {
  const w = CAM.words[i]; if (!w) return; stopRead(); CAM.reading = false;
  if (set.mode === 'baris') { CAM.active = { line: w.l }; TTS.say(lineText(w.l)); } else { CAM.active = { word: i }; TTS.say(w.t); }
  draw();
}
function readPage() {
  if (CAM.reading) { stopRead(); CAM.reading = false; CAM.active = null; draw(); return status('Pembacaan dihentikan.'); }
  const ls = [...new Set(CAM.words.map(w => w.l))];
  if (!ls.length) return status('Belum ada teks terbaca. Tekan S untuk memindai.', true);
  CAM.reading = true;
  readSeq(ls.map(lineText), k => { CAM.active = { line: ls[k] }; draw(); }, () => { CAM.reading = false; CAM.active = null; draw(); });
}
function small() { const c = small.c || (small.c = document.createElement('canvas')); c.width = 32; c.height = 18; const x = c.getContext('2d', { willReadFrequently: true }); x.drawImage($('#vid'), 0, 0, 32, 18); const d = x.getImageData(0, 0, 32, 18).data, g = new Uint8Array(576); for (let i = 0; i < 576; i++) g[i] = (d[i * 4] + d[i * 4 + 1] + d[i * 4 + 2]) / 3; return g; }
const diff = (a, b) => { let s = 0; for (let i = 0; i < a.length; i++) s += Math.abs(a[i] - b[i]); return s / a.length; };
function autoScan() { // pindai otomatis saat gambar stabil, tangan menjauh, dan halaman berubah
  if (!CAM.on || CAM.busy || !$('#vid') || $('#vid').readyState < 2) return;
  const cur = small(), away = performance.now() - CAM.lastHand > 1000, stable = CAM.prev && diff(CAM.prev, cur) < 4; CAM.prev = cur;
  if (stable && away && (!CAM.ref || diff(CAM.ref, cur) > 9)) scan();
}
async function scan() {
  if (!CAM.on || CAM.busy) return; CAM.busy = true; CAM.ref = small(); const v = $('#vid');
  status('Membaca teks pada halaman...');
  try {
    const sc = Math.min(2, 2000 / v.videoWidth), c = document.createElement('canvas'); c.width = Math.round(v.videoWidth * sc); c.height = Math.round(v.videoHeight * sc);
    const x = c.getContext('2d'); x.filter = 'grayscale(1) contrast(1.5) brightness(1.05)'; x.drawImage(v, 0, 0, c.width, c.height);
    const { data } = await WORKER.recognize(c), ws = [];
    (data.lines || []).forEach((L, li) => (L.words || []).forEach(w => { const t = (w.text || '').trim(); if (t && w.confidence >= 35 && /[\p{L}\p{N}]/u.test(t)) ws.push({ t, l: li, x0: w.bbox.x0 / c.width, y0: w.bbox.y0 / c.height, x1: w.bbox.x1 / c.width, y1: w.bbox.y1 / c.height }); }));
    if (!CAM.on) { CAM.busy = false; return; }
    CAM.words = ws; CAM.active = null; CAM.hover = -1; if (CAM.onScan) CAM.onScan(ws);
    if (ws.length < 3) { if (performance.now() - CAM.lastWarn > 8000) { CAM.lastWarn = performance.now(); status('Teks belum terbaca. Dekatkan buku, luruskan halaman, dan tambah cahaya.', true); } }
    else status(`Halaman terbaca: ${ws.length} kata dalam ${new Set(ws.map(w => w.l)).size} baris. Tunjuk kata dengan jari dan tahan sebentar untuk mendengarnya. Tekan spasi untuk membaca seluruh halaman.`, true);
  } catch (e) { status('Pembacaan teks gagal. Tekan S untuk mencoba lagi.', true); }
  CAM.busy = false; draw();
}
function draw() {
  const ov = $('#ov'); if (!ov) return; const x = ov.getContext('2d'), W = ov.width, H = ov.height; x.clearRect(0, 0, W, H);
  CAM.words.forEach((w, i) => {
    const a = CAM.active, on = a && (a.word === i || (a.line !== undefined && a.line === w.l)), hv = i === CAM.hover;
    if (on) { x.fillStyle = 'rgba(255,201,51,.55)'; x.fillRect(w.x0 * W, w.y0 * H, (w.x1 - w.x0) * W, (w.y1 - w.y0) * H); }
    x.lineWidth = hv ? 4 : 2; x.strokeStyle = hv ? '#00E5FF' : on ? '#FFC933' : 'rgba(80,170,255,.7)'; x.strokeRect(w.x0 * W, w.y0 * H, (w.x1 - w.x0) * W, (w.y1 - w.y0) * H);
  });
  if (CAM.tip) { x.beginPath(); x.arc(CAM.tip.x * W, CAM.tip.y * H, 12, 0, 7); x.fillStyle = 'rgba(255,60,60,.85)'; x.fill(); x.strokeStyle = '#fff'; x.lineWidth = 3; x.stroke(); }
}


async function camFlip() { CAM.facing = CAM.facing === 'environment' ? 'user' : 'environment'; const was = CAM.on; if (was) camStop(); if (was) camStart(); }
