// ==UserScript==
// @name         Đọc Song Ngữ
// @description  Hiện bản dịch Việt ngay trên trang tiếng Anh, Trung
// @version      1.1.0
// @updateURL    https://wavegiang-pj.github.io/Web-song-ngu/songngu.user.js
// @downloadURL  https://wavegiang-pj.github.io/Web-song-ngu/songngu.user.js
// @match        *://*/*
// @noframes
// @inject-into  content
// @grant        GM.xmlHttpRequest
// @grant        GM.getValue
// @grant        GM.setValue
// @connect      translate.googleapis.com
// @connect      clients5.google.com
// @connect      api.mymemory.translated.net
// ==/UserScript==
(() => {
/*__DATA__*/
const getJson = url => new Promise((ok, fail) => GM.xmlHttpRequest({
  method: 'GET', url, timeout: 8000,
  onload: r => { try { if (r.status !== 200) throw new Error('mã ' + r.status); ok(JSON.parse(r.responseText)); } catch (e) { fail(e); } },
  onerror: () => fail(new Error('lỗi mạng')), ontimeout: () => fail(new Error('quá giờ'))
}));
const enc = o => new URLSearchParams(o).toString();
const providers = [
  async (q, sl, tl) => (await getJson('https://translate.googleapis.com/translate_a/single?' + enc({ client: 'gtx', sl, tl, dt: 't', q })))[0].map(x => x[0] || '').join(''),
  async (q, sl, tl) => { const j = await getJson('https://clients5.google.com/translate_a/t?' + enc({ client: 'dict-chrome-ex', sl, tl, q })); return Array.isArray(j[0]) ? j[0][0] : j[0]; },
  async (q, sl, tl) => {
    // MyMemory giới hạn 500 byte: 150 ký tự luôn nằm trong giới hạn
    let out = '';
    for (const c of q.match(/[\s\S]{1,150}(\s|$)|[\s\S]{1,150}/g)) {
      const j = await getJson('https://api.mymemory.translated.net/get?' + enc({ q: c, langpair: sl + '|' + tl }));
      if (Number(j.responseStatus) !== 200) throw new Error(j.responseDetails || 'hết lượt');
      out += j.responseData.translatedText + ' ';
    }
    return out.trim();
  }
];
let preferred = 0;
let reverseTo = 'en'; // đích khi trang là tiếng Việt
const VI = /[ăâđêôơư\u1ea0-\u1ef9]/gi;
function langOf(t) {
  if ((t.match(/[\u3400-\u9fff]/g) || []).length > t.length * 0.2) return 'zh-CN';
  const marks = (t.normalize('NFC').match(VI) || []).length;
  const viPage = document.documentElement.lang.toLowerCase().startsWith('vi');
  return marks > t.length * 0.04 || (viPage && /[à-ỹđ]/i.test(t)) ? 'vi' : 'en';
}
async function translate(q) {
  const sl = langOf(q), tl = sl === 'vi' ? reverseTo : 'vi';
  let last;
  for (let n = 0; n < providers.length; n++) {
    const i = (preferred + n) % providers.length;
    try { const r = await providers[i](q, sl, tl); if (r) { preferred = i; return r; } } catch (e) { last = e; }
  }
  throw last || new Error('không có kết quả');
}
const host = document.createElement('div');
const ui = host.attachShadow({ mode: 'closed' });
ui.innerHTML = `<style>
button,select{font:15px system-ui;border:0;border-radius:18px;padding:9px 13px;background:#0f766e;color:#fff;white-space:nowrap}
.box{position:fixed;z-index:2147483647;display:flex;gap:6px}
#fab{position:fixed;z-index:2147483647;width:48px;height:48px;padding:0;border-radius:50%;box-shadow:0 2px 8px #0006;touch-action:none;user-select:none;-webkit-user-select:none;opacity:.9}
#menu{flex-direction:column;background:#fff;border:2px solid #0f766e;border-radius:16px;padding:8px;box-shadow:0 4px 16px #0005}
#selbar{left:50%;transform:translateX(-50%);bottom:24px;box-shadow:0 2px 10px #0006;border-radius:20px}
#panel{position:fixed;left:8px;right:8px;bottom:8px;max-height:55vh;overflow:auto;background:#fff;color:#111;border:2px solid #0f766e;border-radius:14px;padding:12px;font:16px/1.5 system-ui;white-space:pre-wrap;z-index:2147483647}
[hidden]{display:none!important}
</style>
<button id="fab" aria-label="Menu song ngữ">文A</button>
<div id="menu" class="box" hidden>
  <button id="main">Bật song ngữ</button>
  <select id="rev" aria-label="Trang tiếng Việt dịch sang"><option value="en">Việt → Anh</option><option value="zh-CN">Việt → Trung</option></select>
  <button id="hide">Ẩn nút trên trang này</button>
</div>
<div id="selbar" class="box" hidden><button id="say">🔊 Đọc</button><button id="stop">⏹</button><button id="look">Tra</button></div>
<div id="panel" hidden><button id="psay">🔊 Đọc</button> <button id="x">Đóng</button><div id="text"></div></div>`;
document.documentElement.append(host);
const $ = id => ui.getElementById(id);

// Vị trí nút: kéo để di chuyển, chạm để mở hoặc đóng menu
let pos = { x: 1, y: 0.7 }; // tỉ lệ theo màn hình
function place() {
  const w = innerWidth, h = innerHeight;
  const x = 8 + pos.x * (w - 64), y = 8 + pos.y * (h - 64);
  Object.assign($('fab').style, { left: x + 'px', top: y + 'px' });
  const m = $('menu').style;
  m.left = pos.x > 0.5 ? 'auto' : x + 'px';
  m.right = pos.x > 0.5 ? (w - x - 48) + 'px' : 'auto';
  m.top = pos.y > 0.5 ? 'auto' : (y + 56) + 'px';
  m.bottom = pos.y > 0.5 ? (h - y + 8) + 'px' : 'auto';
}
let drag = null;
const clamp = v => Math.min(1, Math.max(0, v));
$('fab').onpointerdown = e => {
  e.preventDefault(); $('fab').setPointerCapture(e.pointerId);
  const r = $('fab').getBoundingClientRect();
  drag = { x: e.clientX, y: e.clientY, dx: e.clientX - r.left, dy: e.clientY - r.top, moved: false };
};
$('fab').onpointermove = e => {
  if (!drag) return;
  if (!drag.moved && Math.hypot(e.clientX - drag.x, e.clientY - drag.y) < 8) return;
  drag.moved = true; $('menu').hidden = true;
  pos = { x: clamp((e.clientX - drag.dx - 8) / (innerWidth - 64)), y: clamp((e.clientY - drag.dy - 8) / (innerHeight - 64)) };
  place();
};
$('fab').onpointerup = () => {
  if (!drag) return;
  if (drag.moved) GM.setValue('pos', pos); else $('menu').hidden = !$('menu').hidden;
  drag = null;
};
$('fab').onpointercancel = () => drag = null;
addEventListener('resize', place);
place();
(async () => {
  pos = await GM.getValue('pos', pos); place();
  reverseTo = await GM.getValue('reverseTo', 'en'); $('rev').value = reverseTo;
})();

const SEL = 'p,li,h1,h2,h3,h4,h5,h6,blockquote,figcaption,td,dt,dd';
let on = false, running = 0, observer, mutation, timer;
const queue = [], done = new WeakSet();
function pump() {
  while (on && running < 2 && queue.length) {
    const el = queue.shift(); running++;
    const text = el.innerText.replace(/\s+/g, ' ').trim().slice(0, 1200);
    const out = document.createElement('span');
    out.className = 'songngu-vi';
    out.style.cssText = 'display:block;color:#0d9488;font-size:.92em;font-weight:400;margin:2px 0';
    out.textContent = '…'; el.append(out);
    translate(text).then(v => out.textContent = v)
      .catch(e => { out.textContent = '⚠ ' + e.message; })
      .finally(() => { running--; pump(); });
  }
}
function scan() {
  for (const el of document.querySelectorAll(SEL)) {
    if (done.has(el) || el.querySelector(SEL) || el.closest('[contenteditable="true"]')) continue;
    const t = el.innerText || '';
    if (t.trim().length < 3 || !/\p{L}/u.test(t)) continue;
    done.add(el); observer.observe(el);
  }
}
function start() {
  on = true; $('main').textContent = 'Tắt song ngữ'; $('fab').style.background = '#b45309';
  observer = new IntersectionObserver(es => {
    for (const e of es) if (e.isIntersecting) { observer.unobserve(e.target); queue.push(e.target); }
    pump();
  }, { rootMargin: '200px' });
  mutation = new MutationObserver(() => { clearTimeout(timer); timer = setTimeout(scan, 800); });
  mutation.observe(document.body, { childList: true, subtree: true });
  scan();
}
// tải lại trạng thái gốc bằng cách gỡ các bản dịch đã chèn
function stop() {
  on = false; queue.length = 0; observer.disconnect(); mutation.disconnect(); clearTimeout(timer);
  document.querySelectorAll('.songngu-vi').forEach(x => { done.delete(x.parentElement); x.remove(); });
  document.querySelectorAll(SEL).forEach(x => done.delete(x));
  $('main').textContent = 'Bật song ngữ'; $('fab').style.background = ''; $('panel').hidden = true;
}
$('main').onclick = () => { on ? stop() : start(); $('menu').hidden = true; };
$('rev').onchange = () => {
  reverseTo = $('rev').value; GM.setValue('reverseTo', reverseTo);
  if (on) { stop(); start(); }
};
$('hide').onclick = () => { if (on) stop(); speechSynthesis.cancel(); host.remove(); };
$('x').onclick = () => $('panel').hidden = true;
let selected = '';
document.addEventListener('selectionchange', () => {
  const t = String(getSelection()).trim();
  $('selbar').hidden = !t;
  if (t) selected = t;
});
function speak(text) {
  speechSynthesis.cancel();
  // đọc từng câu để đoạn dài không bị ngắt giữa chừng
  for (const part of text.match(/[^.!?。！？\n]+[.!?。！？]*/g) || [text]) {
    const u = new SpeechSynthesisUtterance(part); u.lang = { en: 'en-US', vi: 'vi-VN', 'zh-CN': 'zh-CN' }[langOf(part)]; speechSynthesis.speak(u);
  }
}
// giữ vùng đang chọn khi chạm vào nút
$('selbar').onpointerdown = e => e.preventDefault();
$('say').onclick = () => speak(selected);
$('stop').onclick = () => speechSynthesis.cancel();
$('psay').onclick = () => speak(selected);
$('look').onclick = async () => {
  const q = selected.slice(0, 600), lang = langOf(q), low = q.toLowerCase(), d = DATA[lang];
  const hits = !d || q.length > 300 ? '' : [...d.i.filter(x => new RegExp(lang === 'en' ? '\\b' + x.n + '\\b' : x.n).test(low)),
    ...d.g.filter(x => new RegExp(x.re, 'i').test(low))]
    .map(x => `\n\n▸ ${x.n}: ${x.m}\n${x.ex}\n${x.vi}`).join('');
  $('panel').hidden = false; $('selbar').hidden = true; $('text').textContent = q + '\n…' + hits;
  getSelection().removeAllRanges();
  try { $('text').textContent = q + '\n→ ' + await translate(q) + hits; }
  catch (err) { $('text').textContent = q + '\n⚠ ' + err.message + hits; }
};
})();
