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
  ear: '<path d="M4 15v-3a8 8 0 0 1 16 0v3"/><rect x="3" y="14" width="5" height="7" rx="2"/><rect x="16" y="14" width="5" height="7" rx="2"/>',
  film: '<rect x="3" y="6" width="13" height="12" rx="2.5"/><path d="M16 10.5l5-3v9l-5-3"/>',
  redo: '<path d="M4 12a8 8 0 1 0 2.4-5.7L4 8.5"/><path d="M4 3.5v5h5"/>',
  bulb: '<path d="M9 18h6M10 21h4M12 3a6 6 0 0 0-3.5 10.9c.6.5 1 1.2 1 2.1h5c0-.9.4-1.6 1-2.1A6 6 0 0 0 12 3z"/>',
  eye: '<path d="M2 12s3.6-7 10-7 10 7 10 7-3.6 7-10 7S2 12 2 12z"/><circle cx="12" cy="12" r="3"/>',
  pause: '<rect x="6" y="5" width="4" height="14" rx="1" fill="currentColor"/><rect x="14" y="5" width="4" height="14" rx="1" fill="currentColor"/>',
  close: '<path d="M6 6l12 12M18 6L6 18"/>',
  list: '<path d="M8 6h13M8 12h13M8 18h13M3.5 6h.01M3.5 12h.01M3.5 18h.01"/>',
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
  d.fold = d.fold || {}; d.dzp = d.dzp || {};
  d.dz = Object.assign({ mode: 'han', speed: 1, rep: 1, src: 'yt', cover: true }, d.dz || {});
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
function say(text, onend, rate) {
  try {
    speechSynthesis.cancel();
    const u = new SpeechSynthesisUtterance(text.replace(/[…（）()“”]/g, ' '));
    u.lang = 'zh-CN'; if (zhVoice) u.voice = zhVoice; u.rate = rate || S.rate;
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
    <p class="muted small" style="margin:0">Áp dụng cho chú thích tranh, ngữ pháp, từ mới và kịch bản. Lời kể có nút 汉字 / Pinyin / Tiếng Việt riêng. Phần bị ẩn hiện thành vạch xám, chạm vào vạch để xem nhanh.</p>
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

/* ---------- folding sections ---------- */
const FOLD_DEF = { dict: true };
const isShut = id => (S.fold[id] !== undefined ? S.fold[id] : !!FOLD_DEF[id]);
const fold = (id, title, body, actions = '', cls = 'card') => `<section class="${cls} fold${isShut(id) ? ' shut' : ''}" data-fold="${id}">
  <div class="sec-h fold-h"><button class="fold-t" data-foldt="${id}" aria-expanded="${!isShut(id)}"><span class="chev">${icon('next')}</span><h3>${title}</h3></button>${actions}</div>
  <div class="fold-b">${body}</div></section>`;
function setFold(id, shut) {
  S.fold[id] = shut;
  const el = document.querySelector(`[data-fold="${id}"]`);
  if (el) { el.classList.toggle('shut', shut); el.querySelector('.fold-t').setAttribute('aria-expanded', !shut); }
}

/* ---------- grammar ---------- */
const hlRe = (t, re) => esc(t).replace(new RegExp(re, 'g'), m => `<mark>${m}</mark>`);
const gramHTML = sc => (sc.grammar || []).map((g, k) => `<div class="gram">
  <div class="g-h"><span class="g-n">${k + 1}</span><b>${esc(g.t)}</b></div>
  <div class="g-f nm">${esc(g.f)}</div><p class="g-vi">${esc(g.vi)}</p>
  ${g.ln.map(n => { const l = sc.script[n]; return `<div class="g-src"><span class="g-lab">Trong lời kể · câu ${n + 1}</span>
    <div class="row"><span class="han">${hlRe(l[0], g.hl)}</span>${spk(l[0])}</div><span class="py">${esc(l[1])}</span><span class="vi">${esc(l[2])}</span></div>`; }).join('')}
  <span class="g-lab">Ví dụ</span>
  <ul class="g-ex">${g.ex.map(([z, p, v]) => `<li><div><span class="han">${hlRe(z, g.hl)}</span><span class="py">${esc(p)}</span><span class="vi">${esc(v)}</span></div>${spk(z)}</li>`).join('')}</ul></div>`).join('');

/* ---------- dictation: text matching ---------- */
const SYL = new Set('a ai an ang ao ba bai ban bang bao bei ben beng bi bian biao bie bin bing bo bu ca cai can cang cao ce cen ceng cha chai chan chang chao che chen cheng chi chong chou chu chua chuai chuan chuang chui chun chuo ci cong cou cu cuan cui cun cuo da dai dan dang dao de dei den deng di dia dian diao die ding diu dong dou du duan dui dun duo e ei en eng er fa fan fang fei fen feng fo fou fu ga gai gan gang gao ge gei gen geng gong gou gu gua guai guan guang gui gun guo ha hai han hang hao he hei hen heng hong hou hu hua huai huan huang hui hun huo ji jia jian jiang jiao jie jin jing jiong jiu ju juan jue jun ka kai kan kang kao ke kei ken keng kong kou ku kua kuai kuan kuang kui kun kuo la lai lan lang lao le lei leng li lia lian liang liao lie lin ling liu lo long lou lu luan lue lun luo ma mai man mang mao me mei men meng mi mian miao mie min ming miu mo mou mu na nai nan nang nao ne nei nen neng ni nian niang niao nie nin ning niu nong nou nu nuan nue nuo o ou pa pai pan pang pao pei pen peng pi pian piao pie pin ping po pou pu qi qia qian qiang qiao qie qin qing qiong qiu qu quan que qun ran rang rao re ren reng ri rong rou ru rua ruan rui run ruo sa sai san sang sao se sen seng sha shai shan shang shao she shei shen sheng shi shou shu shua shuai shuan shuang shui shun shuo si song sou su suan sui sun suo ta tai tan tang tao te tei teng ti tian tiao tie ting tong tou tu tuan tui tun tuo wa wai wan wang wei wen weng wo wu xi xia xian xiang xiao xie xin xing xiong xiu xu xuan xue xun ya yan yang yao ye yi yin ying yo yong you yu yuan yue yun za zai zan zang zao ze zei zen zeng zha zhai zhan zhang zhao zhe zhei zhen zheng zhi zhong zhou zhu zhua zhuai zhuan zhuang zhui zhun zhuo zi zong zou zu zuan zui zun zuo'.split(' '));
const DIG = '零一二三四五六七八九', DPY = ['ling', 'yi', 'er', 'san', 'si', 'wu', 'liu', 'qi', 'ba', 'jiu'];
const numZh = n => { n = +n; if (n < 10) return DIG[n]; if (n < 20) return '十' + (n % 10 ? DIG[n % 10] : ''); if (n < 100) return DIG[Math.floor(n / 10)] + '十' + (n % 10 ? DIG[n % 10] : '');
  if (n < 10000) { const q = Math.floor(n / 1000), b = Math.floor(n % 1000 / 100), r = n % 100; let s = q ? (q === 2 ? '两' : DIG[q]) + '千' : '';
    if (b) s += (b === 2 && q ? '两' : DIG[b]) + '百'; else if (q && r) s += '零';
    if (r) s += r < 10 ? (b ? '零' : '') + DIG[r] : (r < 20 && (q || b) ? '一' : '') + numZh(r); return s; }
  return String(n).split('').map(c => DIG[c]).join(''); };
const numPy = n => numZh(n).split('').map(c => ({ '十': 'shi', '百': 'bai', '千': 'qian', '两': 'liang' })[c] || DPY[DIG.indexOf(c)]).join(' ');
const deTone = s => s.normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase().replace(/v/g, 'u');
const hanToks = s => (s.toLowerCase().replace(/(\d+)%/g, (m, d) => '百分之' + numZh(d)).replace(/\d+/g, numZh).match(/[㐀-鿿]|[a-z]+/g) || []);
// split a letter run into syllables (fewest pieces; letters that fit no syllable become 1-letter pieces)
function sylSplit(w) {
  const n = w.length, best = Array(n + 1).fill(null); best[0] = [];
  for (let i = 0; i < n; i++) {
    if (!best[i]) continue;
    for (let L = 1; L <= 6 && i + L <= n; L++) {
      const piece = w.slice(i, i + L), ok = SYL.has(piece);
      if (!ok && L > 1) continue;
      const cand = best[i].concat([[i, i + L, ok]]);
      const cost = c => c.reduce((a, x) => a + (x[2] ? 1 : 3), 0);
      if (!best[i + L] || cost(cand) < cost(best[i + L])) best[i + L] = cand;
    }
  }
  return best[n] || [[0, n, false]];
}
// pinyin tokens: [{t: toneless, d: display}]
function pyToks(s, keepTone) {
  s = s.normalize('NFC').replace(/([a-zA-Zü])[1-5]/g, '$1').replace(/\d+/g, d => ' ' + numPy(d) + ' ');
  const out = [];
  for (const w of s.match(/[a-zA-Zāáǎàēéěèīíǐìōóǒòūúǔùǖǘǚǜüêńňǹ]+/g) || []) {
    const plain = Array.from(w).map(c => deTone(c)[0] || c).join('');
    for (const [a, b] of sylSplit(plain)) out.push({ t: plain.slice(a, b), d: keepTone ? Array.from(w).slice(a, b).join('') : plain.slice(a, b) });
  }
  return out;
}
// longest common subsequence: returns matched index pairs
function lcs(A, B) {
  const n = A.length, m = B.length, T = Array.from({ length: n + 1 }, () => new Uint16Array(m + 1));
  for (let i = n - 1; i >= 0; i--) for (let j = m - 1; j >= 0; j--) T[i][j] = A[i] === B[j] ? T[i + 1][j + 1] + 1 : Math.max(T[i + 1][j], T[i][j + 1]);
  const pairs = []; let i = 0, j = 0;
  while (i < n && j < m) { if (A[i] === B[j]) { pairs.push([i, j]); i++; j++; } else if (T[i + 1][j] >= T[i][j + 1]) i++; else j++; }
  return pairs;
}
function dzCheck(line, input, mode) {
  const ans = mode === 'py' ? pyToks(line.py, true) : hanToks(line.zh).map(t => ({ t, d: t }));
  const usr = mode === 'py' ? pyToks(input) : hanToks(input).map(t => ({ t, d: t }));
  const pairs = lcs(ans.map(x => x.t), usr.map(x => x.t));
  const okA = new Set(pairs.map(p => p[0])), okU = new Set(pairs.map(p => p[1]));
  const extra = usr.filter((x, j) => !okU.has(j)).map(x => x.d);
  return { ans, ok: okA, extra, perfect: okA.size === ans.length && !extra.length, n: ans.length };
}

/* ---------- YouTube player (for original audio) ---------- */
function ytApi() {
  if (window.YT && window.YT.Player) return Promise.resolve();
  if (ytApi.p) return ytApi.p;
  ytApi.p = new Promise((res, rej) => {
    const prev = window.onYouTubeIframeAPIReady;
    window.onYouTubeIframeAPIReady = () => { prev && prev(); res(); };
    const s = document.createElement('script'); s.src = 'https://www.youtube.com/iframe_api';
    s.onerror = () => { ytApi.p = null; rej(new Error('offline')); };
    document.head.appendChild(s);
    setTimeout(() => { if (!(window.YT && window.YT.Player)) { ytApi.p = null; rej(new Error('timeout')); } }, 12000);
  });
  return ytApi.p;
}

/* ---------- dictation engine (used in a scene and in the Nghe chép tab) ---------- */
let D = null;
function dzStop() {
  if (!D) return;
  clearInterval(D.ytT); clearTimeout(D.repT); clearTimeout(D.hintT);
  try { D.yt && D.yt.pauseVideo && D.yt.pauseVideo(); } catch (e) {}
  try { speechSynthesis.cancel(); } catch (e) {}
}
function dzStore() { return S.dzp[D.key] || (S.dzp[D.key] = { i: 0, ok: {} }); }
// cfg: {key, lines:[{zh,py,vi,a,b}], video, host (element), title}
function dzMount(cfg) {
  dzStop();
  const webOK = /^https?:$/.test(location.protocol) && location.origin !== 'null';
  const hasYt = webOK && !!(cfg.video && cfg.lines.every(l => l.a !== undefined));
  D = { ...cfg, hasYt, yt: null, ytReady: false, order: null, pos: 0, input: '', res: null, hints: 0, shown: false };
  const st = dzStore();
  D.order = cfg.lines.map((l, k) => k);
  D.pos = Math.min(st.i || 0, D.order.length);
  const src = hasYt && S.dz.src === 'yt';
  cfg.host.innerHTML = `<div class="dz">
    ${hasYt ? `<div class="yt-wrap${S.dz.cover ? ' covered' : ''}" ${src ? '' : 'hidden'}><div id="ytHost"></div>
      <div class="yt-cover"><span>Video đang được che để không lộ phụ đề</span><button class="pill" data-dz="uncover">${icon('eye')} Hiện video</button></div></div>` : ''}
    <div class="dz-opts">
      ${hasYt ? `<div class="seg" role="group" aria-label="Nguồn âm thanh">${[['yt', 'Giọng video'], ['tts', 'Giọng máy']].map(([k, t]) => `<button data-dzsrc="${k}" aria-pressed="${(src ? 'yt' : 'tts') === k}">${t}</button>`).join('')}</div>` : `<span class="muted small">Âm thanh: giọng máy đọc${!webOK && cfg.video ? ' (giọng video chỉ phát được khi mở app bằng link https, ví dụ GitHub Pages)' : ''}</span>`}
      <div class="seg" role="group" aria-label="Kiểu gõ">${[['han', '汉字'], ['py', 'Pinyin']].map(([k, t]) => `<button data-dzmode="${k}" aria-pressed="${S.dz.mode === k}">${t}</button>`).join('')}</div>
      <label class="dz-rep"><span>Phát</span><select class="select" id="dzRep">${[1, 2, 3].map(n => `<option value="${n}"${S.dz.rep === n ? ' selected' : ''}>${n} lần</option>`).join('')}</select></label>
      ${hasYt ? `<button class="pill dz-cv" data-dz="cover" ${S.dz.cover || !src ? 'hidden' : ''}>Che video</button>` : ''}
    </div>
    <div class="dz-spd">
      <div class="dz-spd-r"><span class="lbl">Tốc độ</span><button class="tp-mini" data-dzstep="-1" aria-label="Chậm hơn">−</button>
        <input type="range" id="dzSpd" min="0.3" max="1.5" step="0.05" value="${S.dz.speed}" aria-label="Tốc độ phát">
        <button class="tp-mini" data-dzstep="1" aria-label="Nhanh hơn">+</button><b id="dzSpdV">${spdTxt(S.dz.speed)}</b></div>
      <div class="dz-chips">${SPD_PRESETS.map(v => `<button data-dzspd="${v}" aria-pressed="${Math.abs(S.dz.speed - v) < .001}">${v}×</button>`).join('')}</div>
      <small class="muted" id="dzRateNote" hidden></small>
    </div>
    <p class="dz-hint" id="dzHint" hidden></p>
    <div id="dzBody"></div></div>`;
  if (hasYt) dzYt();
  dzRender();
}
function dzYt() {
  if (!D.hasYt || S.dz.src !== 'yt' || D.yt) return;
  const d0 = D;
  ytApi().then(() => {
    if (D !== d0 || !document.getElementById('ytHost')) return;
    D.yt = new YT.Player('ytHost', { videoId: D.video, width: '100%', height: '100%',
      playerVars: { playsinline: 1, rel: 0, modestbranding: 1, cc_load_policy: 0, iv_load_policy: 3, fs: 0, origin: location.origin },
      events: {
        onReady: () => { if (D === d0) D.ytReady = true; },
        onError: e => {
          if (D !== d0) return;
          D.ytFail = true; clearInterval(D.ytT); clearTimeout(D.hintT);
          dzHint(`YouTube không cho phát video ở đây (mã lỗi ${e.data}). Tạm dùng giọng máy; thử lại khi mở app bằng link GitHub Pages.`);
          document.querySelectorAll('[data-dzsrc]').forEach(b => b.setAttribute('aria-pressed', b.dataset.dzsrc === 'tts'));
          const b = document.getElementById('dzPlay'); b && b.classList.remove('on');
        },
        onStateChange: e => {
          if (D !== d0 || e.data !== 1) return;
          setTimeout(rateNote, 300);
          clearTimeout(D.hintT); if (D.peek) { D.peek = false; dzHint(''); const w = document.querySelector('.yt-wrap'); w && w.classList.toggle('covered', S.dz.cover); }
        },
      } });
  }).catch(() => {
    if (D !== d0) return;
    D.ytFail = true; toast('Không tải được video (cần có mạng). Tạm dùng giọng máy.');
    document.querySelectorAll('[data-dzsrc]').forEach(b => b.setAttribute('aria-pressed', b.dataset.dzsrc === 'tts'));
    const w = document.querySelector('.yt-wrap'); if (w) w.hidden = true;
  });
}
const dzLine = () => D.lines[D.order[D.pos]];
const SPD_PRESETS = [0.5, 0.6, 0.7, 0.8, 0.9, 1, 1.25];
const spdTxt = v => (+v).toFixed(2).replace(/0$/, '') + '×';
function setSpeed(v, live) {
  v = Math.round(Math.min(1.5, Math.max(0.3, +v)) * 20) / 20; S.dz.speed = v;
  const r = document.getElementById('dzSpd'); if (r && +r.value !== v) r.value = v;
  const t = document.getElementById('dzSpdV'); if (t) t.textContent = spdTxt(v);
  document.querySelectorAll('[data-dzspd]').forEach(x => x.setAttribute('aria-pressed', Math.abs(+x.dataset.dzspd - v) < .001));
  if (live && D && D.yt && D.ytReady) { try { if (D.yt.getPlayerState() === 1) { D.yt.setPlaybackRate(v); setTimeout(rateNote, 400); } } catch (e) {} }
}
function rateNote() {
  const n = document.getElementById('dzRateNote'); if (!n || !D || !D.yt) return;
  let r = S.dz.speed; try { r = D.yt.getPlaybackRate(); } catch (e) {}
  const off = Math.abs(r - S.dz.speed) > .01;
  n.hidden = !off; if (off) n.textContent = `Giọng video đang phát ở ${spdTxt(r)} vì YouTube chỉ cho một số mức tốc độ. Giọng máy thì chỉnh được mọi mức.`;
}
function dzPlay() {
  if (!D || D.pos >= D.order.length) return;
  clearInterval(D.ytT); clearTimeout(D.repT);
  const l = dzLine(), reps = S.dz.rep || 1, spd = S.dz.speed;
  const btn = document.getElementById('dzPlay'); btn && btn.classList.add('on');
  const done = () => { const b = document.getElementById('dzPlay'); b && b.classList.remove('on'); };
  let n = 0;
  if (D.hasYt && S.dz.src === 'yt' && !D.ytFail) {
    if (!D.ytReady) { toast('Video đang tải, thử lại sau giây lát'); done(); return; }
    const p = D.yt, a = l.a / 1000, b = l.b / 1000;
    const once = () => {
      try { p.setPlaybackRate(spd); p.seekTo(Math.max(0, a - 0.12), true); p.playVideo(); } catch (e) {}
      clearTimeout(D.hintT);
      D.hintT = setTimeout(() => {
        let s = 1; try { s = p.getPlayerState(); } catch (e) {}
        if (s === 1) return;
        // usually a YouTube ad, or iPhone waiting for a first tap on the video: show the video so it can be handled
        D.peek = true; const w = document.querySelector('.yt-wrap'); w && w.classList.remove('covered');
        dzHint('Video đang chạy quảng cáo hoặc đang chờ bạn chạm ▶. Đợi hết quảng cáo (hoặc bấm "Bỏ qua quảng cáo") thì câu sẽ tự phát. Nếu video đứng yên, chạm ▶ trên video một lần. Sau lần đầu, nút Nghe sẽ phát ngay.');
      }, 2500);
      clearInterval(D.ytT);
      D.ytT = setInterval(() => {
        let t = 0; try { t = p.getCurrentTime(); } catch (e) {}
        if (t >= b + 0.15) {
          clearInterval(D.ytT); try { p.pauseVideo(); } catch (e) {}
          if (++n < reps) D.repT = setTimeout(once, 800); else done();
        }
      }, 50);
    };
    once();
  } else {
    const once = () => say(l.zh, () => { if (++n < reps) D.repT = setTimeout(once, 700); else done(); }, Math.max(0.4, 0.95 * spd));
    once();
  }
}
function dzHint(msg) { const h = document.getElementById('dzHint'); if (!h) return; h.textContent = msg || ''; h.hidden = !msg; }
const dzMark = st => `<span class="dz-st s${st || 0}" aria-hidden="true"></span>`;
function dzRender() {
  const box = document.getElementById('dzBody'); if (!box) return;
  const st = dzStore(), N = D.order.length;
  if (D.pos >= N) { dzSummary(box); return; }
  const k = D.order[D.pos], l = D.lines[k], r = D.res;
  const solved = r && (r.perfect || D.shown);
  const doneN = Object.keys(st.ok).length;
  let fb = '';
  if (r && r.perfect) fb = `<div class="dz-fb good"><div class="dz-score">${icon('check')} ${D.hints ? `Đúng (có ${D.hints} gợi ý)` : 'Chính xác!'}</div></div>`;
  else if (r) {
    const toks = r.ans.map((x, j) => r.ok.has(j) ? `<span class="tk ok">${esc(x.d)}</span>` : D.shown ? `<span class="tk rev">${esc(x.d)}</span>` : `<span class="tk miss">${S.dz.mode === 'py' ? '•••' : '＿'}</span>`).join(S.dz.mode === 'py' ? ' ' : '');
    fb = `<div class="dz-fb${r.perfect ? ' good' : ''}"><div class="dz-toks${S.dz.mode === 'py' ? ' py-t' : ''}">${toks}</div>
      ${r.extra.length ? `<div class="dz-extra">Thừa hoặc sai: ${r.extra.map(x => `<s>${esc(x)}</s>`).join(' ')}</div>` : ''}
      <div class="dz-score">${D.shown ? `Đáp án · bạn đúng ${r.ok.size}/${r.n}` : `Đúng ${r.ok.size}/${r.n} ${S.dz.mode === 'py' ? 'âm tiết' : 'chữ'}`}</div></div>`;
  }
  box.innerHTML = `
    <div class="dz-top"><span class="dz-count">Câu ${D.pos + 1}/${N}</span><span class="muted small">Đã làm ${doneN}/${D.lines.length}</span></div>
    <div class="bar-track"><div class="bar-fill seal-c" style="width:${D.pos / N * 100}%"></div></div>
    <div class="dz-play-row"><button class="dz-play" id="dzPlay" data-dz="play" aria-label="Nghe câu này">${icon('spk')}<span>Nghe</span></button>
      <span class="muted small">Ctrl: nghe lại · Enter: kiểm tra</span></div>
    ${solved ? '' : `<textarea id="dzIn" class="dz-in" rows="2" autocomplete="off" autocapitalize="off" spellcheck="false" placeholder="${S.dz.mode === 'py' ? 'Gõ pinyin, không cần dấu (vd: zao shang qi dian le)' : 'Gõ chữ Hán bạn nghe được…'}">${esc(D.input)}</textarea>`}
    ${fb}
    ${solved ? `<div class="dz-ans"><div class="row"><span class="han nm">${esc(l.zh)}</span>${spk(l.zh)}</div><span class="py nm">${esc(l.py)}</span><span class="vi nm">${esc(l.vi)}</span>
      ${l.a !== undefined && D.video ? `<a class="tlink" href="https://www.youtube.com/watch?v=${D.video}&t=${Math.floor(l.a / 1000)}s" target="_blank" rel="noopener">▸ ${fmt(l.a / 1000)} trong video</a>` : ''}</div>
      <button class="btn primary" data-dz="next">${D.pos + 1 < N ? 'Câu tiếp ›' : 'Xem kết quả'}</button>`
    : `<div class="dz-btns"><button class="btn primary" data-dz="check">${icon('check')} Kiểm tra</button>
      <button class="pill" data-dz="hint">${icon('bulb')} Gợi ý</button><button class="pill" data-dz="show">${icon('eye')} Đáp án</button><button class="pill" data-dz="skip">Bỏ qua ›</button></div>`}
    <details class="dz-list"><summary>${icon('list')} Danh sách câu</summary><ol>${D.lines.map((x, j) => `<li><button data-dzjump="${j}" class="${D.order[D.pos] === j ? 'cur' : ''}">${dzMark(st.ok[j])}<span class="${st.ok[j] ? 'han nm' : 'muted'}">${st.ok[j] ? esc(x.zh) : 'Câu ' + (j + 1) + ' – chưa làm'}</span></button></li>`).join('')}</ol></details>`;
  const ta = document.getElementById('dzIn');
  if (ta) ta.addEventListener('input', () => { D.input = ta.value; });
}
function dzSummary(box) {
  const st = dzStore(), vals = D.lines.map((l, j) => st.ok[j] || 0);
  const c1 = vals.filter(v => v === 1).length, c2 = vals.filter(v => v === 2).length, c3 = vals.filter(v => v === 3).length, c0 = vals.filter(v => !v).length;
  box.innerHTML = `<div class="dz-sum"><div class="seal" style="width:56px;height:56px">${icon('check')}</div>
    <h3>Xong phần này!</h3>
    <div class="dz-legend"><span>${dzMark(1)} Đúng ngay: <b>${c1}</b></span><span>${dzMark(2)} Cần gợi ý: <b>${c2}</b></span><span>${dzMark(3)} Xem đáp án: <b>${c3}</b></span>${c0 ? `<span>${dzMark(0)} Bỏ qua: <b>${c0}</b></span>` : ''}</div>
    <div class="dz-btns"><button class="btn soft" data-dz="restart">${icon('redo')} Làm lại từ đầu</button>${c2 + c3 + c0 ? `<button class="btn primary" data-dz="wrong">Làm lại câu chưa đúng (${c2 + c3 + c0})</button>` : ''}</div></div>
    <div class="dz-full"><div class="sec-h" style="margin:4px 0 6px"><h3>Toàn bộ lời thoại</h3></div>
    <ol class="script">${D.lines.map((l, j) => `<li class="line"><div><span class="han nm">${dzMark(st.ok[j])} ${esc(l.zh)}</span><span class="py nm">${esc(l.py)}</span><span class="vi nm">${esc(l.vi)}</span></div><button class="spk" data-dzjump="${j}" aria-label="Làm lại câu ${j + 1}">${icon('redo')}</button></li>`).join('')}</ol></div>`;
}
function dzAct(a) {
  const st = dzStore(), k = D.order[D.pos];
  if (a === 'play') { dzHint(''); dzPlay(); return; }
  if (a === 'check') {
    const ta = document.getElementById('dzIn'); D.input = ta ? ta.value : D.input;
    if (!D.input.trim()) { toast('Hãy gõ câu bạn nghe được'); ta && ta.focus(); return; }
    D.res = dzCheck(D.lines[k], D.input, S.dz.mode);
    if (D.res.perfect) { st.ok[k] = D.hints ? 2 : 1; save(); }
    dzRender();
    if (!D.res.perfect) { const t = document.getElementById('dzIn'); t && t.focus(); }
    return;
  }
  if (a === 'hint') {
    const ta = document.getElementById('dzIn'); D.input = ta ? ta.value : D.input;
    const r = dzCheck(D.lines[k], D.input, S.dz.mode);
    let j = 0; while (j < r.ans.length && r.ok.has(j)) j++;
    if (j >= r.ans.length) { dzAct('check'); return; }
    D.hints++;
    const pre = r.ans.slice(0, j + 1).map(x => x.d);
    D.input = S.dz.mode === 'py' ? pre.map(deTone).join(' ') + ' ' : pre.join('');
    D.res = null; dzRender();
    const t = document.getElementById('dzIn'); if (t) { t.focus(); t.setSelectionRange(t.value.length, t.value.length); }
    return;
  }
  if (a === 'show') { D.shown = true; D.res = dzCheck(D.lines[k], D.input, S.dz.mode); if (!D.res.perfect) { st.ok[k] = 3; save(); } dzRender(); return; }
  if (a === 'skip' || a === 'next') {
    D.pos++; D.input = ''; D.res = null; D.hints = 0; D.shown = false;
    if (D.order.length === D.lines.length) { st.i = D.pos >= D.order.length ? 0 : D.pos; save(); }
    dzRender();
    if (D.pos < D.order.length) { dzPlay(); const t = document.getElementById('dzIn'); t && t.focus({ preventScroll: true }); }
    return;
  }
  if (a === 'restart') { D.order = D.lines.map((l, j) => j); D.pos = 0; st.i = 0; save(); D.input = ''; D.res = null; D.hints = 0; D.shown = false; dzRender(); return; }
  if (a === 'wrong') { D.order = D.lines.map((l, j) => j).filter(j => st.ok[j] !== 1); D.pos = 0; D.input = ''; D.res = null; D.hints = 0; D.shown = false; dzRender(); return; }
  if (a === 'uncover' || a === 'cover') {
    S.dz.cover = a === 'cover'; save();
    const w = document.querySelector('.yt-wrap'); w && w.classList.toggle('covered', S.dz.cover);
    const c = document.querySelector('.dz-cv'); if (c) c.hidden = S.dz.cover;
  }
}
function dzJump(j) {
  dzStop(); D.order = D.lines.map((l, x) => x); D.pos = j; D.input = ''; D.res = null; D.hints = 0; D.shown = false;
  dzRender(); const h = document.querySelector('.dz'); h && h.scrollIntoView({ block: 'start', behavior: 'smooth' });
}
// progress helpers
const dzDone = key => Object.keys((S.dzp[key] || {}).ok || {}).length;
const dzGood = key => Object.values((S.dzp[key] || {}).ok || {}).filter(v => v === 1 || v === 2).length;
const trLines = ep => (ep.transcript || []).map(([a, b, zh, py, vi]) => ({ a, b, zh, py, vi }));
const sceneDzLines = (sc, stab) => (stab === 'orig' && sc.orig ? sc.orig.map(([zh, py, vi, t, a, b]) => ({ zh, py, vi, a, b })) : sc.script.map(([zh, py, vi]) => ({ zh, py, vi })));

/* ---------- views ---------- */
const V = { view: 'home', ep: null, scene: 0, cards: null };
const main = () => $('#main');
function setTop(title, sub, back) {
  V.back = back || null;
  $('#tbBack').hidden = !back;
  $('#tbSpacer').hidden = !!back;
  $('#tbTitle').innerHTML = `<b class="nm">${esc(title)}</b>${sub ? `<small>${esc(sub)}</small>` : ''}`;
}
function setTab(t) { document.querySelectorAll('.tab').forEach(b => b.setAttribute('aria-current', b.dataset.tab === t ? 'page' : 'false')); }
function go(view, opts = {}) {
  stopSpeech(); stopRec(); dzStop(); D = null; tpClose();
  Object.assign(V, { view }, opts);
  if (view === 'home') renderHome();
  else if (view === 'scene') renderScene(opts.dir);
  else if (view === 'cards') renderCards();
  else if (view === 'stats') renderStats();
  else if (view === 'dict') renderDict();
  else if (view === 'script') renderScript();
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
      <ol class="howto"><li>Mở cảnh, bấm “Nghe cả đoạn” vài lần, đọc phần Ngữ pháp.</li><li>Mở mục <b>Nghe chép</b> trong cảnh, nghe và gõ lại từng câu.</li><li>Bấm <b>Aa</b> → “Luyện nói” để ẩn chữ, nhìn tranh và số để nói lại. Ghi âm, nghe lại so với giọng mẫu.</li><li>Tab <b>Nghe chép</b>: chép chính tả toàn bộ lời thoại video. Tab <b>Kịch bản</b>: kịch bản để quay video luyện nói.</li><li>Ôn từ mới ở tab Thẻ từ, đánh dấu từ đã thuộc.</li></ol></div>
  </div>`;
}

function dzStartHTML(ep, sc) {
  const lines = sceneDzLines(sc, S.stab), key = `${ep.id}:${sc.key}:dz:${S.stab}`, g = dzGood(key);
  return `<p class="muted small" style="margin:0 0 10px">Nghe từng câu của <b>${S.stab === 'orig' && sc.orig ? 'Lời thoại gốc (giọng video)' : 'Lời kể theo tranh (giọng máy)'}</b> rồi gõ lại bằng chữ Hán hoặc pinyin. Đổi tab ở mục Lời kể để chép phần còn lại.</p>
    <div class="dz-start"><button class="btn primary" data-dzscene>${icon('ear')} ${dzDone(key) ? 'Tiếp tục' : 'Bắt đầu'} nghe chép · ${lines.length} câu</button>${dzDone(key) ? `<span class="muted small">Đúng ${g}/${lines.length}</span>` : ''}</div>`;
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
    <div class="fold-all"><button class="pill" data-foldall="0">Mở hết</button><button class="pill" data-foldall="1">Thu gọn hết</button></div>
    ${fold('narr', 'Lời kể', `
      ${sc.orig ? `<div class="seg stabs" role="tablist">${[['mine', 'Lời kể theo tranh'], ['orig', 'Lời thoại gốc']].map(([k, t]) => `<button role="tab" data-stab="${k}" aria-pressed="${S.stab === k}" aria-selected="${S.stab === k}">${t}</button>`).join('')}</div>` : ''}
      ${narrBar()}
      <ul class="script${narrCls()}" id="scriptList">${linesHTML(sc, ep)}</ul>
      <p class="muted small orig-note" ${S.stab === 'orig' && sc.orig ? '' : 'hidden'} style="margin:8px 0 0">Lời thoại gốc của kênh ${esc(ep.source)}. Bấm ▸ để nghe đúng đoạn trong video.</p>
      <div style="display:flex;gap:8px;flex-wrap:wrap;margin-top:10px">
        <a class="pill" href="https://www.youtube.com/watch?v=${ep.video}&t=${sc.t}s" target="_blank" rel="noopener" style="text-decoration:none">Xem video ▸ ${fmt(sc.t)}</a>
        <button class="pill" data-toscript="${i}">${icon('film')} Kịch bản quay video</button>
      </div>`, `<button class="pill" id="playAll">${icon('play')} Nghe cả đoạn</button>`)}
    ${fold('dict', 'Nghe chép', `<div id="dzScene">${dzStartHTML(ep, sc)}</div>`)}
    ${fold('rec', 'Ghi âm luyện nói', `<div id="recBox" class="rec" data-key="${dk}"></div>`, '', 'card rec')}
    ${sc.grammar ? fold('gram', `Ngữ pháp · ${sc.grammar.length}`, `<div class="stack" style="gap:12px">${gramHTML(sc)}</div>`) : ''}
    ${fold('vocab', `Từ mới · ${sc.vocab.length}`, `<p class="muted small" style="margin:-4px 0 10px">Mỗi câu mở rộng từ câu trước</p>
      <div class="words">${sc.vocab.map(([zh, py, vi, steps], k) => { const wk = wordKey(ep, sc, k), kn = S.words[wk] === 'known'; return `
        <div class="word${kn ? ' known' : ''}" data-wk="${wk}">
          <div class="w-top"><span class="han big">${esc(zh)}</span><span class="info"><span class="py">${esc(py)}</span><span class="vi">${esc(vi)}</span></span>
            ${spk(zh.replace(/[（(].*?[)）]/g, ''), zh)}<button class="know${kn ? ' on' : ''}" data-know="${wk}" aria-pressed="${kn}">${icon('check')}${kn ? 'Đã thuộc' : 'Thuộc?'}</button></div>
          ${stepsHTML(zh, steps)}
        </div>`; }).join('')}</div>`, '', 'plain')}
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
function dzEpGood(ep) {
  const got = new Set(), parts = [{ key: 'all', from: 0 }, ...(ep.parts || [])];
  for (const p of parts) { const ok = (S.dzp[`${ep.id}:dz:${p.key}`] || {}).ok || {}; for (const [j, v] of Object.entries(ok)) if (v === 1 || v === 2) got.add(p.from + +j); }
  return got.size;
}
async function renderStats() {
  setTab('stats'); setTop('Tiến độ', 'Lưu ngay trên máy này', false);
  const keys = await DB.keys();
  main().innerHTML = `<div class="stack">${EPS.map(ep => { const st = epStats(ep); const recs = keys.filter(k => String(k).startsWith(ep.id + ':')).length; return `
    <div class="card stack" style="gap:12px">
      <div style="display:flex;gap:12px;align-items:center"><div class="seal">${ep.no}</div><div><b class="han" style="font-size:19px">${esc(ep.zh)}</b><div class="muted small">${esc(ep.vi)}</div></div></div>
      <div class="stat-row"><span>Cảnh đã luyện</span><span class="bar-track"><span class="bar-fill seal-c" style="display:block;width:${st.done / st.scenes * 100}%"></span></span><span>${st.done}/${st.scenes}</span></div>
      <div class="stat-row"><span>Từ đã thuộc</span><span class="bar-track"><span class="bar-fill" style="display:block;width:${st.known / st.words * 100}%"></span></span><span>${st.known}/${st.words}</span></div>
      ${ep.transcript ? (() => { const n = ep.transcript.length, g = dzEpGood(ep); return `<div class="stat-row"><span>Chép video</span><span class="bar-track"><span class="bar-fill" style="display:block;background:var(--seal);width:${g / n * 100}%"></span></span><span>${g}/${n}</span></div>`; })() : ''}
      <div class="stat-row"><span>Chép cảnh</span><span class="bar-track"><span class="bar-fill" style="display:block;background:var(--jade);width:${ep.scenes.filter(s => dzGood(`${ep.id}:${s.key}:dz:mine`) === s.script.length).length / st.scenes * 100}%"></span></span><span>${ep.scenes.filter(s => dzGood(`${ep.id}:${s.key}:dz:mine`) === s.script.length).length}/${st.scenes}</span></div>
      <div class="stat-row"><span>Bản ghi âm</span><span class="bar-track"><span class="bar-fill" style="display:block;background:var(--sun);width:${recs / st.scenes * 100}%"></span></span><span>${recs}/${st.scenes}</span></div>
      <ul class="scene-list">${ep.scenes.map((s, k) => { const d = S.done[`${ep.id}:${s.key}`]; return `<li><span class="chk${d ? ' on' : ''}">${d ? icon('check', 'icon') : ''}</span><button class="pill" style="border:0;padding:2px 0;background:none" data-open="${ep.id}:${k}"><span class="muted">Cảnh ${k + 1}</span>&nbsp;<span class="han nm">${esc(s.zh)}</span></button></li>`; }).join('')}</ul>
      <div class="confirm" data-reset="${ep.id}"><button class="pill" data-ask>${icon('trash')} Xoá tiến độ & ghi âm của tập</button></div>
    </div>`; }).join('')}
    <p class="muted small">Tiến độ và bản ghi âm chỉ lưu trên máy này. Xoá dữ liệu Safari hoặc gỡ app sẽ mất tiến độ.</p></div>`;
}

/* ---------- video script (Kịch bản quay video) ---------- */
const CIRC = '①②③④⑤⑥⑦⑧⑨';
function vocabCue(sc, w) {
  const base = w.replace(/（.*?）|\(.*?\)|……|…/g, '');
  const lab = sc.labels.find(l => l[1].includes(base) || base.includes(l[1].replace(/\s.*$/, '')));
  return lab ? `Chỉ ${CIRC[lab[0] - 1]} trên tranh` : 'Nói chậm, rõ từng chữ';
}
// flat list of what to say, in order: {part, cue, zh, py, vi, word?}
function scriptRows(sc) {
  const v = sc.video, rows = [];
  v.open.forEach((l, k) => rows.push({ part: 'A', cue: k === 0 ? 'Vẫy tay chào' : 'Chỉ vào tranh', zh: l[0], py: l[1], vi: l[2] }));
  sc.script.forEach((l, k) => rows.push({ part: 'A', cue: v.cues[k], zh: l[0], py: l[1], vi: l[2] }));
  rows.push({ part: 'A', cue: 'Chuyển phần', zh: v.mid[0], py: v.mid[1], vi: v.mid[2] });
  sc.vocab.forEach(([w, py, vi, steps]) => {
    const say = w.replace(/（.*?）|\(.*?\)/g, '');
    rows.push({ part: 'B', word: true, cue: vocabCue(sc, w) + ' · đọc 2 lần', zh: `${say} · ${say}`, py: `${py} · ${py}`, vi });
    steps.forEach(s => rows.push({ part: 'B', cue: s[3], zh: s[0], py: s[1], vi: s[2] }));
  });
  v.close.forEach((l, k) => rows.push({ part: 'C', cue: k === v.close.length - 1 ? 'Vẫy tay tạm biệt' : 'Cười, nhìn camera', zh: l[0], py: l[1], vi: l[2] }));
  return rows;
}
const estSec = rows => Math.round(rows.reduce((a, r) => a + r.zh.replace(/[^一-鿿]/g, '').length * 0.32 + 1.2, 0));
function renderScript() {
  setTab('script');
  if (!V.scr) V.scr = { ep: (S.last && S.last.ep) || (EPS[0] && EPS[0].id), i: (S.last && S.last.scene) || 0 };
  const ep = epById(V.scr.ep) || EPS[0], i = Math.min(V.scr.i, ep.scenes.length - 1), sc = ep.scenes[i];
  setTop('Kịch bản quay video', `${ep.zh} · Cảnh ${i + 1}`, false);
  const rows = scriptRows(sc), A = rows.filter(r => r.part === 'A'), C = rows.filter(r => r.part === 'C');
  const row = (r, n) => `<li class="sr"><span class="sr-n">${n}</span><div class="sr-b"><span class="sr-cue">${esc(r.cue)}</span>
    <span class="han">${esc(r.zh)}</span><span class="py">${esc(r.py)}</span><span class="vi">${esc(r.vi)}</span></div>${spk(r.zh.split(' · ')[0])}</li>`;
  let n = 0;
  const vocabBlocks = sc.vocab.map(([w, py, vi, steps]) => {
    const say = w.replace(/（.*?）|\(.*?\)/g, '');
    return `<div class="sb-w"><div class="w-top"><span class="han big">${esc(w)}</span><span class="info"><span class="py">${esc(py)}</span><span class="vi">${esc(vi)}</span></span>${spk(say)}</div>
      <p class="sr-cue" style="margin:0">${esc(vocabCue(sc, w))} · đọc từ 2 lần (chậm, rồi bình thường), sau đó nói từng bước:</p>${stepsHTML(w, steps)}</div>`;
  }).join('');
  main().innerHTML = `<div class="stack">
    ${EPS.length > 1 ? `<select class="select" id="scrEp" aria-label="Tập">${EPS.map(e => `<option value="${e.id}"${e.id === ep.id ? ' selected' : ''}>EP${String(e.no).padStart(2, '0')} · ${esc(e.zh)}</option>`).join('')}</select>` : ''}
    <nav class="dots" aria-label="Chọn cảnh" style="padding-bottom:0">${ep.scenes.map((s, k) => `<button class="dot" data-scr="${k}" aria-current="${k === i}" aria-label="Cảnh ${k + 1}">${k + 1}</button>`).join('')}</nav>
    <div class="card scr-head"><span class="thumb">${artHTML(sc.art)}</span>
      <div><span class="eyebrow">Cảnh ${i + 1} · khoảng ${Math.max(1, Math.round(estSec(rows) * 1.3 / 60))} phút</span><h2 class="han nm">${esc(sc.zh)}</h2><span class="muted small">${esc(sc.vi)}</span>
      <div class="scr-btns"><button class="btn primary" data-prompt>${icon('film')} Nhắc chữ khi quay</button><button class="pill" data-scrplay>${icon('play')} Nghe mẫu phần A</button><button class="pill" data-open="${ep.id}:${i}">Mở bài học ›</button></div></div></div>
    ${fold('tips', 'Gợi ý quay', `<ul class="tips">
      <li>Quay dọc 9:16 (TikTok/Reels). Nửa trên là tranh cảnh ${i + 1}, nửa dưới là bạn; hoặc cầm điện thoại mở app và chỉ vào từng số.</li>
      <li>Nói chậm, nghỉ khoảng 1 giây giữa các câu. Phụ đề: chữ Hán + pinyin, tiếng Việt nhỏ bên dưới.</li>
      <li>Lần đầu cứ đọc theo kịch bản (nút <b>Nhắc chữ</b>). Lần sau bấm <b>Aa → Luyện nói</b> để ẩn chữ, chỉ nhìn tranh và số để nói.</li>
      <li>Ở các câu dài của phần từ mới, có thể ngừng 2 giây cho người xem nói theo.</li></ul>`)}
    ${fold('sA', `A · Kể theo tranh · ${A.length} câu`, `<ol class="srl">${A.map(r => row(r, ++n)).join('')}</ol>`)}
    ${fold('sB', `B · Từ mới · ${sc.vocab.length} từ`, `<div class="stack" style="gap:10px">${vocabBlocks}</div>`)}
    ${fold('sC', 'C · Kết', `<ol class="srl">${C.map(r => row(r, ++n)).join('')}</ol>`)}
  </div>`;
  const cur = main().querySelector('.dot[aria-current="true"]'); if (cur) cur.scrollIntoView({ inline: 'center', block: 'nearest' });
}

/* Teleprompter */
const TP = { on: false, raf: 0, last: 0, speed: 2, size: 1, py: true, cue: true };
const TP_SPD = [14, 22, 32, 44, 60];
function openPrompter() {
  const ep = epById(V.scr.ep) || EPS[0], sc = ep.scenes[V.scr.i], rows = scriptRows(sc);
  const el = document.createElement('div'); el.className = 'tp'; el.id = 'tp';
  const head = { A: 'A · Kể theo tranh', B: 'B · Từ mới', C: 'C · Kết' };
  let prev = '';
  el.innerHTML = `<div class="tp-scroll" id="tpScroll"><div class="tp-pad"></div>
    ${rows.map(r => { const h = r.part !== prev ? `<div class="tp-part">${head[r.part]}</div>` : ''; prev = r.part; return `${h}<div class="tp-row${r.word ? ' w' : ''}"><span class="tp-cue">${esc(r.cue)}</span><span class="tp-han">${esc(r.zh)}</span><span class="tp-py">${esc(r.py)}</span></div>`; }).join('')}
    <div class="tp-end">— Hết —</div><div class="tp-pad"></div></div>
    <div class="tp-bar">
      <button class="tp-b" data-tp="close" aria-label="Đóng">${icon('close')}</button>
      <button class="tp-b" data-tp="slow" aria-label="Chậm hơn">−</button><span class="tp-v" id="tpSpd"></span><button class="tp-b" data-tp="fast" aria-label="Nhanh hơn">+</button>
      <button class="tp-b main" data-tp="toggle" id="tpGo" aria-label="Chạy / dừng">${icon('play')}</button>
      <button class="tp-b" data-tp="small" aria-label="Chữ nhỏ">A−</button><button class="tp-b" data-tp="big" aria-label="Chữ to">A+</button>
      <button class="tp-b t" data-tp="py" aria-pressed="${TP.py}">Pinyin</button><button class="tp-b t" data-tp="cue" aria-pressed="${TP.cue}">Gợi ý</button>
    </div>`;
  document.body.appendChild(el); document.body.classList.add('tp-open');
  tpApply();
  el.addEventListener('click', e => {
    const b = e.target.closest('[data-tp]');
    if (!b) { if (e.target.closest('.tp-scroll')) tpToggle(); return; }
    const a = b.dataset.tp;
    if (a === 'close') { tpClose(); return; }
    if (a === 'toggle') tpToggle();
    if (a === 'slow') TP.speed = Math.max(0, TP.speed - 1);
    if (a === 'fast') TP.speed = Math.min(TP_SPD.length - 1, TP.speed + 1);
    if (a === 'small') TP.size = Math.max(0.7, +(TP.size - 0.15).toFixed(2));
    if (a === 'big') TP.size = Math.min(1.8, +(TP.size + 0.15).toFixed(2));
    if (a === 'py') TP.py = !TP.py;
    if (a === 'cue') TP.cue = !TP.cue;
    tpApply();
  });
}
function tpApply() {
  const el = document.getElementById('tp'); if (!el) return;
  el.style.setProperty('--tp-size', TP.size);
  el.classList.toggle('no-py', !TP.py); el.classList.toggle('no-cue', !TP.cue);
  el.querySelectorAll('[data-tp="py"],[data-tp="cue"]').forEach(b => b.setAttribute('aria-pressed', TP[b.dataset.tp]));
  document.getElementById('tpSpd').textContent = `${TP.speed + 1}/5`;
  document.getElementById('tpGo').innerHTML = icon(TP.on ? 'pause' : 'play');
}
function tpToggle() {
  TP.on = !TP.on; tpApply();
  if (TP.on) { TP.last = performance.now(); TP.acc = 0; const sc = document.getElementById('tpScroll'); TP.acc = sc.scrollTop; TP.raf = requestAnimationFrame(tpStep); } else cancelAnimationFrame(TP.raf);
}
function tpStep(now) {
  const sc = document.getElementById('tpScroll'); if (!sc || !TP.on) return;
  const dt = Math.min(0.1, (now - TP.last) / 1000); TP.last = now;
  TP.acc += TP_SPD[TP.speed] * TP.size * dt; sc.scrollTop = TP.acc;
  if (sc.scrollTop + sc.clientHeight >= sc.scrollHeight - 2) { TP.on = false; tpApply(); return; }
  TP.raf = requestAnimationFrame(tpStep);
}
function tpClose() { TP.on = false; cancelAnimationFrame(TP.raf); const el = document.getElementById('tp'); el && el.remove(); document.body.classList.remove('tp-open'); }

/* ---------- Nghe chép tab ---------- */
function renderDict() {
  setTab('dict');
  if (!V.dz) V.dz = { ep: (S.last && S.last.ep) || (EPS[0] && EPS[0].id), part: null };
  const ep = epById(V.dz.ep) || EPS[0];
  const lines = trLines(ep);
  if (!lines.length) { setTop('Nghe chép', ep.zh, false); main().innerHTML = `<div class="card">Tập này chưa có lời thoại để nghe chép.</div>`; return; }
  const parts = [{ key: 'all', zh: '全集', vi: 'Cả tập', from: 0, to: lines.length }, ...(ep.parts || [])];
  if (V.dz.part) {
    const p = parts.find(x => x.key === V.dz.part);
    setTop('Nghe chép', `${p.vi} · ${p.to - p.from} câu`, () => { V.dz.part = null; go('dict'); });
    main().innerHTML = `<div class="stack"><div id="dzHost"></div></div>`;
    dzMount({ key: `${ep.id}:dz:${p.key}`, lines: lines.slice(p.from, p.to), video: ep.video, host: document.getElementById('dzHost') });
    return;
  }
  setTop('Nghe chép chính tả', `${ep.zh} · ${lines.length} câu`, false);
  const row = p => { const key = `${ep.id}:dz:${p.key}`, n = p.to - p.from, g = dzGood(key), d = dzDone(key);
    return `<button class="dz-part" data-dzpart="${p.key}"><span class="t"><b class="han nm">${esc(p.zh)}</b><span class="muted small">${esc(p.vi)} · ${n} câu</span>
      <span class="bar-track"><span class="bar-fill" style="display:block;width:${g / n * 100}%"></span></span></span><span class="dz-pc">${d ? `${g}/${n}` : 'Bắt đầu'}</span>${icon('next')}</button>`; };
  main().innerHTML = `<div class="stack">
    ${EPS.length > 1 ? `<select class="select" id="dzEp" aria-label="Tập">${EPS.map(e => `<option value="${e.id}"${e.id === ep.id ? ' selected' : ''}>EP${String(e.no).padStart(2, '0')} · ${esc(e.zh)}</option>`).join('')}</select>` : ''}
    <div class="card dz-intro"><b>Nghe từng câu trong video rồi gõ lại</b>
      <ol class="howto"><li>Bấm <b>Nghe</b> (hoặc phím Ctrl). Chỉnh tốc độ 0.5× / 0.75× nếu nhanh quá.</li>
      <li>Gõ chữ Hán hoặc pinyin (không cần dấu) → <b>Kiểm tra</b> (Enter).</li>
      <li>Chữ đúng hiện xanh, chỗ sai/thiếu hiện vạch. Kẹt thì bấm <b>Gợi ý</b> để mở thêm 1 chữ.</li></ol>
      <p class="muted small" style="margin:0">Lời thoại lấy từ phụ đề video của kênh ${esc(ep.source)}. Cần có mạng để phát giọng video; khi không có mạng app dùng giọng máy.</p></div>
    <div class="dz-parts">${row(parts[0])}</div>
    <div class="sec-h" style="margin:2px 0 -4px"><h3>Theo đoạn</h3></div>
    <div class="dz-parts">${parts.slice(1).map(row).join('')}</div></div>`;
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
  if (b.id === 'tbBack') { if (typeof V.back === 'function') V.back(); else go('home'); return; }
  if (d.foldt) { setFold(d.foldt, !isShut(d.foldt)); save(); return; }
  if (d.foldall !== undefined) { document.querySelectorAll('[data-fold]').forEach(x => setFold(x.dataset.fold, d.foldall === '1')); save(); return; }
  if (d.toscript !== undefined) { go('script', { scr: { ep: V.ep.id, i: +d.toscript } }); return; }
  if (b.hasAttribute('data-dzscene')) {
    const ep = V.ep, sc = ep.scenes[V.scene];
    dzMount({ key: `${ep.id}:${sc.key}:dz:${S.stab}`, lines: sceneDzLines(sc, S.stab), video: ep.video, host: $('#dzScene') });
    dzPlay(); const ta = $('#dzIn'); ta && ta.focus({ preventScroll: true }); return;
  }
  if (d.dz) { dzAct(d.dz); return; }
  if (d.dzjump !== undefined) { dzJump(+d.dzjump); return; }
  if (d.dzsrc) {
    S.dz.src = d.dzsrc; save(); dzStop();
    document.querySelectorAll('[data-dzsrc]').forEach(x => x.setAttribute('aria-pressed', x.dataset.dzsrc === S.dz.src));
    const w = document.querySelector('.yt-wrap'); if (w) w.hidden = S.dz.src !== 'yt';
    const c = document.querySelector('.dz-cv'); if (c) c.hidden = S.dz.cover || S.dz.src !== 'yt';
    dzYt(); return;
  }
  if (d.dzspd) { setSpeed(+d.dzspd, true); save(); return; }
  if (d.dzstep) { setSpeed(S.dz.speed + 0.05 * +d.dzstep, true); save(); return; }
  if (d.dzmode) { S.dz.mode = d.dzmode; save(); document.querySelectorAll('[data-dzmode]').forEach(x => x.setAttribute('aria-pressed', x.dataset.dzmode === S.dz.mode)); if (D) { D.res = null; D.input = ''; D.hints = 0; dzRender(); } return; }
  if (d.dzpart) { V.dz.part = d.dzpart; go('dict'); return; }
  if (d.scr !== undefined) { V.scr.i = +d.scr; go('script'); return; }
  if (b.hasAttribute('data-prompt')) { openPrompter(); return; }
  if (b.hasAttribute('data-scrplay')) {
    if (b.classList.contains('on')) { stopSpeech(); b.classList.remove('on'); b.innerHTML = `${icon('play')} Nghe mẫu phần A`; return; }
    const ep = epById(V.scr.ep), rows = scriptRows(ep.scenes[V.scr.i]).filter(r => r.part === 'A'), tok = ++speakToken;
    b.classList.add('on'); b.innerHTML = `${icon('stop')} Dừng`;
    const els = document.querySelectorAll('.srl .sr');
    const step = k => { els.forEach(x => x.classList.remove('now')); if (tok !== speakToken || k >= rows.length) { b.classList.remove('on'); b.innerHTML = `${icon('play')} Nghe mẫu phần A`; return; } els[k] && els[k].classList.add('now'); say(rows[k].zh, () => setTimeout(() => step(k + 1), 450)); };
    step(0); return;
  }
  if (b.id === 'tbAa') { openSettings(); return; }
  if (d.tab) { if (d.tab === 'dict' && V.dz) V.dz.part = null; go(d.tab === 'learn' ? 'home' : d.tab); return; }
  if (d.ep) { const ep = epById(d.ep); const s = S.last && S.last.ep === ep.id ? S.last.scene : 0; go('scene', { ep, scene: s }); return; }
  if (b.hasAttribute('data-resume')) { go('scene', { ep: epById(S.last.ep), scene: S.last.scene }); return; }
  if (d.open) { const [id, k] = d.open.split(':'); go('scene', { ep: epById(id), scene: +k }); return; }
  if (d.goto !== undefined) { const k = +d.goto; if (k >= 0 && k < V.ep.scenes.length && k !== V.scene) go('scene', { scene: k, dir: k > V.scene ? 'r' : 'l' }); return; }
  if (b.id === 'playAll') { if (b.textContent.includes('Dừng')) stopSpeech(); else playAll(curLines(V.ep.scenes[V.scene])); return; }
  if (d.stab) {
    stopSpeech(); S.stab = d.stab; save();
    document.querySelectorAll('[data-stab]').forEach(x => { x.setAttribute('aria-pressed', x.dataset.stab === S.stab); x.setAttribute('aria-selected', x.dataset.stab === S.stab); });
    $('#scriptList').innerHTML = linesHTML(V.ep.scenes[V.scene], V.ep);
    dzStop(); D = null; const dzs = $('#dzScene'); if (dzs) dzs.innerHTML = dzStartHTML(V.ep, V.ep.scenes[V.scene]);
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
    Object.keys(S.dzp).forEach(k => k.startsWith(id + ':') && delete S.dzp[k]);
    save(); for (const k of await DB.keys()) if (String(k).startsWith(id + ':')) await DB.del(k);
    toast('Đã xoá tiến độ'); renderStats(); return;
  }
});
document.addEventListener('click', e => { const f = e.target.closest('#fc'); if (f && !e.target.closest('button')) { V.cards.flip = !V.cards.flip; f.classList.toggle('flip', V.cards.flip); } });
document.addEventListener('input', e => { if (e.target.id === 'dzSpd') setSpeed(e.target.value, false); });
document.addEventListener('change', e => {
  if (e.target.id === 'fcDeck') { V.cards.deck = e.target.value; buildDeck(); renderCards(); }
  if (e.target.id === 'fcEp') { V.cards.ep = e.target.value; V.cards.deck = 'all'; buildDeck(); renderCards(); }
  if (e.target.id === 'dzRep') { S.dz.rep = +e.target.value; save(); }
  if (e.target.id === 'dzSpd') { setSpeed(e.target.value, true); save(); }
  if (e.target.id === 'dzEp') { V.dz = { ep: e.target.value, part: null }; go('dict'); }
  if (e.target.id === 'scrEp') { V.scr = { ep: e.target.value, i: 0 }; go('script'); }
});
// swipe between scenes
let sx = 0, sy = 0, st = 0;
document.addEventListener('touchstart', e => { if (V.view !== 'scene') return; const p = e.touches[0]; sx = p.clientX; sy = p.clientY; st = Date.now(); }, { passive: true });
document.addEventListener('touchend', e => {
  if (V.view !== 'scene' || e.target.closest('.dots, audio, .dz, textarea, .gram')) return;
  const p = e.changedTouches[0], dx = p.clientX - sx, dy = p.clientY - sy;
  if (Math.abs(dx) > 70 && Math.abs(dx) > Math.abs(dy) * 2 && Date.now() - st < 700) {
    const k = V.scene + (dx < 0 ? 1 : -1);
    if (k >= 0 && k < V.ep.scenes.length) go('scene', { scene: k, dir: dx < 0 ? 'r' : 'l' });
  }
}, { passive: true });
document.addEventListener('keydown', e => {
  if (D && document.getElementById('dzBody')) {
    if (e.key === 'Control' && !e.repeat) { e.preventDefault(); dzAct('play'); return; }
    if (e.key === 'Enter' && !e.shiftKey && !e.isComposing && e.keyCode !== 229 && (e.target.id === 'dzIn' || !e.target.closest('input, select, textarea, button'))) {
      e.preventDefault(); if ($('#dzIn')) dzAct('check'); else if ($('[data-dz="next"]')) dzAct('next'); return;
    }
  }
  if (document.getElementById('tp') && e.key === ' ') { e.preventDefault(); tpToggle(); return; }
  if (document.getElementById('tp') && e.key === 'Escape') { tpClose(); return; }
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
