// ==UserScript==
// @name         Đọc Song Ngữ
// @description  Hiện bản dịch Việt ngay trên trang tiếng Anh, Trung
// @version      1.0.0
// @match        *://*/*
// @noframes
// @inject-into  content
// @grant        GM.xmlHttpRequest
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
  async (q, sl) => (await getJson('https://translate.googleapis.com/translate_a/single?' + enc({ client: 'gtx', sl, tl: 'vi', dt: 't', q })))[0].map(x => x[0] || '').join(''),
  async (q, sl) => { const j = await getJson('https://clients5.google.com/translate_a/t?' + enc({ client: 'dict-chrome-ex', sl, tl: 'vi', q })); return Array.isArray(j[0]) ? j[0][0] : j[0]; },
  async (q, sl) => {
    // MyMemory giới hạn 500 byte: 150 ký tự luôn nằm trong giới hạn
    let out = '';
    for (const c of q.match(/[\s\S]{1,150}(\s|$)|[\s\S]{1,150}/g)) {
      const j = await getJson('https://api.mymemory.translated.net/get?' + enc({ q: c, langpair: sl + '|vi' }));
      if (Number(j.responseStatus) !== 200) throw new Error(j.responseDetails || 'hết lượt');
      out += j.responseData.translatedText + ' ';
    }
    return out.trim();
  }
];
let preferred = 0;
async function translate(q, sl) {
  let last;
  for (let n = 0; n < providers.length; n++) {
    const i = (preferred + n) % providers.length;
    try { const r = await providers[i](q, sl); if (r) { preferred = i; return r; } } catch (e) { last = e; }
  }
  throw last || new Error('không có kết quả');
}
const langOf = t => (t.match(/[㐀-鿿]/g) || []).length > t.length * 0.2 ? 'zh-CN' : 'en';

const host = document.createElement('div');
const ui = host.attachShadow({ mode: 'closed' });
ui.innerHTML = `<style>
button{font:15px system-ui;border:0;border-radius:20px;padding:10px 14px;background:#0f766e;color:#fff;box-shadow:0 2px 8px #0006}
#bar{position:fixed;right:12px;bottom:90px;display:flex;flex-direction:column;gap:8px;align-items:flex-end;z-index:2147483647}
#panel{position:fixed;left:8px;right:8px;bottom:8px;max-height:55vh;overflow:auto;background:#fff;color:#111;border:2px solid #0f766e;border-radius:14px;padding:12px;font:16px/1.5 system-ui;white-space:pre-wrap;z-index:2147483647}
[hidden]{display:none}
</style><div id="bar"><button id="look" hidden>Tra cụm đã chọn</button><button id="main">Song ngữ</button></div>
<div id="panel" hidden><button id="x">Đóng</button><div id="text"></div></div>`;
document.documentElement.append(host);
const $ = id => ui.getElementById(id);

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
    translate(text, langOf(text)).then(v => out.textContent = v)
      .catch(e => { out.textContent = '⚠ ' + e.message; })
      .finally(() => { running--; pump(); });
  }
}
function scan() {
  for (const el of document.querySelectorAll(SEL)) {
    if (done.has(el) || el.querySelector(SEL) || el.closest('[contenteditable="true"]')) continue;
    const t = el.innerText || '';
    if (t.trim().length < 3 || !/[A-Za-z㐀-鿿]/.test(t)) continue;
    done.add(el); observer.observe(el);
  }
}
function start() {
  on = true; $('main').textContent = 'Tắt song ngữ';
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
  $('main').textContent = 'Song ngữ'; $('look').hidden = $('panel').hidden = true;
}
$('main').onclick = () => on ? stop() : start();
$('x').onclick = () => $('panel').hidden = true;
let selected = '';
document.addEventListener('selectionchange', () => {
  const t = String(getSelection()).trim();
  $('look').hidden = !(on && t && t.length <= 300);
  if (t) selected = t;
});
$('look').onpointerdown = async e => {
  e.preventDefault();
  const q = selected, lang = langOf(q), low = q.toLowerCase(), d = DATA[lang];
  const hits = [...d.i.filter(x => new RegExp(lang === 'en' ? '\\b' + x.n + '\\b' : x.n).test(low)),
    ...d.g.filter(x => new RegExp(x.re, 'i').test(low))]
    .map(x => `\n\n▸ ${x.n}: ${x.m}\n${x.ex}\n${x.vi}`).join('');
  $('panel').hidden = false; $('text').textContent = q + '\n…' + hits;
  getSelection().removeAllRanges();
  try { $('text').textContent = q + '\n→ ' + await translate(q, lang) + hits; }
  catch (err) { $('text').textContent = q + '\n⚠ ' + err.message + hits; }
};
})();
