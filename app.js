/* 看图说话 — app logic (no framework). Views: home · scene · cards · stats. */
(() => {
'use strict';
const EPS = window.EPISODES || [];
const $ = (s, r = document) => r.querySelector(s);
const esc = s => String(s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
const fmt = t => `${Math.floor(t / 60)}:${String(Math.floor(t % 60)).padStart(2, '0')}`;
const IC = {
  spk: '<path d="M4 9v6h4l5 4V5L8 9z"/><path d="M16.5 8.5a5 5 0 0 1 0 7"/><path d="M19 6a8.5 8.5 0 0 1 0 12"/>',
  back: '<path d="M15 5l-7 7 7 7"/>',
  book: '<path d="M4 5.5A2.5 2.5 0 0 1 6.5 3H20v15H6.5A2.5 2.5 0 0 0 4 20.5z"/><path d="M4 20.5A2.5 2.5 0 0 1 6.5 18H20v3H6.5"/>',
  cards: '<rect x="3" y="6" width="14" height="15" rx="2.5"/><path d="M7 3h11.5A2.5 2.5 0 0 1 21 5.5V17"/>',
  chart: '<path d="M4 20V10M10 20V4M16 20v-7M22 20H2"/>',
  mic: '<rect x="9" y="3" width="6" height="11" rx="3"/><path d="M5 11a7 7 0 0 0 14 0M12 18v3"/>',
  stop: '<rect x="6.5" y="6.5" width="11" height="11" rx="2" fill="currentColor"/>',
  play: '<path d="M7 5v14l12-7z" fill="currentColor"/>',
  check: '<path d="M5 12.5l4.5 4.5L19 7.5"/>',
  shuffle: '<path d="M3 7h3.5c2 0 3.3 1 4.3 2.7l2.4 4.6c1 1.7 2.3 2.7 4.3 2.7H21M3 17h3.5c1.5 0 2.6-.6 3.5-1.6M14 8.6c.9-1 2-1.6 3.5-1.6H21M18 4l3 3-3 3M18 14l3 3-3 3"/>',
  trash: '<path d="M4 7h16M9 7V4h6v3M6 7l1 13h10l1-13"/>',
  next: '<path d="M9 5l7 7-7 7"/>',
};
const icon = (n, cls = 'icon') => `<svg class="${cls}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${IC[n]}</svg>`;
const hlKey = w => { const k = w.replace(/……|…|（.*?）|\(.*?\)/g, ''); return k.length === 2 ? new RegExp(k[0] + '(?:个|完|了)?' + k[1], 'g') : new RegExp(k.replace(/[.*+?^${}()|[\]\\]/g, '\\$&'), 'g'); };
const hl = (text, w) => esc(text).replace(hlKey(w), m => `<mark>${m}</mark>`);
const stepsHTML = (w, steps, nm = '') => `<ul class="lv">${steps.map(([a, b, c, lab], j) => `<li><span class="tag"><b>${j + 2}</b>${esc(lab)}</span><span class="body"><span class="han${nm}">${hl(a, w)}</span><span class="py${nm}">${esc(b)}</span><span class="vi${nm}">${esc(c)}</span></span>${spk(a)}</li>`).join('')}</ul>`;
const artHTML = a => a.replace(/\{\{img:([\w-]+)\}\}/g, (m, n) => (window.IMG_DATA && window.IMG_DATA[n]) || ('img/' + n + '.webp'));
const curLines = sc => (S.stab === 'orig' && sc.orig ? sc.orig : sc.script);
const linesHTML = (sc, ep) => curLines(sc).map(([zh, py, vi, t], k) => `<li class="line" data-i="${k}"><div><span class="han nm">${esc(zh)}</span><span class="py nm">${esc(py)}</span><span class="vi nm">${esc(vi)}</span>${t !== undefined ? `<a class="tlink" href="https://www.youtube.com/watch?v=${ep.video}&t=${t}s" target="_blank" rel="noopener">▸ ${fmt(t)} trong video</a>` : ''}</div>${spk(zh)}</li>`).join('');
const spk = (zh, label) => `<button class="spk" data-say="${esc(zh)}" aria-label="Nghe: ${esc(label || zh)}">${icon('spk')}</button>`;

/* ---------- storage ---------- */
const KEY = 'ktsh.v1';
const S = (() => {
  let d = {};
  try { d = JSON.parse(localStorage.getItem(KEY)) || {}; } catch (e) {}
  d.done = d.done || {}; d.words = d.words || {}; d.show = d.show || { han: true, py: true, vi: true };
  d.rate = d.rate || 0.8; d.front = d.front || 'han'; d.last = d.last || null;
  d.narr = d.narr || { han: true, py: true, vi: true }; d.stab = d.stab || 'mine';
  return d;
})();
const save = () => { try { localStorage.setItem(KEY, JSON.stringify(S)); } catch (e) {} };

const DB = {
  open() {
    if (this.p) return this.p;
    this.p = new Promise((res, rej) => {
      try {
        const r = indexedDB.open('ktsh', 1);
        r.onupgradeneeded = () => r.result.createObjectStore('rec');
        r.onsuccess = () => res(r.result); r.onerror = () => rej(r.error);
      } catch (e) { rej(e); }
    });
    return this.p;
  },
  async tx(mode, fn) { const db = await this.open(); return new Promise((res, rej) => { const t = db.transaction('rec', mode); const q = fn(t.objectStore('rec')); t.oncomplete = () => res(q && q.result); t.onerror = () => rej(t.error); }); },
  get(k) { return this.tx('readonly', s => s.get(k)).catch(() => null); },
  put(k, v) { return this.tx('readwrite', s => s.put(v, k)); },
  del(k) { return this.tx('readwrite', s => s.delete(k)).catch(() => {}); },
  keys() { return this.tx('readonly', s => s.getAllKeys()).catch(() => []); },
};

/* ---------- helpers ---------- */
const epById = id => EPS.find(e => e.id === id);
const wordKey = (ep, sc, i) => `${ep.id}:${sc.key}:${i}`;
const allWords = ep => ep.scenes.flatMap((sc, si) => sc.vocab.map((w, i) => ({ ep, sc, si, i, w, key: wordKey(ep, sc, i) })));
const epStats = ep => {
  const words = allWords(ep);
  return { scenes: ep.scenes.length, done: ep.scenes.filter(sc => S.done[`${ep.id}:${sc.key}`]).length,
    words: words.length, known: words.filter(x => S.words[x.key] === 'known').length };
};
let toastT;
function toast(msg) {
  document.querySelectorAll('.toast').forEach(t => t.remove());
  const t = document.createElement('div'); t.className = 'toast'; t.textContent = msg; document.body.appendChild(t);
  clearTimeout(toastT); toastT = setTimeout(() => t.remove(), 1800);
}

/* ---------- speech ---------- */
let zhVoice = null;
function pickVoice() { try { const vs = speechSynthesis.getVoices(); zhVoice = vs.find(v => /zh[-_]CN/i.test(v.lang)) || vs.find(v => /^zh/i.test(v.lang)) || null; } catch (e) {} }
try { pickVoice(); speechSynthesis.onvoiceschanged = pickVoice; } catch (e) {}
let speakToken = 0;
function say(text, onend) {
  try {
    speechSynthesis.cancel();
    const u = new SpeechSynthesisUtterance(text.replace(/[…（）()]/g, ' '));
    u.lang = 'zh-CN'; if (zhVoice) u.voice = zhVoice; u.rate = S.rate;
    if (onend) { u.onend = onend; u.onerror = onend; }
    speechSynthesis.speak(u);
  } catch (e) { toast('Máy này chưa có giọng đọc tiếng Trung'); onend && onend(); }
}
function stopSpeech() { speakToken++; try { speechSynthesis.cancel(); } catch (e) {} document.querySelectorAll('.line.now').forEach(l => l.classList.remove('now')); const b = $('#playAll'); if (b) b.innerHTML = `${icon('play')} Nghe cả đoạn`; }
function playAll(lines) {
  const tok = ++speakToken; const b = $('#playAll'); if (b) b.innerHTML = `${icon('stop')} Dừng`;
  const step = i => {
    if (tok !== speakToken) return;
    document.querySelectorAll('.line.now').forEach(l => l.classList.remove('now'));
    if (i >= lines.length) { stopSpeech(); return; }
    const el = document.querySelector(`.line[data-i="${i}"]`); if (el) { el.classList.add('now'); }
    say(lines[i][0], () => setTimeout(() => step(i + 1), 350));
  };
  step(0);
}

/* ---------- display (mask) ---------- */
function applyShow() {
  document.body.classList.toggle('m-han', !S.show.han);
  document.body.classList.toggle('m-py', !S.show.py);
  document.body.classList.toggle('m-vi', !S.show.vi);
}
const PRESETS = [
  ['full', 'Đầy đủ', 'Hiện tất cả', { han: true, py: true, vi: true }, { han: true, py: true, vi: true }],
  ['speak', 'Luyện nói', 'Ẩn hết, lời kể chỉ còn tiếng Việt', { han: false, py: false, vi: false }, { han: false, py: false, vi: true }],
  ['read', 'Luyện đọc', 'Chỉ chữ Hán', { han: true, py: false, vi: false }, { han: true, py: false, vi: false }],
  ['trans', 'Luyện dịch', 'Chỉ tiếng Việt', { han: false, py: false, vi: true }, { han: false, py: false, vi: true }],
];
const NARR = [['han', '汉字'], ['py', 'Pinyin'], ['vi', 'Tiếng Việt']];
const narrBar = () => `<div class="narr-bar" role="group" aria-label="Ẩn hiện lời kể">${NARR.map(([k, t]) => `<button class="nb${k === 'han' ? ' han-f' : ''}" data-narr="${k}" aria-pressed="${S.narr[k]}">${t}</button>`).join('')}</div>`;
const narrCls = () => ['han', 'py', 'vi'].filter(k => !S.narr[k]).map(k => ' h-' + k).join('');
function setNarr(k) {
  const on = !S.narr[k];
  if (!on && ['han', 'py', 'vi'].filter(x => S.narr[x]).length <= 1) { toast('Giữ ít nhất 1 dòng để làm gợi ý'); return; }
  S.narr[k] = on; save();
  const ul = document.querySelector('.script'); if (ul) { ul.className = 'script' + narrCls(); ul.querySelectorAll('.peek').forEach(x => x.classList.remove('peek')); }
  document.querySelectorAll('[data-narr]').forEach(b => b.setAttribute('aria-pressed', S.narr[b.dataset.narr]));
}
function openSettings() {
  const sw = (k, t, sub) => `<button class="sw" data-sw="${k}" aria-pressed="${S.show[k]}"><span class="t">${t}<small>${sub}</small></span><span class="toggle"></span></button>`;
  const cur = PRESETS.find(p => ['han', 'py', 'vi'].every(k => p[3][k] === S.show[k]));
  const el = document.createElement('div'); el.className = 'scrim'; el.innerHTML = `
  <div class="sheet" role="dialog" aria-modal="true" aria-label="Tùy chọn hiển thị">
    <div class="grab"></div>
    <h2>Hiển thị</h2>
    <div class="sw-list">${sw('han', 'Chữ Hán', '汉字')}${sw('py', 'Pinyin', 'pīnyīn')}${sw('vi', 'Tiếng Việt', 'Nghĩa và bản dịch')}</div>
    <p class="muted small" style="margin:0">Áp dụng cho chú thích tranh, mẫu câu và từ mới. Lời kể có nút 汉字 / Pinyin / Tiếng Việt riêng. Phần bị ẩn hiện thành vạch xám, chạm vào vạch để xem nhanh.</p>
    <div class="presets">${PRESETS.map(p => `<button class="preset${cur && cur[0] === p[0] ? ' on' : ''}" data-preset="${p[0]}"><b>${p[1]}</b><small>${p[2]}</small></button>`).join('')}</div>
    <div class="field"><span>Tốc độ giọng đọc</span>
      <div class="seg" role="group">${[[0.6, 'Chậm'], [0.8, 'Vừa'], [1, 'Thường']].map(([v, t]) => `<button data-rate="${v}" aria-pressed="${S.rate === v}">${t}</button>`).join('')}</div></div>
    <button class="btn soft" data-close>Xong</button>
  </div>`;
  document.body.appendChild(el);
  el.addEventListener('click', e => {
    if (e.target === el || e.target.closest('[data-close]')) { el.remove(); return; }
    const s = e.target.closest('[data-sw]'); if (s) { const k = s.dataset.sw; S.show[k] = !S.show[k]; save(); applyShow(); el.remove(); openSettings(); return; }
    const p = e.target.closest('[data-preset]'); if (p) { const pr = PRESETS.find(x => x[0] === p.dataset.preset); S.show = { ...pr[3] }; S.narr = { ...pr[4] }; save(); applyShow(); if (V.view === 'scene') go('scene', { keepScroll: true }); document.querySelectorAll('.peek').forEach(x => x.classList.remove('peek')); el.remove(); openSettings(); return; }
    const r = e.target.closest('[data-rate]'); if (r) { S.rate = +r.dataset.rate; save(); el.remove(); openSettings(); say('你好'); }
  });
}

/* ---------- recorder ---------- */
const R = { mr: null, chunks: [], t0: 0, tick: null, key: null };
const canRecord = () => !!(navigator.mediaDevices && navigator.mediaDevices.getUserMedia && window.MediaRecorder);
async function startRec(key) {
  if (!canRecord()) { toast('Trình duyệt này không cho ghi âm'); return; }
  stopSpeech();
  let stream;
  try { stream = await navigator.mediaDevices.getUserMedia({ audio: true }); }
  catch (e) { toast('Chưa có quyền dùng micro. Hãy cho phép micro rồi thử lại.'); return; }
  const type = ['audio/mp4', 'audio/webm;codecs=opus', 'audio/webm', 'audio/aac'].find(t => MediaRecorder.isTypeSupported && MediaRecorder.isTypeSupported(t));
  const mr = new MediaRecorder(stream, type ? { mimeType: type } : undefined);
  R.mr = mr; R.chunks = []; R.key = key; R.t0 = Date.now();
  mr.ondataavailable = e => e.data && e.data.size && R.chunks.push(e.data);
  mr.onstop = async () => {
    stream.getTracks().forEach(t => t.stop());
    const blob = new Blob(R.chunks, { type: mr.mimeType || type || 'audio/mp4' });
    const dur = (Date.now() - R.t0) / 1000;
    try { await DB.put(R.key, { blob, dur, at: Date.now() }); } catch (e) { toast('Không lưu được bản ghi trên máy này'); }
    R.mr = null; clearInterval(R.tick);
    renderRec(R.key, blob, dur);
  };
  mr.start();
  renderRec(key, null, 0, true);
  R.tick = setInterval(() => { const t = $('#recTimer'); if (t) t.textContent = fmt((Date.now() - R.t0) / 1000); }, 250);
}
function stopRec() { if (R.mr && R.mr.state !== 'inactive') R.mr.stop(); }
let recURL = null;
function renderRec(key, blob, dur, live) {
  const box = $('#recBox'); if (!box || box.dataset.key !== key) return;
  if (recURL) { URL.revokeObjectURL(recURL); recURL = null; }
  if (live) {
    box.innerHTML = `<div class="rec-main"><button class="rec-btn on" data-rec="stop" aria-label="Dừng ghi âm">${icon('stop')}</button>
      <div class="t"><b>Đang ghi âm…</b><div class="timer" id="recTimer">0:00</div></div></div>`;
    return;
  }
  const head = `<div class="rec-main"><button class="rec-btn" data-rec="start" aria-label="Bắt đầu ghi âm">${icon('mic')}</button>
    <div class="t"><b>${blob ? 'Ghi lại lần nữa' : 'Tự kể lại cả cảnh'}</b><span class="muted small">Nhìn tranh, nói theo thứ tự số rồi bấm dừng.</span></div></div>`;
  if (!canRecord()) {
    box.innerHTML = `<div class="note">Ghi âm chỉ chạy trong app đã cài trên điện thoại (Safari → Thêm vào MH chính), không chạy trong khung xem trước.</div>`;
    return;
  }
  if (!blob) { box.innerHTML = head; return; }
  recURL = URL.createObjectURL(blob);
  box.innerHTML = head + `<div class="field"><span>Giọng của bạn · ${fmt(dur)}</span><audio controls playsinline preload="metadata" src="${recURL}"></audio></div>
    <div class="rec-row"><button class="pill" data-rec="model">${icon('play')} Nghe giọng mẫu</button><button class="pill" data-rec="del">${icon('trash')} Xoá bản ghi</button></div>`;
}

/* ---------- views ---------- */
const V = { view: 'home', ep: null, scene: 0, cards: null };
const main = () => $('#main');
function setTop(title, sub, back) {
  $('#tbBack').hidden = !back;
  $('#tbSpacer').hidden = !!back;
  $('#tbTitle').innerHTML = `<b class="nm">${esc(title)}</b>${sub ? `<small>${esc(sub)}</small>` : ''}`;
}
function setTab(t) { document.querySelectorAll('.tab').forEach(b => b.setAttribute('aria-current', b.dataset.tab === t ? 'page' : 'false')); }
function go(view, opts = {}) {
  stopSpeech(); stopRec();
  Object.assign(V, { view }, opts);
  if (view === 'home') renderHome();
  else if (view === 'scene') renderScene(opts.dir);
  else if (view === 'cards') renderCards();
  else if (view === 'stats') renderStats();
  if (!opts.keepScroll) window.scrollTo(0, 0);
}

function renderHome() {
  setTab('learn'); setTop('看图说话', 'Nhìn tranh · Nói lại', false);
  const last = S.last && epById(S.last.ep);
  const lastSc = last && last.scenes[S.last.scene];
  main().innerHTML = `<div class="stack">
    <div class="hero"><h1 class="nm">看图说话</h1><p>Nhìn tranh, nhớ câu, tự nói lại bằng tiếng Trung.</p></div>
    ${lastSc ? `<button class="resume" data-resume><span class="seal" style="background:#fff;color:var(--seal)">${S.last.scene + 1}</span>
      <span class="t"><small>Tiếp tục · ${esc(last.zh)}</small><b class="nm">${esc(lastSc.zh)}</b></span>${icon('next')}</button>` : ''}
    <div class="sec-h" style="margin:6px 0 -4px"><h3>Các tập</h3><span class="muted small">${EPS.length} tập</span></div>
    ${EPS.map(ep => { const st = epStats(ep); return `
      <button class="card ep-card" data-ep="${ep.id}">
        <span class="thumb">${artHTML(ep.scenes[0].art)}</span>
        <span><span class="eyebrow">EP${String(ep.no).padStart(2, '0')} · ${esc(ep.level)}</span>
          <h2 class="nm">${esc(ep.zh)}</h2><span class="muted small">${esc(ep.vi)} · ${ep.scenes.length} cảnh</span>
          <span class="ep-meta">
            <span class="row"><span>Đã luyện</span><span class="bar-track"><span class="bar-fill seal-c" style="display:block;width:${st.done / st.scenes * 100}%"></span></span><span>${st.done}/${st.scenes}</span></span>
            <span class="row"><span>Từ thuộc</span><span class="bar-track"><span class="bar-fill" style="display:block;width:${st.known / st.words * 100}%"></span></span><span>${st.known}/${st.words}</span></span>
          </span></span>
      </button>`; }).join('')}
    <div class="card"><div class="sec-h"><h3>Cách học mỗi cảnh</h3></div>
      <ol class="howto"><li>Mở cảnh, bấm “Nghe cả đoạn” vài lần.</li><li>Bấm <b>Aa</b> → “Luyện nói” để ẩn chữ, nhìn tranh và số để nói lại.</li><li>Ghi âm giọng mình, nghe lại so với giọng mẫu.</li><li>Ôn từ mới ở tab Thẻ từ, đánh dấu từ đã thuộc.</li></ol></div>
  </div>`;
}

function renderScene(dir) {
  const ep = V.ep, i = V.scene, sc = ep.scenes[i], total = ep.scenes.length;
  S.last = { ep: ep.id, scene: i }; save();
  setTab('learn'); setTop(ep.zh, `Cảnh ${i + 1}/${total} · ${ep.vi}`, true);
  const dk = `${ep.id}:${sc.key}`, done = !!S.done[dk];
  main().innerHTML = `
  <nav class="dots" aria-label="Các cảnh">${ep.scenes.map((s, k) => `<button class="dot${S.done[`${ep.id}:${s.key}`] ? ' done' : ''}" data-goto="${k}" aria-current="${k === i}" aria-label="Cảnh ${k + 1}">${k + 1}</button>`).join('')}</nav>
  <article class="scene${dir ? ' in-' + dir : ''}" id="scene">
    <div class="sc-head"><div class="seal">${i + 1}</div>
      <div class="t"><h2 class="han">${esc(sc.zh)}</h2><div class="sub"><span class="py">${esc(sc.py)}</span><span class="vi">${esc(sc.vi)}</span></div></div></div>
    <figure class="pic">${artHTML(sc.art)}</figure>
    <ol class="legend">${sc.labels.map(([n, zh, py, vi]) => `<li><span class="n">${n}</span><span class="t"><span class="han">${esc(zh)}</span><span class="py">${esc(py)}</span><span class="vi">${esc(vi)}</span></span></li>`).join('')}</ol>
    <section class="card"><div class="sec-h"><h3>Lời kể</h3><button class="pill" id="playAll">${icon('play')} Nghe cả đoạn</button></div>
      ${sc.orig ? `<div class="seg stabs" role="tablist">${[['mine', 'Lời kể theo tranh'], ['orig', 'Lời thoại gốc']].map(([k, t]) => `<button role="tab" data-stab="${k}" aria-pressed="${S.stab === k}" aria-selected="${S.stab === k}">${t}</button>`).join('')}</div>` : ''}
      ${narrBar()}
      <ul class="script${narrCls()}" id="scriptList">${linesHTML(sc, ep)}</ul>
      <p class="muted small orig-note" ${S.stab === 'orig' && sc.orig ? '' : 'hidden'} style="margin:8px 0 0">Lời thoại gốc của kênh ${esc(ep.source)}. Bấm ▸ để nghe đúng đoạn trong video.</p>
      <div style="display:flex;gap:8px;flex-wrap:wrap;margin-top:10px">
        <a class="pill" href="https://www.youtube.com/watch?v=${ep.video}&t=${sc.t}s" target="_blank" rel="noopener" style="text-decoration:none">Xem video ▸ ${fmt(sc.t)}</a>
      </div></section>
    <section class="card rec"><div class="sec-h" style="margin:0"><h3>Ghi âm luyện nói</h3></div><div id="recBox" class="rec" data-key="${dk}"></div></section>
    <section class="card"><div class="sec-h"><h3>Mẫu câu</h3></div><div class="stack" style="gap:8px">
      ${sc.patterns.map(([f, zh, py, vi]) => `<div class="pat"><span class="f nm">${esc(f)}</span><div class="row"><span class="han">${esc(zh)}</span>${spk(zh)}</div><span class="py">${esc(py)}</span><span class="vi">${esc(vi)}</span></div>`).join('')}</div></section>
    <section><div class="sec-h"><h3>Từ mới · ${sc.vocab.length}</h3><span class="muted small">Mỗi câu mở rộng từ câu trước</span></div>
      <div class="words">${sc.vocab.map(([zh, py, vi, steps], k) => { const wk = wordKey(ep, sc, k), kn = S.words[wk] === 'known'; return `
        <div class="word${kn ? ' known' : ''}" data-wk="${wk}">
          <div class="w-top"><span class="han big">${esc(zh)}</span><span class="info"><span class="py">${esc(py)}</span><span class="vi">${esc(vi)}</span></span>
            ${spk(zh.replace(/[（(].*?[)）]/g, ''), zh)}<button class="know${kn ? ' on' : ''}" data-know="${wk}" aria-pressed="${kn}">${icon('check')}${kn ? 'Đã thuộc' : 'Thuộc?'}</button></div>
          ${stepsHTML(zh, steps)}
        </div>`; }).join('')}</div></section>
    <button class="btn ${done ? 'jade' : 'sun'}" data-done="${dk}">${icon('check')} ${done ? 'Đã luyện xong cảnh này' : 'Đánh dấu đã luyện xong'}</button>
    <div class="pager">
      <button class="btn soft" data-goto="${i - 1}" ${i === 0 ? 'disabled style="opacity:.4"' : ''}>‹ Cảnh trước</button>
      <button class="btn soft" data-goto="${i + 1}" ${i === total - 1 ? 'disabled style="opacity:.4"' : ''}>Cảnh sau ›</button>
    </div>
  </article>`;
  const cur = main().querySelector('.dot[aria-current="true"]'); if (cur) cur.scrollIntoView({ inline: 'center', block: 'nearest' });
  DB.get(dk).then(r => renderRec(dk, r && r.blob, r && r.dur));
}

/* Flashcards */
function buildDeck() {
  const c = V.cards;
  const ep = epById(c.ep) || EPS[0];
  let list = c.deck === 'again' ? EPS.flatMap(allWords).filter(x => S.words[x.key] !== 'known')
    : allWords(ep).filter(x => c.deck === 'all' || x.sc.key === c.deck);
  if (c.shuffle) list = list.map(x => [Math.random(), x]).sort((a, b) => a[0] - b[0]).map(x => x[1]);
  c.list = list; c.idx = 0; c.flip = false; c.res = { known: 0, again: 0 };
}
function renderCards() {
  setTab('cards'); setTop('Thẻ từ', 'Lật thẻ để ôn từ mới', false);
  if (!V.cards) { V.cards = { ep: (S.last && S.last.ep) || (EPS[0] && EPS[0].id), deck: 'all', shuffle: true }; buildDeck(); }
  const c = V.cards, ep = epById(c.ep) || EPS[0];
  const opts = `<option value="all"${c.deck === 'all' ? ' selected' : ''}>Tất cả từ của tập</option>
    <option value="again"${c.deck === 'again' ? ' selected' : ''}>Chỉ từ chưa thuộc (mọi tập)</option>
    ${ep.scenes.map((s, k) => `<option value="${s.key}"${c.deck === s.key ? ' selected' : ''}>Cảnh ${k + 1} · ${esc(s.zh)}</option>`).join('')}`;
  const controls = `<div class="fc-ctrl">
    ${EPS.length > 1 ? `<select class="select" id="fcEp" aria-label="Tập">${EPS.map(e => `<option value="${e.id}"${e.id === ep.id ? ' selected' : ''}>EP${String(e.no).padStart(2, '0')} · ${esc(e.zh)}</option>`).join('')}</select>` : ''}
    <div class="r"><select class="select" id="fcDeck" aria-label="Bộ thẻ">${opts}</select>
      <button class="icon-btn" id="fcShuffle" aria-pressed="${c.shuffle}" aria-label="Trộn thẻ">${icon('shuffle')}</button></div>
    <div class="r"><span class="lbl">Mặt trước</span><div class="seg" role="group">${[['han', 'Chữ Hán'], ['py', 'Pinyin'], ['vi', 'Tiếng Việt']].map(([k, t]) => `<button data-front="${k}" aria-pressed="${S.front === k}">${t}</button>`).join('')}</div></div>
  </div>`;
  if (!c.list.length) {
    main().innerHTML = `<div class="stack">${controls}<div class="card" style="text-align:center"><b>Không còn thẻ nào</b><p class="muted small">Bạn đã thuộc hết các từ trong bộ này. Chọn bộ khác để ôn.</p></div></div>`;
    return;
  }
  if (c.idx >= c.list.length) {
    main().innerHTML = `<div class="stack">${controls}<div class="card stack" style="text-align:center;justify-items:center">
      <div class="seal" style="width:56px;height:56px">${icon('check')}</div><h2 style="font:600 20px var(--f-display)">Xong bộ thẻ!</h2>
      <p class="muted" style="margin:0">Đã thuộc ${c.res.known} · Cần ôn lại ${c.res.again}</p>
      <div style="display:flex;gap:10px;flex-wrap:wrap;justify-content:center"><button class="btn soft" data-fc="restart">Học lại bộ này</button>
      ${c.res.again ? '<button class="btn primary" data-fc="again">Ôn từ chưa thuộc</button>' : ''}</div></div></div>`;
    return;
  }
  const x = c.list[c.idx], [zh, py, vi, steps] = x.w;
  const front = S.front === 'py' ? `<span class="big py nm">${esc(py)}</span>` : S.front === 'vi' ? `<span class="big vi nm">${esc(vi)}</span>` : `<span class="big han nm">${esc(zh)}</span>`;
  const st = S.words[x.key];
  main().innerHTML = `<div class="stack">${controls}
    <div style="display:flex;justify-content:space-between;align-items:center"><span class="tag-scene">${esc(x.ep.zh)} · Cảnh ${x.si + 1}</span><span class="fc-count">${c.idx + 1} / ${c.list.length}</span></div>
    <div class="bar-track"><div class="bar-fill seal-c" style="width:${c.idx / c.list.length * 100}%"></div></div>
    <div class="fc-wrap"><div class="fc${c.flip ? ' flip' : ''}" id="fc" role="button" aria-label="Lật thẻ">
      <div class="fc-face fc-front">${front}<span class="fc-hint">${st === 'known' ? 'Đã thuộc · ' : ''}Chạm để lật thẻ</span></div>
      <div class="fc-face fc-back">
        <div class="w-top"><span class="han big nm">${esc(zh)}</span><span class="info"><span class="py nm">${esc(py)}</span><span class="vi nm">${esc(vi)}</span></span>${spk(zh.replace(/[（(].*?[)）]/g, ''), zh)}</div>
        ${stepsHTML(zh, steps, ' nm')}
      </div></div></div>
    <div class="fc-actions"><button class="btn sun" data-fc="again-one">Chưa thuộc</button><button class="btn jade" data-fc="known">${icon('check')} Đã thuộc</button></div>
  </div>`;
}

/* Stats */
async function renderStats() {
  setTab('stats'); setTop('Tiến độ', 'Lưu ngay trên máy này', false);
  const keys = await DB.keys();
  main().innerHTML = `<div class="stack">${EPS.map(ep => { const st = epStats(ep); const recs = keys.filter(k => String(k).startsWith(ep.id + ':')).length; return `
    <div class="card stack" style="gap:12px">
      <div style="display:flex;gap:12px;align-items:center"><div class="seal">${ep.no}</div><div><b class="han" style="font-size:19px">${esc(ep.zh)}</b><div class="muted small">${esc(ep.vi)}</div></div></div>
      <div class="stat-row"><span>Cảnh đã luyện</span><span class="bar-track"><span class="bar-fill seal-c" style="display:block;width:${st.done / st.scenes * 100}%"></span></span><span>${st.done}/${st.scenes}</span></div>
      <div class="stat-row"><span>Từ đã thuộc</span><span class="bar-track"><span class="bar-fill" style="display:block;width:${st.known / st.words * 100}%"></span></span><span>${st.known}/${st.words}</span></div>
      <div class="stat-row"><span>Bản ghi âm</span><span class="bar-track"><span class="bar-fill" style="display:block;background:var(--sun);width:${recs / st.scenes * 100}%"></span></span><span>${recs}/${st.scenes}</span></div>
      <ul class="scene-list">${ep.scenes.map((s, k) => { const d = S.done[`${ep.id}:${s.key}`]; return `<li><span class="chk${d ? ' on' : ''}">${d ? icon('check', 'icon') : ''}</span><button class="pill" style="border:0;padding:2px 0;background:none" data-open="${ep.id}:${k}"><span class="muted">Cảnh ${k + 1}</span>&nbsp;<span class="han nm">${esc(s.zh)}</span></button></li>`; }).join('')}</ul>
      <div class="confirm" data-reset="${ep.id}"><button class="pill" data-ask>${icon('trash')} Xoá tiến độ & ghi âm của tập</button></div>
    </div>`; }).join('')}
    <p class="muted small">Tiến độ và bản ghi âm chỉ lưu trên máy này. Xoá dữ liệu Safari hoặc gỡ app sẽ mất tiến độ.</p></div>`;
}

/* ---------- events ---------- */
document.addEventListener('click', async e => {
  const t = e.target;
  // peek masked text
  const m = t.closest('.han, .py, .vi');
  if (m && !t.closest('button') && (m.classList.contains('peek') || getComputedStyle(m).color === 'rgba(0, 0, 0, 0)')) { m.classList.toggle('peek'); return; }
  const b = t.closest('button, [data-ep]'); if (!b) return;
  const d = b.dataset;
  if (d.narr) { setNarr(d.narr); return; }
  if (d.say) { b.classList.add('playing'); say(d.say, () => b.classList.remove('playing')); return; }
  if (b.id === 'tbBack') { go('home'); return; }
  if (b.id === 'tbAa') { openSettings(); return; }
  if (d.tab) { go(d.tab === 'learn' ? 'home' : d.tab); return; }
  if (d.ep) { const ep = epById(d.ep); const s = S.last && S.last.ep === ep.id ? S.last.scene : 0; go('scene', { ep, scene: s }); return; }
  if (b.hasAttribute('data-resume')) { go('scene', { ep: epById(S.last.ep), scene: S.last.scene }); return; }
  if (d.open) { const [id, k] = d.open.split(':'); go('scene', { ep: epById(id), scene: +k }); return; }
  if (d.goto !== undefined) { const k = +d.goto; if (k >= 0 && k < V.ep.scenes.length && k !== V.scene) go('scene', { scene: k, dir: k > V.scene ? 'r' : 'l' }); return; }
  if (b.id === 'playAll') { if (b.textContent.includes('Dừng')) stopSpeech(); else playAll(curLines(V.ep.scenes[V.scene])); return; }
  if (d.stab) {
    stopSpeech(); S.stab = d.stab; save();
    document.querySelectorAll('[data-stab]').forEach(x => { x.setAttribute('aria-pressed', x.dataset.stab === S.stab); x.setAttribute('aria-selected', x.dataset.stab === S.stab); });
    $('#scriptList').innerHTML = linesHTML(V.ep.scenes[V.scene], V.ep);
    const n = document.querySelector('.orig-note'); if (n) n.hidden = S.stab !== 'orig';
    return;
  }
  if (d.done) { if (S.done[d.done]) delete S.done[d.done]; else { S.done[d.done] = Date.now(); toast('Đã đánh dấu cảnh này'); } save(); go('scene', { keepScroll: true }); return; }
  if (d.know) {
    const on = S.words[d.know] !== 'known'; if (on) S.words[d.know] = 'known'; else delete S.words[d.know]; save();
    b.classList.toggle('on', on); b.setAttribute('aria-pressed', on); b.innerHTML = `${icon('check')}${on ? 'Đã thuộc' : 'Thuộc?'}`; b.closest('.word').classList.toggle('known', on); return;
  }
  if (d.rec === 'start') { startRec($('#recBox').dataset.key); return; }
  if (d.rec === 'stop') { stopRec(); return; }
  if (d.rec === 'model') { playAll(curLines(V.ep.scenes[V.scene])); return; }
  if (d.rec === 'del') { const k = $('#recBox').dataset.key; await DB.del(k); renderRec(k, null, 0); toast('Đã xoá bản ghi'); return; }
  if (d.front) { S.front = d.front; save(); V.cards.flip = false; renderCards(); return; }
  if (b.id === 'fcShuffle') { V.cards.shuffle = !V.cards.shuffle; buildDeck(); renderCards(); toast(V.cards.shuffle ? 'Đã trộn thẻ' : 'Thẻ theo thứ tự bài'); return; }
  if (d.fc) {
    const c = V.cards;
    if (d.fc === 'restart') { buildDeck(); renderCards(); return; }
    if (d.fc === 'again') { c.deck = 'again'; buildDeck(); renderCards(); return; }
    const x = c.list[c.idx];
    if (d.fc === 'known') { S.words[x.key] = 'known'; c.res.known++; } else { S.words[x.key] = 'again'; c.res.again++; }
    save(); c.idx++; c.flip = false; renderCards(); return;
  }
  if (b.hasAttribute('data-ask')) { const box = b.closest('[data-reset]'); box.innerHTML = `<span>Xoá hết tiến độ và ghi âm của tập này?</span><button class="pill" data-cancel>Huỷ</button><button class="pill" style="border-color:var(--seal);color:var(--seal)" data-confirm>Xoá</button>`; return; }
  if (b.hasAttribute('data-cancel')) { renderStats(); return; }
  if (b.hasAttribute('data-confirm')) {
    const id = b.closest('[data-reset]').dataset.reset;
    Object.keys(S.done).forEach(k => k.startsWith(id + ':') && delete S.done[k]);
    Object.keys(S.words).forEach(k => k.startsWith(id + ':') && delete S.words[k]);
    save(); for (const k of await DB.keys()) if (String(k).startsWith(id + ':')) await DB.del(k);
    toast('Đã xoá tiến độ'); renderStats(); return;
  }
});
document.addEventListener('click', e => { const f = e.target.closest('#fc'); if (f && !e.target.closest('button')) { V.cards.flip = !V.cards.flip; f.classList.toggle('flip', V.cards.flip); } });
document.addEventListener('change', e => {
  if (e.target.id === 'fcDeck') { V.cards.deck = e.target.value; buildDeck(); renderCards(); }
  if (e.target.id === 'fcEp') { V.cards.ep = e.target.value; V.cards.deck = 'all'; buildDeck(); renderCards(); }
});
// swipe between scenes
let sx = 0, sy = 0, st = 0;
document.addEventListener('touchstart', e => { if (V.view !== 'scene') return; const p = e.touches[0]; sx = p.clientX; sy = p.clientY; st = Date.now(); }, { passive: true });
document.addEventListener('touchend', e => {
  if (V.view !== 'scene' || e.target.closest('.dots, audio')) return;
  const p = e.changedTouches[0], dx = p.clientX - sx, dy = p.clientY - sy;
  if (Math.abs(dx) > 70 && Math.abs(dx) > Math.abs(dy) * 2 && Date.now() - st < 700) {
    const k = V.scene + (dx < 0 ? 1 : -1);
    if (k >= 0 && k < V.ep.scenes.length) go('scene', { scene: k, dir: dx < 0 ? 'r' : 'l' });
  }
}, { passive: true });
document.addEventListener('keydown', e => {
  if (V.view !== 'scene' || e.target.closest('input, select, textarea')) return;
  if (e.key === 'ArrowRight' && V.scene < V.ep.scenes.length - 1) go('scene', { scene: V.scene + 1, dir: 'r' });
  if (e.key === 'ArrowLeft' && V.scene > 0) go('scene', { scene: V.scene - 1, dir: 'l' });
});

applyShow();
go('home');
if ('serviceWorker' in navigator && location.protocol === 'https:' && !window.KTSH_PREVIEW) {
  navigator.serviceWorker.register('sw.js').catch(() => {});
}
})();
